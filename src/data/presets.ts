import type {
  AppSettings,
  ArtStyle,
  AssetCustomization,
  BalanceSuggestion,
  DifficultyLevel,
  FeaturedTemplate,
  GameConfig,
  GameGenre,
  GameParameters,
  InteractionCategory,
  KeyboardBinding,
  LibraryGameEntry,
} from '../types/game';
import thumbSpaceShooter from '../assets/images/template_space_shooter_1794660131093.jpg';
import thumbPlatformer from '../assets/images/template_platformer_1794660130549.jpg';
import thumbEndlessRunner from '../assets/images/template_endless_runner_1794660130103.jpg';
import thumbAdventure from '../assets/images/template_treasure_collector_1794660131329.jpg';
import thumbSnake from '../assets/images/thumb_snake_neon_1795525523157.jpg';
import thumbRacing from '../assets/images/thumb_racing_turbo_1795525523523.jpg';
import thumbBubbleShooter from '../assets/images/thumb_bubble_shooter_1795525523548.jpg';
import thumbMatchThree from '../assets/images/thumb_match_three_1795525524486.jpg';
import thumbIdleClicker from '../assets/images/thumb_idle_clicker_1795525525448.jpg';
import thumbJigsawPuzzle from '../assets/images/thumb_jigsaw_puzzle_1795525525479.jpg';
import thumbMemoryMatch from '../assets/images/thumb_memory_match_1795525525419.jpg';
import thumbColorSorting from '../assets/images/thumb_color_sorting_1795525527293.jpg';

export const COMMAND_BASED_GENRES: GameGenre[] = [
  'space-shooter',
  'platformer',
  'endless-runner',
  'snake',
  'racing',
  'adventure',
  'treasure-collector',
];

export const NO_COMMAND_GENRES: GameGenre[] = [
  'bubble-shooter',
  'match-3',
  'idle-clicker',
  'jigsaw-puzzle',
  'memory-match',
  'color-sorting',
];

export const ALL_VALID_GENRES: GameGenre[] = [
  ...COMMAND_BASED_GENRES,
  ...NO_COMMAND_GENRES,
];

export function getInteractionCategory(
  genre: GameGenre,
  explicit?: InteractionCategory
): InteractionCategory {
  if (explicit === 'command-based' || explicit === 'no-command') {
    return explicit;
  }
  return NO_COMMAND_GENRES.includes(genre) ? 'no-command' : 'command-based';
}

export function isCommandBasedGenre(genre: GameGenre): boolean {
  return !NO_COMMAND_GENRES.includes(genre);
}

export const EXAMPLE_PROMPTS: {
  label: string;
  category: InteractionCategory;
  genre: GameGenre;
  prompt: string;
}[] = [
  {
    label: 'Space Shooter',
    category: 'command-based',
    genre: 'space-shooter',
    prompt: 'Create a space shooter with asteroids and coins.',
  },
  {
    label: 'Neon Snake',
    category: 'command-based',
    genre: 'snake',
    prompt: 'Create a neon snake arcade game where eating energy orbs grows the serpent.',
  },
  {
    label: 'Turbo Racing',
    category: 'command-based',
    genre: 'racing',
    prompt: 'Create a futuristic top-down highway racing game with rival cars and nitro coins.',
  },
  {
    label: 'Bubble Shooter',
    category: 'no-command',
    genre: 'bubble-shooter',
    prompt: 'Create a mouse-controlled neon bubble shooter puzzle with bouncing shots.',
  },
  {
    label: 'Match-3 Gems',
    category: 'no-command',
    genre: 'match-3',
    prompt: 'Create a click-to-swap match-3 cosmic crystal puzzle with cascading combos.',
  },
  {
    label: 'Idle Reactor',
    category: 'no-command',
    genre: 'idle-clicker',
    prompt: 'Create an idle clicker game where players charge a quantum core and buy drones.',
  },
];

export const ART_STYLES: ArtStyle[] = [
  'Neon Sci-Fi',
  'Pixel Art',
  'Cartoon',
  'Minimalist',
  'Retro Arcade',
];

export interface ColorPaletteOption {
  name: string;
  playerColor: string;
  enemyColor: string;
  obstacleColor: string;
  collectibleColor: string;
  backgroundColor: string;
  accentColor: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    name: 'Electric Cyan & Violet',
    playerColor: '#22d3ee',
    enemyColor: '#f43f5e',
    obstacleColor: '#64748b',
    collectibleColor: '#fbbf24',
    backgroundColor: '#060a17',
    accentColor: '#8b5cf6',
  },
  {
    name: 'Retro Phosphor',
    playerColor: '#34d399',
    enemyColor: '#fb7185',
    obstacleColor: '#a78bfa',
    collectibleColor: '#fde047',
    backgroundColor: '#081214',
    accentColor: '#10b981',
  },
  {
    name: 'Solar Flare',
    playerColor: '#38bdf8',
    enemyColor: '#ef4444',
    obstacleColor: '#94a3b8',
    collectibleColor: '#f59e0b',
    backgroundColor: '#0f0c1d',
    accentColor: '#f97316',
  },
  {
    name: 'Cobalt Arcade',
    playerColor: '#60a5fa',
    enemyColor: '#ec4899',
    obstacleColor: '#475569',
    collectibleColor: '#facc15',
    backgroundColor: '#050814',
    accentColor: '#a855f7',
  },
  {
    name: 'Monochrome Mint',
    playerColor: '#e2e8f0',
    enemyColor: '#f87171',
    obstacleColor: '#64748b',
    collectibleColor: '#2dd4bf',
    backgroundColor: '#0a0f1c',
    accentColor: '#2dd4bf',
  },
];

