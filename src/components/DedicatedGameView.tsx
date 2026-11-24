import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Wand2,
  Check,
  Keyboard,
  MousePointerClick,
  Palette,
} from 'lucide-react';
import type {
  DifficultyLevel,
  GameConfig,
  GameParameters,
  GameTelemetry,
  NavSection,
} from '../types/game';
import {
  getGenreLabel,
  getInteractionCategory,
  getKeyboardBindingsForGenre,
} from '../data/presets';
import { GamePreviewPlayer } from '../game/GamePreviewPlayer';
import { ParameterOptimizer } from './ParameterOptimizer';

interface DedicatedGameViewProps {
  activeConfig: GameConfig;
  preferDemoMode: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUpdateParameters: (next: GameParameters, difficultyLabel?: DifficultyLevel) => void;
  onSaveProject: (config: GameConfig) => void;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onGameOverScore: (score: number) => void;
  onNavigate: (section: NavSection) => void;
}

export const DedicatedGameView: React.FC<DedicatedGameViewProps> = ({
  activeConfig,
  preferDemoMode,
  soundEnabled,
  onToggleSound,
  onUpdateParameters,
  onSaveProject,
  onTelemetry,
  onGameOverScore,
  onNavigate,
}) => {
  const [savedToast, setSavedToast] = useState(false);

  const category = getInteractionCategory(activeConfig.genre, activeConfig.interactionType);
  const isCommandBased = category === 'command-based';
  const keyboardBindings = isCommandBased
    ? activeConfig.keyboardBindings ?? getKeyboardBindingsForGenre(activeConfig.genre) ?? []
    : [];

  const handleSave = () => {
    onSaveProject(activeConfig);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Library</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
              {activeConfig.title}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {isCommandBased ? 'Command-Based Game' : 'No-Command Game'} ·{' '}
              {getGenreLabel(activeConfig.genre)} · {activeConfig.artStyle} ·{' '}
              <span className="capitalize">{activeConfig.difficultyLabel}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('assets')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-violet-500/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Asset Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('creator')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Customize with AI</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            {savedToast ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Project</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dedicated Playable Viewport + Controls Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <GamePreviewPlayer
            config={activeConfig}
            soundEnabled={soundEnabled}
            onToggleSound={onToggleSound}
            onTelemetry={onTelemetry}
            onGameOverScore={onGameOverScore}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-5">
          <div className="space-y-1">
            <div className="text-xs font-medium text-cyan-300">
              {isCommandBased ? 'Keyboard Controls' : 'Pointer & Touch Interaction'}
            </div>
            <h3 className="text-base font-semibold text-white">How to Play</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{activeConfig.tagline}</p>
          </div>

          {isCommandBased ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
                <span>Required Keyboard Bindings</span>
              </div>
              <div className="space-y-2">
                {keyboardBindings.map((kb) => (
                  <div
                    key={kb.keys}
                    className="rounded-lg border border-slate-800 bg-[#060913] px-3 py-2.5 space-y-1"
                  >
                    <div className="text-xs font-mono font-semibold text-cyan-300">{kb.keys}</div>
                    <div className="text-xs text-slate-300">{kb.action}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <MousePointerClick className="w-3.5 h-3.5 text-violet-400" />
                <span>Zero Keyboard Input Required</span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#060913] p-3.5 text-xs text-slate-300 leading-relaxed">
                {activeConfig.rules.controlsHint}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-800/80 space-y-2.5 text-xs">
            <div>
              <div className="text-slate-500">Objective</div>
              <div className="text-slate-200 mt-0.5 leading-relaxed">
                {activeConfig.rules.objective}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Win Condition</div>
              <div className="text-slate-200 mt-0.5 leading-relaxed">
                {activeConfig.rules.winCondition}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Live Parameter Optimizer */}
      <ParameterOptimizer
        config={activeConfig}
        preferDemoMode={preferDemoMode}
        onUpdateParameters={onUpdateParameters}
      />
    </div>
  );
};
