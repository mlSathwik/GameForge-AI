import React, { useState } from 'react';
import {
  Plus,
  Play,
  FolderOpen,
  Gamepad2,
  ArrowRight,
  Download,
} from 'lucide-react';
import type {
  FeaturedTemplate,
  GameConfig,
  NavSection,
  SavedProject,
} from '../types/game';
import { FEATURED_TEMPLATES, getGenreLabel } from '../data/presets';
import { exportConfigAsJson } from '../utils/storage';

interface DashboardViewProps {
  activeConfig: GameConfig;
  projects: SavedProject[];
  totalCreatedCount: number;
  aiConfigured: boolean;
  geminiVerified?: boolean;
  preferDemoMode: boolean;
  onNavigate: (section: NavSection) => void;
  onLoadTemplate: (template: FeaturedTemplate, openCreator?: boolean) => void;
  onOpenProject: (project: SavedProject) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeConfig,
  projects,
  totalCreatedCount,
  aiConfigured,
  geminiVerified,
  preferDemoMode,
  onNavigate,
  onLoadTemplate,
  onOpenProject,
}) => {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const topScore = projects.reduce((max, p) => Math.max(max, p.highScore), 0);
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-xl border border-slate-800/90 bg-gradient-to-br from-[#0F172A] via-[#0B101E] to-[#13102B] p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="text-xs font-medium text-cyan-300">
              AI Game Creation Platform · Phaser 3 Engine ·{' '}
              {preferDemoMode
                ? 'Demo Mode Active'
                : geminiVerified
                  ? 'Gemini AI Verified'
                  : aiConfigured
                    ? 'Gemini API Key Configured'
                    : 'API Key Not Configured'}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Turn Your Imagination Into Games
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Describe a game concept in plain English and GameForge AI builds a playable 2D
              prototype with custom physics parameters, synthesized visual assets, and real-time
              gameplay tuning.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('creator')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Quick Create Game</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 hover:bg-cyan-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Explore Game Library (12)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assets')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Asset Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#060913]/80 p-5 space-y-3">
            <div className="text-xs font-medium text-slate-400">Active Prototype</div>
            <div className="text-lg font-semibold text-white truncate">{activeConfig.title}</div>
            <div className="text-xs text-slate-400">
              {getGenreLabel(activeConfig.genre)} · {activeConfig.artStyle} ·{' '}
              {activeConfig.parameters.gameDuration}s
            </div>
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 hover:bg-cyan-500/25 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Active Prototype</span>
            </button>
          </div>
        </div>
      </section>

      {/* Key KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Total Games Created</div>
          <div className="text-2xl font-mono font-semibold text-white tabular-nums">
            {totalCreatedCount}
          </div>
          <div className="text-xs text-slate-500">Session & saved prototypes</div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Saved Projects</div>
          <div className="text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
            {projects.length}
          </div>
          <div className="text-xs text-slate-500">Persisted in Local Storage</div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Best High Score</div>
          <div className="text-2xl font-mono font-semibold text-violet-300 tabular-nums">
            {topScore}
          </div>
          <div className="text-xs text-slate-500">Across playable runs</div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Playable Engines</div>
          <div className="text-2xl font-mono font-semibold text-emerald-300 tabular-nums">12</div>
          <div className="text-xs text-slate-500">6 Command-Based · 6 No-Command</div>
        </div>
      </section>

      {/* Featured Game Templates */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-white">Featured Game Templates</h2>
            <p className="text-xs text-slate-400">
              Jump directly into playable prototypes or browse all 12 titles in the Game Library.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            Browse All 12 Games
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {FEATURED_TEMPLATES.map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-xl border border-slate-800/90 bg-[#0B101E] overflow-hidden flex flex-col justify-between hover:border-cyan-500/40 transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-[#060913] relative overflow-hidden">
                  {!brokenImages[tpl.id] ? (
                    <img
                      src={tpl.imageUrl}
                      alt={tpl.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [tpl.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-[#0B101E] text-slate-400 gap-2 p-4">
                      <Gamepad2 className="w-8 h-8 text-cyan-400" />
                      <span className="text-xs font-medium">{tpl.title}</span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <div className="text-xs text-slate-400">
                    {tpl.config.interactionType === 'no-command' ? 'No-Command' : 'Command-Based'} ·{' '}
                    {getGenreLabel(tpl.genre)}
                  </div>
                  <h3 className="text-base font-semibold text-white">{tpl.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {tpl.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadTemplate(tpl, false)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLoadTemplate(tpl, true)}
                  className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recently Created Games */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-white">Recently Created Games</h2>
            <p className="text-xs text-slate-400">
              Your latest saved prototypes stored locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            View All Projects
          </button>
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-8 text-center space-y-3">
            <p className="text-sm text-slate-300">No saved projects yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('creator')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Your First Game</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] divide-y divide-slate-800/80">
            {recentProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-900/40 transition-colors"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-semibold text-white truncate">{proj.name}</div>
                  <div className="text-xs text-slate-400">
                    {getGenreLabel(proj.config.genre)} · {proj.config.artStyle} · High Score{' '}
                    <span className="font-mono text-cyan-300">{proj.highScore}</span> ·{' '}
                    {new Date(proj.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 hover:border-cyan-500/50 transition-colors cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Open & Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportConfigAsJson(proj.config, proj.name)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800/70 text-slate-300 border border-slate-700 hover:text-white transition-colors cursor-pointer"
                    title="Export configuration JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