export const DIFFICULTY_PRESETS: Record<DifficultyLevel, GameParameters> = {
  easy: {
    playerSpeed: 290,
    enemySpeed: 130,
    gravity: 650,
    difficulty: 3,
    spawnRate: 3,
    playerHealth: 6,
    gameDuration: 60,
  },
  medium: {
    playerSpeed: 260,
    enemySpeed: 195,
    gravity: 780,
    difficulty: 5,
    spawnRate: 5,
    playerHealth: 4,
    gameDuration: 60,
  },
  hard: {
    playerSpeed: 245,
    enemySpeed: 280,
    gravity: 920,
    difficulty: 8,
    spawnRate: 8,
    playerHealth: 3,
    gameDuration: 75,
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark-navy',
  defaultGenre: 'space-shooter',
  defaultDifficulty: 'medium',
  defaultDuration: 60,
  preferDemoMode: false,
  soundEnabled: true,
};

export function getGenreLabel(genre: GameGenre): string {
  switch (genre) {
    case 'space-shooter':
      return 'Space Shooter';
    case 'platformer':
      return '2D Platformer';
    case 'endless-runner':
      return 'Endless Runner';
    case 'snake':
      return 'Snake Game';
    case 'racing':
      return 'Racing Game';
    case 'adventure':
      return 'Adventure Game';
    case 'treasure-collector':
      return 'Adventure Game';
    case 'bubble-shooter':
      return 'Bubble Shooter';
    case 'match-3':
      return 'Match-3 Puzzle';
    case 'idle-clicker':
      return 'Idle Clicker';
    case 'jigsaw-puzzle':
      return 'Jigsaw Puzzle';
    case 'memory-match':
      return 'Memory Match';
    case 'color-sorting':
      return 'Color Sorting';
  }
}

export function getKeyboardBindingsForGenre(genre: GameGenre): KeyboardBinding[] | undefined {
  switch (genre) {
    case 'space-shooter':
      return [
        { keys: 'W A S D / Arrows', action: 'Fly starfighter in 4 directions' },
        { keys: 'Spacebar', action: 'Fire plasma cannons (or toggle Auto-Fire)' },
      ];
    case 'platformer':
      return [
        { keys: 'A D / Left Right', action: 'Run across floating platforms' },
        { keys: 'W / Up / Spacebar', action: 'Jump & Double-Jump' },
      ];
    case 'endless-runner':
      return [
        { keys: 'W / Up / Spacebar', action: 'Jump & Double-Jump over barriers' },
        { keys: 'S / Down Arrow', action: 'Fast-drop back to track' },
      ];
    case 'snake':
      return [
        { keys: 'W A S D / Arrows', action: 'Steer serpent North, South, East, or West' },
      ];
    case 'racing':
      return [
        { keys: 'A D / Left Right', action: 'Steer hypercar across highway lanes' },
        { keys: 'W S / Up Down', action: 'Accelerate throttle or brake' },
      ];
    case 'adventure':
    case 'treasure-collector':
      return [
        { keys: 'W A S D / Arrows', action: 'Explore chamber in 8 directions' },
        { keys: 'Shift', action: 'Quick-dash burst' },
        { keys: 'Spacebar / E', action: 'Shockwave pulse to stun nearby guardians' },
      ];
    default:
      return undefined;
  }
}

export function defaultAssetsForStyle(artStyle: ArtStyle, genre: GameGenre): AssetCustomization {
  const palette =
    artStyle === 'Retro Arcade'
      ? COLOR_PALETTES[1]
      : artStyle === 'Cartoon'
        ? COLOR_PALETTES[2]
        : artStyle === 'Minimalist'
          ? COLOR_PALETTES[4]
          : artStyle === 'Pixel Art'
            ? COLOR_PALETTES[3]
            : COLOR_PALETTES[0];

  const defaultShape: Pick<
    AssetCustomization,
    'playerShape' | 'enemyShape' | 'obstacleShape' | 'collectibleShape' | 'backgroundStyle'
  > =
    genre === 'platformer'
      ? {
          playerShape: 'knight',
          enemyShape: 'sentinel',
          obstacleShape: 'spike',
          collectibleShape: 'crystal',
          backgroundStyle: 'twilight-peaks',
        }
      : genre === 'endless-runner'
        ? {
            playerShape: 'runner',
            enemyShape: 'drone',
            obstacleShape: 'laser-gate',
            collectibleShape: 'energy-orb',
            backgroundStyle: 'grid-horizon',
          }
        : genre === 'adventure' || genre === 'treasure-collector'
          ? {
              playerShape: 'explorer',
              enemyShape: 'orb',
              obstacleShape: 'pillar',
              collectibleShape: 'relic',
              backgroundStyle: 'vault-stones',
            }
          : genre === 'racing'
            ? {
                playerShape: 'interceptor',
                enemyShape: 'drone',
                obstacleShape: 'crate',
                collectibleShape: 'coin',
                backgroundStyle: 'grid-horizon',
              }
            : genre === 'snake'
              ? {
                  playerShape: 'explorer',
                  enemyShape: 'orb',
                  obstacleShape: 'crate',
                  collectibleShape: 'energy-orb',
                  backgroundStyle: 'vault-stones',
                }
              : {
                  playerShape: 'starfighter',
                  enemyShape: 'ufo',
                  obstacleShape: 'asteroid',
                  collectibleShape: 'coin',
                  backgroundStyle: 'starfield',
                };

  return {
    theme: artStyle,
    paletteName: palette.name,
    playerColor: palette.playerColor,
    enemyColor: palette.enemyColor,
    obstacleColor: palette.obstacleColor,
    collectibleColor: palette.collectibleColor,
    backgroundColor: palette.backgroundColor,
    accentColor: palette.accentColor,
    ...defaultShape,
    customSvg: {},
  };
}

export const GAME_LIBRARY: LibraryGameEntry[] = [
  // ================= CATEGORY A: COMMAND-BASED GAMES =================
  {
    id: 'lib-space-shooter',
    title: 'Nebula Vanguard',
    shortDescription: 'Arcade starfighter combat through dense asteroid belts, enemy scouts, and coin streams.',
    category: 'command-based',
    genre: 'space-shooter',
    difficulty: 'medium',
    artStyle: 'Neon Sci-Fi',
    thumbnailUrl: thumbSpaceShooter,
    interactionSummary: 'WASD / Arrows + Spacebar',
    keyboardBindings: getKeyboardBindingsForGenre('space-shooter'),
    config: {
      id: 'lib-space-shooter',
      title: 'Nebula Vanguard',
      tagline: 'Dodge drifting asteroid fields, intercept alien scouts, and harvest orbital coins.',
      prompt: 'Create a space shooter with asteroids and coins.',
      genre: 'space-shooter',
      interactionType: 'command-based',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 420,
      createdAt: '2026-11-14T00:00:00.000Z',
      thumbnailUrl: thumbSpaceShooter,
      keyboardBindings: getKeyboardBindingsForGenre('space-shooter'),
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 0,
        playerSpeed: 290,
        enemySpeed: 185,
        spawnRate: 5,
        playerHealth: 5,
        gameDuration: 60,
      },
      assets: defaultAssetsForStyle('Neon Sci-Fi', 'space-shooter'),
      rules: {
        objective: 'Survive the sector timer while collecting orbital coins and blasting hostile scouts.',
        controlsHint: 'WASD / Arrow Keys to fly · Spacebar or Auto-Fire to shoot plasma bolts',
        winCondition: 'Achieve the highest score before the sector countdown ends.',
        hazardSummary: 'Asteroids and enemy interceptors deduct 1 shield unit on impact.',
        pointsPerCollectible: 25,
        pointsPerEnemy: 50,
      },
      entities: {
        playerName: 'Vanguard Fighter',
        enemyName: 'Crimson Scout',
        obstacleName: 'Drift Asteroid',
        collectibleName: 'Stellar Coin',
      },
      balanceNotes: [
        'Player speed (290) comfortably outpaces scout ships (185) for clean evasion arcs.',
        'Gravity is 0 for omnidirectional zero-G space maneuvering.',
      ],
    },
  },
  {
    id: 'lib-platformer',
    title: 'Prism Knight',
    shortDescription: 'Multi-level floating citadel platformer with patrolling sentinels and shard gems.',
    category: 'command-based',
    genre: 'platformer',
    difficulty: 'medium',
    artStyle: 'Pixel Art',
    thumbnailUrl: thumbPlatformer,
    interactionSummary: 'A/D or Arrows + Spacebar Jump',
    keyboardBindings: getKeyboardBindingsForGenre('platformer'),
    config: {
      id: 'lib-platformer',
      title: 'Prism Knight',
      tagline: 'Leap across floating monoliths, gather all violet shards, and advance through citadel tiers.',
      prompt: 'Create a 2D platformer with enemies and multiple levels.',
      genre: 'platformer',
      interactionType: 'command-based',
      artStyle: 'Pixel Art',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 510,
      createdAt: '2026-11-14T00:00:00.000Z',
      thumbnailUrl: thumbPlatformer,
      keyboardBindings: getKeyboardBindingsForGenre('platformer'),
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 820,
        playerSpeed: 245,
        enemySpeed: 135,
        spawnRate: 4,
        playerHealth: 4,
        gameDuration: 75,
      },
      assets: defaultAssetsForStyle('Pixel Art', 'platformer'),
      rules: {
        objective: 'Collect all crystal shards in each stage to unlock the next citadel level.',
        controlsHint: 'A/D or Left/Right to run · W / Up / Spacebar to jump (supports double-jump)',
        winCondition: 'Clear escalating levels and maximize score before time expires.',
        hazardSummary: 'Patrolling sentinels and floor spikes damage health on contact.',
        pointsPerCollectible: 40,
        pointsPerEnemy: 75,
      },
      entities: {
        playerName: 'Prism Knight',
        enemyName: 'Citadel Sentinel',
        obstacleName: 'Crystal Spike',
        collectibleName: 'Prism Shard',
      },
      balanceNotes: [
        'Gravity at 820 pairs smoothly with double-jump momentum across multi-tier ledges.',
        'Stomping sentinels from above awards bonus points.',
      ],
    },
  },
  {
    id: 'lib-endless-runner',
    title: 'Skyline Strider',
    shortDescription: 'High-velocity cyber skyway sprint with laser hurdles, drones, and aerial energy cells.',
    category: 'command-based',
    genre: 'endless-runner',
    difficulty: 'medium',
    artStyle: 'Neon Sci-Fi',
    thumbnailUrl: thumbEndlessRunner,
    interactionSummary: 'Space / W Jump · S Fast-Drop',
    keyboardBindings: getKeyboardBindingsForGenre('endless-runner'),
    config: {
      id: 'lib-endless-runner',
      title: 'Skyline Strider',
      tagline: 'Time every leap over hyper-laser gates and weave beneath hovering pursuit drones.',
      prompt: 'Create an endless runner with obstacles.',
      genre: 'endless-runner',
      interactionType: 'command-based',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 390,
      createdAt: '2026-11-14T00:00:00.000Z',
      thumbnailUrl: thumbEndlessRunner,
      keyboardBindings: getKeyboardBindingsForGenre('endless-runner'),
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 960,
        playerSpeed: 280,
        enemySpeed: 240,
        spawnRate: 6,
        playerHealth: 3,
        gameDuration: 60,
      },
      assets: defaultAssetsForStyle('Neon Sci-Fi', 'endless-runner'),
      rules: {
        objective: 'Sprint down the orbital skyway, jump over laser gates, and collect energy cells.',
        controlsHint: 'Space / W / Up Arrow to jump · S / Down Arrow for fast drop',
        winCondition: 'Survive the full sprint duration while stacking combo energy cells.',
        hazardSummary: 'Laser barriers and pursuit drones reduce armor integrity by 1.',
        pointsPerCollectible: 30,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Cyber Strider',
        enemyName: 'Pursuit Drone',
        obstacleName: 'Laser Barrier',
        collectibleName: 'Energy Cell',
      },
      balanceNotes: [
        'Higher gravity (960) produces crisp, predictable jump arcs at fast scroll speeds.',
        'Fast-drop control helps recover quickly between tightly spaced laser barriers.',
      ],
    },
  },
  {
    id: 'lib-snake',
    title: 'Neon Serpent',
    shortDescription: 'Classic grid-based cyber snake with glowing energy orbs, bonus cores, and escalating speed.',
    category: 'command-based',
    genre: 'snake',
    difficulty: 'easy',
    artStyle: 'Retro Arcade',
    thumbnailUrl: thumbSnake,
    interactionSummary: 'WASD / Arrow Keys Steering',
    keyboardBindings: getKeyboardBindingsForGenre('snake'),
    config: {
      id: 'lib-snake',
      title: 'Neon Serpent',
      tagline: 'Guide the glowing cyber serpent across the arena grid without hitting walls or your tail.',
      prompt: 'Create a neon snake arcade game with energy orbs.',
      genre: 'snake',
      interactionType: 'command-based',
      artStyle: 'Retro Arcade',
      difficultyLabel: 'easy',
      source: 'template',
      generationTimeMs: 360,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbSnake,
      keyboardBindings: getKeyboardBindingsForGenre('snake'),
      parameters: {
        ...DIFFICULTY_PRESETS.easy,
        gravity: 0,
        playerSpeed: 240,
        enemySpeed: 120,
        spawnRate: 4,
        playerHealth: 3,
        gameDuration: 90,
      },
      assets: defaultAssetsForStyle('Retro Arcade', 'snake'),
      rules: {
        objective: 'Eat luminous energy orbs to grow your serpent tail and build high-score combos.',
        controlsHint: 'W A S D or Arrow Keys to turn North, South, East, or West',
        winCondition: 'Reach maximum length and score before the timer ends or lives run out.',
        hazardSummary: 'Colliding with arena boundaries or your own tail costs 1 integrity heart.',
        pointsPerCollectible: 30,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Cyber Serpent',
        enemyName: 'Grid Boundary',
        obstacleName: 'Tail Segment',
        collectibleName: 'Plasma Orb',
      },
      balanceNotes: [
        'Player speed slider controls the grid movement tick cadence smoothly.',
        '3 integrity hearts allow recovery on accidental wall taps by resetting to center.',
      ],
    },
  },
  {
    id: 'lib-racing',
    title: 'Apex Turbo',
    shortDescription: 'Top-down 4-lane highway racer dodging rival traffic and roadblocks for nitro coins.',
    category: 'command-based',
    genre: 'racing',
    difficulty: 'hard',
    artStyle: 'Neon Sci-Fi',
    thumbnailUrl: thumbRacing,
    interactionSummary: 'Arrows / WASD Steer & Throttle',
    keyboardBindings: getKeyboardBindingsForGenre('racing'),
    config: {
      id: 'lib-racing',
      title: 'Apex Turbo',
      tagline: 'Carve through midnight highway lanes, overtake rival hypercars, and grab nitro coins.',
      prompt: 'Create a top-down arcade racing game with rival cars and coins.',
      genre: 'racing',
      interactionType: 'command-based',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'hard',
      source: 'template',
      generationTimeMs: 410,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbRacing,
      keyboardBindings: getKeyboardBindingsForGenre('racing'),
      parameters: {
        ...DIFFICULTY_PRESETS.hard,
        gravity: 0,
        playerSpeed: 310,
        enemySpeed: 240,
        spawnRate: 6,
        playerHealth: 4,
        gameDuration: 60,
      },
      assets: defaultAssetsForStyle('Neon Sci-Fi', 'racing'),
      rules: {
        objective: 'Overtake rival traffic on the 4-lane highway and collect nitro boost coins.',
        controlsHint: 'A/D or Left/Right to steer · W/S or Up/Down to accelerate and brake',
        winCondition: 'Rack up overtake distance and coin points before the race timer expires.',
        hazardSummary: 'Rival traffic and highway cones damage chassis integrity on impact.',
        pointsPerCollectible: 35,
        pointsPerEnemy: 20,
      },
      entities: {
        playerName: 'Apex Hypercar',
        enemyName: 'Rival Racer',
        obstacleName: 'Track Barrier',
        collectibleName: 'Nitro Coin',
      },
      balanceNotes: [
        'Steering responsiveness scales directly with Player Speed.',
        'Rival traffic speed scales with Enemy Speed for dynamic overtakes.',
      ],
    },
  },
  {
    id: 'lib-adventure',
    title: 'Vault Quest',
    shortDescription: 'Top-down labyrinth expedition with stun pulses, dashing, and multi-chamber relics.',
    category: 'command-based',
    genre: 'adventure',
    difficulty: 'medium',
    artStyle: 'Retro Arcade',
    thumbnailUrl: thumbAdventure,
    interactionSummary: 'WASD Move · Shift Dash · Space Stun',
    keyboardBindings: getKeyboardBindingsForGenre('adventure'),
    config: {
      id: 'lib-adventure',
      title: 'Vault Quest',
      tagline: 'Navigate obsidian pillars, stun guardian orbs with pulse waves, and claim vault relics.',
      prompt: 'Create a top-down adventure treasure game with enemies and abilities.',
      genre: 'adventure',
      interactionType: 'command-based',
      artStyle: 'Retro Arcade',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 460,
      createdAt: '2026-11-14T00:00:00.000Z',
      thumbnailUrl: thumbAdventure,
      keyboardBindings: getKeyboardBindingsForGenre('adventure'),
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 0,
        playerSpeed: 255,
        enemySpeed: 160,
        spawnRate: 5,
        playerHealth: 4,
        gameDuration: 60,
      },
      assets: defaultAssetsForStyle('Retro Arcade', 'adventure'),
      rules: {
        objective: 'Explore vault chambers, collect every golden relic to advance chambers, and evade orbs.',
        controlsHint: 'WASD / Arrows to move · Shift to dash · Spacebar / E to stun nearby guardians',
        winCondition: 'Clear chambers and maximize relic points before the vault seals.',
        hazardSummary: 'Guardian orbs bounce off pillars and deal 1 damage unless stunned.',
        pointsPerCollectible: 50,
        pointsPerEnemy: 25,
      },
      entities: {
        playerName: 'Vault Explorer',
        enemyName: 'Guardian Orb',
        obstacleName: 'Obsidian Pillar',
        collectibleName: 'Ancient Relic',
      },
      balanceNotes: [
        'Pulse stun ability (Spacebar/E) freezes nearby orbs for tactical relic grabs.',
        'Collecting all relics in a chamber advances to the next dungeon floor.',
      ],
    },
  },

  // ================= CATEGORY B: NO-COMMAND GAMES =================
  {
    id: 'lib-bubble-shooter',
    title: 'Chroma Pop',
    shortDescription: 'Mouse-aimed neon bubble launcher with wall ricochets and cascading color pops.',
    category: 'no-command',
    genre: 'bubble-shooter',
    difficulty: 'easy',
    artStyle: 'Neon Sci-Fi',
    thumbnailUrl: thumbBubbleShooter,
    interactionSummary: 'Mouse / Touch Aim & Click to Shoot',
    config: {
      id: 'lib-bubble-shooter',
      title: 'Chroma Pop',
      tagline: 'Aim with your pointer, bank shots off arena walls, and pop clusters of 3+ matching bubbles.',
      prompt: 'Create a bubble shooter puzzle controlled entirely by mouse and touch.',
      genre: 'bubble-shooter',
      interactionType: 'no-command',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'easy',
      source: 'template',
      generationTimeMs: 380,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbBubbleShooter,
      parameters: {
        ...DIFFICULTY_PRESETS.easy,
        gravity: 0,
        playerSpeed: 320,
        enemySpeed: 120,
        spawnRate: 4,
        playerHealth: 5,
        gameDuration: 90,
      },
      assets: defaultAssetsForStyle('Neon Sci-Fi', 'bubble-shooter'),
      rules: {
        objective: 'Launch colored plasma bubbles to connect 3 or more of the same color and clear the ceiling.',
        controlsHint: 'Move mouse or finger to aim trajectory · Click or tap to launch bubble',
        winCondition: 'Clear the bubble clusters and rack up avalanche drop bonuses before time expires.',
        hazardSummary: 'Do not let the bubble cluster descend past the danger line.',
        pointsPerCollectible: 30,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Plasma Launcher',
        enemyName: 'Ceiling Cluster',
        obstacleName: 'Danger Line',
        collectibleName: 'Chroma Bubble',
      },
      balanceNotes: [
        'Launch velocity and wall-ricochet guide make precision bank shots intuitive.',
        'Disconnected bubbles drop together for bonus avalanche points.',
      ],
    },
  },
  {
    id: 'lib-match-3',
    title: 'Gem Cascade',
    shortDescription: 'Click-or-swap 8x8 crystal grid puzzle with chain cascades and combo multipliers.',
    category: 'no-command',
    genre: 'match-3',
    difficulty: 'medium',
    artStyle: 'Cartoon',
    thumbnailUrl: thumbMatchThree,
    interactionSummary: 'Click or Drag Adjacent Gems',
    config: {
      id: 'lib-match-3',
      title: 'Gem Cascade',
      tagline: 'Swap neighboring cosmic gems to align 3 or more and trigger chain-reaction cascades.',
      prompt: 'Create a match-3 gem puzzle game with mouse click and swap.',
      genre: 'match-3',
      interactionType: 'no-command',
      artStyle: 'Cartoon',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 350,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbMatchThree,
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 0,
        playerSpeed: 260,
        enemySpeed: 150,
        spawnRate: 5,
        playerHealth: 5,
        gameDuration: 90,
      },
      assets: defaultAssetsForStyle('Cartoon', 'match-3'),
      rules: {
        objective: 'Select two adjacent gems to swap them and align 3+ matching gems in a row or column.',
        controlsHint: 'Click or tap a gem, then click an adjacent gem to swap and match',
        winCondition: 'Build cascading combos to reach the highest score before the timer ends.',
        hazardSummary: 'Non-matching swaps automatically revert with zero penalty.',
        pointsPerCollectible: 25,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Selector Cursor',
        enemyName: 'Cascade Timer',
        obstacleName: 'Board Lock',
        collectibleName: 'Cosmic Gem',
      },
      balanceNotes: [
        'Cascading refills award x2 and x3 combo multipliers automatically.',
        'Board auto-shuffles cleanly if no valid swaps remain.',
      ],
    },
  },
  {
    id: 'lib-idle-clicker',
    title: 'Reactor Forge',
    shortDescription: 'Tap the quantum core for energy and unlock automated collector drones & multipliers.',
    category: 'no-command',
    genre: 'idle-clicker',
    difficulty: 'easy',
    artStyle: 'Neon Sci-Fi',
    thumbnailUrl: thumbIdleClicker,
    interactionSummary: 'Click Core + Auto-Generators',
    config: {
      id: 'lib-idle-clicker',
      title: 'Reactor Forge',
      tagline: 'Harvest quantum energy by clicking the core and invest in autonomous collector drones.',
      prompt: 'Create a sci-fi idle clicker game with automated upgrades.',
      genre: 'idle-clicker',
      interactionType: 'no-command',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'easy',
      source: 'template',
      generationTimeMs: 310,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbIdleClicker,
      parameters: {
        ...DIFFICULTY_PRESETS.easy,
        gravity: 0,
        playerSpeed: 280,
        enemySpeed: 120,
        spawnRate: 5,
        playerHealth: 5,
        gameDuration: 90,
      },
      assets: defaultAssetsForStyle('Neon Sci-Fi', 'idle-clicker'),
      rules: {
        objective: 'Click or tap the Quantum Reactor to generate energy, then buy automated generators.',
        controlsHint: 'Click or tap the Reactor Core, catch bonus orbs, and purchase upgrades',
        winCondition: 'Maximize total energy harvested and reactor output per second.',
        hazardSummary: 'Balanced upgrade scaling rewards early drone purchases.',
        pointsPerCollectible: 10,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Quantum Core',
        enemyName: 'Energy Cap',
        obstacleName: 'Upgrade Cost',
        collectibleName: 'Flux Spark',
      },
      balanceNotes: [
        'Combines active clicking with passive energy-per-second drone automation.',
        'Bonus anomaly orbs spawn periodically for instant +50% click bursts.',
      ],
    },
  },
  {
    id: 'lib-jigsaw-puzzle',
    title: 'Cyber Mosaic',
    shortDescription: 'Drag-and-drop digital jigsaw puzzle assembling a glowing nebula starship artwork.',
    category: 'no-command',
    genre: 'jigsaw-puzzle',
    difficulty: 'medium',
    artStyle: 'Minimalist',
    thumbnailUrl: thumbJigsawPuzzle,
    interactionSummary: 'Drag & Drop / Tap to Place Pieces',
    config: {
      id: 'lib-jigsaw-puzzle',
      title: 'Cyber Mosaic',
      tagline: 'Drag and snap mosaic puzzle tiles into their matching grid coordinates to complete the art.',
      prompt: 'Create a drag-and-drop jigsaw puzzle game.',
      genre: 'jigsaw-puzzle',
      interactionType: 'no-command',
      artStyle: 'Minimalist',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 330,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbJigsawPuzzle,
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 0,
        playerSpeed: 260,
        enemySpeed: 120,
        spawnRate: 4,
        playerHealth: 5,
        gameDuration: 120,
      },
      assets: defaultAssetsForStyle('Minimalist', 'jigsaw-puzzle'),
      rules: {
        objective: 'Drag pieces from the tray (or click a piece then click a slot) to complete the mosaic.',
        controlsHint: 'Drag and drop pieces onto the board, or tap a piece and tap its target slot',
        winCondition: 'Lock all mosaic pieces into their correct positions for a completion bonus.',
        hazardSummary: 'Incorrect placements bounce cleanly back to the tray.',
        pointsPerCollectible: 50,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Mosaic Cursor',
        enemyName: 'Clock Pressure',
        obstacleName: 'Tray Shuffle',
        collectibleName: 'Mosaic Tile',
      },
      balanceNotes: [
        'Difficulty adjusts grid size automatically (3x3 Easy, 4x4 Medium, 5x5 Hard).',
        'Supports both mouse/touch drag-and-drop and accessible two-tap placement.',
      ],
    },
  },
  {
    id: 'lib-memory-match',
    title: 'Holo Pairs',
    shortDescription: 'Flip holographic emblem cards to uncover matching pairs with streak bonuses.',
    category: 'no-command',
    genre: 'memory-match',
    difficulty: 'easy',
    artStyle: 'Pixel Art',
    thumbnailUrl: thumbMemoryMatch,
    interactionSummary: 'Click / Tap Cards to Flip',
    config: {
      id: 'lib-memory-match',
      title: 'Holo Pairs',
      tagline: 'Flip two holographic cards per turn, memorize emblem positions, and chain match streaks.',
      prompt: 'Create a memory matching card game with mouse and touch.',
      genre: 'memory-match',
      interactionType: 'no-command',
      artStyle: 'Pixel Art',
      difficultyLabel: 'easy',
      source: 'template',
      generationTimeMs: 295,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbMemoryMatch,
      parameters: {
        ...DIFFICULTY_PRESETS.easy,
        gravity: 0,
        playerSpeed: 260,
        enemySpeed: 100,
        spawnRate: 4,
        playerHealth: 5,
        gameDuration: 90,
      },
      assets: defaultAssetsForStyle('Pixel Art', 'memory-match'),
      rules: {
        objective: 'Flip pairs of holographic cards to match every emblem on the board in minimal moves.',
        controlsHint: 'Click or tap any face-down card to reveal its emblem',
        winCondition: 'Match all pairs before the countdown reaches zero.',
        hazardSummary: 'Mismatched pairs flip back after a brief reveal and reset your streak.',
        pointsPerCollectible: 60,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Memory Flip',
        enemyName: 'Move Counter',
        obstacleName: 'Hidden Deck',
        collectibleName: 'Holo Pair',
      },
      balanceNotes: [
        'Consecutive matches multiply score rewards (+25 streak bonus per chain).',
        'Grid expands from 12 cards (Easy) to 16 (Medium) and 20 (Hard).',
      ],
    },
  },
  {
    id: 'lib-color-sorting',
    title: 'Prism Tubes',
    shortDescription: 'Interactive laboratory tube puzzle where you pour and sort pure colored energy orbs.',
    category: 'no-command',
    genre: 'color-sorting',
    difficulty: 'hard',
    artStyle: 'Minimalist',
    thumbnailUrl: thumbColorSorting,
    interactionSummary: 'Click / Tap Tubes to Pour Orbs',
    config: {
      id: 'lib-color-sorting',
      title: 'Prism Tubes',
      tagline: 'Sort mixed neon energy layers into pure single-color glass tubes using smart buffer pours.',
      prompt: 'Create a color sorting tube puzzle game.',
      genre: 'color-sorting',
      interactionType: 'no-command',
      artStyle: 'Minimalist',
      difficultyLabel: 'hard',
      source: 'template',
      generationTimeMs: 340,
      createdAt: '2026-11-24T00:00:00.000Z',
      thumbnailUrl: thumbColorSorting,
      parameters: {
        ...DIFFICULTY_PRESETS.hard,
        gravity: 0,
        playerSpeed: 260,
        enemySpeed: 140,
        spawnRate: 5,
        playerHealth: 5,
        gameDuration: 120,
      },
      assets: defaultAssetsForStyle('Minimalist', 'color-sorting'),
      rules: {
        objective: 'Sort all colored energy layers so each filled tube holds 4 orbs of one pure color.',
        controlsHint: 'Click or tap a source tube, then click a destination tube with matching top color or empty space',
        winCondition: 'Complete each tube rack to unlock higher tube-count levels.',
        hazardSummary: 'Only matching top colors or empty tubes can receive a pour; use Undo anytime.',
        pointsPerCollectible: 80,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Lab Selector',
        enemyName: 'Mixed Layers',
        obstacleName: 'Full Tube',
        collectibleName: 'Sorted Tube',
      },
      balanceNotes: [
        'Includes Undo Move and Next Level progression.',
        '2 empty buffer tubes guarantee every generated puzzle starts solvable.',
      ],
    },
  },
];

