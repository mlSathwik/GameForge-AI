import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Wand2,
} from 'lucide-react';
import type {
  BalanceSuggestion,
  DifficultyLevel,
  GameConfig,
  GameParameters,
} from '../types/game';
import {
  analyzeLocalBalance,
  DIFFICULTY_PRESETS,
  GAME_LIBRARY,
  getInteractionCategory,
} from '../data/presets';
import { fetchAiBalanceAdvice } from '../utils/api';

interface ParameterOptimizerProps {
  config: GameConfig;
  preferDemoMode: boolean;
  onUpdateParameters: (next: GameParameters, difficultyLabel?: DifficultyLevel) => void;
}

interface SliderField {
  key: keyof GameParameters;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  commandOnly?: boolean;
}

const SLIDER_FIELDS: SliderField[] = [
  { key: 'playerSpeed', label: 'Player / Action Speed', min: 120, max: 500, step: 5, unit: 'px/s', commandOnly: true },
  { key: 'enemySpeed', label: 'Enemy / Hazard Speed', min: 60, max: 420, step: 5, unit: 'px/s', commandOnly: true },
  { key: 'gravity', label: 'Gravity', min: 0, max: 1200, step: 20, unit: 'px/s²', commandOnly: true },
  { key: 'difficulty', label: 'Difficulty', min: 1, max: 10, step: 1, unit: '/ 10' },
  { key: 'spawnRate', label: 'Spawn / Intensity Rate', min: 1, max: 10, step: 1, unit: '/ 10' },
  { key: 'playerHealth', label: 'Player Health / Lives', min: 1, max: 10, step: 1, unit: 'HP', commandOnly: true },
  { key: 'gameDuration', label: 'Game Duration', min: 20, max: 180, step: 5, unit: 'sec' },
];

export const ParameterOptimizer: React.FC<ParameterOptimizerProps> = ({
  config,
  preferDemoMode,
  onUpdateParameters,
}) => {
  const [aiSuggestions, setAiSuggestions] = useState<BalanceSuggestion[] | null>(null);
  const [adviceSource, setAdviceSource] = useState<'gemini' | 'heuristic'>('heuristic');
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  const isCommandBased =
    getInteractionCategory(config.genre, config.interactionType) === 'command-based';

  const visibleSliders = useMemo(
    () =>
      isCommandBased
        ? SLIDER_FIELDS
        : SLIDER_FIELDS.filter((f) => !f.commandOnly),
    [isCommandBased]
  );

  const localSuggestions = useMemo(
    () => analyzeLocalBalance(config.parameters, config.genre),
    [config.parameters, config.genre]
  );

  const activeSuggestions = aiSuggestions ?? localSuggestions;

  const handleSliderChange = (key: keyof GameParameters, value: number) => {
    setAiSuggestions(null);
    onUpdateParameters({
      ...config.parameters,
      [key]: value,
    });
  };

  const applyPreset = (level: DifficultyLevel) => {
    setAiSuggestions(null);
    const preset = DIFFICULTY_PRESETS[level];
    onUpdateParameters(
      {
        ...preset,
        gravity:
          config.genre === 'platformer' || config.genre === 'endless-runner'
            ? preset.gravity
            : 0,
      },
      level
    );
  };

  const handleResetDefaults = () => {
    setAiSuggestions(null);
    const base =
      GAME_LIBRARY.find((t) => t.genre === config.genre)?.config.parameters ??
      GAME_LIBRARY.find(
        (t) => t.genre === 'adventure' && config.genre === 'treasure-collector'
      )?.config.parameters ??
      DIFFICULTY_PRESETS.medium;
    onUpdateParameters({ ...base }, 'medium');
  };

  const handleRequestAiReview = async () => {
    setLoadingAdvice(true);
    const res = await fetchAiBalanceAdvice(config.parameters, config.genre, preferDemoMode);
    setAiSuggestions(res.suggestions);
    setAdviceSource(res.source);
    setLoadingAdvice(false);
  };

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-base font-semibold text-white">Game Parameter Optimization</h3>
            <p className="text-xs text-slate-400">
              {isCommandBased
                ? 'Live adjustments apply immediately to the active Phaser 3 physics simulation.'
                : 'Tune puzzle difficulty, pacing intensity, and session duration live.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#060913] border border-slate-800">
            {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => applyPreset(lvl)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  config.difficultyLabel === lvl
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
        {visibleSliders.map((field) => {
          const val = config.parameters[field.key];
          return (
            <div key={field.key} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`slider-${field.key}`} className="font-medium text-slate-200">
                  {field.label}
                </label>
                <span className="font-mono tabular-nums text-cyan-300 font-semibold">
                  {val} {field.unit}
                </span>
              </div>
              <input
                id={`slider-${field.key}`}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={val}
                onChange={(e) => handleSliderChange(field.key, Number(e.target.value))}
                className="w-full gf-slider"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>{field.min}</span>
                <span>{field.max}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Balance Suggestions */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-medium text-slate-300">
            AI Balance Analysis ·{' '}
            <span className="text-slate-400">
              {adviceSource === 'gemini' ? 'Gemini AI Review' : 'Real-Time Heuristic'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRequestAiReview}
            disabled={loadingAdvice}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{loadingAdvice ? 'Analyzing...' : 'Refresh AI Suggestions'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeSuggestions.map((s) => {
            const Icon =
              s.severity === 'warning'
                ? AlertTriangle
                : s.severity === 'balanced'
                  ? CheckCircle2
                  : Lightbulb;
            const toneClass =
              s.severity === 'warning'
                ? 'border-amber-500/30 bg-amber-500/5 text-amber-200'
                : s.severity === 'balanced'
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-200'
                  : 'border-violet-500/30 bg-violet-500/5 text-violet-200';
            const iconColor =
              s.severity === 'warning'
                ? 'text-amber-400'
                : s.severity === 'balanced'
                  ? 'text-emerald-400'
                  : 'text-violet-400';

            return (
              <div
                key={s.id}
                className={`rounded-lg border p-3 flex items-start gap-2.5 text-xs ${toneClass}`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-100">{s.title}</div>
                  <div className="text-slate-300 leading-relaxed">{s.message}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
