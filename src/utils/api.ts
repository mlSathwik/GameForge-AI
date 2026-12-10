import type {
  ArtStyle,
  BalanceSuggestion,
  DifficultyLevel,
  GameConfig,
  GameGenre,
  GameParameters,
  InteractionCategory,
} from '../types/game';
import {
  analyzeLocalBalance,
  buildDemoConfigFromPrompt,
  validateAndNormalizeConfig,
  validatePromptDetails,
} from '../data/presets';

export interface AiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  verified: boolean;
  backendReachable: boolean;
  model: string;
  error?: string;
}

export async function fetchAiHealth(): Promise<AiHealthStatus> {
  try {
    const res = await fetch('/api/health');
    const raw = await res.text();
    const contentType = res.headers.get('content-type') || '';
    if (raw.trim().startsWith('<') || !contentType.includes('application/json')) {
      return {
        ok: false,
        aiConfigured: false,
        verified: false,
        backendReachable: false,
        model: 'gemini-4-hydrogen',
        error: `Backend /api/health returned ${contentType || 'HTML'} instead of JSON (HTTP ${res.status}).`,
      };
    }
    const data = raw ? JSON.parse(raw) : {};
    return {
      ok: Boolean(res.ok && data.ok),
      aiConfigured: Boolean(data.aiConfigured),
      verified: Boolean(data.verified),
      backendReachable: true,
      model: data.model || 'gemini-4-hydrogen',
      error: data.error,
    };
  } catch (err) {
    return {
      ok: false,
      aiConfigured: false,
      verified: false,
      backendReachable: false,
      model: 'gemini-4-hydrogen',
      error: err instanceof Error ? err.message : 'Unable to reach /api/health.',
    };
  }
}

export async function verifyGeminiLive(): Promise<AiHealthStatus> {
  try {
    const res = await fetch('/api/health?verify=1');
    const raw = await res.text();
    const contentType = res.headers.get('content-type') || '';
    if (raw.trim().startsWith('<') || !contentType.includes('application/json')) {
      return {
        ok: false,
        aiConfigured: false,
        verified: false,
        backendReachable: false,
        model: 'gemini-4-hydrogen',
        error: `Backend /api/health returned ${contentType || 'HTML'} instead of JSON (HTTP ${res.status}).`,
      };
    }
    const data = raw ? JSON.parse(raw) : {};
    return {
      ok: Boolean(res.ok && data.ok),
      aiConfigured: Boolean(data.aiConfigured),
      verified: Boolean(res.ok && data.verified),
      backendReachable: true,
      model: data.model || 'gemini-4-hydrogen',
      error: data.error || (!res.ok ? `HTTP ${res.status}` : undefined),
    };
  } catch (err) {
    return {
      ok: false,
      aiConfigured: false,
      verified: false,
      backendReachable: false,
      model: 'gemini-4-hydrogen',
      error: err instanceof Error ? err.message : 'Network error testing Gemini API.',
    };
  }
}

export interface GenerateGameResult {
  config?: GameConfig;
  usedDemo: boolean;
  needsClarification?: boolean;
  clarificationMessage?: string;
  missingDetails?: string[];
  error?: string;
  errorCode?: string;
  canUseDemoFallback?: boolean;
  note?: string;
  model?: string;
}

export function generateDemoFallbackConfig(params: {
  prompt: string;
  genre: GameGenre | 'auto';
  artStyle: ArtStyle;
  difficulty: DifficultyLevel;
  duration: number;
  interactionType?: InteractionCategory | 'auto';
}): GameConfig {
  const { prompt, genre, artStyle, difficulty, duration, interactionType } = params;
  const fallbackGenre: GameGenre = genre === 'auto' ? 'space-shooter' : genre;
  const lockedInteraction: InteractionCategory | undefined =
    interactionType === 'command-based' || interactionType === 'no-command'
      ? interactionType
      : undefined;

  return buildDemoConfigFromPrompt(
    prompt,
    fallbackGenre,
    artStyle,
    difficulty,
    duration,
    lockedInteraction
  );
}

