import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Library,
  Wand2,
  FolderKanban,
  Palette,
  BarChart3,
  Settings as SettingsIcon,
  Menu,
  X,
  Plus,
  Gamepad2,
} from 'lucide-react';
import type {
  AppSettings,
  ArtStyle,
  AssetCustomization,
  ControlBindings,
  DifficultyLevel,
  FeaturedTemplate,
  GameConfig,
  GameParameters,
  GameTelemetry,
  LibraryGameEntry,
  NavSection,
  SavedProject,
} from './types/game';
import {
  DEFAULT_SETTINGS,
  FEATURED_TEMPLATES,
  buildBindingsFromControls,
  formatControlsHint,
  getGenreLabel,
  getInteractionCategory,
} from './data/presets';
import {
  loadAppSettings,
  loadSavedProjects,
  persistAppSettings,
  persistProjects,
} from './utils/storage';
import { fetchAiHealth, verifyGeminiLive, type AiHealthStatus } from './utils/api';
import { DashboardView } from './components/DashboardView';
import { GameLibraryView } from './components/GameLibraryView';
import { DedicatedGameView } from './components/DedicatedGameView';
import { GameCreatorView } from './components/GameCreatorView';
import { MyProjectsView } from './components/MyProjectsView';
import { AssetStudioView } from './components/AssetStudioView';
import { GameAnalyticsView } from './components/GameAnalyticsView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'library', label: 'Game Library', icon: Library },
  { id: 'creator', label: 'Create Game', icon: Wand2 },
  { id: 'projects', label: 'My Projects', icon: FolderKanban },
  { id: 'assets', label: 'Asset Studio', icon: Palette },
  { id: 'analytics', label: 'Game Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projects, setProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [activeConfig, setActiveConfig] = useState<GameConfig>(
    () => ({ ...FEATURED_TEMPLATES[0].config })
  );
  const [totalCreatedCount, setTotalCreatedCount] = useState<number>(() =>
    Math.max(2, loadSavedProjects().length)
  );
  const [lastGenerationTimeMs, setLastGenerationTimeMs] = useState<number>(420);

  const [aiHealth, setAiHealth] = useState<AiHealthStatus>({
    ok: false,
    aiConfigured: false,
    verified: false,
    backendReachable: true,
    model: 'gemini-4-hydrogen',
  });
  const [geminiGenerationStatus, setGeminiGenerationStatus] = useState<{
    state: 'untested' | 'success' | 'error';
    model?: string;
    message?: string;
  }>({ state: 'untested' });

  const [telemetry, setTelemetry] = useState<GameTelemetry>({
    playState: 'READY',
    score: 0,
    health: 5,
    maxHealth: 5,
    timeRemaining: 60,
    fps: 60,
    objectCount: 1,
    level: 1,
    coinsCollected: 0,
    enemiesDefeated: 0,
    history: [],
  });

  const refreshHealth = useCallback((verifyLive = false) => {
    if (verifyLive) {
      verifyGeminiLive().then((res) => {
        setAiHealth(res);
        if (res.verified) {
          setGeminiGenerationStatus({ state: 'success', model: res.model });
        } else {
          setGeminiGenerationStatus({
            state: 'error',
            model: res.model,
            message: res.error || 'Gemini verification failed.',
          });
        }
      });
      return;
    }
    fetchAiHealth().then((res) => setAiHealth(res));
  }, []);

  useEffect(() => {
    refreshHealth(false);
  }, [refreshHealth]);

  useEffect(() => {
    persistProjects(projects);
  }, [projects]);

  useEffect(() => {
    persistAppSettings(settings);
    document.documentElement.classList.add('dark');
  }, [settings]);

  const handleNavigate = (next: NavSection) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  const handleLoadTemplate = (template: FeaturedTemplate, openCreator = true) => {
    setActiveConfig({
      ...template.config,
      id: `game-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
    handleNavigate(openCreator ? 'creator' : 'play');
  };

  const handlePlayLibraryGame = (entry: LibraryGameEntry) => {
    setActiveConfig({
      ...entry.config,
      id: `game-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
    handleNavigate('play');
  };

  const handleCustomizeLibraryGame = (entry: LibraryGameEntry) => {
    setActiveConfig({
      ...entry.config,
      id: `game-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
    handleNavigate('creator');
  };

  const handleConfigChange = (nextConfig: GameConfig) => {
    setActiveConfig(nextConfig);
    setTotalCreatedCount((c) => c + 1);
  };

  const handleUpdateParameters = (nextParams: GameParameters, difficultyLabel?: DifficultyLevel) => {
    setActiveConfig((prev) => ({
      ...prev,
      difficultyLabel: difficultyLabel ?? prev.difficultyLabel,
      parameters: nextParams,
    }));
  };

  const handleUpdateAssets = (nextAssets: AssetCustomization, nextArtStyle?: ArtStyle) => {
    setActiveConfig((prev) => ({
      ...prev,
      artStyle: nextArtStyle ?? prev.artStyle,
      assets: nextAssets,
    }));
  };

  const handleUpdateControls = (nextControls: ControlBindings) => {
    setActiveConfig((prev) => {
      const category = getInteractionCategory(prev.genre, prev.interactionType);
      return {
        ...prev,
        controls: nextControls,
        keyboardBindings:
          category === 'command-based'
            ? buildBindingsFromControls(prev.genre, nextControls)
            : undefined,
        rules: {
          ...prev.rules,
          controlsHint: formatControlsHint(prev.genre, nextControls),
        },
      };
    });
  };

  const handleSaveProject = (configToSave: GameConfig) => {
    const now = new Date().toISOString();
    setProjects((prev) => {
      const existing = prev.find((p) => p.id === configToSave.id || p.config.id === configToSave.id);
      if (existing) {
        return prev.map((p) =>
          p.id === existing.id
            ? {
                ...p,
                name: configToSave.title,
                updatedAt: now,
                config: configToSave,
              }
            : p
        );
      }
      const newProj: SavedProject = {
        id: configToSave.id,
        name: configToSave.title,
        updatedAt: now,
        highScore: telemetry.score,
        playCount: 1,
        config: configToSave,
      };
      return [newProj, ...prev];
    });
  };

  const handleOpenProject = (proj: SavedProject) => {
    setActiveConfig({ ...proj.config, id: proj.id });
    handleNavigate('creator');
  };

  const handleRenameProject = (id: string, nextName: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              name: nextName,
              updatedAt: new Date().toISOString(),
              config: { ...p.config, title: nextName },
            }
          : p
      )
    );
  };

  const handleDuplicateProject = (id: string) => {
    setProjects((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      const newId = `proj-${Date.now()}`;
      const copy: SavedProject = {
        ...target,
        id: newId,
        name: `${target.name} (Copy)`,
        updatedAt: new Date().toISOString(),
        config: {
          ...target.config,
          id: newId,
          title: `${target.config.title} (Copy)`,
        },
      };
      return [copy, ...prev];
    });
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportProject = (config: GameConfig) => {
    const newProj: SavedProject = {
      id: config.id,
      name: config.title,
      updatedAt: new Date().toISOString(),
      highScore: 0,
      playCount: 0,
      config,
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveConfig(config);
    handleNavigate('creator');
  };

  const handleGameOverScore = useCallback(
    (score: number) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeConfig.id || p.config.id === activeConfig.id
            ? {
                ...p,
                highScore: Math.max(p.highScore, score),
                playCount: p.playCount + 1,
                updatedAt: new Date().toISOString(),
              }
            : p
        )
      );
    },
    [activeConfig.id]
  );

  const handleResetWorkspace = () => {
    localStorage.clear();
    setSettings(DEFAULT_SETTINGS);
    const reloaded = loadSavedProjects();
    setProjects(reloaded);
    setActiveConfig({ ...FEATURED_TEMPLATES[0].config });
  };

  const canvasBgClass =
    settings.theme === 'obsidian'
      ? 'bg-[#050507]'
      : settings.theme === 'midnight-purple'
        ? 'bg-[#090616]'
        : settings.theme === 'light-studio'
          ? 'bg-slate-950'
          : 'bg-[#060913]';

  const currentSectionLabel =
    section === 'play'
      ? activeConfig.title
      : NAV_ITEMS.find((i) => i.id === section)?.label ?? 'Dashboard';

  return (
    <div className={`min-h-screen ${canvasBgClass} text-slate-100 flex`}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#080D1A]">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center text-slate-950 font-bold">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
            GameForge AI
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id || (section === 'play' && item.id === 'library');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/15 to-violet-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <div className="text-xs text-slate-500">Active Prototype</div>
          <button
            type="button"
            onClick={() => handleNavigate('play')}
            className="w-full text-left rounded-lg border border-slate-800 bg-[#060913] p-3 hover:border-cyan-500/40 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-white truncate">{activeConfig.title}</div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              {getGenreLabel(activeConfig.genre)} · {activeConfig.artStyle}
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-[#080D1A] border-r border-slate-800 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="text-base font-bold text-white">GameForge AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id || (section === 'play' && item.id === 'library');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 bg-[#080D1A]/85 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-slate-400 truncate">
              <span>GameForge AI</span>
              <span className="mx-2 text-slate-600">/</span>
              <span className="text-white font-semibold">{currentSectionLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
              {settings.preferDemoMode
                ? 'Demo Mode Active'
                : geminiGenerationStatus.state === 'success'
                  ? 'Gemini AI Verified'
                  : geminiGenerationStatus.state === 'error'
                    ? 'Gemini API Error'
                    : !aiHealth.backendReachable
                      ? 'Backend API Offline'
                      : aiHealth.aiConfigured
                        ? 'Server Key Configured'
                        : 'API Key Missing'}
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('creator')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Game</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {section === 'dashboard' && (
            <DashboardView
              activeConfig={activeConfig}
              projects={projects}
              totalCreatedCount={totalCreatedCount}
              aiConfigured={aiHealth.aiConfigured}
              geminiVerified={geminiGenerationStatus.state === 'success'}
              preferDemoMode={settings.preferDemoMode}
              onNavigate={handleNavigate}
              onLoadTemplate={handleLoadTemplate}
              onOpenProject={handleOpenProject}
            />
          )}

          {section === 'library' && (
            <GameLibraryView
              onPlayGame={handlePlayLibraryGame}
              onCustomizeGame={handleCustomizeLibraryGame}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'play' && (
            <DedicatedGameView
              activeConfig={activeConfig}
              preferDemoMode={settings.preferDemoMode}
              soundEnabled={settings.soundEnabled}
              onToggleSound={() =>
                setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
              }
              onUpdateParameters={handleUpdateParameters}
              onUpdateControls={handleUpdateControls}
              onSaveProject={handleSaveProject}
              onTelemetry={setTelemetry}
              onGameOverScore={handleGameOverScore}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'creator' && (
            <GameCreatorView
              activeConfig={activeConfig}
              defaultGenre={settings.defaultGenre}
              defaultDifficulty={settings.defaultDifficulty}
              defaultDuration={settings.defaultDuration}
              preferDemoMode={settings.preferDemoMode}
              soundEnabled={settings.soundEnabled}
              onToggleSound={() =>
                setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
              }
              onConfigChange={handleConfigChange}
              onUpdateParameters={handleUpdateParameters}
              onUpdateControls={handleUpdateControls}
              onSaveProject={handleSaveProject}
              onTelemetry={setTelemetry}
              onGameOverScore={handleGameOverScore}
              onNavigate={handleNavigate}
              onRecordGeneration={(ms) => setLastGenerationTimeMs(ms)}
              onGeminiStatusChange={(next) => setGeminiGenerationStatus(next)}
            />
          )}

          {section === 'projects' && (
            <MyProjectsView
              projects={projects}
              activeConfig={activeConfig}
              onOpenProject={handleOpenProject}
              onSaveCurrent={() => handleSaveProject(activeConfig)}
              onRenameProject={handleRenameProject}
              onDuplicateProject={handleDuplicateProject}
              onDeleteProject={handleDeleteProject}
              onImportProject={handleImportProject}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'assets' && (
            <AssetStudioView
              activeConfig={activeConfig}
              onUpdateAssets={handleUpdateAssets}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'analytics' && (
            <GameAnalyticsView
              activeConfig={activeConfig}
              telemetry={telemetry}
              projects={projects}
              totalCreatedCount={totalCreatedCount}
              lastGenerationTimeMs={lastGenerationTimeMs}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              settings={settings}
              aiHealth={aiHealth}
              geminiGenerationStatus={geminiGenerationStatus}
              onUpdateSettings={setSettings}
              onRefreshHealth={refreshHealth}
              onResetWorkspace={handleResetWorkspace}
            />
          )}
        </main>
      </div>
    </div>
  );
}
