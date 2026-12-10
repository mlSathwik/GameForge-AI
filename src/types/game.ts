export type InteractionCategory = 'command-based' | 'no-command';

export type CommandBasedGenre =
  | 'space-shooter'
  | 'platformer'
  | 'endless-runner'
  | 'snake'
  | 'racing'
  | 'adventure'
  | 'treasure-collector';

export type NoCommandGenre =
  | 'bubble-shooter'
  | 'match-3'
  | 'idle-clicker'
  | 'jigsaw-puzzle'
  | 'memory-match'
  | 'color-sorting';

export type GameGenre = CommandBasedGenre | NoCommandGenre;

export type ArtStyle =
  | 'Neon Sci-Fi'
  | 'Pixel Art'
  | 'Cartoon'
  | 'Minimalist'
  | 'Retro Arcade';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type NavSection =
  | 'dashboard'
  | 'library'
  | 'play'
  | 'creator'
  | 'projects'
  | 'assets'
  | 'analytics'
  | 'settings';

export type PlayState = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PlayerShape = 'starfighter' | 'interceptor' | 'knight' | 'runner' | 'explorer';
export type EnemyShape = 'drone' | 'ufo' | 'sentinel' | 'orb' | 'phantom';
export type ObstacleShape = 'asteroid' | 'spike' | 'laser-gate' | 'pillar' | 'crate';
export type CollectibleShape = 'coin' | 'crystal' | 'energy-orb' | 'relic' | 'star';
export type BackgroundStyle = 'starfield' | 'grid-horizon' | 'twilight-peaks' | 'vault-stones' | 'minimal-dots';

export interface GameParameters {
  playerSpeed: number; // 120 - 500
  enemySpeed: number; // 60 - 420
  gravity: number; // 0 - 1200
  difficulty: number; // 1 - 10
  spawnRate: number; // 1 - 10 (higher = faster spawning)
  playerHealth: number; // 1 - 10
  gameDuration: number; // 20 - 180 seconds
}

export interface CustomSvgSprites {
  player?: string;
  enemy?: string;
  obstacle?: string;
  collectible?: string;
  background?: string;
}

export interface AssetCustomization {
  theme: ArtStyle;
  paletteName: string;
  playerColor: string;
  enemyColor: string;
  obstacleColor: string;
  collectibleColor: string;
  backgroundColor: string;
  accentColor: string;
  playerShape: PlayerShape;
  enemyShape: EnemyShape;
  obstacleShape: ObstacleShape;
  collectibleShape: CollectibleShape;
  backgroundStyle: BackgroundStyle;
  customSvg: CustomSvgSprites;
}

export interface GameRules {
  objective: string;
  controlsHint: string;
  winCondition: string;
  hazardSummary: string;
  pointsPerCollectible: number;
  pointsPerEnemy: number;
}

export interface EntityProfile {
  playerName: string;
  enemyName: string;
  obstacleName: string;
  collectibleName: string;
}

export interface KeyboardBinding {
  keys: string;
  action: string;
}

export type ControlAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'action'
  | 'dash'
  | 'start';

export interface ControlBindings {
  moveUp: string;
  moveDown: string;
  moveLeft: string;
  moveRight: string;
  jump: string;
  action: string;
  dash: string;
  start: string;
}

export interface GameConfig {
  id: string;
  title: string;
  tagline: string;
  prompt: string;
  genre: GameGenre;
  interactionType?: InteractionCategory;
  artStyle: ArtStyle;
  difficultyLabel: DifficultyLevel;
  source: 'gemini' | 'demo' | 'template' | 'custom';
  generationTimeMs: number;
  createdAt: string;
  thumbnailUrl?: string;
  keyboardBindings?: KeyboardBinding[];
  controls?: ControlBindings;
  unsupportedNotes?: string[];
  parameters: GameParameters;
  assets: AssetCustomization;
  rules: GameRules;
  entities: EntityProfile;
  balanceNotes: string[];
}

export interface LibraryGameEntry {
  id: string;
  title: string;
  shortDescription: string;
  category: InteractionCategory;
  genre: GameGenre;
  difficulty: DifficultyLevel;
  artStyle: ArtStyle;
  thumbnailUrl: string;
  interactionSummary: string;
  keyboardBindings?: KeyboardBinding[];
  config: GameConfig;
}

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  highScore: number;
  playCount: number;
  config: GameConfig;
}

export interface TelemetrySample {
  timestamp: string;
  fps: number;
  objects: number;
  score: number;
}

export interface GameTelemetry {
  playState: PlayState;
  score: number;
  health: number;
  maxHealth: number;
  timeRemaining: number;
  fps: number;
  objectCount: number;
  level: number;
  coinsCollected: number;
  enemiesDefeated: number;
  history: TelemetrySample[];
}

export interface BalanceSuggestion {
  id: string;
  severity: 'balanced' | 'warning' | 'tip';
  title: string;
  message: string;
}

export type AppTheme = 'dark-navy' | 'obsidian' | 'midnight-purple' | 'light-studio';

export interface AppSettings {
  theme: AppTheme;
  defaultGenre: GameGenre;
  defaultDifficulty: DifficultyLevel;
  defaultDuration: number;
  preferDemoMode: boolean;
  soundEnabled: boolean;
}

export interface FeaturedTemplate {
  id: string;
  title: string;
  subtitle: string;
  genre: GameGenre;
  artStyle: ArtStyle;
  imageUrl: string;
  config: GameConfig;
}
