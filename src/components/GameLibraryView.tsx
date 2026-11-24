import React, { useMemo, useState } from 'react';
import {
  Search,
  Play,
  Gamepad2,
  Keyboard,
  MousePointerClick,
  Wand2,
} from 'lucide-react';
import type {
  DifficultyLevel,
  GameGenre,
  InteractionCategory,
  LibraryGameEntry,
  NavSection,
} from '../types/game';
import { GAME_LIBRARY, getGenreLabel } from '../data/presets';

interface GameLibraryViewProps {
  onPlayGame: (entry: LibraryGameEntry) => void;
  onCustomizeGame: (entry: LibraryGameEntry) => void;
  onNavigate: (section: NavSection) => void;
}

type CategoryFilter = 'all' | InteractionCategory;

export const GameLibraryView: React.FC<GameLibraryViewProps> = ({
  onPlayGame,
  onCustomizeGame,
  onNavigate,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<'all' | GameGenre>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const availableGenres = useMemo(() => {
    const base =
      categoryFilter === 'all'
        ? GAME_LIBRARY
        : GAME_LIBRARY.filter((g) => g.category === categoryFilter);
    return Array.from(new Set(base.map((g) => g.genre)));
  }, [categoryFilter]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAME_LIBRARY.filter((g) => {
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (genreFilter !== 'all' && g.genre !== genreFilter) return false;
      if (difficultyFilter !== 'all' && g.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        getGenreLabel(g.genre).toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery, genreFilter, difficultyFilter]);

  const commandCount = GAME_LIBRARY.filter((g) => g.category === 'command-based').length;
  const noCommandCount = GAME_LIBRARY.filter((g) => g.category === 'no-command').length;

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategoryFilter(next);
    setGenreFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white tracking-tight">Game Library</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Explore {GAME_LIBRARY.length} instant-play 2D games organized across Keyboard
            Command-Based and Pointer/Touch No-Command experiences.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('creator')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Generate Custom AI Game</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0B101E] p-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#060913] border border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            All Games ({GAME_LIBRARY.length})
          </button>
          <button
            type="button"
            onClick={() => handleCategoryChange('command-based')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === 'command-based'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Command-Based Games ({commandCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleCategoryChange('no-command')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === 'no-command'
                ? 'bg-violet-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>No-Command Games ({noCommandCount})</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games or genres..."
              className="w-full sm:w-56 rounded-lg border border-slate-800 bg-[#060913] pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <select
            aria-label="Filter by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value as 'all' | GameGenre)}
            className="rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Genres</option>
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {getGenreLabel(g)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'all' | DifficultyLevel)}
            className="rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Category Explanation Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl border border-slate-800/80 bg-[#0B101E] px-4 py-3 flex items-center gap-3">
          <Keyboard className="w-4 h-4 text-cyan-400 shrink-0" />
          <div className="text-slate-300">
            <strong className="text-white">Command-Based Games:</strong> Controlled with keyboard
            bindings (WASD, Arrows, Space, Shift) with live Phaser physics.
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#0B101E] px-4 py-3 flex items-center gap-3">
          <MousePointerClick className="w-4 h-4 text-violet-400 shrink-0" />
          <div className="text-slate-300">
            <strong className="text-white">No-Command Games:</strong> Zero keyboard commands
            needed — play purely with mouse clicks, touch taps, or drag-and-drop.
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-12 text-center space-y-3">
          <p className="text-sm text-slate-300">No games match your current search or filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
              setGenreFilter('all');
              setDifficultyFilter('all');
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredGames.map((entry) => {
            const isCmd = entry.category === 'command-based';
            return (
              <article
                key={entry.id}
                className="group rounded-xl border border-slate-800/90 bg-[#0B101E] overflow-hidden flex flex-col justify-between hover:border-cyan-500/45 transition-all"
              >
                <div>
                  <div className="aspect-[16/10] w-full bg-[#060913] relative overflow-hidden">
                    {!brokenImages[entry.id] ? (
                      <img
                        src={entry.thumbnailUrl}
                        alt={entry.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [entry.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-[#0B101E] text-slate-400 gap-2 p-4">
                        <Gamepad2 className="w-8 h-8 text-cyan-400" />
                        <span className="text-xs font-medium">{entry.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B101E] to-transparent" />
                  </div>

                  <div className="px-5 pt-2 pb-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                      <span className={isCmd ? 'text-cyan-300' : 'text-violet-300'}>
                        {isCmd ? 'Command-Based' : 'No-Command'}
                      </span>
                      <span className="text-slate-400 capitalize">
                        {getGenreLabel(entry.genre)} · {entry.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white tracking-tight">{entry.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {entry.shortDescription}
                    </p>

                    <div className="pt-1 text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                      {isCmd ? (
                        <Keyboard className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      ) : (
                        <MousePointerClick className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      )}
                      <span className="truncate">{entry.interactionSummary}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-800/70 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPlayGame(entry)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCustomizeGame(entry)}
                    className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer whitespace-nowrap"
                    title="Open in AI Game Creator"
                  >
                    Studio
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
