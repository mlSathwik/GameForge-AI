import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  MousePointerClick,
  RotateCcw,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';
import type { ControlAction, ControlBindings, GameConfig, GameGenre } from '../types/game';
import {
  formatKeyLabel,
  getDefaultControlsForGenre,
  getGenreLabel,
  getInteractionCategory,
} from '../data/presets';

interface GameInstructionsPanelProps {
  config: GameConfig;
  onUpdateControls: (next: ControlBindings) => void;
  compact?: boolean;
}

interface ControlSlot {
  field: ControlAction;
  label: string;
  allowMouse?: boolean;
}

function getControlSlotsForGenre(genre: GameGenre): ControlSlot[] {
  switch (genre) {
    case 'space-shooter':
      return [
        { field: 'moveUp', label: 'Move Forward / Up' },
        { field: 'moveDown', label: 'Move Backward / Down' },
        { field: 'moveLeft', label: 'Move Left' },
        { field: 'moveRight', label: 'Move Right' },
        { field: 'action', label: 'Shoot / Fire', allowMouse: true },
        { field: 'start', label: 'Start Game' },
      ];
    case 'platformer':
      return [
        { field: 'moveLeft', label: 'Move Left' },
        { field: 'moveRight', label: 'Move Right' },
        { field: 'jump', label: 'Jump / Double-Jump', allowMouse: true },
        { field: 'start', label: 'Start Game' },
      ];
    case 'endless-runner':
      return [
        { field: 'jump', label: 'Jump / Double-Jump', allowMouse: true },
        { field: 'moveDown', label: 'Fast-Drop' },
        { field: 'start', label: 'Start Game' },
      ];
    case 'snake':
      return [
        { field: 'moveUp', label: 'Turn North / Up' },
        { field: 'moveDown', label: 'Turn South / Down' },
        { field: 'moveLeft', label: 'Turn West / Left' },
        { field: 'moveRight', label: 'Turn East / Right' },
        { field: 'start', label: 'Start Game' },
      ];
    case 'racing':
      return [
        { field: 'moveUp', label: 'Accelerate / Forward' },
        { field: 'moveDown', label: 'Brake / Backward' },
        { field: 'moveLeft', label: 'Steer Left' },
        { field: 'moveRight', label: 'Steer Right' },
        { field: 'start', label: 'Start Game' },
      ];
    case 'adventure':
    case 'treasure-collector':
      return [
        { field: 'moveUp', label: 'Move Forward / Up' },
        { field: 'moveDown', label: 'Move Backward / Down' },
        { field: 'moveLeft', label: 'Move Left' },
        { field: 'moveRight', label: 'Move Right' },
        { field: 'dash', label: 'Dash / Boost' },
        { field: 'action', label: 'Stun Pulse / Action', allowMouse: true },
        { field: 'start', label: 'Start Game' },
      ];
    default:
      return [{ field: 'start', label: 'Start Game' }];
  }
}

function keyEventToControlToken(e: KeyboardEvent): string | null {
  if (e.code === 'Space') return 'SPACE';
  if (e.code === 'Enter') return 'ENTER';
  if (e.code === 'ArrowUp') return 'UP';
  if (e.code === 'ArrowDown') return 'DOWN';
  if (e.code === 'ArrowLeft') return 'LEFT';
  if (e.code === 'ArrowRight') return 'RIGHT';
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') return 'SHIFT';
  if (e.code === 'Tab') return 'TAB';
  if (/^[a-zA-Z0-9]$/.test(e.key)) return e.key.toUpperCase();
  return null;
}

