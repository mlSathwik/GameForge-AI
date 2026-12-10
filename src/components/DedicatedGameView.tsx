import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Wand2,
  Check,
  Palette,
} from 'lucide-react';
import type {
  ControlBindings,
  DifficultyLevel,
  GameConfig,
  GameParameters,
  GameTelemetry,
  NavSection,
} from '../types/game';
import { getGenreLabel, getInteractionCategory } from '../data/presets';
import { GamePreviewPlayer } from '../game/GamePreviewPlayer';
import { ParameterOptimizer } from './ParameterOptimizer';
import { GameInstructionsPanel } from './GameInstructionsPanel';

interface DedicatedGameViewProps {
  activeConfig: GameConfig;
  preferDemoMode: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUpdateParameters: (next: GameParameters, difficultyLabel?: DifficultyLevel) => void;
  onUpdateControls: (next: ControlBindings) => void;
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
  onUpdateControls,
  onSaveProject,
  onTelemetry,
  onGameOverScore,
  onNavigate,
}) => {
  const [savedToast, setSavedToast] = useState(false);

  const category = getInteractionCategory(activeConfig.genre, activeConfig.interactionType);
  const isCommandBased = category === 'command-based';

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

      {/* Dedicated Playable Viewport + Game Instructions Panel */}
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

        <div className="xl:col-span-4">
          <GameInstructionsPanel
            config={activeConfig}
            onUpdateControls={onUpdateControls}
            compact
          />
        </div>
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
