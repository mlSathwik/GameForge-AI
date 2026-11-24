import React, { useState } from 'react';
import {
  Palette,
  Wand2,
  Play,
  RotateCcw,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  ArtStyle,
  AssetCustomization,
  BackgroundStyle,
  CollectibleShape,
  EnemyShape,
  GameConfig,
  NavSection,
  ObstacleShape,
  PlayerShape,
} from '../types/game';
import { ART_STYLES, COLOR_PALETTES, defaultAssetsForStyle } from '../data/presets';
import { generateCustomSvgAsset } from '../utils/api';

interface AssetStudioViewProps {
  activeConfig: GameConfig;
  onUpdateAssets: (next: AssetCustomization, nextArtStyle?: ArtStyle) => void;
  onNavigate: (section: NavSection) => void;
}

type AssetTab = 'player' | 'enemy' | 'obstacle' | 'collectible' | 'background';

const PLAYER_SHAPES: { id: PlayerShape; label: string }[] = [
  { id: 'starfighter', label: 'Delta Starfighter' },
  { id: 'interceptor', label: 'Twin Interceptor' },
  { id: 'knight', label: 'Armored Knight' },
  { id: 'runner', label: 'Cyber Strider' },
  { id: 'explorer', label: 'Vault Explorer' },
];

const ENEMY_SHAPES: { id: EnemyShape; label: string }[] = [
  { id: 'ufo', label: 'Scout Saucer' },
  { id: 'drone', label: 'Hunter Drone' },
  { id: 'sentinel', label: 'Block Sentinel' },
  { id: 'orb', label: 'Guardian Orb' },
  { id: 'phantom', label: 'Void Phantom' },
];

const OBSTACLE_SHAPES: { id: ObstacleShape; label: string }[] = [
  { id: 'asteroid', label: 'Jagged Asteroid' },
  { id: 'spike', label: 'Hazard Spike' },
  { id: 'laser-gate', label: 'Laser Barrier' },
  { id: 'pillar', label: 'Stone Pillar' },
  { id: 'crate', label: 'Alloy Crate' },
];

const COLLECTIBLE_SHAPES: { id: CollectibleShape; label: string }[] = [
  { id: 'coin', label: 'Gold Coin' },
  { id: 'crystal', label: 'Prism Crystal' },
  { id: 'energy-orb', label: 'Energy Cell' },
  { id: 'relic', label: 'Vault Relic' },
  { id: 'star', label: 'Nova Star' },
];

const BG_STYLES: { id: BackgroundStyle; label: string }[] = [
  { id: 'starfield', label: 'Deep Starfield' },
  { id: 'grid-horizon', label: 'Neon Horizon Grid' },
  { id: 'twilight-peaks', label: 'Twilight Citadel' },
  { id: 'vault-stones', label: 'Vault Matrix' },
  { id: 'minimal-dots', label: 'Minimalist Dots' },
];

