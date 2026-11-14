import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Crosshair,
  Gamepad2,
} from 'lucide-react';
import type { GameConfig, GameTelemetry, PlayState } from '../types/game';
import { generateGameTextures } from './textureGenerator';
import { soundFx } from './soundFx';

interface PhaserGameCanvasProps {
  config: GameConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onGameOverScore?: (score: number) => void;
}

const LOGICAL_W = 800;
const LOGICAL_H = 480;

export const PhaserGameCanvas: React.FC<PhaserGameCanvasProps> = ({
  config,
  soundEnabled,
  onToggleSound,
  onTelemetry,
  onGameOverScore,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const configRef = useRef<GameConfig>(config);
  const telemetryCbRef = useRef(onTelemetry);
  const gameOverCbRef = useRef(onGameOverScore);

  const [playState, setPlayState] = useState<PlayState>('READY');
  const [autoFire, setAutoFire] = useState<boolean>(true);
  const [hud, setHud] = useState({
    score: 0,
    health: config.parameters.playerHealth,
    maxHealth: config.parameters.playerHealth,
    timeRemaining: config.parameters.gameDuration,
    fps: 60,
    objectCount: 0,
    level: 1,
    coinsCollected: 0,
    enemiesDefeated: 0,
  });

  const playStateRef = useRef<PlayState>('READY');
  const autoFireRef = useRef<boolean>(true);
  const restartTriggerRef = useRef<number>(0);

  configRef.current = config;
  telemetryCbRef.current = onTelemetry;
  gameOverCbRef.current = onGameOverScore;
  autoFireRef.current = autoFire;

  useEffect(() => {
    soundFx.enabled = soundEnabled;
  }, [soundEnabled]);

  // Sync Phaser textures whenever assets change
  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;
    const scene = game.scene.getScene('ForgeMainScene');
    if (scene && scene.scene.isActive()) {
      generateGameTextures(scene, config.assets).then(() => {
        scene.events.emit('assets-updated', config.assets);
      });
    }
  }, [config.assets]);

  // Rebuild Phaser instance when genre or structural reset changes
  useEffect(() => {
    if (!containerRef.current) return;

    class ForgeMainScene extends Phaser.Scene {
      private player!: Phaser.Physics.Arcade.Sprite;
      private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
      private wasd!: Record<'W' | 'A' | 'S' | 'D' | 'SPACE' | 'SHIFT', Phaser.Input.Keyboard.Key>;
      private lasers!: Phaser.Physics.Arcade.Group;
      private enemies!: Phaser.Physics.Arcade.Group;
      private obstacles!: Phaser.Physics.Arcade.Group;
      private collectibles!: Phaser.Physics.Arcade.Group;
      private platforms!: Phaser.Physics.Arcade.StaticGroup;

      private bgStars: { x: number; y: number; speed: number; size: number; alpha: number }[] = [];
      private bgGraphics!: Phaser.GameObjects.Graphics;

      private score = 0;
      private health = 4;
      private maxHealth = 4;
      private timeRemaining = 60;
      private level = 1;
      private coinsCollected = 0;
      private enemiesDefeated = 0;

      private lastShotAt = 0;
      private lastEnemySpawnAt = 0;
      private lastObstacleSpawnAt = 0;
      private lastCoinSpawnAt = 0;
      private lastTelemetryAt = 0;
      private invulnUntil = 0;
      private jumpsUsed = 0;
      private dashCooldownUntil = 0;
      private secondAccumulator = 0;
      private historyBuffer: GameTelemetry['history'] = [];
      private activeGenre = configRef.current.genre;

      constructor() {
        super({ key: 'ForgeMainScene' });
      }

      async create() {
        const cfg = configRef.current;
        this.activeGenre = cfg.genre;
        this.score = 0;
        this.health = cfg.parameters.playerHealth;
        this.maxHealth = cfg.parameters.playerHealth;
        this.timeRemaining = cfg.parameters.gameDuration;
        this.level = 1;
        this.coinsCollected = 0;
        this.enemiesDefeated = 0;
        this.historyBuffer = [];

        this.cameras.main.setBackgroundColor(cfg.assets.backgroundColor || '#060a17');

        this.bgGraphics = this.add.graphics();
        this.bgStars = Array.from({ length: 65 }, () => ({
          x: Phaser.Math.Between(0, LOGICAL_W),
          y: Phaser.Math.Between(0, LOGICAL_H),
          speed: Phaser.Math.FloatBetween(18, 95),
          size: Phaser.Math.FloatBetween(1, 2.4),
          alpha: Phaser.Math.FloatBetween(0.25, 0.9),
        }));

        await generateGameTextures(this, cfg.assets);

        this.lasers = this.physics.add.group({ maxSize: 40 });
        this.enemies = this.physics.add.group();
        this.obstacles = this.physics.add.group();
        this.collectibles = this.physics.add.group();
        this.platforms = this.physics.add.staticGroup();

        this.setupArenaForGenre();

        if (this.input.keyboard) {
          this.cursors = this.input.keyboard.createCursorKeys();
          this.wasd = this.input.keyboard.addKeys('W,A,S,D,SPACE,SHIFT') as Record<
            'W' | 'A' | 'S' | 'D' | 'SPACE' | 'SHIFT',
            Phaser.Input.Keyboard.Key
          >;
        }

        // Pointer drag / tap support for mobile & mouse convenience
        this.input.on('pointerdown', () => {
          if (playStateRef.current !== 'PLAYING') return;
          if (
            (this.activeGenre === 'platformer' || this.activeGenre === 'endless-runner') &&
            this.player?.body &&
            this.jumpsUsed < 2
          ) {
            this.player.setVelocityY(this.activeGenre === 'endless-runner' ? -470 : -440);
            this.jumpsUsed += 1;
            soundFx.playJump();
          }
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
          if (playStateRef.current !== 'PLAYING' || !pointer.isDown) return;
          if (this.activeGenre === 'space-shooter' || this.activeGenre === 'treasure-collector') {
            this.player.x = Phaser.Math.Clamp(pointer.x, 28, LOGICAL_W - 28);
            this.player.y = Phaser.Math.Clamp(pointer.y, 28, LOGICAL_H - 28);
          }
        });

        this.events.on('assets-updated', () => {
          this.cameras.main.setBackgroundColor(configRef.current.assets.backgroundColor || '#060a17');
          if (this.player?.active) this.player.setTexture('gf-player');
          this.enemies.getChildren().forEach((c) => (c as Phaser.Physics.Arcade.Sprite).setTexture('gf-enemy'));
          this.obstacles.getChildren().forEach((c) => (c as Phaser.Physics.Arcade.Sprite).setTexture('gf-obstacle'));
          this.collectibles.getChildren().forEach((c) => (c as Phaser.Physics.Arcade.Sprite).setTexture('gf-collectible'));
          this.lasers.getChildren().forEach((c) => (c as Phaser.Physics.Arcade.Sprite).setTexture('gf-laser'));
        });

        this.emitTelemetrySnapshot(true);
      }

      private setupArenaForGenre() {
        const cfg = configRef.current;
        this.enemies.clear(true, true);
        this.obstacles.clear(true, true);
        this.collectibles.clear(true, true);
        this.lasers.clear(true, true);
        this.platforms.clear(true, true);

        if (this.player) {
          this.player.destroy();
        }

        if (this.activeGenre === 'space-shooter') {
          this.physics.world.gravity.y = 0;
          this.player = this.physics.add.sprite(LOGICAL_W / 2, LOGICAL_H - 64, 'gf-player');
          this.player.setCollideWorldBounds(true);
          this.player.setDepth(10);

          this.physics.add.overlap(this.lasers, this.enemies, (laserObj, enemyObj) => {
            const laser = laserObj as Phaser.Physics.Arcade.Sprite;
            const enemy = enemyObj as Phaser.Physics.Arcade.Sprite;
            this.spawnBurst(enemy.x, enemy.y, configRef.current.assets.enemyColor);
            laser.destroy();
            enemy.destroy();
            this.score += configRef.current.rules.pointsPerEnemy || 50;
            this.enemiesDefeated += 1;
            soundFx.playEnemyDown();
          });

          this.physics.add.overlap(this.lasers, this.obstacles, (laserObj, obsObj) => {
            const laser = laserObj as Phaser.Physics.Arcade.Sprite;
            const obs = obsObj as Phaser.Physics.Arcade.Sprite;
            this.spawnBurst(obs.x, obs.y, configRef.current.assets.obstacleColor);
            laser.destroy();
            obs.destroy();
            this.score += 15;
            soundFx.playEnemyDown();
          });
        } else if (this.activeGenre === 'platformer') {
          this.physics.world.gravity.y = cfg.parameters.gravity || 820;
          this.buildPlatformerLevel(this.level);
          this.player = this.physics.add.sprite(70, LOGICAL_H - 95, 'gf-player');
          this.player.setCollideWorldBounds(true);
          this.player.setBounce(0.05);
          this.player.setDepth(10);

          this.physics.add.collider(this.player, this.platforms);
          this.physics.add.collider(this.enemies, this.platforms);
        } else if (this.activeGenre === 'endless-runner') {
          this.physics.world.gravity.y = cfg.parameters.gravity || 960;
          this.createStaticBar(LOGICAL_W / 2, LOGICAL_H - 22, LOGICAL_W, 44, cfg.assets.accentColor);
          this.player = this.physics.add.sprite(130, LOGICAL_H - 80, 'gf-player');
          this.player.setCollideWorldBounds(true);
          this.player.setDepth(10);
          this.physics.add.collider(this.player, this.platforms);
        } else {
          // treasure-collector
          this.physics.world.gravity.y = 0;
          this.buildVaultArena();
          this.player = this.physics.add.sprite(LOGICAL_W / 2, LOGICAL_H / 2, 'gf-player');
          this.player.setCollideWorldBounds(true);
          this.player.setDepth(10);
          this.physics.add.collider(this.player, this.obstacles);
          this.physics.add.collider(this.enemies, this.obstacles);
        }

        // Common player collisions
        this.physics.add.overlap(this.player, this.collectibles, (_p, itemObj) => {
          const item = itemObj as Phaser.Physics.Arcade.Sprite;
          this.spawnBurst(item.x, item.y, configRef.current.assets.collectibleColor);
          item.destroy();
          this.score += configRef.current.rules.pointsPerCollectible || 25;
          this.coinsCollected += 1;
          soundFx.playCoin();

          if (this.activeGenre === 'platformer' && this.collectibles.countActive(true) === 0) {
            this.level += 1;
            this.score += 120;
            soundFx.playLevelUp();
            this.showFloatingBanner(`Level ${this.level} (+120 pts)`);
            this.buildPlatformerLevel(this.level);
            this.player.setPosition(70, LOGICAL_H - 95);
          }
        });

        this.physics.add.overlap(this.player, this.enemies, (_p, enemyObj) => {
          const enemy = enemyObj as Phaser.Physics.Arcade.Sprite;
          if (
            this.activeGenre === 'platformer' &&
            this.player.body &&
            this.player.body.velocity.y > 60 &&
            this.player.y < enemy.y - 10
          ) {
            this.spawnBurst(enemy.x, enemy.y, configRef.current.assets.enemyColor);
            enemy.destroy();
            this.player.setVelocityY(-340);
            this.score += configRef.current.rules.pointsPerEnemy || 75;
            this.enemiesDefeated += 1;
            soundFx.playEnemyDown();
            return;
          }
          this.handlePlayerHit(enemy);
        });

        if (this.activeGenre !== 'treasure-collector') {
          this.physics.add.overlap(this.player, this.obstacles, (_p, obsObj) => {
            this.handlePlayerHit(obsObj as Phaser.Physics.Arcade.Sprite);
          });
        }
      }

      private createStaticBar(x: number, y: number, w: number, h: number, hexColor: string) {
        const key = `plat-${w}x${h}-${hexColor}`;
        if (!this.textures.exists(key)) {
          const g = this.make.graphics({ x: 0, y: 0 });
          g.fillStyle(0x162038, 1);
          g.fillRect(0, 0, w, h);
          g.fillStyle(Phaser.Display.Color.HexStringToColor(hexColor).color, 0.85);
          g.fillRect(0, 0, w, 4);
          g.generateTexture(key, w, h);
          g.destroy();
        }
        const bar = this.platforms.create(x, y, key) as Phaser.Physics.Arcade.Sprite;
        bar.refreshBody();
      }

      private buildPlatformerLevel(lvl: number) {
        this.platforms.clear(true, true);
        this.enemies.clear(true, true);
        this.obstacles.clear(true, true);
        this.collectibles.clear(true, true);

        const accent = configRef.current.assets.accentColor;
        // Ground
        this.createStaticBar(LOGICAL_W / 2, LOGICAL_H - 16, LOGICAL_W, 32, accent);

        const layouts = [
          [
            { x: 180, y: 360, w: 160 },
            { x: 420, y: 290, w: 170 },
            { x: 660, y: 225, w: 160 },
            { x: 240, y: 185, w: 140 },
          ],
          [
            { x: 140, y: 355, w: 130 },
            { x: 350, y: 280, w: 140 },
            { x: 560, y: 340, w: 140 },
            { x: 670, y: 200, w: 150 },
            { x: 380, y: 145, w: 160 },
          ],
        ];
        const chosen = layouts[(lvl - 1) % layouts.length];
        chosen.forEach((p) => this.createStaticBar(p.x, p.y, p.w, 20, accent));

        // Spawn collectible shards above platforms
        chosen.forEach((p) => {
          const gem = this.collectibles.create(p.x, p.y - 34, 'gf-collectible') as Phaser.Physics.Arcade.Sprite;
          gem.setImmovable(true);
          (gem.body as Phaser.Physics.Arcade.Body).allowGravity = false;
        });
        // Ground coins
        [300, 520, 720].forEach((gx) => {
          const gem = this.collectibles.create(gx, LOGICAL_H - 56, 'gf-collectible') as Phaser.Physics.Arcade.Sprite;
          gem.setImmovable(true);
          (gem.body as Phaser.Physics.Arcade.Body).allowGravity = false;
        });

        // Spikes
        [260, 500].forEach((sx) => {
          const spike = this.obstacles.create(sx, LOGICAL_H - 46, 'gf-obstacle') as Phaser.Physics.Arcade.Sprite;
          spike.setScale(0.75);
          spike.setImmovable(true);
          (spike.body as Phaser.Physics.Arcade.Body).allowGravity = false;
        });

        // Patrol sentinels
        const enemyCount = Math.min(4, 1 + lvl);
        for (let i = 0; i < enemyCount; i++) {
          const ex = 220 + i * 170;
          const ey = i % 2 === 0 ? LOGICAL_H - 60 : 120;
          const enemy = this.enemies.create(ex, ey, 'gf-enemy') as Phaser.Physics.Arcade.Sprite;
          enemy.setCollideWorldBounds(true);
          enemy.setBounce(1, 0);
          const spd = configRef.current.parameters.enemySpeed * 0.75;
          enemy.setVelocityX(i % 2 === 0 ? spd : -spd);
        }
      }

      private buildVaultArena() {
        const spots = [
          { x: 210, y: 150 },
          { x: 590, y: 150 },
          { x: 210, y: 330 },
          { x: 590, y: 330 },
        ];
        spots.forEach((s) => {
          const pillar = this.obstacles.create(s.x, s.y, 'gf-obstacle') as Phaser.Physics.Arcade.Sprite;
          pillar.setImmovable(true);
          pillar.setScale(1.1);
        });

        // Initial relics
        for (let i = 0; i < 5; i++) {
          this.spawnVaultCollectible();
        }
        // Guardian orbs
        const orbCount = Math.min(6, 2 + Math.floor(configRef.current.parameters.difficulty / 2));
        for (let i = 0; i < orbCount; i++) {
          const enemy = this.enemies.create(
            i % 2 === 0 ? 80 : LOGICAL_W - 80,
            80 + i * 65,
            'gf-enemy'
          ) as Phaser.Physics.Arcade.Sprite;
          enemy.setCollideWorldBounds(true);
          enemy.setBounce(1, 1);
          const spd = configRef.current.parameters.enemySpeed;
          enemy.setVelocity(i % 2 === 0 ? spd : -spd, i % 3 === 0 ? spd * 0.8 : -spd * 0.8);
        }
      }

      private spawnVaultCollectible() {
        const x = Phaser.Math.Between(60, LOGICAL_W - 60);
        const y = Phaser.Math.Between(60, LOGICAL_H - 60);
        this.collectibles.create(x, y, 'gf-collectible');
      }

      private handlePlayerHit(hazard?: Phaser.Physics.Arcade.Sprite) {
        const now = this.time.now;
        if (now < this.invulnUntil) return;
        this.invulnUntil = now + 900;

        if (hazard && this.activeGenre === 'space-shooter') {
          hazard.destroy();
        }
        this.health = Math.max(0, this.health - 1);
        soundFx.playDamage();
        this.cameras.main.shake(140, 0.012);
        this.spawnBurst(this.player.x, this.player.y, '#f43f5e');

        this.tweens.add({
          targets: this.player,
          alpha: 0.25,
          duration: 90,
          yoyo: true,
          repeat: 4,
          onComplete: () => {
            if (this.player?.active) this.player.setAlpha(1);
          },
        });

        if (this.health <= 0) {
          this.triggerGameOver();
        }
      }

      private triggerGameOver() {
        playStateRef.current = 'GAME_OVER';
        setPlayState('GAME_OVER');
        soundFx.playGameOver();
        this.physics.pause();
        this.emitTelemetrySnapshot(true);
        gameOverCbRef.current?.(this.score);
      }

      private spawnBurst(x: number, y: number, hexColor: string) {
        const colorNum = Phaser.Display.Color.HexStringToColor(hexColor).color;
        for (let i = 0; i < 8; i++) {
          const p = this.add.image(x, y, 'gf-particle').setTint(colorNum).setDepth(20);
          const angle = (Math.PI * 2 * i) / 8;
          const dist = Phaser.Math.Between(18, 46);
          this.tweens.add({
            targets: p,
            x: x + Math.cos(angle) * dist,
            y: y + Math.sin(angle) * dist,
            alpha: 0,
            scale: 0.2,
            duration: 260,
            onComplete: () => p.destroy(),
          });
        }
      }

      private showFloatingBanner(text: string) {
        const banner = this.add
          .text(LOGICAL_W / 2, 110, text, {
            fontFamily: 'Outfit, sans-serif',
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#22d3ee',
            stroke: '#060913',
            strokeThickness: 5,
          })
          .setOrigin(0.5)
          .setDepth(30);
        this.tweens.add({
          targets: banner,
          y: 78,
          alpha: 0,
          duration: 1100,
          onComplete: () => banner.destroy(),
        });
      }

      update(time: number, delta: number) {
        const cfg = configRef.current;

        // Handle external restart signal
        if (restartTriggerRef.current > 0) {
          restartTriggerRef.current = 0;
          this.physics.resume();
          this.scene.restart();
          return;
        }

        // Prevent Phaser from capturing keys when user is typing in prompt/inputs
        const activeTag = typeof document !== 'undefined' ? document.activeElement?.tagName : '';
        const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
        if (this.input.keyboard) {
          this.input.keyboard.enabled = playStateRef.current === 'PLAYING' && !isTyping;
        }

        this.drawAnimatedBackdrop(delta);

        if (playStateRef.current === 'READY') {
          if (!this.physics.world.isPaused) {
            this.physics.pause();
          }
          if (
            this.timeRemaining !== cfg.parameters.gameDuration ||
            this.maxHealth !== cfg.parameters.playerHealth
          ) {
            this.timeRemaining = cfg.parameters.gameDuration;
            this.health = cfg.parameters.playerHealth;
            this.maxHealth = cfg.parameters.playerHealth;
            this.emitTelemetrySnapshot(true);
          }
          return;
        }

        if (playStateRef.current === 'PAUSED') {
          if (!this.physics.world.isPaused) {
            this.physics.pause();
          }
          return;
        }

        if (playStateRef.current !== 'PLAYING') {
          if (!this.physics.world.isPaused) {
            this.physics.pause();
          }
          return;
        }

        if (this.physics.world.isPaused) {
          this.physics.resume();
        }

        // Update live gravity & maxHealth scaling
        if (this.activeGenre === 'platformer' || this.activeGenre === 'endless-runner') {
          this.physics.world.gravity.y = cfg.parameters.gravity;
        }
        if (cfg.parameters.playerHealth > this.maxHealth) {
          this.health += cfg.parameters.playerHealth - this.maxHealth;
        }
        this.maxHealth = cfg.parameters.playerHealth;
        if (this.health > this.maxHealth) this.health = this.maxHealth;
        if (this.timeRemaining > cfg.parameters.gameDuration) {
          this.timeRemaining = cfg.parameters.gameDuration;
        }

        // Countdown timer
        this.secondAccumulator += delta;
        if (this.secondAccumulator >= 1000) {
          this.secondAccumulator -= 1000;
          this.timeRemaining = Math.max(0, this.timeRemaining - 1);
          if (this.timeRemaining === 0) {
            this.triggerGameOver();
            return;
          }
        }

        this.updatePlayerMovement(time);
        this.updateGenreSpawners(time);
        this.cleanupOffscreen();

        if (time - this.lastTelemetryAt >= 180) {
          this.lastTelemetryAt = time;
          this.emitTelemetrySnapshot(false);
        }
      }

      private drawAnimatedBackdrop(delta: number) {
        const cfg = configRef.current;
        const g = this.bgGraphics;
        g.clear();
        const accent = Phaser.Display.Color.HexStringToColor(cfg.assets.accentColor).color;

        const dt = delta / 1000;
        const moveFactor = playStateRef.current === 'PLAYING' ? 1 : 0.25;
        const bgStyle = cfg.assets.backgroundStyle;

        if (bgStyle === 'grid-horizon' || (this.activeGenre === 'endless-runner' && bgStyle === 'starfield')) {
          g.lineStyle(1, accent, 0.16);
          for (let y = 240; y < LOGICAL_H; y += 32) {
            g.lineBetween(0, y, LOGICAL_W, y);
          }
          const offset = (this.time.now * 0.14 * moveFactor) % 48;
          for (let x = -offset; x < LOGICAL_W; x += 48) {
            g.lineBetween(x, 240, x - 90, LOGICAL_H);
          }
        } else if (bgStyle === 'twilight-peaks') {
          g.fillStyle(accent, 0.08);
          g.fillTriangle(0, LOGICAL_H, 160, 250, 340, LOGICAL_H);
          g.fillTriangle(240, LOGICAL_H, 460, 210, 680, LOGICAL_H);
          g.fillTriangle(540, LOGICAL_H, 720, 270, LOGICAL_W, LOGICAL_H);
        } else if (bgStyle === 'vault-stones') {
          g.lineStyle(1, accent, 0.12);
          for (let x = 0; x < LOGICAL_W; x += 56) {
            g.lineBetween(x, 0, x, LOGICAL_H);
          }
          for (let y = 0; y < LOGICAL_H; y += 56) {
            g.lineBetween(0, y, LOGICAL_W, y);
          }
        } else if (bgStyle === 'minimal-dots') {
          g.fillStyle(accent, 0.16);
          for (let x = 32; x < LOGICAL_W; x += 48) {
            for (let y = 32; y < LOGICAL_H; y += 48) {
              g.fillCircle(x, y, 1.5);
            }
          }
        } else {
          g.lineStyle(1, accent, 0.07);
          for (let x = 0; x < LOGICAL_W; x += 64) {
            g.lineBetween(x, 0, x, LOGICAL_H);
          }
          for (let y = 0; y < LOGICAL_H; y += 64) {
            g.lineBetween(0, y, LOGICAL_W, y);
          }
        }

        if (bgStyle !== 'minimal-dots') {
          for (const s of this.bgStars) {
            if (this.activeGenre === 'endless-runner') {
              s.x -= s.speed * dt * moveFactor * 1.4;
              if (s.x < 0) s.x = LOGICAL_W;
            } else {
              s.y += s.speed * dt * moveFactor;
              if (s.y > LOGICAL_H) {
                s.y = 0;
                s.x = Phaser.Math.Between(0, LOGICAL_W);
              }
            }
            g.fillStyle(0xe2e8f0, s.alpha);
            g.fillCircle(s.x, s.y, s.size);
          }
        }
      }

      private updatePlayerMovement(time: number) {
        if (!this.player?.body) return;
        const speed = configRef.current.parameters.playerSpeed;
        const left = this.cursors?.left.isDown || this.wasd?.A.isDown;
        const right = this.cursors?.right.isDown || this.wasd?.D.isDown;
        const up = this.cursors?.up.isDown || this.wasd?.W.isDown;
        const down = this.cursors?.down.isDown || this.wasd?.S.isDown;
        const space = this.cursors?.space.isDown || this.wasd?.SPACE.isDown;
        const shift = this.wasd?.SHIFT.isDown;

        if (this.activeGenre === 'space-shooter') {
          let vx = 0;
          let vy = 0;
          if (left) vx -= speed;
          if (right) vx += speed;
          if (up) vy -= speed;
          if (down) vy += speed;
          this.player.setVelocity(vx, vy);

          const fireDelay = Math.max(150, 320 - configRef.current.parameters.difficulty * 12);
          if ((space || autoFireRef.current) && time - this.lastShotAt > fireDelay) {
            this.lastShotAt = time;
            const laser = this.lasers.create(this.player.x, this.player.y - 24, 'gf-laser') as Phaser.Physics.Arcade.Sprite | null;
            if (laser) {
              laser.setVelocityY(-490);
              soundFx.playShoot();
            }
          }
        } else if (this.activeGenre === 'platformer') {
          let vx = 0;
          if (left) vx -= speed;
          if (right) vx += speed;
          this.player.setVelocityX(vx);

          const body = this.player.body as Phaser.Physics.Arcade.Body;
          if (body.blocked.down) {
            this.jumpsUsed = 0;
          }
          const jumpPressed =
            Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
            Phaser.Input.Keyboard.JustDown(this.wasd.W) ||
            Phaser.Input.Keyboard.JustDown(this.wasd.SPACE);
          if (jumpPressed && this.jumpsUsed < 2) {
            this.player.setVelocityY(-440);
            this.jumpsUsed += 1;
            soundFx.playJump();
          }
        } else if (this.activeGenre === 'endless-runner') {
          this.player.setVelocityX(0);
          const body = this.player.body as Phaser.Physics.Arcade.Body;
          if (body.blocked.down) this.jumpsUsed = 0;

          const jumpPressed =
            Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
            Phaser.Input.Keyboard.JustDown(this.wasd.W) ||
            Phaser.Input.Keyboard.JustDown(this.wasd.SPACE);
          if (jumpPressed && this.jumpsUsed < 2) {
            this.player.setVelocityY(-470);
            this.jumpsUsed += 1;
            soundFx.playJump();
          }
          if (down && !body.blocked.down) {
            this.player.setVelocityY(520);
          }
        } else {
          // treasure-collector
          const dashMult = shift && time > this.dashCooldownUntil ? 1.85 : 1;
          if (dashMult > 1) {
            this.dashCooldownUntil = time + 1200;
          }
          let vx = 0;
          let vy = 0;
          if (left) vx -= speed * dashMult;
          if (right) vx += speed * dashMult;
          if (up) vy -= speed * dashMult;
          if (down) vy += speed * dashMult;
          this.player.setVelocity(vx, vy);
        }
      }

      private updateGenreSpawners(time: number) {
        const params = configRef.current.parameters;
        const spawnFactor = Math.max(0.35, 1.45 - params.spawnRate * 0.11);

        if (this.activeGenre === 'space-shooter') {
          const enemyInterval = 1350 * spawnFactor;
          const obstacleInterval = 1650 * spawnFactor;
          const coinInterval = 1450 * Math.max(0.55, 1.2 - params.spawnRate * 0.04);

          if (time - this.lastEnemySpawnAt > enemyInterval) {
            this.lastEnemySpawnAt = time;
            const enemy = this.enemies.create(
              Phaser.Math.Between(36, LOGICAL_W - 36),
              -24,
              'gf-enemy'
            ) as Phaser.Physics.Arcade.Sprite;
            enemy.setVelocity(
              Phaser.Math.Between(-55, 55),
              params.enemySpeed * Phaser.Math.FloatBetween(0.85, 1.18)
            );
          }

          if (time - this.lastObstacleSpawnAt > obstacleInterval) {
            this.lastObstacleSpawnAt = time;
            const obs = this.obstacles.create(
              Phaser.Math.Between(36, LOGICAL_W - 36),
              -28,
              'gf-obstacle'
            ) as Phaser.Physics.Arcade.Sprite;
            obs.setVelocityY(params.enemySpeed * 0.8);
            obs.setAngularVelocity(Phaser.Math.Between(-90, 90));
          }

          if (time - this.lastCoinSpawnAt > coinInterval) {
            this.lastCoinSpawnAt = time;
            const coin = this.collectibles.create(
              Phaser.Math.Between(40, LOGICAL_W - 40),
              -20,
              'gf-collectible'
            ) as Phaser.Physics.Arcade.Sprite;
            coin.setVelocityY(125);
          }
        } else if (this.activeGenre === 'endless-runner') {
          const obsInterval = 1500 * spawnFactor;
          const coinInterval = 1200;
          const scrollSpd = params.enemySpeed * 1.25;

          if (time - this.lastObstacleSpawnAt > obsInterval) {
            this.lastObstacleSpawnAt = time;
            const isDrone = Phaser.Math.Between(0, 3) === 0;
            if (isDrone) {
              const drone = this.enemies.create(
                LOGICAL_W + 30,
                LOGICAL_H - 135,
                'gf-enemy'
              ) as Phaser.Physics.Arcade.Sprite;
              (drone.body as Phaser.Physics.Arcade.Body).allowGravity = false;
              drone.setVelocityX(-scrollSpd * 1.15);
            } else {
              const gate = this.obstacles.create(
                LOGICAL_W + 30,
                LOGICAL_H - 66,
                'gf-obstacle'
              ) as Phaser.Physics.Arcade.Sprite;
              (gate.body as Phaser.Physics.Arcade.Body).allowGravity = false;
              gate.setVelocityX(-scrollSpd);
            }
          }

          if (time - this.lastCoinSpawnAt > coinInterval) {
            this.lastCoinSpawnAt = time;
            const coin = this.collectibles.create(
              LOGICAL_W + 24,
              Phaser.Math.Between(LOGICAL_H - 190, LOGICAL_H - 72),
              'gf-collectible'
            ) as Phaser.Physics.Arcade.Sprite;
            (coin.body as Phaser.Physics.Arcade.Body).allowGravity = false;
            coin.setVelocityX(-scrollSpd * 0.9);
          }
        } else if (this.activeGenre === 'treasure-collector') {
          if (this.collectibles.countActive(true) < 5 && time - this.lastCoinSpawnAt > 750) {
            this.lastCoinSpawnAt = time;
            this.spawnVaultCollectible();
          }
          // Sync guardian orb velocity with live enemySpeed slider
          this.enemies.getChildren().forEach((obj) => {
            const sprite = obj as Phaser.Physics.Arcade.Sprite;
            const body = sprite.body as Phaser.Physics.Arcade.Body;
            if (body) {
              const currentMag = Math.hypot(body.velocity.x, body.velocity.y) || 1;
              const targetMag = params.enemySpeed;
              body.velocity.x = (body.velocity.x / currentMag) * targetMag;
              body.velocity.y = (body.velocity.y / currentMag) * targetMag;
            }
          });
        }
      }

      private cleanupOffscreen() {
        const cleanGroup = (grp: Phaser.Physics.Arcade.Group) => {
          grp.getChildren().forEach((obj) => {
            const s = obj as Phaser.Physics.Arcade.Sprite;
            if (s.y > LOGICAL_H + 60 || s.y < -80 || s.x < -80 || s.x > LOGICAL_W + 80) {
              s.destroy();
            }
          });
        };
        cleanGroup(this.lasers);
        cleanGroup(this.enemies);
        cleanGroup(this.obstacles);
        cleanGroup(this.collectibles);
      }

      private emitTelemetrySnapshot(force: boolean) {
        const fps = Math.round(this.game.loop.actualFps || 60);
        const objectCount =
          1 +
          this.enemies.countActive(true) +
          this.obstacles.countActive(true) +
          this.collectibles.countActive(true) +
          this.lasers.countActive(true);

        if (!force || this.historyBuffer.length === 0) {
          this.historyBuffer = [
            ...this.historyBuffer.slice(-24),
            {
              timestamp: `${Math.max(0, configRef.current.parameters.gameDuration - this.timeRemaining)}s`,
              fps,
              objects: objectCount,
              score: this.score,
            },
          ];
        }

        const snapshot = {
          score: this.score,
          health: this.health,
          maxHealth: this.maxHealth,
          timeRemaining: this.timeRemaining,
          fps,
          objectCount,
          level: this.level,
          coinsCollected: this.coinsCollected,
          enemiesDefeated: this.enemiesDefeated,
        };
        setHud(snapshot);
        telemetryCbRef.current({
          ...snapshot,
          playState: playStateRef.current,
          history: this.historyBuffer,
        });
      }
    }

    playStateRef.current = 'READY';
    setPlayState('READY');

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: LOGICAL_W,
      height: LOGICAL_H,
      backgroundColor: configRef.current.assets.backgroundColor || '#060a17',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene: [ForgeMainScene],
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [config.id, config.genre]);

  const blurActiveControl = () => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleStart = () => {
    blurActiveControl();
    if (playState === 'GAME_OVER') {
      handleRestart();
      return;
    }
    playStateRef.current = 'PLAYING';
    setPlayState('PLAYING');
  };

  const handlePauseResume = () => {
    blurActiveControl();
    if (playState === 'PLAYING') {
      playStateRef.current = 'PAUSED';
      setPlayState('PAUSED');
    } else if (playState === 'PAUSED') {
      playStateRef.current = 'PLAYING';
      setPlayState('PLAYING');
    }
  };

  const handleRestart = () => {
    blurActiveControl();
    restartTriggerRef.current += 1;
    playStateRef.current = 'PLAYING';
    setPlayState('PLAYING');
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0B101E] overflow-hidden">
      {/* Top Preview Bar & Live HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800/80 bg-[#0E1426]">
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-400">SCORE </span>
            <span className="text-cyan-300 font-semibold text-sm">{hud.score}</span>
          </div>
          <div>
            <span className="text-slate-400">HP </span>
            <span className="text-emerald-400 font-semibold text-sm">
              {hud.health}/{hud.maxHealth}
            </span>
          </div>
          <div>
            <span className="text-slate-400">TIME </span>
            <span className="text-amber-300 font-semibold text-sm">{hud.timeRemaining}s</span>
          </div>
          {config.genre === 'platformer' && (
            <div>
              <span className="text-slate-400">LVL </span>
              <span className="text-violet-300 font-semibold text-sm">{hud.level}</span>
            </div>
          )}
          <div className="hidden sm:block">
            <span className="text-slate-400">FPS </span>
            <span className="text-slate-200">{hud.fps}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {config.genre === 'space-shooter' && (
            <button
              type="button"
              onClick={() => setAutoFire((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoFire
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800/70 text-slate-300 border border-slate-700'
              }`}
              title="Toggle continuous plasma fire"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{autoFire ? 'Auto-Fire On' : 'Manual Fire'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700/80 bg-slate-800/60 text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {playState === 'READY' && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Game</span>
            </button>
          )}

          {(playState === 'PLAYING' || playState === 'PAUSED') && (
            <button
              type="button"
              onClick={handlePauseResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 hover:border-cyan-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {playState === 'PLAYING' ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Resume</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Phaser Viewport Container */}
      <div className="relative w-full aspect-[5/3] bg-[#060913] flex items-center justify-center overflow-hidden">
        <div ref={containerRef} className="w-full h-full" />

        {/* Ready Overlay */}
        {playState === 'READY' && (
          <div className="absolute inset-0 bg-[#060913]/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-md space-y-4">
              <div className="text-xs font-medium text-cyan-300 tracking-wide">
                {config.artStyle} · {config.difficultyLabel.toUpperCase()} PRESET
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">{config.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{config.rules.objective}</p>
              <div className="text-xs text-slate-400 bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
                {config.rules.controlsHint}
              </div>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Start Prototype</span>
              </button>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {playState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#060913]/70 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-white">Game Paused</h3>
              <p className="text-sm text-slate-300">
                Adjust parameter sliders below and resume immediately.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePauseResume}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {playState === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#060913]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-sm w-full rounded-xl border border-slate-800 bg-[#0E1528] p-6 space-y-4">
              <div className="text-xs font-medium text-violet-300">
                {hud.health <= 0 ? 'SHIELD DEPLETED' : 'TIME COMPLETE'}
              </div>
              <h3 className="text-2xl font-bold text-white">Run Summary</h3>
              <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800 text-center">
                <div>
                  <div className="text-xs text-slate-400">Score</div>
                  <div className="text-lg font-mono font-semibold text-cyan-300">{hud.score}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Collected</div>
                  <div className="text-lg font-mono font-semibold text-amber-300">
                    {hud.coinsCollected}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Defeated</div>
                  <div className="text-lg font-mono font-semibold text-rose-300">
                    {hud.enemiesDefeated}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Hint Footer */}
      <div className="px-4 py-2.5 bg-[#090E1B] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>{config.rules.controlsHint}</span>
        <span className="font-mono text-slate-500">
          {hud.objectCount} active entities · Phaser 3 Arcade Physics
        </span>
      </div>
    </div>
  );
};
