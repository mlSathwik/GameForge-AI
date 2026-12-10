import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  MousePointerClick,
  Undo2,
  Sparkles,
  Zap,
  Eye,
  Gem,
  Star,
  Flame,
  Shield,
  Hexagon,
  Compass,
  Atom,
  Sun,
  Moon,
  Anchor,
  Crown,
} from 'lucide-react';
import type { GameConfig, GameTelemetry, NoCommandGenre, PlayState } from '../types/game';
import { soundFx } from './soundFx';

interface NoCommandGameCanvasProps {
  config: GameConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onGameOverScore?: (score: number) => void;
}

const BUBBLE_COLORS = ['#22d3ee', '#f43f5e', '#fbbf24', '#a855f7', '#34d399', '#38bdf8'];
const GEM_COLORS = [
  { bg: 'from-cyan-400 to-sky-600', ring: 'border-cyan-300/60', shape: 'diamond' },
  { bg: 'from-rose-400 to-pink-600', ring: 'border-rose-300/60', shape: 'hex' },
  { bg: 'from-amber-300 to-orange-500', ring: 'border-amber-200/60', shape: 'star' },
  { bg: 'from-violet-400 to-indigo-600', ring: 'border-violet-300/60', shape: 'orb' },
  { bg: 'from-emerald-400 to-teal-600', ring: 'border-emerald-300/60', shape: 'prism' },
  { bg: 'from-fuchsia-400 to-purple-600', ring: 'border-fuchsia-300/60', shape: 'ring' },
];
const TUBE_COLORS = ['#22d3ee', '#f43f5e', '#fbbf24', '#8b5cf6', '#34d399', '#fb923c'];

