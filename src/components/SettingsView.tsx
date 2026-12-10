import React from 'react';
import { CheckCircle2, AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';
import type {
  AppSettings,
  AppTheme,
  DifficultyLevel,
  GameGenre,
} from '../types/game';
import type { AiHealthStatus } from '../utils/api';

interface SettingsViewProps {
  settings: AppSettings;
  aiHealth: AiHealthStatus;
  geminiGenerationStatus: {
    state: 'untested' | 'success' | 'error';
    model?: string;
    message?: string;
  };
  onUpdateSettings: (next: AppSettings) => void;
  onRefreshHealth: (verifyLive?: boolean) => void;
  onResetWorkspace: () => void;
}

const THEMES: { id: AppTheme; label: string; desc: string }[] = [
  { id: 'dark-navy', label: 'Dark Navy', desc: 'Default futuristic studio canvas' },
  { id: 'obsidian', label: 'Obsidian Black', desc: 'High-contrast deep charcoal slate' },
  { id: 'midnight-purple', label: 'Midnight Violet', desc: 'Deep indigo ambient backdrop' },
  { id: 'light-studio', label: 'Deep Cyber Slate', desc: 'Cool slate studio workspace' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  aiHealth,
  geminiGenerationStatus,
  onUpdateSettings,
  onRefreshHealth,
  onResetWorkspace,
}) => {
  const [checkingHealth, setCheckingHealth] = React.useState(false);
  const [testingLive, setTestingLive] = React.useState(false);
  const [resetDone, setResetDone] = React.useState(false);

  const handleCheckHealth = () => {
    setCheckingHealth(true);
    onRefreshHealth(false);
    window.setTimeout(() => setCheckingHealth(false), 600);
  };

  const handleTestLiveGemini = () => {
    setTestingLive(true);
    onRefreshHealth(true);
    window.setTimeout(() => setTestingLive(false), 2000);
  };

  const handleReset = () => {
    onResetWorkspace();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-xs text-slate-400">
          Configure workspace theme, default generation parameters, and inspect AI runtime status.
        </p>
      </div>

      {/* AI Integration & Demo Mode Status */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-white">AI & Demo Mode Status</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCheckHealth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
              <span>{checkingHealth ? 'Checking...' : 'Check Server Config'}</span>
            </button>
            <button
              type="button"
              onClick={handleTestLiveGemini}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/25 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingLive ? 'animate-spin' : ''}`} />
              <span>{testingLive ? 'Testing Gemini...' : 'Test Live Gemini API'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-800 bg-[#060913] p-4 space-y-2">
            <div className="text-xs text-slate-400">Gemini API Integration</div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              {!aiHealth.backendReachable ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-rose-300">Backend API Route Unreachable</span>
                </>
              ) : geminiGenerationStatus.state === 'success' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300">
                    Verified Live ({geminiGenerationStatus.model || aiHealth.model})
                  </span>
                </>
              ) : geminiGenerationStatus.state === 'error' ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-rose-300">Last Gemini Call Failed</span>
                </>
              ) : aiHealth.aiConfigured ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-cyan-300">
                    Server Key Configured ({aiHealth.model})
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-amber-300">GEMINI_API_KEY Missing on Server</span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {geminiGenerationStatus.state === 'error' && geminiGenerationStatus.message
                ? geminiGenerationStatus.message
                : aiHealth.error
                  ? aiHealth.error
                  : 'All Gemini requests execute server-side via /api/generate-game using your GEMINI_API_KEY secret. Click "Test Live Gemini API" to verify a real generation response.'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#060913] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400">Demo Mode Override</div>
                <div className="text-sm font-semibold text-white">
                  {settings.preferDemoMode ? 'Demo Mode Enabled' : 'Auto (Use Gemini AI)'}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, preferDemoMode: !settings.preferDemoMode })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  settings.preferDemoMode
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                }`}
              >
                {settings.preferDemoMode ? 'Switch to Live AI' : 'Use Demo Mode'}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Demo Mode uses predefined templates for offline or classroom demonstrations.
            </p>
          </div>
        </div>
      </div>

      {/* Application Theme */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
        <h3 className="text-base font-semibold text-white">Application Theme</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: t.id })}
              className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                settings.theme === t.id
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-slate-800 bg-[#060913] hover:border-slate-600'
              }`}
            >
              <div className="text-sm font-semibold text-white">{t.label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Default Generation Preferences */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
        <h3 className="text-base font-semibold text-white">Default Generation Preferences</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="def-genre" className="block text-xs font-medium text-slate-300">
              Default Game Genre
            </label>
            <select
              id="def-genre"
              value={settings.defaultGenre}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultGenre: e.target.value as GameGenre })
              }
              className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
            >
              <optgroup label="Command-Based Games">
                <option value="space-shooter">Space Shooter</option>
                <option value="platformer">2D Platformer</option>
                <option value="endless-runner">Endless Runner</option>
                <option value="snake">Snake Game</option>
                <option value="racing">Racing Game</option>
                <option value="adventure">Adventure Game</option>
              </optgroup>
              <optgroup label="No-Command Games">
                <option value="bubble-shooter">Bubble Shooter</option>
                <option value="match-3">Match-3 Puzzle</option>
                <option value="idle-clicker">Idle Clicker</option>
                <option value="jigsaw-puzzle">Jigsaw Puzzle</option>
                <option value="memory-match">Memory Match</option>
                <option value="color-sorting">Color Sorting</option>
              </optgroup>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="def-diff" className="block text-xs font-medium text-slate-300">
              Default Difficulty
            </label>
            <select
              id="def-diff"
              value={settings.defaultDifficulty}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultDifficulty: e.target.value as DifficultyLevel,
                })
              }
              className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="def-dur" className="block text-xs font-medium text-slate-300">
              Default Duration
            </label>
            <select
              id="def-dur"
              value={settings.defaultDuration}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultDuration: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
            >
              <option value={30}>30 seconds</option>
              <option value={60}>60 seconds</option>
              <option value={90}>90 seconds</option>
              <option value={120}>120 seconds</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
          <div>
            <div className="text-xs font-medium text-slate-200">Synthesized Game Audio</div>
            <div className="text-xs text-slate-500">
              Enable Web Audio API laser, jump, and coin sound effects.
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              settings.soundEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {settings.soundEnabled ? 'Sound On' : 'Muted'}
          </button>
        </div>
      </div>

      {/* Workspace Storage Maintenance */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Reset Local Workspace</h3>
          <p className="text-xs text-slate-400">
            {resetDone
              ? 'Workspace preferences and starter templates have been restored.'
              : 'Restore starter templates and reset saved browser preferences.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{resetDone ? 'Workspace Reset' : 'Reset Workspace Data'}</span>
        </button>
      </div>
    </div>
  );
};
