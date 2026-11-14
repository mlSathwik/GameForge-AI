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
} from '../types/game';

export const EXAMPLE_PROMPTS: { label: string; genre: GameGenre; prompt: string }[] = [
  {
    label: 'Space Shooter',
    genre: 'space-shooter',
    prompt: 'Create a space shooter with asteroids and coins.',
  },
  {
    label: '2D Platformer',
    genre: 'platformer',
    prompt: 'Create a 2D platformer with enemies and multiple levels.',
  },
  {
    label: 'Endless Runner',
    genre: 'endless-runner',
    prompt: 'Create an endless runner with obstacles.',
  },
  {
    label: 'Treasure Collector',
    genre: 'treasure-collector',
    prompt: 'Create a treasure collection game.',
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
    case 'treasure-collector':
      return 'Treasure Collector';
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

  const shapeDefaults: Record<
    GameGenre,
    Pick<
      AssetCustomization,
      'playerShape' | 'enemyShape' | 'obstacleShape' | 'collectibleShape' | 'backgroundStyle'
    >
  > = {
    'space-shooter': {
      playerShape: 'starfighter',
      enemyShape: 'ufo',
      obstacleShape: 'asteroid',
      collectibleShape: 'coin',
      backgroundStyle: 'starfield',
    },
    platformer: {
      playerShape: 'knight',
      enemyShape: 'sentinel',
      obstacleShape: 'spike',
      collectibleShape: 'crystal',
      backgroundStyle: 'twilight-peaks',
    },
    'endless-runner': {
      playerShape: 'runner',
      enemyShape: 'drone',
      obstacleShape: 'laser-gate',
      collectibleShape: 'energy-orb',
      backgroundStyle: 'grid-horizon',
    },
    'treasure-collector': {
      playerShape: 'explorer',
      enemyShape: 'orb',
      obstacleShape: 'pillar',
      collectibleShape: 'relic',
      backgroundStyle: 'vault-stones',
    },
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
    ...shapeDefaults[genre],
    customSvg: {},
  };
}

export const FEATURED_TEMPLATES: FeaturedTemplate[] = [
  {
    id: 'tpl-space-shooter',
    title: 'Nebula Vanguard',
    subtitle: 'Arcade starfighter combat through dense asteroid belts and coin streams.',
    genre: 'space-shooter',
    artStyle: 'Neon Sci-Fi',
    imageUrl: '/src/assets/images/template_space_shooter_1794660131093.jpg',
    config: {
      id: 'tpl-space-shooter',
      title: 'Nebula Vanguard',
      tagline: 'Dodge drifting asteroid fields, intercept alien scouts, and harvest orbital coins.',
      prompt: 'Create a space shooter with asteroids and coins.',
      genre: 'space-shooter',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 420,
      createdAt: '2026-11-14T00:00:00.000Z',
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
        winCondition: 'Achieve the highest score before the 60-second sector countdown ends.',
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
        'Gravity is set to 0 for omnidirectional zero-G space maneuvering.',
        '5 shield units reward aggressive coin collection without sudden game overs.',
      ],
    },
  },
  {
    id: 'tpl-platformer',
    title: 'Prism Knight',
    subtitle: 'Multi-level floating citadel platforming with patrolling sentinels and shard gems.',
    genre: 'platformer',
    artStyle: 'Pixel Art',
    imageUrl: '/src/assets/images/template_platformer_1794660130549.jpg',
    config: {
      id: 'tpl-platformer',
      title: 'Prism Knight',
      tagline: 'Leap across floating monoliths, gather all violet shards, and advance through 3 citadel tiers.',
      prompt: 'Create a 2D platformer with enemies and multiple levels.',
      genre: 'platformer',
      artStyle: 'Pixel Art',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 510,
      createdAt: '2026-11-14T00:00:00.000Z',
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
        winCondition: 'Clear all 3 escalating levels or maximize score before time expires.',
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
        'Sentinel patrol speed (135) gives clear jump windows on narrower platforms.',
        'Stomping sentinels from above awards bonus points.',
      ],
    },
  },
  {
    id: 'tpl-endless-runner',
    title: 'Skyline Strider',
    subtitle: 'High-velocity cyber skyway sprint with laser hurdles and aerial energy cells.',
    genre: 'endless-runner',
    artStyle: 'Neon Sci-Fi',
    imageUrl: '/src/assets/images/template_endless_runner_1794660130103.jpg',
    config: {
      id: 'tpl-endless-runner',
      title: 'Skyline Strider',
      tagline: 'Time every leap over hyper-laser gates and weave beneath hovering pursuit drones.',
      prompt: 'Create an endless runner with obstacles.',
      genre: 'endless-runner',
      artStyle: 'Neon Sci-Fi',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 390,
      createdAt: '2026-11-14T00:00:00.000Z',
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
        'Keep spawn rate at or below 7 for fair reaction spacing.',
      ],
    },
  },
  {
    id: 'tpl-treasure-collector',
    title: 'Vault Seeker',
    subtitle: 'Top-down labyrinth expedition evading guardian orbs to claim ancient relics.',
    genre: 'treasure-collector',
    artStyle: 'Retro Arcade',
    imageUrl: '/src/assets/images/template_treasure_collector_1794660131329.jpg',
    config: {
      id: 'tpl-treasure-collector',
      title: 'Vault Seeker',
      tagline: 'Navigate obsidian pillars, outmaneuver guardian orbs, and secure golden vault relics.',
      prompt: 'Create a treasure collection game.',
      genre: 'treasure-collector',
      artStyle: 'Retro Arcade',
      difficultyLabel: 'medium',
      source: 'template',
      generationTimeMs: 460,
      createdAt: '2026-11-14T00:00:00.000Z',
      parameters: {
        ...DIFFICULTY_PRESETS.medium,
        gravity: 0,
        playerSpeed: 250,
        enemySpeed: 160,
        spawnRate: 5,
        playerHealth: 4,
        gameDuration: 60,
      },
      assets: defaultAssetsForStyle('Retro Arcade', 'treasure-collector'),
      rules: {
        objective: 'Explore the top-down vault chamber and collect spawning relics and gems.',
        controlsHint: 'WASD / Arrow Keys to move in 8 directions · Shift to quick-dash',
        winCondition: 'Gather as many relics as possible before the vault seals.',
        hazardSummary: 'Guardian orbs bounce off pillars and deal 1 damage on contact.',
        pointsPerCollectible: 50,
        pointsPerEnemy: 0,
      },
      entities: {
        playerName: 'Vault Explorer',
        enemyName: 'Guardian Orb',
        obstacleName: 'Obsidian Pillar',
        collectibleName: 'Ancient Relic',
      },
      balanceNotes: [
        'Player speed (250) stays ~55% faster than bouncing guardian orbs (160) for tactical kiting.',
        'Obsidian pillars block both movement and sightlines, creating safe recovery corners.',
        'High collectible value rewards risky center-chamber grabs.',
      ],
    },
  },
];

