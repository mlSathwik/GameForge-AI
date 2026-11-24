import React, { useEffect, useState } from 'react';
import {
  Wand2,
  Save,
  Download,
  Palette,
  Info,
  Check,
  AlertCircle,
  Loader2,
  Keyboard,
  MousePointerClick,
} from 'lucide-react';
import type {
  ArtStyle,
  DifficultyLevel,
  GameConfig,
  GameGenre,
  GameParameters,
  GameTelemetry,
  InteractionCategory,
  NavSection,
} from '../types/game';
import {
  ART_STYLES,
  EXAMPLE_PROMPTS,
  NO_COMMAND_GENRES,
  getGenreLabel,
  getInteractionCategory,
} from '../data/presets';
import { generateGameConfig } from '../utils/api';
import { exportConfigAsJson } from '../utils/storage';
import { GamePreviewPlayer } from '../game/GamePreviewPlayer';
import { ParameterOptimizer } from './ParameterOptimizer';

interface GameCreatorViewProps {
  activeConfig: GameConfig;
  defaultGenre: GameGenre;
  defaultDifficulty: DifficultyLevel;
  defaultDuration: number;
  preferDemoMode: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onConfigChange: (next: GameConfig) => void;
  onUpdateParameters: (next: GameParameters, difficultyLabel?: DifficultyLevel) => void;
  onSaveProject: (config: GameConfig) => void;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onGameOverScore: (score: number) => void;
  onNavigate: (section: NavSection) => void;
  onRecordGeneration: (timeMs: number) => void;
}

const CREATOR_COMMAND_GENRES: GameGenre[] = [
  'space-shooter',
  'platformer',
  'endless-runner',
  'snake',
  'racing',
  'adventure',
];

const GENERATION_STEPS = [
  'Understanding game concept...',
  'Designing gameplay mechanics...',
  'Configuring game rules and entities...',
  'Preparing playable interactive preview...',
];

