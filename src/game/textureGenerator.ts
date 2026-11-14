import Phaser from 'phaser';
import type { ArtStyle, AssetCustomization } from '../types/game';

function hexToNumber(hex: string, fallback = 0x22d3ee): number {
  const cleaned = hex.replace('#', '');
  const parsed = Number.parseInt(cleaned, 16);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function drawStyledPolygon(
  g: Phaser.GameObjects.Graphics,
  points: { x: number; y: number }[],
  fillColor: number,
  theme: ArtStyle,
  accentColor: number
) {
  const vecs = points.map((p) => new Phaser.Math.Vector2(p.x, p.y));
  if (theme === 'Neon Sci-Fi') {
    g.fillStyle(fillColor, 0.25);
    g.fillPoints(vecs, true);
    g.lineStyle(2.5, fillColor, 1);
    g.strokePoints(vecs, true);
    g.lineStyle(1, accentColor, 0.7);
    g.strokePoints(vecs, true);
  } else if (theme === 'Cartoon') {
    g.fillStyle(fillColor, 1);
    g.fillPoints(vecs, true);
    g.lineStyle(3, 0x0f172a, 1);
    g.strokePoints(vecs, true);
  } else if (theme === 'Minimalist') {
    g.fillStyle(fillColor, 0.95);
    g.fillPoints(vecs, true);
  } else if (theme === 'Retro Arcade') {
    g.fillStyle(0x060a17, 1);
    g.fillPoints(vecs, true);
    g.lineStyle(2.5, fillColor, 1);
    g.strokePoints(vecs, true);
  } else {
    // Pixel Art stepped look
    g.fillStyle(fillColor, 1);
    g.fillPoints(vecs, true);
    g.lineStyle(2, 0xffffff, 0.35);
    g.strokePoints(vecs, true);
  }
}

function registerSvgTexture(
  scene: Phaser.Scene,
  key: string,
  svgMarkup: string,
  size = 48
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        if (scene.textures.exists(key)) {
          scene.textures.remove(key);
        }
        const canvasTex = scene.textures.createCanvas(key, size, size);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0, size, size);
          canvasTex.refresh();
        }
        URL.revokeObjectURL(url);
        resolve(true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    } catch {
      resolve(false);
    }
  });
}