export function validateAndNormalizeConfig(
  raw: Partial<GameConfig>,
  fallbackPrompt: string,
  genreHint: GameGenre,
  artStyleHint: ArtStyle,
  difficultyHint: DifficultyLevel,
  durationHint: number
): GameConfig {
  const validGenres: GameGenre[] = [
    'space-shooter',
    'platformer',
    'endless-runner',
    'treasure-collector',
  ];
  const genre: GameGenre = validGenres.includes(raw.genre as GameGenre)
    ? (raw.genre as GameGenre)
    : genreHint;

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

  const baseTemplate =
    FEATURED_TEMPLATES.find((t) => t.genre === genre)?.config ?? FEATURED_TEMPLATES[0].config;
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
      genre === 'space-shooter' || genre === 'treasure-collector'
        ? clamp(rawParams.gravity, 0, 1200, 0)
        : clamp(rawParams.gravity, 200, 1200, diffPreset.gravity),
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

  return {
    id: raw.id || `game-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title:
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 60)
        : baseTemplate.title,
    tagline:
      typeof raw.tagline === 'string' && raw.tagline.trim().length > 0
        ? raw.tagline.trim().slice(0, 160)
        : baseTemplate.tagline,
    prompt: fallbackPrompt,
    genre,
    artStyle,
    difficultyLabel: difficultyHint,
    source: raw.source ?? 'gemini',
    generationTimeMs: Number(raw.generationTimeMs) || 680,
    createdAt: new Date().toISOString(),
    parameters,
    assets,
    rules: {
      objective: raw.rules?.objective || baseTemplate.rules.objective,
      controlsHint: raw.rules?.controlsHint || baseTemplate.rules.controlsHint,
      winCondition: raw.rules?.winCondition || baseTemplate.rules.winCondition,
      hazardSummary: raw.rules?.hazardSummary || baseTemplate.rules.hazardSummary,
      pointsPerCollectible: clamp(
        raw.rules?.pointsPerCollectible,
        5,
        200,
        baseTemplate.rules.pointsPerCollectible
      ),
      pointsPerEnemy: clamp(raw.rules?.pointsPerEnemy, 0, 300, baseTemplate.rules.pointsPerEnemy),
    },
    entities: {
      playerName: raw.entities?.playerName || baseTemplate.entities.playerName,
      enemyName: raw.entities?.enemyName || baseTemplate.entities.enemyName,
      obstacleName: raw.entities?.obstacleName || baseTemplate.entities.obstacleName,
      collectibleName: raw.entities?.collectibleName || baseTemplate.entities.collectibleName,
    },
    balanceNotes:
      Array.isArray(raw.balanceNotes) && raw.balanceNotes.length > 0
        ? raw.balanceNotes.slice(0, 4).map((n) => String(n))
        : baseTemplate.balanceNotes,
  };
}

export function buildDemoConfigFromPrompt(
  prompt: string,
  genre: GameGenre,
  artStyle: ArtStyle,
  difficulty: DifficultyLevel,
  duration: number
): GameConfig {
  const lower = prompt.toLowerCase();
  let detectedGenre: GameGenre = genre;
  if (lower.includes('platform') || lower.includes('jump') || lower.includes('level')) {
    detectedGenre = 'platformer';
  } else if (lower.includes('runner') || lower.includes('endless') || lower.includes('sprint')) {
    detectedGenre = 'endless-runner';
  } else if (lower.includes('treasure') || lower.includes('vault') || lower.includes('dungeon')) {
    detectedGenre = 'treasure-collector';
  } else if (lower.includes('space') || lower.includes('asteroid') || lower.includes('shooter')) {
    detectedGenre = 'space-shooter';
  }

  const base =
    FEATURED_TEMPLATES.find((t) => t.genre === detectedGenre)?.config ??
    FEATURED_TEMPLATES[0].config;

  const preset = DIFFICULTY_PRESETS[difficulty];
  const keywords = prompt
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['create', 'with', 'game', 'that', 'make'].includes(w.toLowerCase()));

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
          detectedGenre === 'space-shooter' || detectedGenre === 'treasure-collector'
            ? 0
            : preset.gravity,
        gameDuration: duration,
      },
      balanceNotes: [
        `Demo configuration calibrated for ${difficulty} intensity (${preset.enemySpeed} px/s hazard velocity).`,
        'Switch to live Gemini AI mode when an API key is active for custom entities and rules.',
        'Adjust sliders below to test real-time physics and spawn pacing.',
      ],
    },
    prompt,
    detectedGenre,
    artStyle,
    difficulty,
    duration
  );
}

export function analyzeLocalBalance(
  params: GameParameters,
  genre: GameGenre
): BalanceSuggestion[] {
  const suggestions: BalanceSuggestion[] = [];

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