export const GameCreatorView: React.FC<GameCreatorViewProps> = ({
  activeConfig,
  defaultGenre,
  defaultDifficulty,
  defaultDuration,
  preferDemoMode,
  soundEnabled,
  onToggleSound,
  onConfigChange,
  onUpdateParameters,
  onSaveProject,
  onTelemetry,
  onGameOverScore,
  onNavigate,
  onRecordGeneration,
}) => {
  const initialCategory = getInteractionCategory(activeConfig.genre, activeConfig.interactionType);
  const [interactionType, setInteractionType] = useState<InteractionCategory>(initialCategory);
  const [prompt, setPrompt] = useState(activeConfig.prompt);
  const [genre, setGenre] = useState<GameGenre>(
    activeConfig.genre === 'treasure-collector' ? 'adventure' : activeConfig.genre
  );
  const [artStyle, setArtStyle] = useState<ArtStyle>(activeConfig.artStyle);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(activeConfig.difficultyLabel);
  const [duration, setDuration] = useState<number>(activeConfig.parameters.gameDuration);

  const [generating, setGenerating] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setPrompt(activeConfig.prompt);
    const cat = getInteractionCategory(activeConfig.genre, activeConfig.interactionType);
    setInteractionType(cat);
    setGenre(activeConfig.genre === 'treasure-collector' ? 'adventure' : activeConfig.genre);
    setArtStyle(activeConfig.artStyle);
    setDifficulty(activeConfig.difficultyLabel);
    setDuration(activeConfig.parameters.gameDuration);
  }, [activeConfig.id, activeConfig.genre, activeConfig.interactionType]);

  const handleInteractionSwitch = (nextCat: InteractionCategory) => {
    setInteractionType(nextCat);
    if (nextCat === 'command-based' && NO_COMMAND_GENRES.includes(genre)) {
      setGenre('space-shooter');
    } else if (nextCat === 'no-command' && !NO_COMMAND_GENRES.includes(genre)) {
      setGenre('bubble-shooter');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || generating) return;

    setGenerating(true);
    setStepIndex(0);
    setStatusNote(null);

    const interval = window.setInterval(() => {
      setStepIndex((prev) => Math.min(GENERATION_STEPS.length - 1, prev + 1));
    }, 520);

    const started = performance.now();
    const result = await generateGameConfig({
      prompt: prompt.trim(),
      genre,
      artStyle,
      difficulty,
      duration,
      interactionType,
      forceDemo: preferDemoMode,
    });
    const elapsed = Math.round(performance.now() - started);

    window.clearInterval(interval);
    setStepIndex(GENERATION_STEPS.length - 1);

    window.setTimeout(() => {
      setGenerating(false);
      onConfigChange(result.config);
      onRecordGeneration(result.config.generationTimeMs || elapsed);
      if (result.note) {
        setStatusNote(result.note);
      } else {
        setStatusNote(
          `Generated "${result.config.title}" via Gemini AI in ${result.config.generationTimeMs} ms.`
        );
      }
    }, 300);
  };

  const handleSave = () => {
    onSaveProject(activeConfig);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const genreOptions =
    interactionType === 'no-command' ? NO_COMMAND_GENRES : CREATOR_COMMAND_GENRES;

  const activeCategory = getInteractionCategory(activeConfig.genre, activeConfig.interactionType);

  return (
    <div className="space-y-6">
      {/* Top Split: Prompt Form + Live Playable Game Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: AI Game Creator Form */}
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-white">AI Game Creator</h2>
              <p className="text-xs text-slate-400">
                Describe your gameplay idea and choose Command-Based or No-Command interaction.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const defCat = getInteractionCategory(defaultGenre);
                setInteractionType(defCat);
                setGenre(defaultGenre === 'treasure-collector' ? 'adventure' : defaultGenre);
                setDifficulty(defaultDifficulty);
                setDuration(defaultDuration);
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#060913] text-slate-300 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Apply default genre, difficulty, and duration from Settings"
            >
              Use Defaults
            </button>
          </div>

          {/* Interaction Category Selector */}
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-300">Interaction Category</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleInteractionSwitch('command-based')}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  interactionType === 'command-based'
                    ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                    : 'bg-[#060913] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5 shrink-0" />
                <span>Command-Based</span>
              </button>
              <button
                type="button"
                onClick={() => handleInteractionSwitch('no-command')}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  interactionType === 'no-command'
                    ? 'bg-violet-500/20 border-violet-500 text-violet-300'
                    : 'bg-[#060913] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                <span>No-Command</span>
              </button>
            </div>
          </div>

          {/* Example Prompts */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Example Prompts</div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setPrompt(ex.prompt);
                    setInteractionType(ex.category);
                    setGenre(ex.genre);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#060913] text-slate-300 border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {/* Natural Language Textarea */}
          <div className="space-y-1.5">
            <label htmlFor="game-prompt" className="block text-xs font-medium text-slate-200">
              Game Concept Description
            </label>
            <textarea
              id="game-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe player mechanics, enemies or puzzles, goals, and pacing..."
              className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
              required
            />
          </div>

          {/* Dropdowns Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="genre-select" className="block text-xs font-medium text-slate-300">
                Game Genre
              </label>
              <select
                id="genre-select"
                value={genre}
                onChange={(e) => setGenre(e.target.value as GameGenre)}
                className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                {genreOptions.map((g) => (
                  <option key={g} value={g}>
                    {getGenreLabel(g)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="style-select" className="block text-xs font-medium text-slate-300">
                Art Style
              </label>
              <select
                id="style-select"
                value={artStyle}
                onChange={(e) => setArtStyle(e.target.value as ArtStyle)}
                className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                {ART_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="diff-select" className="block text-xs font-medium text-slate-300">
                Difficulty
              </label>
              <select
                id="diff-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dur-select" className="block text-xs font-medium text-slate-300">
                Game Duration
              </label>
              <select
                id="dur-select"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value={30}>30 seconds</option>
                <option value={60}>60 seconds</option>
                <option value={90}>90 seconds</option>
                <option value={120}>120 seconds</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={generating || !prompt.trim()}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 disabled:opacity-60 transition-all cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{GENERATION_STEPS[stepIndex]}</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate Game</span>
              </>
            )}
          </button>

          {/* Generation Progress Steps */}
          {generating && (
            <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3 space-y-2">
              {GENERATION_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`flex items-center gap-2 text-xs ${
                    idx < stepIndex
                      ? 'text-emerald-300'
                      : idx === stepIndex
                        ? 'text-cyan-300 font-medium'
                        : 'text-slate-500'
                  }`}
                >
                  <span className="font-mono w-4">{idx < stepIndex ? '✓' : `${idx + 1}.`}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          )}

          {statusNote && !generating && (
            <div className="rounded-lg border border-slate-800 bg-[#060913] px-3.5 py-2.5 flex items-start gap-2 text-xs text-slate-300">
              <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{statusNote}</span>
            </div>
          )}

          {/* Generated Game Blueprint Summary */}
          <div className="pt-3 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Info className="w-3.5 h-3.5 text-violet-400" />
                <span>Generated Configuration</span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {activeCategory === 'command-based' ? 'Command-Based' : 'No-Command'} ·{' '}
                {activeConfig.source === 'gemini'
                  ? 'Gemini AI'
                  : activeConfig.source === 'demo'
                    ? 'Demo Mode'
                    : 'Template'}
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-base font-semibold text-white">{activeConfig.title}</div>
              <div className="text-xs text-slate-400 leading-relaxed">{activeConfig.tagline}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#060913] border border-slate-800/80 p-2.5">
                <div className="text-slate-500">Player</div>
                <div className="text-slate-200 font-medium truncate">
                  {activeConfig.entities.playerName}
                </div>
              </div>
              <div className="rounded-lg bg-[#060913] border border-slate-800/80 p-2.5">
                <div className="text-slate-500">Challenge</div>
                <div className="text-slate-200 font-medium truncate">
                  {activeConfig.entities.enemyName}
                </div>
              </div>
              <div className="rounded-lg bg-[#060913] border border-slate-800/80 p-2.5">
                <div className="text-slate-500">Obstacle</div>
                <div className="text-slate-200 font-medium truncate">
                  {activeConfig.entities.obstacleName}
                </div>
              </div>
              <div className="rounded-lg bg-[#060913] border border-slate-800/80 p-2.5">
                <div className="text-slate-500">Collectible</div>
                <div className="text-slate-200 font-medium truncate">
                  {activeConfig.entities.collectibleName}
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Right: Playable Preview + Quick Actions */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">{activeConfig.title}</h2>
              <p className="text-xs text-slate-400">
                {activeCategory === 'command-based' ? 'Command-Based' : 'No-Command'} ·{' '}
                {getGenreLabel(activeConfig.genre)} · {activeConfig.artStyle} ·{' '}
                {activeConfig.rules.pointsPerCollectible} pts per{' '}
                {activeConfig.entities.collectibleName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('assets')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-violet-500/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Customize Assets</span>
              </button>
              <button
                type="button"
                onClick={() => exportConfigAsJson(activeConfig)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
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

          <GamePreviewPlayer
            config={activeConfig}
            soundEnabled={soundEnabled}
            onToggleSound={onToggleSound}
            onTelemetry={onTelemetry}
            onGameOverScore={onGameOverScore}
          />

          <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400">Win Condition: </span>
              <span className="text-slate-200">{activeConfig.rules.winCondition}</span>
            </div>
            <div>
              <span className="text-slate-400">Challenge Summary: </span>
              <span className="text-slate-200">{activeConfig.rules.hazardSummary}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Parameter Optimization Panel */}
      <ParameterOptimizer
        config={activeConfig}
        preferDemoMode={preferDemoMode}
        onUpdateParameters={onUpdateParameters}
      />
    </div>
  );
};
