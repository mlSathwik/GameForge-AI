import React, { useRef, useState } from 'react';
import {
  Search,
  FolderOpen,
  Copy,
  Trash2,
  Download,
  Pencil,
  Check,
  X,
  Upload,
  Plus,
} from 'lucide-react';
import type {
  GameConfig,
  GameGenre,
  InteractionCategory,
  NavSection,
  SavedProject,
} from '../types/game';
import {
  ALL_VALID_GENRES,
  getGenreLabel,
  getInteractionCategory,
  validateAndNormalizeConfig,
} from '../data/presets';
import { exportConfigAsJson } from '../utils/storage';

interface MyProjectsViewProps {
  projects: SavedProject[];
  activeConfig: GameConfig;
  onOpenProject: (project: SavedProject) => void;
  onSaveCurrent: () => void;
  onRenameProject: (id: string, nextName: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportProject: (config: GameConfig) => void;
  onNavigate: (section: NavSection) => void;
}

export const MyProjectsView: React.FC<MyProjectsViewProps> = ({
  projects,
  activeConfig,
  onOpenProject,
  onSaveCurrent,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onImportProject,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InteractionCategory>('all');
  const [genreFilter, setGenreFilter] = useState<'all' | GameGenre>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [savedNow, setSavedNow] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = projects.filter((p) => {
    const cat = getInteractionCategory(p.config.genre, p.config.interactionType);
    const matchesCategory = categoryFilter === 'all' || cat === categoryFilter;
    const matchesGenre =
      genreFilter === 'all' ||
      p.config.genre === genreFilter ||
      (genreFilter === 'adventure' && p.config.genre === 'treasure-collector');
    const matchesQuery =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.config.title.toLowerCase().includes(query.toLowerCase()) ||
      p.config.artStyle.toLowerCase().includes(query.toLowerCase()) ||
      getGenreLabel(p.config.genre).toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesGenre && matchesQuery;
  });

  const handleStartRename = (proj: SavedProject) => {
    setEditingId(proj.id);
    setDraftName(proj.name);
  };

  const handleConfirmRename = (id: string) => {
    if (draftName.trim()) {
      onRenameProject(id, draftName.trim());
    }
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const normalized = validateAndNormalizeConfig(
          parsed,
          parsed.prompt || 'Imported game configuration',
          parsed.genre || 'space-shooter',
          parsed.artStyle || 'Neon Sci-Fi',
          parsed.difficultyLabel || 'medium',
          parsed.parameters?.gameDuration || 60,
          parsed.interactionType
        );
        onImportProject({ ...normalized, id: `game-${Date.now()}`, source: 'custom' });
      } catch {
        setImportError('Invalid JSON configuration file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveCurrent = () => {
    onSaveCurrent();
    setSavedNow(true);
    window.setTimeout(() => setSavedNow(false), 2000);
  };

  const filterGenreList = ALL_VALID_GENRES.filter((g) => g !== 'treasure-collector');

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">My Projects</h2>
          <p className="text-xs text-slate-400">
            Manage, rename, duplicate, and export your saved GameForge AI prototypes (Browser
            Local Storage).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCurrent}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            {savedNow ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{savedNow ? 'Saved to Projects' : `Save Active (${activeConfig.title})`}</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          {importError}
        </div>
      )}

      {/* Search & Category/Genre Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved prototypes..."
            className="w-full rounded-lg border border-slate-800 bg-[#0B101E] pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B101E] border border-slate-800">
            {(
              [
                { id: 'all', label: 'All Categories' },
                { id: 'command-based', label: 'Command-Based' },
                { id: 'no-command', label: 'No-Command' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter saved projects by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value as 'all' | GameGenre)}
            className="rounded-lg border border-slate-800 bg-[#0B101E] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Genres</option>
            {filterGenreList.map((g) => (
              <option key={g} value={g}>
                {getGenreLabel(g)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">
            {projects.length === 0
              ? 'No projects saved yet. Generate or load a game to save it here.'
              : 'No saved projects match your current filter.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('creator')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Game</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((proj) => {
            const isEditing = editingId === proj.id;
            return (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-2">
                  <div className="text-xs text-slate-400">
                    {getGenreLabel(proj.config.genre)} · {proj.config.artStyle} ·{' '}
                    <span className="capitalize">{proj.config.difficultyLabel}</span>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleConfirmRename(proj.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 rounded-md border border-cyan-500 bg-[#060913] px-2.5 py-1 text-sm text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmRename(proj.id)}
                        className="p-1.5 rounded-md bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                        title="Save name"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-md bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-white truncate">{proj.name}</h3>
                      <button
                        type="button"
                        onClick={() => handleStartRename(proj)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-slate-800/70 transition-colors cursor-pointer"
                        title="Rename project"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-slate-400 line-clamp-2">{proj.config.tagline}</p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-slate-400 tabular-nums">
                    <span>
                      High Score <strong className="text-cyan-300">{proj.highScore}</strong>
                    </span>
                    <span>
                      Duration <strong className="text-slate-200">{proj.config.parameters.gameDuration}s</strong>
                    </span>
                    <span>Updated {new Date(proj.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Open & Play</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDuplicateProject(proj.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
                      title="Duplicate project"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportConfigAsJson(proj.config, proj.name)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
                      title="Export JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors cursor-pointer"
                      title="Delete project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