export async function generateGameTextures(scene: Phaser.Scene, assets: AssetCustomization) {
  const textureKeys = ['gf-player', 'gf-enemy', 'gf-obstacle', 'gf-collectible', 'gf-laser', 'gf-particle'];
  for (const k of textureKeys) {
    if (scene.textures.exists(k)) {
      scene.textures.remove(k);
    }
  }

  const playerCol = hexToNumber(assets.playerColor, 0x22d3ee);
  const enemyCol = hexToNumber(assets.enemyColor, 0xf43f5e);
  const obstacleCol = hexToNumber(assets.obstacleColor, 0x64748b);
  const collectCol = hexToNumber(assets.collectibleColor, 0xfbbf24);
  const accentCol = hexToNumber(assets.accentColor, 0x8b5cf6);

  // 1. Player texture
  const playerSvgOk = assets.customSvg?.player
    ? await registerSvgTexture(scene, 'gf-player', assets.customSvg.player, 48)
    : false;

  if (!playerSvgOk) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    if (assets.playerShape === 'starfighter' || assets.playerShape === 'interceptor') {
      drawStyledPolygon(
        g,
        [
          { x: 24, y: 4 },
          { x: 42, y: 38 },
          { x: 28, y: 32 },
          { x: 24, y: 42 },
          { x: 20, y: 32 },
          { x: 6, y: 38 },
        ],
        playerCol,
        assets.theme,
        accentCol
      );
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(24, 21, 4);
    } else if (assets.playerShape === 'knight') {
      g.fillStyle(playerCol, 1);
      g.fillRoundedRect(12, 14, 24, 28, assets.theme === 'Pixel Art' ? 0 : 6);
      g.fillStyle(accentCol, 1);
      g.fillRoundedRect(14, 6, 20, 12, assets.theme === 'Pixel Art' ? 0 : 4);
      g.fillStyle(0xffffff, 0.9);
      g.fillRect(24, 10, 8, 4);
    } else if (assets.playerShape === 'runner') {
      drawStyledPolygon(
        g,
        [
          { x: 16, y: 8 },
          { x: 34, y: 14 },
          { x: 30, y: 32 },
          { x: 38, y: 44 },
          { x: 22, y: 38 },
          { x: 10, y: 44 },
          { x: 14, y: 24 },
        ],
        playerCol,
        assets.theme,
        accentCol
      );
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(26, 13, 4);
    } else {
      // explorer
      g.fillStyle(playerCol, 1);
      g.fillCircle(24, 24, 16);
      g.lineStyle(3, accentCol, 1);
      g.strokeCircle(24, 24, 16);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(29, 20, 3.5);
    }
    g.generateTexture('gf-player', 48, 48);
    g.destroy();
  }

  // 2. Enemy texture
  const enemySvgOk = assets.customSvg?.enemy
    ? await registerSvgTexture(scene, 'gf-enemy', assets.customSvg.enemy, 44)
    : false;

  if (!enemySvgOk) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    if (assets.enemyShape === 'ufo') {
      drawStyledPolygon(
        g,
        [
          { x: 22, y: 6 },
          { x: 38, y: 20 },
          { x: 22, y: 38 },
          { x: 6, y: 20 },
        ],
        enemyCol,
        assets.theme,
        0xffffff
      );
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(22, 20, 5);
    } else if (assets.enemyShape === 'sentinel' || assets.enemyShape === 'drone') {
      g.fillStyle(enemyCol, 1);
      g.fillRoundedRect(8, 10, 28, 24, assets.theme === 'Pixel Art' ? 0 : 6);
      g.lineStyle(2, 0xffffff, 0.7);
      g.strokeRoundedRect(8, 10, 28, 24, assets.theme === 'Pixel Art' ? 0 : 6);
      g.fillStyle(0x0f172a, 1);
      g.fillRect(13, 18, 18, 8);
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(22, 22, 3);
    } else {
      g.fillStyle(enemyCol, 0.9);
      g.fillCircle(22, 22, 15);
      g.lineStyle(2.5, 0xffffff, 0.75);
      g.strokeCircle(22, 22, 15);
      g.fillStyle(0x0f172a, 1);
      g.fillCircle(22, 22, 6);
    }
    g.generateTexture('gf-enemy', 44, 44);
    g.destroy();
  }

  // 3. Obstacle texture
  const obsSvgOk = assets.customSvg?.obstacle
    ? await registerSvgTexture(scene, 'gf-obstacle', assets.customSvg.obstacle, 48)
    : false;

  if (!obsSvgOk) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    if (assets.obstacleShape === 'asteroid') {
      drawStyledPolygon(
        g,
        [
          { x: 14, y: 6 },
          { x: 34, y: 8 },
          { x: 43, y: 22 },
          { x: 36, y: 39 },
          { x: 18, y: 43 },
          { x: 6, y: 29 },
          { x: 8, y: 14 },
        ],
        obstacleCol,
        assets.theme,
        0x94a3b8
      );
      g.fillStyle(0x0f172a, 0.35);
      g.fillCircle(19, 20, 4);
      g.fillCircle(30, 30, 5);
    } else if (assets.obstacleShape === 'spike') {
      drawStyledPolygon(
        g,
        [
          { x: 24, y: 4 },
          { x: 42, y: 42 },
          { x: 6, y: 42 },
        ],
        obstacleCol,
        assets.theme,
        0xf43f5e
      );
    } else if (assets.obstacleShape === 'laser-gate') {
      g.fillStyle(obstacleCol, 1);
      g.fillRect(16, 4, 16, 40);
      g.fillStyle(0xf97316, 0.95);
      g.fillRect(20, 8, 8, 32);
    } else {
      g.fillStyle(obstacleCol, 1);
      g.fillRoundedRect(6, 6, 36, 36, assets.theme === 'Pixel Art' ? 0 : 6);
      g.lineStyle(2, 0xffffff, 0.3);
      g.strokeRoundedRect(6, 6, 36, 36, assets.theme === 'Pixel Art' ? 0 : 6);
    }
    g.generateTexture('gf-obstacle', 48, 48);
    g.destroy();
  }

  // 4. Collectible texture
  const colSvgOk = assets.customSvg?.collectible
    ? await registerSvgTexture(scene, 'gf-collectible', assets.customSvg.collectible, 32)
    : false;

  if (!colSvgOk) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    if (assets.collectibleShape === 'crystal' || assets.collectibleShape === 'relic') {
      drawStyledPolygon(
        g,
        [
          { x: 16, y: 2 },
          { x: 28, y: 16 },
          { x: 16, y: 30 },
          { x: 4, y: 16 },
        ],
        collectCol,
        assets.theme,
        0xffffff
      );
    } else {
      g.fillStyle(collectCol, 1);
      g.fillCircle(16, 16, 12);
      g.lineStyle(2.5, 0xffffff, 0.8);
      g.strokeCircle(16, 16, 12);
      g.fillStyle(0xffffff, 0.45);
      g.fillCircle(12, 12, 3.5);
    }
    g.generateTexture('gf-collectible', 32, 32);
    g.destroy();
  }

  // 5. Laser bolt & particle
  const lg = scene.make.graphics({ x: 0, y: 0 });
  lg.fillStyle(playerCol, 1);
  lg.fillRoundedRect(2, 0, 6, 18, 3);
  lg.fillStyle(0xffffff, 0.95);
  lg.fillRoundedRect(3.5, 2, 3, 12, 2);
  lg.generateTexture('gf-laser', 10, 18);
  lg.destroy();

  const pg = scene.make.graphics({ x: 0, y: 0 });
  pg.fillStyle(0xffffff, 1);
  pg.fillCircle(4, 4, 4);
  pg.generateTexture('gf-particle', 8, 8);
  pg.destroy();
}