export async function generateGameConfig(params: {
  prompt: string;
  genre: GameGenre | 'auto';
  artStyle: ArtStyle;
  difficulty: DifficultyLevel;
  duration: number;
  interactionType?: InteractionCategory | 'auto';
  forceDemo?: boolean;
}): Promise<GenerateGameResult> {
  const { prompt, genre, artStyle, difficulty, duration, interactionType, forceDemo } = params;

  const validation = validatePromptDetails(prompt);
  if (!validation.valid) {
    return {
      usedDemo: false,
      needsClarification: true,
      clarificationMessage: validation.clarificationMessage,
      missingDetails: validation.missingDetails,
    };
  }

  const fallbackGenre: GameGenre = genre === 'auto' ? 'space-shooter' : genre;
  const lockedInteraction: InteractionCategory | undefined =
    interactionType === 'command-based' || interactionType === 'no-command'
      ? interactionType
      : undefined;

  if (forceDemo) {
    return {
      config: generateDemoFallbackConfig(params),
      usedDemo: true,
      note: 'Demo Mode active in Settings — generated with local preset calibration.',
    };
  }

  try {
    const res = await fetch('/api/generate-game', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        genre,
        artStyle,
        difficulty,
        duration,
        interactionType: interactionType ?? 'auto',
      }),
    });

    const rawBody = await res.text();
    const contentType = res.headers.get('content-type') || '';

    if (rawBody.trim().startsWith('<') || (contentType && !contentType.includes('application/json'))) {
      return {
        usedDemo: false,
        error: `The /api/generate-game endpoint returned ${contentType || 'HTML'} instead of JSON (HTTP ${res.status}). Ensure the Node/Express server or Vercel /api functions are active.`,
        errorCode: 'INVALID_ENDPOINT_RESPONSE',
        canUseDemoFallback: true,
      };
    }

    let data: {
      config?: Partial<GameConfig>;
      needsClarification?: boolean;
      clarificationMessage?: string;
      error?: string;
      code?: string;
      model?: string;
      generationTimeMs?: number;
    } = {};
    try {
      data = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      return {
        usedDemo: false,
        error: `The /api/generate-game endpoint returned malformed JSON (HTTP ${res.status}).`,
        errorCode: 'INVALID_RESPONSE',
        canUseDemoFallback: true,
      };
    }

    if (res.ok && data.needsClarification) {
      return {
        usedDemo: false,
        needsClarification: true,
        clarificationMessage:
          data.clarificationMessage ||
          'Please clarify the game type, controls, and win/lose rules you want.',
        model: data.model,
      };
    }

    if (!res.ok || data.error) {
      return {
        usedDemo: false,
        error: data.error || `Gemini API request failed (HTTP ${res.status}).`,
        errorCode: data.code || 'GEMINI_ERROR',
        canUseDemoFallback: true,
      };
    }

    if (!data.config) {
      return {
        usedDemo: false,
        error: `Gemini endpoint responded (HTTP ${res.status}) without a game configuration payload.`,
        errorCode: 'INVALID_RESPONSE',
        canUseDemoFallback: true,
      };
    }

    const returnedInteraction =
      data.config.interactionType === 'command-based' || data.config.interactionType === 'no-command'
        ? data.config.interactionType
        : undefined;

    const validated = validateAndNormalizeConfig(
      data.config,
      prompt,
      fallbackGenre,
      artStyle,
      difficulty,
      duration,
      lockedInteraction ?? returnedInteraction
    );
    return {
      config: {
        ...validated,
        source: 'gemini',
        generationTimeMs: data.generationTimeMs || validated.generationTimeMs,
      },
      usedDemo: false,
      model: data.model,
    };
  } catch (err) {
    return {
      usedDemo: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling /api/generate-game: ${err.message}`
          : 'Network or server endpoint unreachable when calling /api/generate-game.',
      errorCode: 'NETWORK_ERROR',
      canUseDemoFallback: true,
    };
  }
}

export async function fetchAiBalanceAdvice(
  parameters: GameParameters,
  genre: GameGenre,
  forceDemo?: boolean
): Promise<{ suggestions: BalanceSuggestion[]; source: 'gemini' | 'heuristic' }> {
  if (forceDemo) {
    return {
      suggestions: analyzeLocalBalance(parameters, genre),
      source: 'heuristic',
    };
  }

  try {
    const res = await fetch('/api/balance-advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parameters, genre }),
    });
    const rawBody = await res.text();
    const data = rawBody ? JSON.parse(rawBody) : {};
    if (!res.ok || !Array.isArray(data.suggestions) || data.suggestions.length === 0) {
      return {
        suggestions: analyzeLocalBalance(parameters, genre),
        source: 'heuristic',
      };
    }
    const normalized: BalanceSuggestion[] = data.suggestions.map(
      (s: { severity?: string; title?: string; message?: string }, idx: number) => {
        const rawSev = (s.severity || '').toLowerCase();
        const severity: BalanceSuggestion['severity'] =
          rawSev === 'warning' || rawSev === 'high' || rawSev === 'critical'
            ? 'warning'
            : rawSev === 'balanced' || rawSev === 'ok'
              ? 'balanced'
              : 'tip';
        return {
          id: `ai-sug-${idx}`,
          severity,
          title: s.title || 'Balance Recommendation',
          message: s.message || '',
        };
      }
    );
    return { suggestions: normalized, source: 'gemini' };
  } catch {
    return {
      suggestions: analyzeLocalBalance(parameters, genre),
      source: 'heuristic',
    };
  }
}

export async function generateCustomSvgAsset(params: {
  target: 'player' | 'enemy' | 'obstacle' | 'collectible' | 'background';
  theme: ArtStyle;
  prompt: string;
  primaryColor: string;
  accentColor: string;
}): Promise<{ assetName: string; designNotes: string; svgMarkup: string; source: 'gemini' | 'procedural' }> {
  try {
    const res = await fetch('/api/generate-asset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target: params.target,
        theme: params.theme,
        prompt: params.prompt,
        palette: {
          primary: params.primaryColor,
          accent: params.accentColor,
        },
      }),
    });
    const rawBody = await res.text();
    const data = rawBody ? JSON.parse(rawBody) : {};
    if (res.ok && data.svgMarkup) {
      return {
        assetName: data.assetName,
        designNotes: data.designNotes,
        svgMarkup: data.svgMarkup,
        source: 'gemini',
      };
    }
  } catch {
    // Fallback below
  }

  // Deterministic procedural SVG fallback
  const p = params.primaryColor;
  const a = params.accentColor;
  const fallbackMap: Record<string, string> = {
    player: `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,6 54,50 38,42 32,56 26,42 10,50" fill="${p}" stroke="${a}" stroke-width="3"/><circle cx="32" cy="28" r="5" fill="#ffffff"/></svg>`,
    enemy: `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,8 56,32 32,56 8,32" fill="${p}" stroke="#ffffff" stroke-width="2.5"/><circle cx="32" cy="32" r="8" fill="#0f172a"/><circle cx="32" cy="32" r="3" fill="${a}"/></svg>`,
    obstacle: `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><polygon points="18,10 46,12 56,32 46,52 20,54 8,34" fill="${p}" stroke="${a}" stroke-width="2.5"/><circle cx="26" cy="28" r="5" fill="#0f172a" opacity="0.45"/></svg>`,
    collectible: `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="20" fill="${p}" stroke="#ffffff" stroke-width="3"/><polygon points="32,18 40,32 32,46 24,32" fill="${a}"/></svg>`,
    background: `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#060913"/><path d="M0 48 L64 48 M0 32 L64 32 M16 0 L16 64 M48 0 L48 64" stroke="${a}" stroke-opacity="0.35" stroke-width="1"/><circle cx="14" cy="14" r="2" fill="${p}"/><circle cx="50" cy="22" r="1.5" fill="#ffffff"/></svg>`,
  };

  return {
    assetName: `Procedural ${params.target}`,
    designNotes: `Generated locally in ${params.theme} vector fallback mode.`,
    svgMarkup: fallbackMap[params.target] || fallbackMap.player,
    source: 'procedural',
  };
}
