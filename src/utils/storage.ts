import type { AppSettings, GameConfig, SavedProject } from '../types/game';
import { DEFAULT_SETTINGS, FEATURED_TEMPLATES } from '../data/presets';

const PROJECTS_KEY = 'gameforge_projects_v1';
const SETTINGS_KEY = 'gameforge_settings_v1';
const INITIALIZED_KEY = 'gameforge_initialized_v1';

export function loadSavedProjects(): SavedProject[] {
  if (typeof window === 'undefined') return [];
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!initialized && !raw) {
      const starterProjects: SavedProject[] = [
        {
          id: 'proj-starter-nebula',
          name: 'Nebula Vanguard Prototype',
          updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
          highScore: 625,
          playCount: 3,
          config: { ...FEATURED_TEMPLATES[0].config, id: 'proj-starter-nebula' },
        },
        {
          id: 'proj-starter-prism',
          name: 'Prism Knight Citadels',
          updatedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
          highScore: 480,
          playCount: 2,
          config: { ...FEATURED_TEMPLATES[1].config, id: 'proj-starter-prism' },
        },
      ];
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(starterProjects));
      localStorage.setItem(INITIALIZED_KEY, '1');
      return starterProjects;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistProjects(projects: SavedProject[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    localStorage.setItem(INITIALIZED_KEY, '1');
  } catch {
    // Ignore quota failures
  }
}

export function loadAppSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function persistAppSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota failures
  }
}

export function exportConfigAsJson(config: GameConfig, filename?: string): void {
  const safeName = (filename || config.title || 'gameforge-config')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