export const NoCommandGameCanvas: React.FC<NoCommandGameCanvasProps> = ({
  config,
  soundEnabled,
  onToggleSound,
  onTelemetry,
  onGameOverScore,
}) => {
  const genre = config.genre as NoCommandGenre;
  const [playState, setPlayState] = useState<PlayState>('READY');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(config.parameters.gameDuration);
  const [resetNonce, setResetNonce] = useState(0);
  const [endReason, setEndReason] = useState<'TIME' | 'VICTORY' | 'OVERFLOW'>('TIME');

  const historyRef = useRef<GameTelemetry['history']>([]);
  const telemetryCbRef = useRef(onTelemetry);
  const gameOverCbRef = useRef(onGameOverScore);
  const scoreRef = useRef(0);
  telemetryCbRef.current = onTelemetry;
  gameOverCbRef.current = onGameOverScore;
  scoreRef.current = score;

  useEffect(() => {
    soundFx.enabled = soundEnabled;
  }, [soundEnabled]);

  // Reset on config switch
  useEffect(() => {
    setPlayState('READY');
    setScore(0);
    setLevel(1);
    setCoinsCollected(0);
    setTimeRemaining(config.parameters.gameDuration);
    setEndReason('TIME');
    historyRef.current = [];
    setResetNonce((n) => n + 1);
  }, [config.id, config.genre]);

  useEffect(() => {
    if (playState === 'READY') {
      setTimeRemaining(config.parameters.gameDuration);
    }
  }, [config.parameters.gameDuration, playState]);

  const finishGame = useCallback(
    (finalScore: number, reason: 'TIME' | 'VICTORY' | 'OVERFLOW' = 'TIME') => {
      setEndReason(reason);
      setPlayState('GAME_OVER');
      if (reason === 'VICTORY') {
        soundFx.playLevelUp();
      } else {
        soundFx.playGameOver();
      }
      gameOverCbRef.current?.(finalScore);
    },
    []
  );

  // Shared countdown timer (uses scoreRef so scoring does not reset the 1s tick)
  useEffect(() => {
    if (playState !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          finishGame(scoreRef.current, 'TIME');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playState, finishGame]);

  // Telemetry reporter
  useEffect(() => {
    const elapsed = Math.max(0, config.parameters.gameDuration - timeRemaining);
    historyRef.current = [
      ...historyRef.current.slice(-24),
      {
        timestamp: `${elapsed}s`,
        fps: 60,
        objects: Math.max(4, coinsCollected + 6),
        score,
      },
    ];
    telemetryCbRef.current({
      playState,
      score,
      health: config.parameters.playerHealth,
      maxHealth: config.parameters.playerHealth,
      timeRemaining,
      fps: 60,
      objectCount: Math.max(4, coinsCollected + 6),
      level,
      coinsCollected,
      enemiesDefeated: 0,
      history: historyRef.current,
    });
  }, [playState, score, timeRemaining, level, coinsCollected, config.parameters.gameDuration, config.parameters.playerHealth]);

  const handleStart = useCallback(() => {
    if (playState === 'GAME_OVER') {
      setScore(0);
      setLevel(1);
      setCoinsCollected(0);
      setTimeRemaining(config.parameters.gameDuration);
      setEndReason('TIME');
      historyRef.current = [];
      setResetNonce((n) => n + 1);
      setPlayState('PLAYING');
      return;
    }
    setPlayState('PLAYING');
  }, [playState, config.parameters.gameDuration]);

  useEffect(() => {
    const startToken = (config.controls?.start || 'ENTER').toUpperCase();
    const onKeyDown = (e: KeyboardEvent) => {
      if (playState !== 'READY') return;
      const el = e.target;
      if (
        el instanceof HTMLElement &&
        (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(el.tagName) || el.isContentEditable)
      ) {
        return;
      }
      const keyToken =
        e.code === 'Space'
          ? 'SPACE'
          : e.code === 'Enter'
            ? 'ENTER'
            : /^[a-zA-Z0-9]$/.test(e.key)
              ? e.key.toUpperCase()
              : '';
      if (keyToken && keyToken === startToken) {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playState, config.controls?.start, handleStart]);

  const handlePauseResume = () => {
    setPlayState((s) => (s === 'PLAYING' ? 'PAUSED' : s === 'PAUSED' ? 'PLAYING' : s));
  };

  const handleRestart = () => {
    setScore(0);
    setLevel(1);
    setCoinsCollected(0);
    setTimeRemaining(config.parameters.gameDuration);
    setEndReason('TIME');
    historyRef.current = [];
    setResetNonce((n) => n + 1);
    setPlayState('PLAYING');
  };

  const addPoints = useCallback((pts: number, items = 1) => {
    setScore((s) => s + pts);
    setCoinsCollected((c) => c + items);
  }, []);

  return (
    <div className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0B101E] overflow-hidden">
      {/* Top Preview Bar & Live HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800/80 bg-[#0E1426]">
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-400">SCORE </span>
            <span className="text-cyan-300 font-semibold text-sm">{score}</span>
          </div>
          <div>
            <span className="text-slate-400">TIME </span>
            <span className="text-amber-300 font-semibold text-sm">{timeRemaining}s</span>
          </div>
          <div>
            <span className="text-slate-400">STAGE </span>
            <span className="text-violet-300 font-semibold text-sm">{level}</span>
          </div>
          <div className="hidden sm:block">
            <span className="text-slate-400">ACTIONS </span>
            <span className="text-emerald-300 font-semibold text-sm">{coinsCollected}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700/80 bg-slate-800/60 text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {playState === 'READY' && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Game</span>
            </button>
          )}

          {(playState === 'PLAYING' || playState === 'PAUSED') && (
            <button
              type="button"
              onClick={handlePauseResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 hover:border-cyan-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {playState === 'PLAYING' ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Resume</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Interactive Viewport */}
      <div className="relative w-full min-h-[430px] sm:min-h-[480px] bg-[#060913] flex items-center justify-center overflow-hidden p-3 sm:p-4">
        {genre === 'bubble-shooter' && (
          <BubbleShooterEngine
            key={resetNonce}
            config={config}
            playState={playState}
            onScore={(pts, items) => addPoints(pts, items)}
            onAdvanceLevel={() => setLevel((l) => l + 1)}
            onOverflow={() => finishGame(scoreRef.current, 'OVERFLOW')}
          />
        )}

        {genre === 'match-3' && (
          <Match3Engine
            key={resetNonce}
            config={config}
            playState={playState}
            onScore={(pts, items) => addPoints(pts, items)}
          />
        )}

        {genre === 'idle-clicker' && (
          <IdleClickerEngine
            key={resetNonce}
            config={config}
            playState={playState}
            onScore={(pts, items) => addPoints(pts, items)}
          />
        )}

        {genre === 'jigsaw-puzzle' && (
          <JigsawPuzzleEngine
            key={resetNonce}
            config={config}
            playState={playState}
            onScore={(pts, items) => addPoints(pts, items)}
            onComplete={(bonus) => {
              const total = scoreRef.current + bonus;
              setScore(total);
              finishGame(total, 'VICTORY');
            }}
          />
        )}

        {genre === 'memory-match' && (
          <MemoryMatchEngine
            key={resetNonce}
            config={config}
            playState={playState}
            onScore={(pts, items) => addPoints(pts, items)}
            onComplete={(bonus) => {
              const total = scoreRef.current + bonus;
              setScore(total);
              finishGame(total, 'VICTORY');
            }}
          />
        )}

        {genre === 'color-sorting' && (
          <ColorSortingEngine
            key={resetNonce}
            config={config}
            playState={playState}
            level={level}
            onScore={(pts, items) => addPoints(pts, items)}
            onAdvanceLevel={() => setLevel((l) => l + 1)}
          />
        )}

        {/* Ready Overlay */}
        {playState === 'READY' && (
          <div className="absolute inset-0 bg-[#060913]/82 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="max-w-md space-y-4">
              <div className="text-xs font-medium text-violet-300 tracking-wide">
                NO-COMMAND · MOUSE & TOUCH · {config.difficultyLabel.toUpperCase()} PRESET
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">{config.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{config.rules.objective}</p>
              <div className="text-xs text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3.5 py-2.5 flex items-center justify-center gap-2">
                <MousePointerClick className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>{config.rules.controlsHint}</span>
              </div>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Game</span>
              </button>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {playState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#060913]/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-white">Game Paused</h3>
              <p className="text-sm text-slate-300">Resume anytime or restart a fresh round.</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePauseResume}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {playState === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#060913]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="max-w-sm w-full rounded-xl border border-slate-800 bg-[#0E1528] p-6 space-y-4">
              <div className="text-xs font-medium text-violet-300">
                {endReason === 'VICTORY'
                  ? 'PUZZLE COMPLETED'
                  : endReason === 'OVERFLOW'
                    ? 'CEILING BREACHED'
                    : 'TIME COMPLETE'}
              </div>
              <h3 className="text-2xl font-bold text-white">Session Summary</h3>
              <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800 text-center">
                <div>
                  <div className="text-xs text-slate-400">Score</div>
                  <div className="text-lg font-mono font-semibold text-cyan-300">{score}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Stage</div>
                  <div className="text-lg font-mono font-semibold text-violet-300">{level}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Actions</div>
                  <div className="text-lg font-mono font-semibold text-emerald-300">
                    {coinsCollected}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 text-white hover:from-cyan-400 hover:to-violet-500 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pointer Controls Footer (Zero Keyboard Mentions) */}
      <div className="px-4 py-2.5 bg-[#090E1B] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>{config.rules.controlsHint}</span>
        <span className="font-mono text-slate-500">Pointer / Touch Interactive Engine</span>
      </div>
    </div>
  );
};

/* ============================================================================
   1. BUBBLE SHOOTER ENGINE (Interactive HTML5 Canvas)
============================================================================ */
interface BubbleCell {
  colorIdx: number;
}

const BS_W = 760;
const BS_H = 440;
const BS_R = 17;
const BS_COLS = 18;
const BS_ROWS = 11;
const BS_LEFT = 42;
const BS_TOP = 30;
const BS_ROW_H = BS_R * Math.sqrt(3);

function bubbleCenter(row: number, col: number) {
  const offset = row % 2 === 1 ? BS_R : 0;
  return {
    x: BS_LEFT + col * (BS_R * 2) + offset,
    y: BS_TOP + row * BS_ROW_H,
  };
}

const BubbleShooterEngine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  onScore: (pts: number, items: number) => void;
  onAdvanceLevel: () => void;
  onOverflow: () => void;
}> = ({ config, playState, onScore, onAdvanceLevel, onOverflow }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playStateRef = useRef(playState);
  const onScoreRef = useRef(onScore);
  const onAdvanceLevelRef = useRef(onAdvanceLevel);
  const onOverflowRef = useRef(onOverflow);
  playStateRef.current = playState;
  onScoreRef.current = onScore;
  onAdvanceLevelRef.current = onAdvanceLevel;
  onOverflowRef.current = onOverflow;

  const colorCount =
    config.difficultyLabel === 'easy' ? 4 : config.difficultyLabel === 'hard' ? 6 : 5;

  const stateRef = useRef<{
    grid: (BubbleCell | null)[][];
    shooterColor: number;
    nextColor: number;
    aimAngle: number;
    shot: { x: number; y: number; vx: number; vy: number; colorIdx: number } | null;
    shotsFired: number;
    popFx: { x: number; y: number; color: string; r: number; alpha: number }[];
  }>({
    grid: [],
    shooterColor: 0,
    nextColor: 1,
    aimAngle: -Math.PI / 2,
    shot: null,
    shotsFired: 0,
    popFx: [],
  });

  const initGrid = useCallback(() => {
    const grid: (BubbleCell | null)[][] = Array.from({ length: BS_ROWS }, () =>
      Array.from({ length: BS_COLS }, () => null)
    );
    const initialRows = 5;
    for (let r = 0; r < initialRows; r++) {
      const colsInRow = r % 2 === 1 ? BS_COLS - 1 : BS_COLS;
      for (let c = 0; c < colsInRow; c++) {
        grid[r][c] = { colorIdx: Math.floor(Math.random() * colorCount) };
      }
    }
    stateRef.current.grid = grid;
    stateRef.current.shooterColor = Math.floor(Math.random() * colorCount);
    stateRef.current.nextColor = Math.floor(Math.random() * colorCount);
    stateRef.current.shot = null;
    stateRef.current.shotsFired = 0;
  }, [colorCount]);

  useEffect(() => {
    initGrid();
  }, [initGrid]);

  const getNeighbors = (r: number, c: number) => {
    const odd = r % 2 === 1;
    const dirs = odd
      ? [
          [0, -1],
          [0, 1],
          [-1, 0],
          [-1, 1],
          [1, 0],
          [1, 1],
        ]
      : [
          [0, -1],
          [0, 1],
          [-1, -1],
          [-1, 0],
          [1, -1],
          [1, 0],
        ];
    return dirs
      .map(([dr, dc]) => ({ r: r + dr, c: c + dc }))
      .filter(({ r: nr, c: nc }) => {
        if (nr < 0 || nr >= BS_ROWS) return false;
        const maxC = nr % 2 === 1 ? BS_COLS - 1 : BS_COLS;
        return nc >= 0 && nc < maxC;
      });
  };

  useEffect(() => {
    let animId = 0;
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stateRef.current;

      // Physics step for flying bubble
      if (playStateRef.current === 'PLAYING' && st.shot) {
        const s = st.shot;
        const speed = 11.5;
        for (let step = 0; step < 2; step++) {
          s.x += (s.vx * speed) / 2;
          s.y += (s.vy * speed) / 2;
          if (s.x <= BS_LEFT - BS_R + BS_R) {
            s.x = BS_LEFT;
            s.vx = Math.abs(s.vx);
          } else if (s.x >= BS_LEFT + (BS_COLS - 1) * BS_R * 2) {
            s.x = BS_LEFT + (BS_COLS - 1) * BS_R * 2;
            s.vx = -Math.abs(s.vx);
          }

          let collided = s.y <= BS_TOP;
          if (!collided) {
            outer: for (let r = 0; r < BS_ROWS; r++) {
              for (let c = 0; c < BS_COLS; c++) {
                if (!st.grid[r][c]) continue;
                const pos = bubbleCenter(r, c);
                if (Math.hypot(s.x - pos.x, s.y - pos.y) <= BS_R * 1.82) {
                  collided = true;
                  break outer;
                }
              }
            }
          }

          if (collided) {
            // Find nearest empty grid slot
            let bestR = 0;
            let bestC = 0;
            let bestDist = Infinity;
            for (let r = 0; r < BS_ROWS; r++) {
              const maxC = r % 2 === 1 ? BS_COLS - 1 : BS_COLS;
              for (let c = 0; c < maxC; c++) {
                if (st.grid[r][c]) continue;
                const pos = bubbleCenter(r, c);
                const d = Math.hypot(s.x - pos.x, s.y - pos.y);
                if (d < bestDist) {
                  bestDist = d;
                  bestR = r;
                  bestC = c;
                }
              }
            }
            st.grid[bestR][bestC] = { colorIdx: s.colorIdx };
            const shotColor = s.colorIdx;
            st.shot = null;
            st.shotsFired += 1;

            // BFS matching color cluster
            const visited = new Set<string>();
            const cluster: { r: number; c: number }[] = [];
            const queue = [{ r: bestR, c: bestC }];
            visited.add(`${bestR},${bestC}`);
            while (queue.length > 0) {
              const cur = queue.shift()!;
              cluster.push(cur);
              for (const nb of getNeighbors(cur.r, cur.c)) {
                const key = `${nb.r},${nb.c}`;
                if (!visited.has(key) && st.grid[nb.r][nb.c]?.colorIdx === shotColor) {
                  visited.add(key);
                  queue.push(nb);
                }
              }
            }

            if (cluster.length >= 3) {
              cluster.forEach(({ r, c }) => {
                const pos = bubbleCenter(r, c);
                st.popFx.push({
                  x: pos.x,
                  y: pos.y,
                  color: BUBBLE_COLORS[shotColor],
                  r: BS_R,
                  alpha: 1,
                });
                st.grid[r][c] = null;
              });

              // Drop floating clusters disconnected from row 0
              const anchored = new Set<string>();
              const anchorQ: { r: number; c: number }[] = [];
              for (let c = 0; c < BS_COLS; c++) {
                if (st.grid[0][c]) {
                  anchored.add(`0,${c}`);
                  anchorQ.push({ r: 0, c });
                }
              }
              while (anchorQ.length > 0) {
                const cur = anchorQ.shift()!;
                for (const nb of getNeighbors(cur.r, cur.c)) {
                  const key = `${nb.r},${nb.c}`;
                  if (!anchored.has(key) && st.grid[nb.r][nb.c]) {
                    anchored.add(key);
                    anchorQ.push(nb);
                  }
                }
              }
              let dropped = 0;
              for (let r = 0; r < BS_ROWS; r++) {
                for (let c = 0; c < BS_COLS; c++) {
                  const cell = st.grid[r][c];
                  if (cell && !anchored.has(`${r},${c}`)) {
                    const pos = bubbleCenter(r, c);
                    st.popFx.push({
                      x: pos.x,
                      y: pos.y,
                      color: BUBBLE_COLORS[cell.colorIdx],
                      r: BS_R,
                      alpha: 1,
                    });
                    st.grid[r][c] = null;
                    dropped += 1;
                  }
                }
              }
              soundFx.playCoin();
              onScoreRef.current((cluster.length + dropped * 2) * 20, cluster.length + dropped);
            } else {
              soundFx.playShoot();
            }

            // Check cleared board -> refill & advance stage
            let remaining = 0;
            for (let r = 0; r < BS_ROWS; r++) {
              for (let c = 0; c < BS_COLS; c++) {
                if (st.grid[r][c]) remaining++;
              }
            }
            if (remaining === 0) {
              soundFx.playLevelUp();
              onScoreRef.current(200, 1);
              onAdvanceLevelRef.current();
              initGrid();
            } else if (st.grid[BS_ROWS - 1].some(Boolean)) {
              onOverflowRef.current();
            } else if (st.shotsFired % (config.difficultyLabel === 'hard' ? 6 : 8) === 0) {
              // Descend ceiling one row
              for (let r = BS_ROWS - 1; r > 0; r--) {
                st.grid[r] = [...st.grid[r - 1]];
              }
              const newCols = BS_COLS;
              st.grid[0] = Array.from({ length: BS_COLS }, (_, idx) =>
                idx < newCols ? { colorIdx: Math.floor(Math.random() * colorCount) } : null
              );
              if (st.grid[BS_ROWS - 1].some(Boolean)) {
                onOverflowRef.current();
              }
            }
            break;
          }
        }
      }

      // Draw frame
      ctx.fillStyle = config.assets.backgroundColor || '#060a17';
      ctx.fillRect(0, 0, BS_W, BS_H);

      // Arena guide & danger line
      const dangerY = BS_TOP + (BS_ROWS - 1) * BS_ROW_H - 4;
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.38)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(20, dangerY);
      ctx.lineTo(BS_W - 20, dangerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw grid bubbles
      for (let r = 0; r < BS_ROWS; r++) {
        for (let c = 0; c < BS_COLS; c++) {
          const cell = st.grid[r]?.[c];
          if (!cell) continue;
          const pos = bubbleCenter(r, c);
          drawOrb(ctx, pos.x, pos.y, BS_R - 1.5, BUBBLE_COLORS[cell.colorIdx]);
        }
      }

      // Pop FX
      st.popFx = st.popFx.filter((fx) => fx.alpha > 0.05);
      st.popFx.forEach((fx) => {
        fx.r += 1.4;
        fx.alpha *= 0.84;
        ctx.save();
        ctx.globalAlpha = fx.alpha;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Launcher & Trajectory Guide
      const lx = BS_W / 2;
      const ly = BS_H - 34;

      if (playStateRef.current === 'PLAYING' && !st.shot) {
        ctx.save();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        let px = lx;
        let py = ly;
        let dx = Math.cos(st.aimAngle);
        let dy = Math.sin(st.aimAngle);
        ctx.moveTo(px, py);
        for (let i = 0; i < 42; i++) {
          px += dx * 12;
          py += dy * 12;
          if (px <= BS_LEFT) {
            px = BS_LEFT;
            dx = Math.abs(dx);
          } else if (px >= BS_LEFT + (BS_COLS - 1) * BS_R * 2) {
            px = BS_LEFT + (BS_COLS - 1) * BS_R * 2;
            dx = -Math.abs(dx);
          }
          ctx.lineTo(px, py);
          if (py <= BS_TOP) break;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Active shooter orb + Next orb
      drawOrb(ctx, lx, ly, BS_R, BUBBLE_COLORS[st.shooterColor]);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px monospace';
      ctx.fillText('NEXT', lx + 44, ly + 4);
      drawOrb(ctx, lx + 92, ly, 12, BUBBLE_COLORS[st.nextColor]);

      if (st.shot) {
        drawOrb(ctx, st.shot.x, st.shot.y, BS_R - 1, BUBBLE_COLORS[st.shot.colorIdx]);
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [colorCount, config.assets.backgroundColor, config.difficultyLabel, initGrid]);

  const updateAimFromEvent = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * BS_W;
    const y = ((clientY - rect.top) / rect.height) * BS_H;
    const lx = BS_W / 2;
    const ly = BS_H - 34;
    let angle = Math.atan2(y - ly, x - lx);
    angle = Math.max(-Math.PI + 0.18, Math.min(-0.18, angle));
    stateRef.current.aimAngle = angle;
  };

  const fireBubble = () => {
    if (playState !== 'PLAYING') return;
    const st = stateRef.current;
    if (st.shot) return;
    st.shot = {
      x: BS_W / 2,
      y: BS_H - 34,
      vx: Math.cos(st.aimAngle),
      vy: Math.sin(st.aimAngle),
      colorIdx: st.shooterColor,
    };
    st.shooterColor = st.nextColor;
    st.nextColor = Math.floor(Math.random() * colorCount);
    soundFx.playShoot();
  };

  return (
    <canvas
      ref={canvasRef}
      width={BS_W}
      height={BS_H}
      onPointerMove={(e) => updateAimFromEvent(e.clientX, e.clientY)}
      onPointerDown={(e) => {
        updateAimFromEvent(e.clientX, e.clientY);
        fireBubble();
      }}
      className="w-full max-w-[760px] aspect-[760/440] rounded-lg border border-slate-800 cursor-crosshair touch-none"
    />
  );
};

function drawOrb(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ============================================================================
   2. MATCH-3 PUZZLE ENGINE
============================================================================ */
const M3_SIZE = 8;

function findMatches(board: number[][]): { r: number; c: number }[] {
  const matched = new Set<string>();
  for (let r = 0; r < M3_SIZE; r++) {
    for (let c = 0; c < M3_SIZE - 2; c++) {
      const v = board[r][c];
      if (v >= 0 && v === board[r][c + 1] && v === board[r][c + 2]) {
        let k = c;
        while (k < M3_SIZE && board[r][k] === v) {
          matched.add(`${r},${k}`);
          k++;
        }
      }
    }
  }
  for (let c = 0; c < M3_SIZE; c++) {
    for (let r = 0; r < M3_SIZE - 2; r++) {
      const v = board[r][c];
      if (v >= 0 && v === board[r + 1][c] && v === board[r + 2][c]) {
        let k = r;
        while (k < M3_SIZE && board[k][c] === v) {
          matched.add(`${k},${c}`);
          k++;
        }
      }
    }
  }
  return Array.from(matched).map((s) => {
    const [r, c] = s.split(',').map(Number);
    return { r, c };
  });
}

function createInitialMatch3Board(kinds: number): number[][] {
  const board: number[][] = Array.from({ length: M3_SIZE }, () => Array(M3_SIZE).fill(0));
  for (let r = 0; r < M3_SIZE; r++) {
    for (let c = 0; c < M3_SIZE; c++) {
      let val = Math.floor(Math.random() * kinds);
      while (
        (c >= 2 && board[r][c - 1] === val && board[r][c - 2] === val) ||
        (r >= 2 && board[r - 1][c] === val && board[r - 2][c] === val)
      ) {
        val = (val + 1) % kinds;
      }
      board[r][c] = val;
    }
  }
  return board;
}

const Match3Engine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  onScore: (pts: number, items: number) => void;
}> = ({ config, playState, onScore }) => {
  const kinds = config.difficultyLabel === 'hard' ? 6 : 5;
  const [board, setBoard] = useState<number[][]>(() => createInitialMatch3Board(kinds));
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [comboText, setComboText] = useState<string>('Select two adjacent gems to swap');

  const resolveCascades = (nextBoard: number[][]) => {
    let working = nextBoard.map((row) => [...row]);
    let cascade = 1;
    let totalCleared = 0;
    let totalPts = 0;

    while (true) {
      const matches = findMatches(working);
      if (matches.length === 0) break;
      totalCleared += matches.length;
      totalPts += matches.length * 20 * cascade;
      matches.forEach(({ r, c }) => {
        working[r][c] = -1;
      });
      // Gravity drop
      for (let c = 0; c < M3_SIZE; c++) {
        const colVals: number[] = [];
        for (let r = M3_SIZE - 1; r >= 0; r--) {
          if (working[r][c] >= 0) colVals.push(working[r][c]);
        }
        for (let r = M3_SIZE - 1; r >= 0; r--) {
          const idx = M3_SIZE - 1 - r;
          working[r][c] = idx < colVals.length ? colVals[idx] : Math.floor(Math.random() * kinds);
        }
      }
      cascade += 1;
    }

    if (totalCleared > 0) {
      soundFx.playCoin();
      onScore(totalPts, totalCleared);
      setComboText(
        cascade > 2
          ? `Cascade x${cascade - 1}! Cleared ${totalCleared} gems (+${totalPts})`
          : `Matched ${totalCleared} gems (+${totalPts})`
      );
      setBoard(working);
      return true;
    }
    return false;
  };

  const handleCellClick = (r: number, c: number) => {
    if (playState !== 'PLAYING') return;
    if (!selected) {
      setSelected({ r, c });
      return;
    }
    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }
    const isAdjacent = Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1;
    if (!isAdjacent) {
      setSelected({ r, c });
      return;
    }

    const swapped = board.map((row) => [...row]);
    const tmp = swapped[r][c];
    swapped[r][c] = swapped[selected.r][selected.c];
    swapped[selected.r][selected.c] = tmp;

    setSelected(null);
    const didMatch = resolveCascades(swapped);
    if (!didMatch) {
      soundFx.playDamage();
      setComboText('No 3-in-a-row match — swap reverted');
    }
  };

  const renderGemIcon = (kind: number) => {
    const cls = 'w-5 h-5 text-white drop-shadow';
    if (kind === 0) return <Gem className={cls} />;
    if (kind === 1) return <Hexagon className={cls} />;
    if (kind === 2) return <Star className={cls} />;
    if (kind === 3) return <Atom className={cls} />;
    if (kind === 4) return <Shield className={cls} />;
    return <Crown className={cls} />;
  };

  const handleReshuffle = () => {
    if (playState !== 'PLAYING') return;
    setBoard(createInitialMatch3Board(kinds));
    setSelected(null);
    setComboText('Board reshuffled — find new 3-in-a-row matches');
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-md">
      <div className="w-full max-w-[390px] flex items-center justify-between gap-2">
        <div className="text-xs font-medium text-cyan-300 truncate">{comboText}</div>
        <button
          type="button"
          onClick={handleReshuffle}
          disabled={playState !== 'PLAYING'}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-slate-800/80 text-slate-200 border border-slate-700 hover:border-cyan-500/40 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reshuffle</span>
        </button>
      </div>
      <div className="grid grid-cols-8 gap-1.5 p-2.5 rounded-xl bg-[#0B1122] border border-slate-800 w-full aspect-square max-w-[390px]">
        {board.map((row, r) =>
          row.map((val, c) => {
            const gem = GEM_COLORS[val % GEM_COLORS.length];
            const isSel = selected?.r === r && selected?.c === c;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`rounded-lg bg-gradient-to-br ${gem.bg} border ${
                  isSel ? 'ring-2 ring-white scale-105 border-white' : gem.ring
                } flex items-center justify-center transition-transform cursor-pointer active:scale-95`}
              >
                {renderGemIcon(val)}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   3. IDLE CLICKER ENGINE
============================================================================ */
interface UpgradeItem {
  id: string;
  name: string;
  desc: string;
  baseCost: number;
  cps: number;
  owned: number;
}

const IdleClickerEngine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  onScore: (pts: number, items: number) => void;
}> = ({ playState, onScore }) => {
  const [energy, setEnergy] = useState(0);
  const [clickPower, setClickPower] = useState(5);
  const [floaters, setFloaters] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [anomalyPos, setAnomalyPos] = useState<{ x: number; y: number } | null>(null);
  const [upgrades, setUpgrades] = useState<UpgradeItem[]>([
    { id: 'drone', name: 'Collector Drone', desc: '+4 energy/sec', baseCost: 25, cps: 4, owned: 0 },
    { id: 'amp', name: 'Flux Amplifier', desc: '+14 energy/sec', baseCost: 110, cps: 14, owned: 0 },
    { id: 'coil', name: 'Overclock Coil', desc: '+42 energy/sec', baseCost: 340, cps: 42, owned: 0 },
    { id: 'core', name: 'Singularity Array', desc: '+120 energy/sec', baseCost: 900, cps: 120, owned: 0 },
  ]);

  const totalCps = useMemo(
    () => upgrades.reduce((sum, u) => sum + u.cps * u.owned, 0),
    [upgrades]
  );

  const onScoreRef = useRef(onScore);
  onScoreRef.current = onScore;

  // Passive tick every 250ms
  useEffect(() => {
    if (playState !== 'PLAYING' || totalCps === 0) return;
    const id = window.setInterval(() => {
      const gain = Math.max(1, Math.round(totalCps / 4));
      setEnergy((e) => e + gain);
      onScoreRef.current(gain, 0);
    }, 250);
    return () => window.clearInterval(id);
  }, [playState, totalCps]);

  // Spawn clickable bonus anomaly orbs periodically
  useEffect(() => {
    if (playState !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setAnomalyPos({
        x: 15 + Math.random() * 70,
        y: 18 + Math.random() * 64,
      });
    }, 6500);
    return () => window.clearInterval(id);
  }, [playState]);

  const handleReactorClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (playState !== 'PLAYING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const fid = Date.now() + Math.random();
    setFloaters((prev) => [...prev.slice(-6), { id: fid, x, y, val: clickPower }]);
    window.setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== fid));
    }, 650);

    setEnergy((prev) => prev + clickPower);
    onScore(clickPower, 1);
    soundFx.playCoin();
  };

  const handleBuyUpgrade = (id: string) => {
    if (playState !== 'PLAYING') return;
    const target = upgrades.find((u) => u.id === id);
    if (!target) return;
    const cost = Math.round(target.baseCost * Math.pow(1.35, target.owned));
    if (energy < cost) return;

    setEnergy((e) => e - cost);
    setUpgrades((prev) =>
      prev.map((u) => (u.id === id ? { ...u, owned: u.owned + 1 } : u))
    );
    soundFx.playLevelUp();
  };

  const handleBuyClickBoost = () => {
    if (playState !== 'PLAYING') return;
    const cost = clickPower * 8;
    if (energy < cost) return;
    setEnergy((e) => e - cost);
    setClickPower((p) => p + 5);
    soundFx.playLevelUp();
  };

  return (
    <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      {/* Left: Clickable Core */}
      <div className="md:col-span-6 relative rounded-xl border border-slate-800 bg-[#0B101E] p-6 flex flex-col items-center justify-center gap-4 min-h-[330px]">
        <div className="text-center">
          <div className="text-xs text-slate-400">Available Quantum Energy</div>
          <div className="text-3xl font-mono font-bold text-cyan-300 tabular-nums">{energy}</div>
          <div className="text-xs font-mono text-emerald-300 mt-0.5">
            +{totalCps} / sec · +{clickPower} / click
          </div>
        </div>

        <button
          type="button"
          onClick={handleReactorClick}
          className="relative w-40 h-40 rounded-full bg-gradient-to-br from-cyan-500 via-sky-500 to-violet-600 p-1 shadow-[0_0_40px_rgba(34,211,238,0.35)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <span className="w-full h-full rounded-full bg-[#070B16] flex flex-col items-center justify-center gap-1 border border-cyan-300/40">
            <Zap className="w-10 h-10 text-cyan-300" />
            <span className="text-xs font-semibold text-white">CHARGE CORE</span>
          </span>
          {floaters.map((f) => (
            <span
              key={f.id}
              style={{ left: f.x, top: f.y }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-sm font-mono font-bold text-amber-300 animate-bounce"
            >
              +{f.val}
            </span>
          ))}
        </button>

        {anomalyPos && playState === 'PLAYING' && (
          <button
            type="button"
            style={{ left: `${anomalyPos.x}%`, top: `${anomalyPos.y}%` }}
            onClick={() => {
              const bonus = Math.max(40, clickPower * 6 + totalCps * 2);
              setEnergy((e) => e + bonus);
              onScore(bonus, 1);
              setAnomalyPos(null);
              soundFx.playLevelUp();
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center text-amber-300 animate-pulse cursor-pointer"
            title="Catch bonus energy anomaly!"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Right: Automated Generators */}
      <div className="md:col-span-6 space-y-2.5">
        <button
          type="button"
          onClick={handleBuyClickBoost}
          disabled={energy < clickPower * 8}
          className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B101E] px-4 py-3 text-left hover:border-cyan-500/40 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <div>
            <div className="text-sm font-semibold text-white">Upgrade Tap Injector</div>
            <div className="text-xs text-slate-400">Increases click power by +5</div>
          </div>
          <span className="font-mono text-xs font-semibold text-amber-300 shrink-0">
            {clickPower * 8} E
          </span>
        </button>

        {upgrades.map((u) => {
          const cost = Math.round(u.baseCost * Math.pow(1.35, u.owned));
          const affordable = energy >= cost;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => handleBuyUpgrade(u.id)}
              disabled={!affordable}
              className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B101E] px-4 py-3 text-left hover:border-violet-500/40 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-white">
                  {u.name} <span className="text-xs font-mono text-cyan-300">x{u.owned}</span>
                </div>
                <div className="text-xs text-slate-400">{u.desc}</div>
              </div>
              <span className="font-mono text-xs font-semibold text-amber-300 shrink-0">
                {cost} E
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   4. JIGSAW PUZZLE ENGINE (Drag & Drop + Tap-to-Place)
============================================================================ */
function buildMosaicArtworkDataUrl(): string {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 360;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, 360, 360);
  grad.addColorStop(0, '#07132b');
  grad.addColorStop(0.5, '#1d1244');
  grad.addColorStop(1, '#092438');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 360, 360);

  // Cosmic planet + rings
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(180, 155, 76, 0, Math.PI * 2);
  ctx.fill();

  const planetGrad = ctx.createLinearGradient(110, 80, 250, 230);
  planetGrad.addColorStop(0, '#38bdf8');
  planetGrad.addColorStop(0.6, '#7c3aed');
  planetGrad.addColorStop(1, '#ec4899');
  ctx.fillStyle = planetGrad;
  ctx.beginPath();
  ctx.arc(180, 155, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(180, 160, 130, 30, -0.25, 0, Math.PI * 2);
  ctx.stroke();

  // Geometric skyline peaks at bottom
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(0, 290);
  ctx.lineTo(75, 235);
  ctx.lineTo(145, 285);
  ctx.lineTo(220, 215);
  ctx.lineTo(295, 275);
  ctx.lineTo(360, 240);
  ctx.lineTo(360, 360);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Accent stars
  [
    [45, 55],
    [305, 65],
    [80, 135],
    [315, 195],
    [180, 42],
  ].forEach(([sx, sy]) => {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  return c.toDataURL();
}

const JigsawPuzzleEngine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  onScore: (pts: number, items: number) => void;
  onComplete: (bonus: number) => void;
}> = ({ config, playState, onScore, onComplete }) => {
  const gridDim =
    config.difficultyLabel === 'easy' ? 3 : config.difficultyLabel === 'hard' ? 5 : 4;
  const totalPieces = gridDim * gridDim;

  const artworkUrl = useMemo(() => buildMosaicArtworkDataUrl(), []);
  const [placed, setPlaced] = useState<(number | null)[]>(() => Array(totalPieces).fill(null));
  const [tray, setTray] = useState<number[]>(() =>
    Array.from({ length: totalPieces }, (_, i) => i).sort(() => Math.random() - 0.5)
  );
  const [pickedPiece, setPickedPiece] = useState<number | null>(null);
  const [showRef, setShowRef] = useState(false);

  const tryPlacePiece = (pieceId: number, slotIndex: number) => {
    if (playState !== 'PLAYING') return;
    if (placed[slotIndex] !== null) return;
    if (pieceId === slotIndex) {
      const nextPlaced = [...placed];
      nextPlaced[slotIndex] = pieceId;
      const nextTray = tray.filter((p) => p !== pieceId);
      setPlaced(nextPlaced);
      setTray(nextTray);
      setPickedPiece(null);
      soundFx.playCoin();
      onScore(50, 1);

      if (nextTray.length === 0) {
        onComplete(180);
      }
    } else {
      setPickedPiece(null);
      soundFx.playDamage();
    }
  };

  const getBgStyle = (pieceIndex: number) => {
    const r = Math.floor(pieceIndex / gridDim);
    const c = pieceIndex % gridDim;
    const xPct = gridDim > 1 ? (c / (gridDim - 1)) * 100 : 0;
    const yPct = gridDim > 1 ? (r / (gridDim - 1)) * 100 : 0;
    return {
      backgroundImage: `url(${artworkUrl})`,
      backgroundSize: `${gridDim * 100}% ${gridDim * 100}%`,
      backgroundPosition: `${xPct}% ${yPct}%`,
    };
  };

  return (
    <div className="w-full max-w-3xl flex flex-col md:flex-row items-center justify-center gap-5">
      {/* Puzzle Board */}
      <div className="space-y-2 flex flex-col items-center">
        <div className="flex items-center justify-between w-full text-xs text-slate-400">
          <span>
            Placed {totalPieces - tray.length} / {totalPieces} tiles
          </span>
          <button
            type="button"
            onClick={() => setShowRef((v) => !v)}
            className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showRef ? 'Hide Guide' : 'Show Guide'}</span>
          </button>
        </div>

        <div className="relative">
          <div
            style={{ gridTemplateColumns: `repeat(${gridDim}, minmax(0, 1fr))` }}
            className="grid gap-1 p-2 rounded-xl bg-[#0B101E] border border-slate-800 w-[280px] sm:w-[320px] aspect-square"
          >
            {placed.map((pieceId, slotIdx) => (
              <div
                key={slotIdx}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = Number(e.dataTransfer.getData('text/plain'));
                  if (Number.isFinite(dropped)) tryPlacePiece(dropped, slotIdx);
                }}
                onClick={() => {
                  if (pickedPiece !== null) tryPlacePiece(pickedPiece, slotIdx);
                }}
                style={pieceId !== null ? getBgStyle(pieceId) : undefined}
                className={`rounded-md border flex items-center justify-center text-[11px] font-mono transition-colors cursor-pointer ${
                  pieceId !== null
                    ? 'border-cyan-400/60'
                    : pickedPiece !== null
                      ? 'border-cyan-500/40 bg-cyan-500/5 hover:bg-cyan-500/15 text-slate-500'
                      : 'border-slate-800 bg-[#060913] text-slate-600'
                }`}
              >
                {pieceId === null ? slotIdx + 1 : null}
              </div>
            ))}
          </div>

          {showRef && (
            <img
              src={artworkUrl}
              alt="Reference cosmic mosaic"
              className="w-24 h-24 rounded-lg border-2 border-cyan-400 object-cover absolute -top-3 -right-3 shadow-lg"
            />
          )}
        </div>
      </div>

      {/* Piece Tray */}
      <div className="flex-1 w-full rounded-xl border border-slate-800 bg-[#0B101E] p-4 space-y-3">
        <div className="text-xs text-slate-300 font-medium">
          Puzzle Pieces — Drag to matching slot or tap piece then tap slot
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {tray.map((pieceId) => (
            <button
              key={pieceId}
              type="button"
              draggable={playState === 'PLAYING'}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(pieceId));
                setPickedPiece(pieceId);
              }}
              onClick={() => setPickedPiece((cur) => (cur === pieceId ? null : pieceId))}
              style={getBgStyle(pieceId)}
              className={`aspect-square rounded-md border-2 transition-transform cursor-grab active:cursor-grabbing ${
                pickedPiece === pieceId
                  ? 'border-cyan-300 scale-105 ring-2 ring-cyan-400/50'
                  : 'border-slate-700 hover:border-slate-500'
              }`}
              title={`Tile #${pieceId + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   5. MEMORY MATCHING ENGINE
============================================================================ */
interface MemoryCard {
  id: number;
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

const MEMORY_SYMBOLS = [
  { icon: Gem, color: 'text-cyan-300' },
  { icon: Star, color: 'text-amber-300' },
  { icon: Flame, color: 'text-rose-400' },
  { icon: Shield, color: 'text-emerald-300' },
  { icon: Compass, color: 'text-violet-300' },
  { icon: Atom, color: 'text-sky-300' },
  { icon: Sun, color: 'text-yellow-300' },
  { icon: Moon, color: 'text-indigo-300' },
  { icon: Anchor, color: 'text-teal-300' },
  { icon: Crown, color: 'text-pink-300' },
];

const MemoryMatchEngine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  onScore: (pts: number, items: number) => void;
  onComplete: (bonus: number) => void;
}> = ({ config, playState, onScore, onComplete }) => {
  const pairCount =
    config.difficultyLabel === 'easy' ? 6 : config.difficultyLabel === 'hard' ? 10 : 8;

  const [cards, setCards] = useState<MemoryCard[]>(() => {
    const deck: MemoryCard[] = [];
    for (let p = 0; p < pairCount; p++) {
      deck.push({ id: p * 2, pairId: p, flipped: false, matched: false });
      deck.push({ id: p * 2 + 1, pairId: p, flipped: false, matched: false });
    }
    return deck.sort(() => Math.random() - 0.5);
  });

  const [openIds, setOpenIds] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [streak, setStreak] = useState(0);

  const handleCardClick = (cardId: number) => {
    if (playState !== 'PLAYING' || locked) return;
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.flipped || target.matched) return;

    const updated = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    setCards(updated);
    const nextOpen = [...openIds, cardId];
    setOpenIds(nextOpen);

    if (nextOpen.length === 2) {
      setLocked(true);
      const [firstId, secondId] = nextOpen;
      const c1 = updated.find((c) => c.id === firstId)!;
      const c2 = updated.find((c) => c.id === secondId)!;

      if (c1.pairId === c2.pairId) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = 60 + (nextStreak - 1) * 25;
        onScore(pts, 1);
        soundFx.playCoin();

        window.setTimeout(() => {
          setCards((prev) => {
            const next = prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
            );
            if (next.every((c) => c.matched)) {
              onComplete(150);
            }
            return next;
          });
          setOpenIds([]);
          setLocked(false);
        }, 280);
      } else {
        setStreak(0);
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setOpenIds([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Matched {cards.filter((c) => c.matched).length / 2} / {pairCount} pairs
        </span>
        <span className="font-mono text-cyan-300">Streak x{streak}</span>
      </div>

      <div
        className={`grid gap-2.5 ${
          pairCount === 10 ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {cards.map((card) => {
          const sym = MEMORY_SYMBOLS[card.pairId % MEMORY_SYMBOLS.length];
          const Icon = sym.icon;
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(card.id)}
              className={`aspect-square rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                card.matched
                  ? 'border-emerald-400/60 bg-emerald-500/15'
                  : revealed
                    ? 'border-cyan-400 bg-[#121C36]'
                    : 'border-slate-800 bg-[#0B101E] hover:border-violet-500/50'
              }`}
            >
              {revealed ? (
                <Icon className={`w-8 h-8 ${sym.color}`} />
              ) : (
                <span className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   6. COLOR SORTING PUZZLE ENGINE
============================================================================ */
function generateSolvableTubes(colorGroups: number): number[][] {
  const pool: number[] = [];
  for (let color = 0; color < colorGroups; color++) {
    for (let k = 0; k < 4; k++) {
      pool.push(color);
    }
  }
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const tubes: number[][] = [];
  for (let t = 0; t < colorGroups; t++) {
    tubes.push(pool.slice(t * 4, t * 4 + 4));
  }
  // Add 2 empty buffer tubes so puzzle is solvable
  tubes.push([], []);
  return tubes;
}

const ColorSortingEngine: React.FC<{
  config: GameConfig;
  playState: PlayState;
  level: number;
  onScore: (pts: number, items: number) => void;
  onAdvanceLevel: () => void;
}> = ({ config, playState, level, onScore, onAdvanceLevel }) => {
  const colorGroups = Math.min(
    6,
    (config.difficultyLabel === 'easy' ? 3 : config.difficultyLabel === 'hard' ? 5 : 4) +
      Math.floor((level - 1) / 2)
  );

  const [tubes, setTubes] = useState<number[][]>(() => generateSolvableTubes(colorGroups));
  const [undoStack, setUndoStack] = useState<number[][][]>([]);
  const [selectedTube, setSelectedTube] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('Tap a tube to pick up its top orb');

  useEffect(() => {
    setTubes(generateSolvableTubes(colorGroups));
    setUndoStack([]);
    setSelectedTube(null);
  }, [colorGroups, level]);

  const isTubeSolved = (tube: number[]) =>
    tube.length === 4 && tube.every((c) => c === tube[0]);

  const handleTubeClick = (idx: number) => {
    if (playState !== 'PLAYING') return;
    if (selectedTube === null) {
      if (tubes[idx].length === 0) return;
      setSelectedTube(idx);
      setStatusMsg('Tap destination tube to pour matching orb');
      return;
    }

    if (selectedTube === idx) {
      setSelectedTube(null);
      setStatusMsg('Selection cleared');
      return;
    }

    const src = tubes[selectedTube];
    const dst = tubes[idx];
    const topColor = src[src.length - 1];
    const canPour =
      dst.length < 4 && (dst.length === 0 || dst[dst.length - 1] === topColor);

    if (!canPour) {
      setSelectedTube(null);
      soundFx.playDamage();
      setStatusMsg('Destination tube top color must match or be empty');
      return;
    }

    setUndoStack((u) => [...u.slice(-14), tubes.map((t) => [...t])]);
    const next = tubes.map((t) => [...t]);
    let poured = 0;
    while (
      next[selectedTube].length > 0 &&
      next[selectedTube][next[selectedTube].length - 1] === topColor &&
      next[idx].length < 4
    ) {
      next[idx].push(next[selectedTube].pop()!);
      poured += 1;
    }

    setTubes(next);
    setSelectedTube(null);
    soundFx.playCoin();
    onScore(poured * 15, 1);

    const solvedAll = next.every((t) => t.length === 0 || isTubeSolved(t));
    if (solvedAll) {
      soundFx.playLevelUp();
      onScore(160, 1);
      setStatusMsg(`Rack ${level} solved! Advancing...`);
      window.setTimeout(() => {
        onAdvanceLevel();
      }, 650);
    } else {
      setStatusMsg('Tap a tube to continue sorting');
    }
  };

  const handleUndo = () => {
    if (playState !== 'PLAYING' || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setTubes(prev);
    setSelectedTube(null);
  };

  const handleResetRack = () => {
    setTubes(generateSolvableTubes(colorGroups));
    setUndoStack([]);
    setSelectedTube(null);
    setStatusMsg('Generated fresh tube rack');
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-4">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-cyan-300">{statusMsg}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0 || playState !== 'PLAYING'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 border border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleResetRack}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Rack</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-5 py-4">
        {tubes.map((tube, idx) => {
          const isSel = selectedTube === idx;
          const solved = isTubeSolved(tube);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTubeClick(idx)}
              className={`w-14 h-44 rounded-b-2xl rounded-t-md border-2 p-1.5 flex flex-col-reverse items-center justify-start gap-1.5 transition-all cursor-pointer ${
                isSel
                  ? 'border-cyan-300 -translate-y-2 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                  : solved
                    ? 'border-emerald-400/70 bg-emerald-500/10'
                    : 'border-slate-700 bg-[#0B101E] hover:border-slate-500'
              }`}
            >
              {tube.map((colorIdx, orbIdx) => {
                const isTopSelected = isSel && orbIdx === tube.length - 1;
                return (
                  <span
                    key={orbIdx}
                    style={{ backgroundColor: TUBE_COLORS[colorIdx % TUBE_COLORS.length] }}
                    className={`w-9 h-9 rounded-full border border-white/40 shadow-inner transition-transform ${
                      isTopSelected ? '-translate-y-2 scale-105' : ''
                    }`}
                  />
                );
              })}
            </button>
          );
        })}
      </div>
    </div>
  );
};