export const GameInstructionsPanel: React.FC<GameInstructionsPanelProps> = ({
  config,
  onUpdateControls,
  compact = false,
}) => {
  const [listeningField, setListeningField] = useState<ControlAction | null>(null);
  const category = getInteractionCategory(config.genre, config.interactionType);
  const isCommandBased = category === 'command-based';
  const activeControls: ControlBindings =
    config.controls ?? getDefaultControlsForGenre(config.genre);
  const slots = getControlSlotsForGenre(config.genre);

  useEffect(() => {
    if (!listeningField) return;

    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setListeningField(null);
        return;
      }
      const token = keyEventToControlToken(e);
      if (!token) return;

      onUpdateControls({
        ...activeControls,
        [listeningField]: token,
      });
      setListeningField(null);
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [listeningField, activeControls, onUpdateControls]);

  const handleResetControls = () => {
    setListeningField(null);
    onUpdateControls(getDefaultControlsForGenre(config.genre));
  };

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-white">Game Instructions & Live Controls</h3>
            <p className="text-xs text-slate-400">
              {isCommandBased ? 'Command-Based' : 'No-Command'} · {getGenreLabel(config.genre)} ·
              Click any binding to customize controls live.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetControls}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#060913] text-slate-300 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Controls</span>
        </button>
      </div>

      {/* Unsupported Mechanic Notice (when prompt requested 3D/multiplayer/VR/etc.) */}
      {config.unsupportedNotes && config.unsupportedNotes.length > 0 && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Engine Capability Notice</span>
          </div>
          {config.unsupportedNotes.map((note, idx) => (
            <p key={idx} className="text-xs text-amber-100/90 leading-relaxed">
              {note}
            </p>
          ))}
        </div>
      )}

      {/* Rules Grid */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-3 text-xs`}>
        <div className="rounded-lg border border-slate-800/80 bg-[#060913] p-3 space-y-1">
          <div className="text-slate-500 font-medium">Objective</div>
          <div className="text-slate-200 leading-relaxed">{config.rules.objective}</div>
        </div>
        <div className="rounded-lg border border-slate-800/80 bg-[#060913] p-3 space-y-1">
          <div className="text-slate-500 font-medium">Win & Lose Conditions</div>
          <div className="text-slate-200 leading-relaxed">{config.rules.winCondition}</div>
          <div className="text-slate-400 leading-relaxed">{config.rules.hazardSummary}</div>
        </div>
      </div>

      {/* Scoring Summary */}
      <div className="flex flex-wrap items-center gap-4 text-xs px-3 py-2 rounded-lg border border-slate-800/80 bg-[#060913]">
        <span className="text-slate-400">
          Collectible:{' '}
          <strong className="text-amber-300 font-mono">
            +{config.rules.pointsPerCollectible} pts
          </strong>{' '}
          ({config.entities.collectibleName})
        </span>
        {config.rules.pointsPerEnemy > 0 && (
          <span className="text-slate-400">
            Enemy Defeat:{' '}
            <strong className="text-cyan-300 font-mono">+{config.rules.pointsPerEnemy} pts</strong> (
            {config.entities.enemyName})
          </span>
        )}
        <span className="text-slate-400">
          Health:{' '}
          <strong className="text-emerald-300 font-mono">{config.parameters.playerHealth}</strong>
        </span>
      </div>

      {/* Dynamic Control Bindings Editor */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          {isCommandBased ? (
            <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <MousePointerClick className="w-3.5 h-3.5 text-violet-400" />
          )}
          <span>
            {isCommandBased
              ? 'Active Controls (Click a key pill, then press any keyboard key)'
              : 'Pointer Interaction & Start Key'}
          </span>
        </div>

        {!isCommandBased && (
          <div className="rounded-lg border border-slate-800 bg-[#060913] px-3 py-2.5 text-xs text-slate-300">
            {config.rules.controlsHint}
          </div>
        )}

        <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-2`}>
          {slots.map((slot) => {
            const isListening = listeningField === slot.field;
            const currentToken = activeControls[slot.field];
            return (
              <div
                key={slot.field}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#060913] px-3 py-2"
              >
                <span className="text-xs text-slate-300">{slot.label}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {slot.allowMouse && currentToken !== 'MOUSE_LEFT' && (
                    <button
                      type="button"
                      onClick={() => {
                        setListeningField(null);
                        onUpdateControls({ ...activeControls, [slot.field]: 'MOUSE_LEFT' });
                      }}
                      className="px-2 py-1 rounded text-[10px] font-medium bg-slate-800/80 text-slate-400 hover:text-cyan-200 border border-slate-700 cursor-pointer"
                      title="Bind to Mouse Click"
                    >
                      Mouse
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setListeningField(isListening ? null : slot.field)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      isListening
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 animate-pulse'
                        : 'bg-slate-900 border-slate-700 text-cyan-300 hover:border-cyan-500/60'
                    }`}
                  >
                    {isListening ? 'Press a key...' : formatKeyLabel(currentToken)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
