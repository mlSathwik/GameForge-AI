import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import type { GameConfig, GameTelemetry, SavedProject } from '../types/game';
import { DIFFICULTY_PRESETS } from '../data/presets';

interface GameAnalyticsViewProps {
  activeConfig: GameConfig;
  telemetry: GameTelemetry;
  projects: SavedProject[];
  totalCreatedCount: number;
  lastGenerationTimeMs: number;
}

export const GameAnalyticsView: React.FC<GameAnalyticsViewProps> = ({
  activeConfig,
  telemetry,
  projects,
  totalCreatedCount,
  lastGenerationTimeMs,
}) => {
  const liveHistory =
    telemetry.history.length > 0
      ? telemetry.history
      : [
          { timestamp: '0s', fps: 60, objects: 1, score: 0 },
          { timestamp: '5s', fps: 60, objects: 6, score: 50 },
          { timestamp: '10s', fps: 59, objects: 9, score: 125 },
        ];

  const isSampleTelemetry = telemetry.history.length === 0;

  const difficultyComparisonData = [
    {
      preset: 'Easy (Sample Baseline)',
      playerSpeed: DIFFICULTY_PRESETS.easy.playerSpeed,
      enemySpeed: DIFFICULTY_PRESETS.easy.enemySpeed,
      spawnIntensity: DIFFICULTY_PRESETS.easy.spawnRate * 30,
    },
    {
      preset: 'Medium (Sample Baseline)',
      playerSpeed: DIFFICULTY_PRESETS.medium.playerSpeed,
      enemySpeed: DIFFICULTY_PRESETS.medium.enemySpeed,
      spawnIntensity: DIFFICULTY_PRESETS.medium.spawnRate * 30,
    },
    {
      preset: 'Hard (Sample Baseline)',
      playerSpeed: DIFFICULTY_PRESETS.hard.playerSpeed,
      enemySpeed: DIFFICULTY_PRESETS.hard.enemySpeed,
      spawnIntensity: DIFFICULTY_PRESETS.hard.spawnRate * 30,
    },
    {
      preset: `Active (${activeConfig.title.slice(0, 14)})`,
      playerSpeed: activeConfig.parameters.playerSpeed,
      enemySpeed: activeConfig.parameters.enemySpeed,
      spawnIntensity: activeConfig.parameters.spawnRate * 30,
    },
  ];

  const parameterProfileData = [
    {
      metric: 'Player Speed',
      current: Math.round((activeConfig.parameters.playerSpeed / 500) * 100),
      baseline: Math.round((DIFFICULTY_PRESETS.medium.playerSpeed / 500) * 100),
    },
    {
      metric: 'Enemy Speed',
      current: Math.round((activeConfig.parameters.enemySpeed / 420) * 100),
      baseline: Math.round((DIFFICULTY_PRESETS.medium.enemySpeed / 420) * 100),
    },
    {
      metric: 'Difficulty',
      current: activeConfig.parameters.difficulty * 10,
      baseline: DIFFICULTY_PRESETS.medium.difficulty * 10,
    },
    {
      metric: 'Spawn Rate',
      current: activeConfig.parameters.spawnRate * 10,
      baseline: DIFFICULTY_PRESETS.medium.spawnRate * 10,
    },
    {
      metric: 'Health',
      current: activeConfig.parameters.playerHealth * 10,
      baseline: DIFFICULTY_PRESETS.medium.playerHealth * 10,
    },
    {
      metric: 'Duration',
      current: Math.round((activeConfig.parameters.gameDuration / 180) * 100),
      baseline: Math.round((DIFFICULTY_PRESETS.medium.gameDuration / 180) * 100),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Game Analytics</h2>
        <p className="text-xs text-slate-400">
          Real-time Phaser 3 runtime telemetry paired with difficulty and parameter comparisons.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Total Projects Created</div>
          <div className="text-2xl font-mono font-semibold text-white tabular-nums">
            {Math.max(projects.length, totalCreatedCount)}
          </div>
          <div className="text-xs text-slate-500">Live local count</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Current Game Score</div>
          <div className="text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
            {telemetry.score}
          </div>
          <div className="text-xs text-slate-500">Active session score</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Game Generation Time</div>
          <div className="text-2xl font-mono font-semibold text-violet-300 tabular-nums">
            {lastGenerationTimeMs} ms
          </div>
          <div className="text-xs text-slate-500">Last build latency</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Current FPS</div>
          <div className="text-2xl font-mono font-semibold text-emerald-300 tabular-nums">
            {telemetry.fps}
          </div>
          <div className="text-xs text-slate-500">Phaser render loop</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-4 space-y-1">
          <div className="text-xs text-slate-400">Game Objects</div>
          <div className="text-2xl font-mono font-semibold text-amber-300 tabular-nums">
            {telemetry.objectCount}
          </div>
          <div className="text-xs text-slate-500">Active physics sprites</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Runtime FPS & Object Count */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">Runtime Performance & Objects</h3>
              <p className="text-xs text-slate-400">
                {isSampleTelemetry
                  ? 'Showing sample baseline until you start a game run in Create Game.'
                  : 'Live captured Phaser 3 loop samples from your active run.'}
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {isSampleTelemetry ? 'Sample Data' : 'Live Telemetry'}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={liveHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timestamp" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B101E',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="fps"
                  name="FPS"
                  stroke="#22d3ee"
                  fill="#22d3ee"
                  fillOpacity={0.18}
                />
                <Area
                  type="monotone"
                  dataKey="objects"
                  name="Active Objects"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Difficulty Comparison */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">Difficulty Comparison</h3>
              <p className="text-xs text-slate-400">
                Active game parameters compared against Easy, Medium, and Hard sample baselines.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Baseline + Live</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="preset" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B101E',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="playerSpeed" name="Player Speed" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                <Bar dataKey="enemySpeed" name="Enemy Speed" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar
                  dataKey="spawnIntensity"
                  name="Spawn Index (x30)"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Parameter Comparison Radar */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-white">Parameter Comparison Profile</h3>
          <p className="text-xs text-slate-400">
            Normalized (0–100) comparison of your current active parameters versus Medium baseline
            reference.
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={parameterProfileData}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="metric" stroke="#94a3b8" fontSize={12} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={10} />
              <Radar
                name={activeConfig.title}
                dataKey="current"
                stroke="#22d3ee"
                fill="#22d3ee"
                fillOpacity={0.25}
              />
              <Radar
                name="Medium Baseline (Sample)"
                dataKey="baseline"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.18}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B101E',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