export const FEATURED_TEMPLATES: FeaturedTemplate[] = [
  GAME_LIBRARY[0], // Nebula Vanguard (Space Shooter)
  GAME_LIBRARY[1], // Prism Knight (Platformer)
  GAME_LIBRARY[6], // Chroma Pop (Bubble Shooter)
  GAME_LIBRARY[7], // Gem Cascade (Match-3)
].map((entry) => ({
  id: entry.id,
  title: entry.title,
  subtitle: entry.shortDescription,
  genre: entry.genre,
  artStyle: entry.artStyle,
  imageUrl: entry.thumbnailUrl,
  config: entry.config,
}));

export function validateAndNormalizeConfig(
  raw: Partial<GameConfig>,
  fallbackPrompt: string,
  genreHint: GameGenre,
  artStyleHint: ArtStyle,
  difficultyHint: DifficultyLevel,
  durationHint: number,
  interactionHint?: InteractionCategory
): GameConfig {
  let genre: GameGenre = ALL_VALID_GENRES.includes(raw.genre as GameGenre)
    ? (raw.genre as GameGenre)
    : genreHint;

  // Enforce interaction category consistency if caller specified one
  if (interactionHint === 'command-based' && NO_COMMAND_GENRES.includes(genre)) {
    genre = isCommandBasedGenre(genreHint) ? genreHint : 'space-shooter';
  } else if (interactionHint === 'no-command' && isCommandBasedGenre(genre)) {
    genre = NO_COMMAND_GENRES.includes(genreHint) ? genreHint : 'bubble-shooter';
  }

  const resolvedInteraction = getInteractionCategory(genre, interactionHint);

  const validStyles: ArtStyle[] = [
    'Neon Sci-Fi',
    'Pixel Art',
    'Cartoon',
    'Minimalist',
    'Retro Arcade',
  ];
  const artStyle: ArtStyle = validStyles.includes(raw.artStyle as ArtStyle)
    ? (raw.artStyle as ArtStyle)
    : artStyleHint;

  const libraryMatch =
    GAME_LIBRARY.find((g) => g.genre === genre)?.config ??
    GAME_LIBRARY.find((g) => g.genre === 'adventure' && genre === 'treasure-collector')?.config ??
    GAME_LIBRARY[0].config;

  const diffPreset = DIFFICULTY_PRESETS[difficultyHint];

  const clamp = (val: unknown, min: number, max: number, def: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return def;
    return Math.min(max, Math.max(min, Math.round(n)));
  };

  const rawParams = (raw.parameters ?? {}) as Partial<GameParameters>;
  const parameters: GameParameters = {
    playerSpeed: clamp(rawParams.playerSpeed, 120, 500, diffPreset.playerSpeed),
    enemySpeed: clamp(rawParams.enemySpeed, 60, 420, diffPreset.enemySpeed),
    gravity:
      genre === 'platformer' || genre === 'endless-runner'
        ? clamp(rawParams.gravity, 200, 1200, diffPreset.gravity)
        : 0,
    difficulty: clamp(rawParams.difficulty, 1, 10, diffPreset.difficulty),
    spawnRate: clamp(rawParams.spawnRate, 1, 10, diffPreset.spawnRate),
    playerHealth: clamp(rawParams.playerHealth, 1, 10, diffPreset.playerHealth),
    gameDuration: clamp(rawParams.gameDuration, 20, 180, durationHint),
  };

  const baseAssets = defaultAssetsForStyle(artStyle, genre);
  const rawAssets = (raw.assets ?? {}) as Partial<AssetCustomization>;
  const hexOr = (val: unknown, fallback: string) =>
    typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;

  const assets: AssetCustomization = {
    ...baseAssets,
    playerColor: hexOr(rawAssets.playerColor, baseAssets.playerColor),
    enemyColor: hexOr(rawAssets.enemyColor, baseAssets.enemyColor),
    obstacleColor: hexOr(rawAssets.obstacleColor, baseAssets.obstacleColor),
    collectibleColor: hexOr(rawAssets.collectibleColor, baseAssets.collectibleColor),
    backgroundColor: hexOr(rawAssets.backgroundColor, baseAssets.backgroundColor),
    accentColor: hexOr(rawAssets.accentColor, baseAssets.accentColor),
    customSvg: {},
  };

  // Never display keyboard instructions on no-command games
  const rawControlsHint = raw.rules?.controlsHint || libraryMatch.rules.controlsHint;
  const controlsHint =
    resolvedInteraction === 'no-command' &&
    /\b(wasd|arrow|spacebar|keyboard|key)\b/i.test(rawControlsHint)
      ? libraryMatch.rules.controlsHint
      : rawControlsHint;

  return {
    id: raw.id || `game-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title:
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 60)
        : libraryMatch.title,
    tagline:
      typeof raw.tagline === 'string' && raw.tagline.trim().length > 0
        ? raw.tagline.trim().slice(0, 160)
        : libraryMatch.tagline,
    prompt: fallbackPrompt,
    genre,
    interactionType: resolvedInteraction,
    artStyle,
    difficultyLabel: difficultyHint,
    source: raw.source ?? 'gemini',
    generationTimeMs: Number(raw.generationTimeMs) || 680,
    createdAt: new Date().toISOString(),
    thumbnailUrl:
      raw.thumbnailUrl && !raw.thumbnailUrl.startsWith('/src/')
        ? raw.thumbnailUrl
        : libraryMatch.thumbnailUrl,
    keyboardBindings:
      resolvedInteraction === 'command-based'
        ? getKeyboardBindingsForGenre(genre)
        : undefined,
    parameters,
    assets,
    rules: {
      objective: raw.rules?.objective || libraryMatch.rules.objective,
      controlsHint,
      winCondition: raw.rules?.winCondition || libraryMatch.rules.winCondition,
      hazardSummary: raw.rules?.hazardSummary || libraryMatch.rules.hazardSummary,
      pointsPerCollectible: clamp(
        raw.rules?.pointsPerCollectible,
        5,
        200,
        libraryMatch.rules.pointsPerCollectible
      ),
      pointsPerEnemy: clamp(
        raw.rules?.pointsPerEnemy,
        0,
        300,
        libraryMatch.rules.pointsPerEnemy
      ),
    },
    entities: {
      playerName: raw.entities?.playerName || libraryMatch.entities.playerName,
      enemyName: raw.entities?.enemyName || libraryMatch.entities.enemyName,
      obstacleName: raw.entities?.obstacleName || libraryMatch.entities.obstacleName,
      collectibleName: raw.entities?.collectibleName || libraryMatch.entities.collectibleName,
    },
    balanceNotes:
      Array.isArray(raw.balanceNotes) && raw.balanceNotes.length > 0
        ? raw.balanceNotes.slice(0, 4).map((n) => String(n))
        : libraryMatch.balanceNotes,
  };
}

export function buildDemoConfigFromPrompt(
  prompt: string,
  genre: GameGenre,
  artStyle: ArtStyle,
  difficulty: DifficultyLevel,
  duration: number,
  interactionType?: InteractionCategory
): GameConfig {
  const lower = prompt.toLowerCase();
  let detectedGenre: GameGenre = genre;

  if (interactionType === 'no-command') {
    if (lower.includes('bubble') || lower.includes('shoot') || lower.includes('pop')) {
      detectedGenre = 'bubble-shooter';
    } else if (lower.includes('match') && (lower.includes('3') || lower.includes('gem') || lower.includes('candy'))) {
      detectedGenre = 'match-3';
    } else if (lower.includes('idle') || lower.includes('click') || lower.includes('tap') || lower.includes('reactor')) {
      detectedGenre = 'idle-clicker';
    } else if (lower.includes('jigsaw') || lower.includes('mosaic') || lower.includes('tile')) {
      detectedGenre = 'jigsaw-puzzle';
    } else if (lower.includes('memory') || lower.includes('pair') || lower.includes('card')) {
      detectedGenre = 'memory-match';
    } else if (lower.includes('color') || lower.includes('sort') || lower.includes('tube')) {
      detectedGenre = 'color-sorting';
    } else if (!NO_COMMAND_GENRES.includes(detectedGenre)) {
      detectedGenre = 'bubble-shooter';
    }
  } else {
    if (lower.includes('snake') || lower.includes('serpent')) {
      detectedGenre = 'snake';
    } else if (lower.includes('race') || lower.includes('racing') || lower.includes('car') || lower.includes('drive')) {
      detectedGenre = 'racing';
    } else if (lower.includes('platform') || lower.includes('jump') || lower.includes('level')) {
      detectedGenre = 'platformer';
    } else if (lower.includes('runner') || lower.includes('endless') || lower.includes('sprint')) {
      detectedGenre = 'endless-runner';
    } else if (lower.includes('adventure') || lower.includes('treasure') || lower.includes('vault') || lower.includes('dungeon')) {
      detectedGenre = 'adventure';
    } else if (lower.includes('space') || lower.includes('asteroid') || lower.includes('shooter')) {
      detectedGenre = 'space-shooter';
    } else if (interactionType === 'command-based' && NO_COMMAND_GENRES.includes(detectedGenre)) {
      detectedGenre = 'space-shooter';
    }
  }

  const base =
    GAME_LIBRARY.find((t) => t.genre === detectedGenre)?.config ?? GAME_LIBRARY[0].config;

  const preset = DIFFICULTY_PRESETS[difficulty];
  const keywords = prompt
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 3 &&
        !['create', 'with', 'game', 'that', 'make', 'build', 'from'].includes(w.toLowerCase())
    );

  const customTitle =
    keywords.length >= 2
      ? `${keywords[0][0].toUpperCase()}${keywords[0].slice(1)} ${keywords[1][0].toUpperCase()}${keywords[1].slice(1)}`
      : `${base.title} Demo`;

  return validateAndNormalizeConfig(
    {
      ...base,
      title: customTitle,
      tagline: `Demo prototype generated from: "${prompt.slice(0, 95)}${prompt.length > 95 ? '...' : ''}"`,
      source: 'demo',
      generationTimeMs: 340,
      parameters: {
        ...preset,
        gravity:
          detectedGenre === 'platformer' || detectedGenre === 'endless-runner'
            ? preset.gravity
            : 0,
        gameDuration: duration,
      },
      balanceNotes: [
        `Demo configuration calibrated for ${difficulty} intensity (${getInteractionCategory(detectedGenre, interactionType) === 'no-command' ? 'pointer/touch play' : 'keyboard play'}).`,
        'Switch to live Gemini AI mode when an API key is active for custom entities and rules.',
        'Adjust parameters to fine-tune gameplay speed, health, and duration.',
      ],
    },
    prompt,
    detectedGenre,
    artStyle,
    difficulty,
    duration,
    interactionType
  );
}

export function analyzeLocalBalance(
  params: GameParameters,
  genre: GameGenre
): BalanceSuggestion[] {
  const suggestions: BalanceSuggestion[] = [];

  if (!isCommandBasedGenre(genre)) {
    if (params.gameDuration <= 30 && params.difficulty >= 7) {
      suggestions.push({
        id: 'puzzle-short-hard',
        severity: 'tip',
        title: 'Tight Puzzle Time Window',
        message:
          'At Hard difficulty, increasing Game Duration to 60–90 seconds gives players room for chain combos.',
      });
    } else {
      suggestions.push({
        id: 'puzzle-balanced',
        severity: 'balanced',
        title: 'No-Command Pacing Balanced',
        message: `Timer (${params.gameDuration}s) and Difficulty (${params.difficulty}/10) offer smooth mouse and touch progression.`,
      });
    }
    return suggestions;
  }

  if (params.enemySpeed > params.playerSpeed * 0.95) {
    suggestions.push({
      id: 'speed-ratio',
      severity: 'warning',
      title: 'High Enemy-to-Player Speed Ratio',
      message:
        'Enemy speed is approaching or exceeding player speed. Consider increasing Player Speed by +40 px/s to keep dodging fair.',
    });
  }

  if (params.spawnRate >= 8 && params.playerHealth <= 2) {
    suggestions.push({
      id: 'spawn-health',
      severity: 'warning',
      title: 'Low Survivability Window',
      message:
        'Spawn rate is high while player health is 2 or lower. Raise Player Health to 4+ or lower Spawn Rate to 6 for smoother pacing.',
    });
  }

  if ((genre === 'platformer' || genre === 'endless-runner') && params.gravity > 1050) {
    suggestions.push({
      id: 'heavy-gravity',
      severity: 'tip',
      title: 'Heavy Vertical Gravity',
      message:
        'Gravity above 1050 shortens jump airtime. Lowering Gravity toward 780–900 makes platform leaps more forgiving.',
    });
  }

  if (params.gameDuration <= 30 && params.difficulty >= 7) {
    suggestions.push({
      id: 'short-intense',
      severity: 'tip',
      title: 'Short High-Intensity Sprint',
      message:
        'With a 30s timer and high difficulty, consider increasing Player Speed so players can score aggressively early.',
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: 'well-balanced',
      severity: 'balanced',
      title: 'Parameters Well Balanced',
      message: `Player speed (${params.playerSpeed}) and hazard speed (${params.enemySpeed}) maintain a responsive skill-to-reward curve.`,
    });
  }

  return suggestions;
}