export const AssetStudioView: React.FC<AssetStudioViewProps> = ({
  activeConfig,
  onUpdateAssets,
  onNavigate,
}) => {
  const { assets } = activeConfig;
  const [activeTab, setActiveTab] = useState<AssetTab>('player');
  const [assetPrompt, setAssetPrompt] = useState('');
  const [generatingAsset, setGeneratingAsset] = useState(false);
  const [assetStatus, setAssetStatus] = useState<string | null>(null);

  const applyTheme = (theme: ArtStyle) => {
    const defaults = defaultAssetsForStyle(theme, activeConfig.genre);
    onUpdateAssets(
      {
        ...assets,
        theme,
        paletteName: defaults.paletteName,
        playerColor: defaults.playerColor,
        enemyColor: defaults.enemyColor,
        obstacleColor: defaults.obstacleColor,
        collectibleColor: defaults.collectibleColor,
        backgroundColor: defaults.backgroundColor,
        accentColor: defaults.accentColor,
      },
      theme
    );
  };

  const applyPalette = (palette: (typeof COLOR_PALETTES)[number]) => {
    onUpdateAssets({
      ...assets,
      paletteName: palette.name,
      playerColor: palette.playerColor,
      enemyColor: palette.enemyColor,
      obstacleColor: palette.obstacleColor,
      collectibleColor: palette.collectibleColor,
      backgroundColor: palette.backgroundColor,
      accentColor: palette.accentColor,
    });
  };

  const handleGenerateAiAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetPrompt.trim() || generatingAsset) return;
    setGeneratingAsset(true);
    setAssetStatus(null);

    const primaryColor =
      activeTab === 'player'
        ? assets.playerColor
        : activeTab === 'enemy'
          ? assets.enemyColor
          : activeTab === 'obstacle'
            ? assets.obstacleColor
            : activeTab === 'collectible'
              ? assets.collectibleColor
              : assets.accentColor;

    const result = await generateCustomSvgAsset({
      target: activeTab,
      theme: assets.theme,
      prompt: assetPrompt.trim(),
      primaryColor,
      accentColor: assets.accentColor,
    });

    onUpdateAssets({
      ...assets,
      customSvg: {
        ...assets.customSvg,
        [activeTab]: result.svgMarkup,
      },
    });
    setGeneratingAsset(false);
    setAssetStatus(
      `${result.assetName} (${result.source === 'gemini' ? 'Gemini AI' : 'Procedural Fallback'}) — ${result.designNotes}`
    );
  };

  const clearCustomSvg = (tab: AssetTab) => {
    const nextCustom = { ...assets.customSvg };
    delete nextCustom[tab];
    onUpdateAssets({ ...assets, customSvg: nextCustom });
    setAssetStatus(null);
  };

  const renderProceduralPreview = (tab: AssetTab) => {
    if (assets.customSvg?.[tab]) {
      return (
        <div
          className="w-28 h-28 flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: assets.customSvg[tab]! }}
        />
      );
    }

    if (tab === 'background') {
      const styleBg =
        assets.backgroundStyle === 'minimal-dots'
          ? {
              backgroundImage: `radial-gradient(${assets.accentColor}66 1.5px, transparent 1.5px)`,
              backgroundSize: '18px 18px',
            }
          : assets.backgroundStyle === 'starfield'
            ? {
                backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px), radial-gradient(${assets.accentColor}88 1.5px, transparent 1.5px)`,
                backgroundSize: '26px 26px, 42px 42px',
                backgroundPosition: '0 0, 12px 18px',
              }
            : assets.backgroundStyle === 'twilight-peaks'
              ? {
                  backgroundImage: `linear-gradient(180deg, ${assets.backgroundColor}, ${assets.accentColor}33)`,
                }
              : {
                  backgroundImage: `linear-gradient(${assets.accentColor}33 1px, transparent 1px), linear-gradient(90deg, ${assets.accentColor}33 1px, transparent 1px)`,
                  backgroundSize: assets.backgroundStyle === 'vault-stones' ? '30px 30px' : '20px 20px',
                };

      return (
        <div
          className="w-full h-36 rounded-lg border border-slate-700/60 relative overflow-hidden flex items-center justify-center"
          style={{ backgroundColor: assets.backgroundColor }}
        >
          <div className="absolute inset-0 opacity-60" style={styleBg} />
          <span className="relative text-xs font-mono text-slate-200 bg-slate-950/75 px-3 py-1 rounded">
            {BG_STYLES.find((b) => b.id === assets.backgroundStyle)?.label}
          </span>
        </div>
      );
    }

    const color =
      tab === 'player'
        ? assets.playerColor
        : tab === 'enemy'
          ? assets.enemyColor
          : tab === 'obstacle'
            ? assets.obstacleColor
            : assets.collectibleColor;
    const strokeW = assets.theme === 'Cartoon' ? 3 : 2;

    return (
      <svg viewBox="0 0 64 64" className="w-28 h-28">
        {tab === 'player' && assets.playerShape === 'starfighter' && (
          <>
            <polygon
              points="32,6 54,50 38,40 32,56 26,40 10,50"
              fill={color}
              stroke={assets.accentColor}
              strokeWidth={strokeW}
            />
            <circle cx="32" cy="28" r="5" fill="#ffffff" />
          </>
        )}
        {tab === 'player' && assets.playerShape === 'interceptor' && (
          <>
            <polygon
              points="32,8 56,46 42,46 36,34 28,34 22,46 8,46"
              fill={color}
              stroke={assets.accentColor}
              strokeWidth={strokeW}
            />
            <rect x="29" y="18" width="6" height="14" rx="2" fill="#ffffff" />
          </>
        )}
        {tab === 'player' && assets.playerShape === 'knight' && (
          <>
            <rect x="16" y="20" width="32" height="36" rx="6" fill={color} stroke={assets.accentColor} strokeWidth={strokeW} />
            <rect x="19" y="8" width="26" height="16" rx="4" fill={assets.accentColor} />
            <rect x="30" y="13" width="12" height="5" rx="1" fill="#ffffff" />
          </>
        )}
        {tab === 'player' && assets.playerShape === 'runner' && (
          <>
            <polygon
              points="22,12 46,20 40,42 50,56 30,48 14,56 18,32"
              fill={color}
              stroke={assets.accentColor}
              strokeWidth={strokeW}
            />
            <circle cx="35" cy="18" r="5" fill="#ffffff" />
          </>
        )}
        {tab === 'player' && assets.playerShape === 'explorer' && (
          <>
            <circle cx="32" cy="32" r="21" fill={color} stroke={assets.accentColor} strokeWidth="3.5" />
            <circle cx="38" cy="27" r="5" fill="#ffffff" />
          </>
        )}

        {tab === 'enemy' && assets.enemyShape === 'ufo' && (
          <>
            <ellipse cx="32" cy="34" rx="24" ry="11" fill={color} stroke="#ffffff" strokeWidth="2" />
            <circle cx="32" cy="26" r="10" fill={assets.accentColor} stroke="#ffffff" strokeWidth="1.5" />
          </>
        )}
        {tab === 'enemy' && (assets.enemyShape === 'drone' || assets.enemyShape === 'sentinel') && (
          <>
            <rect
              x="12"
              y="14"
              width="40"
              height="36"
              rx={assets.enemyShape === 'sentinel' ? 4 : 10}
              fill={color}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <rect x="19" y="26" width="26" height="10" rx="3" fill="#0f172a" />
            <circle cx="32" cy="31" r="4" fill="#fde047" />
          </>
        )}
        {tab === 'enemy' && assets.enemyShape === 'orb' && (
          <>
            <circle cx="32" cy="32" r="20" fill={color} stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="8" fill="#0f172a" />
          </>
        )}
        {tab === 'enemy' && assets.enemyShape === 'phantom' && (
          <>
            <polygon points="32,8 56,32 32,56 8,32" fill={color} stroke="#ffffff" strokeWidth="2" />
            <circle cx="32" cy="32" r="7" fill="#0f172a" />
          </>
        )}

        {tab === 'obstacle' && assets.obstacleShape === 'asteroid' && (
          <polygon
            points="18,10 46,12 56,32 44,52 18,54 8,34"
            fill={color}
            stroke={assets.accentColor}
            strokeWidth="2"
          />
        )}
        {tab === 'obstacle' && assets.obstacleShape === 'spike' && (
          <polygon points="32,8 56,54 8,54" fill={color} stroke="#f43f5e" strokeWidth="2.5" />
        )}
        {tab === 'obstacle' && assets.obstacleShape === 'laser-gate' && (
          <>
            <rect x="21" y="8" width="22" height="48" rx="3" fill={color} />
            <rect x="27" y="12" width="10" height="40" fill="#f97316" />
          </>
        )}
        {tab === 'obstacle' && (assets.obstacleShape === 'pillar' || assets.obstacleShape === 'crate') && (
          <rect
            x="12"
            y="12"
            width="40"
            height="40"
            rx={assets.obstacleShape === 'crate' ? 4 : 8}
            fill={color}
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="2.5"
          />
        )}

        {tab === 'collectible' && (assets.collectibleShape === 'crystal' || assets.collectibleShape === 'relic') && (
          <polygon points="32,8 52,32 32,56 12,32" fill={color} stroke="#ffffff" strokeWidth="2.5" />
        )}
        {tab === 'collectible' && assets.collectibleShape === 'star' && (
          <polygon
            points="32,8 39,24 56,26 43,38 46,55 32,46 18,55 21,38 8,26 25,24"
            fill={color}
            stroke="#ffffff"
            strokeWidth="2"
          />
        )}
        {tab === 'collectible' && (assets.collectibleShape === 'coin' || assets.collectibleShape === 'energy-orb') && (
          <>
            <circle cx="32" cy="32" r="20" fill={color} stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="26" cy="26" r="5" fill="#ffffff" fillOpacity="0.45" />
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Asset Studio</h2>
          <p className="text-xs text-slate-400">
            Customize characters, enemies, obstacles, collectibles, and visual themes for{' '}
            <strong className="text-slate-200">{activeConfig.title}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('creator')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play with Updated Assets</span>
        </button>
      </div>

      {/* Visual Themes & Color Palettes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Visual Theme</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ART_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => applyTheme(style)}
                className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                  assets.theme === style
                    ? 'bg-violet-600/20 border-violet-500 text-white'
                    : 'bg-[#060913] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Palette className="w-4 h-4 text-cyan-400" />
            <span>Color Palette Presets</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {COLOR_PALETTES.map((pal) => (
              <button
                key={pal.name}
                type="button"
                onClick={() => applyPalette(pal)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  assets.paletteName === pal.name
                    ? 'bg-cyan-500/15 border-cyan-500 text-white'
                    : 'bg-[#060913] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="truncate">{pal.name}</span>
                <span className="flex items-center gap-1 shrink-0">
                  {[pal.playerColor, pal.enemyColor, pal.collectibleColor, pal.accentColor].map(
                    (c, idx) => (
                      <span
                        key={idx}
                        className="w-3 h-3 rounded-full border border-white/20"
                        style={{ backgroundColor: c }}
                      />
                    )
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Entity Studio Tabs */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B101E] p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#060913] border border-slate-800 w-fit">
          {(
            [
              { id: 'player', label: 'Character' },
              { id: 'enemy', label: 'Enemy' },
              { id: 'obstacle', label: 'Obstacle' },
              { id: 'collectible', label: 'Collectible' },
              { id: 'background', label: 'Background' },
            ] as { id: AssetTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Preview Stage */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#060913] p-6 flex flex-col items-center justify-center gap-4 min-h-[240px]">
            <div className="text-xs font-medium text-slate-400">
              Live {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Preview · {assets.theme}
            </div>
            {renderProceduralPreview(activeTab)}
            {assets.customSvg?.[activeTab] && (
              <button
                type="button"
                onClick={() => clearCustomSvg(activeTab)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Revert to Procedural Shape</span>
              </button>
            )}
          </div>

          {/* Controls & AI Sprite Generator */}
          <div className="lg:col-span-7 space-y-5">
            {/* Shape / Style Selector + Color Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Procedural Silhouette
                </label>
                {activeTab === 'player' && (
                  <select
                    value={assets.playerShape}
                    onChange={(e) =>
                      onUpdateAssets({ ...assets, playerShape: e.target.value as PlayerShape })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
                  >
                    {PLAYER_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
                {activeTab === 'enemy' && (
                  <select
                    value={assets.enemyShape}
                    onChange={(e) =>
                      onUpdateAssets({ ...assets, enemyShape: e.target.value as EnemyShape })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
                  >
                    {ENEMY_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
                {activeTab === 'obstacle' && (
                  <select
                    value={assets.obstacleShape}
                    onChange={(e) =>
                      onUpdateAssets({ ...assets, obstacleShape: e.target.value as ObstacleShape })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
                  >
                    {OBSTACLE_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
                {activeTab === 'collectible' && (
                  <select
                    value={assets.collectibleShape}
                    onChange={(e) =>
                      onUpdateAssets({
                        ...assets,
                        collectibleShape: e.target.value as CollectibleShape,
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
                  >
                    {COLLECTIBLE_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
                {activeTab === 'background' && (
                  <select
                    value={assets.backgroundStyle}
                    onChange={(e) =>
                      onUpdateAssets({
                        ...assets,
                        backgroundStyle: e.target.value as BackgroundStyle,
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2 text-xs text-slate-100"
                  >
                    {BG_STYLES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">Primary Color</label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060913] px-3 py-1.5">
                  <input
                    type="color"
                    value={
                      activeTab === 'player'
                        ? assets.playerColor
                        : activeTab === 'enemy'
                          ? assets.enemyColor
                          : activeTab === 'obstacle'
                            ? assets.obstacleColor
                            : activeTab === 'collectible'
                              ? assets.collectibleColor
                              : assets.backgroundColor
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (activeTab === 'player') onUpdateAssets({ ...assets, playerColor: val });
                      else if (activeTab === 'enemy') onUpdateAssets({ ...assets, enemyColor: val });
                      else if (activeTab === 'obstacle')
                        onUpdateAssets({ ...assets, obstacleColor: val });
                      else if (activeTab === 'collectible')
                        onUpdateAssets({ ...assets, collectibleColor: val });
                      else onUpdateAssets({ ...assets, backgroundColor: val });
                    }}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                  <span className="text-xs font-mono text-slate-300">
                    {activeTab === 'player'
                      ? assets.playerColor
                      : activeTab === 'enemy'
                        ? assets.enemyColor
                        : activeTab === 'obstacle'
                          ? assets.obstacleColor
                          : activeTab === 'collectible'
                            ? assets.collectibleColor
                            : assets.backgroundColor}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">Accent Color</label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060913] px-3 py-1.5">
                  <input
                    type="color"
                    value={assets.accentColor}
                    onChange={(e) => onUpdateAssets({ ...assets, accentColor: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                  <span className="text-xs font-mono text-slate-300">{assets.accentColor}</span>
                </div>
              </div>
            </div>

            {/* AI Sprite Generator */}
            <form
              onSubmit={handleGenerateAiAsset}
              className="rounded-xl border border-slate-800 bg-[#060913] p-4 space-y-3"
            >
              <div className="text-xs font-semibold text-white">
                AI Visual Asset Generator ({activeTab})
              </div>
              <p className="text-xs text-slate-400">
                Describe a custom {activeTab} sprite and Gemini AI will synthesize vector artwork
                ready for Phaser 3.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={assetPrompt}
                  onChange={(e) => setAssetPrompt(e.target.value)}
                  placeholder={`e.g. "Armored twin-wing ${activeTab} with glowing core"`}
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B101E] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={generatingAsset || !assetPrompt.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {generatingAsset ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Generate Asset</span>
                    </>
                  )}
                </button>
              </div>
              {assetStatus && <div className="text-xs text-cyan-300">{assetStatus}</div>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
