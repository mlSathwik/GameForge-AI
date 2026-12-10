import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

export const PRIMARY_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
export const FALLBACK_MODELS = Array.from(
  new Set([PRIMARY_MODEL, 'gemini-4-hydrogen', 'gemini-3.5-flash-lite'])
);

export type GeminiErrorCode =
  | 'NO_API_KEY'
  | 'INVALID_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'MODEL_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE'
  | 'GEMINI_ERROR';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGeminiErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Gemini request failed');
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // Raw message is already plain text
  }
  return raw;
}

function classifyGeminiError(err: unknown): {
  status: number;
  code: GeminiErrorCode;
  message: string;
  retryableWithFallback: boolean;
} {
  const raw = err instanceof Error ? err.message : String(err || '');
  const cleanMsg = extractGeminiErrorMessage(err);
  const errStatus =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  if (
    errStatus === 400 ||
    errStatus === 401 ||
    errStatus === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|API key not valid|invalid api key|unauthorized/i.test(raw)
  ) {
    return {
      status: 401,
      code: 'INVALID_API_KEY',
      message:
        'Invalid or unauthorized GEMINI_API_KEY. Please check your key in Settings > Secrets or Vercel Environment Variables.',
      retryableWithFallback: false,
    };
  }

  if (errStatus === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(raw)) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: `Gemini API quota exceeded: ${cleanMsg}`,
      retryableWithFallback: true,
    };
  }

  if (
    errStatus === 404 ||
    errStatus === 503 ||
    /NOT_FOUND|UNAVAILABLE|high demand|overloaded|no longer available/i.test(raw)
  ) {
    return {
      status: 503,
      code: 'MODEL_UNAVAILABLE',
      message: cleanMsg || 'Gemini model is temporarily unavailable.',
      retryableWithFallback: true,
    };
  }

  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|fetch failed|network|socket/i.test(raw)) {
    return {
      status: 502,
      code: 'NETWORK_ERROR',
      message: `Network error contacting Gemini API: ${cleanMsg}`,
      retryableWithFallback: false,
    };
  }

  return {
    status: 502,
    code: 'GEMINI_ERROR',
    message: cleanMsg || 'Gemini request failed.',
    retryableWithFallback: false,
  };
}

async function generateWithModelFallback<T>(
  runner: (model: string, includeThinking: boolean) => Promise<T>
): Promise<{ result: T; model: string }> {
  let lastClassified: ReturnType<typeof classifyGeminiError> | null = null;

  for (let i = 0; i < FALLBACK_MODELS.length; i++) {
    const model = FALLBACK_MODELS[i];
    const isLastModel = i === FALLBACK_MODELS.length - 1;
    const maxAttempts = isLastModel ? 3 : 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const result = await runner(model, true);
        return { result, model };
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : String(err || '');
        // If a fallback model rejects thinkingConfig specifically, retry once without thinkingConfig
        if (/thinking/i.test(rawMsg)) {
          try {
            const result = await runner(model, false);
            return { result, model };
          } catch (innerErr) {
            lastClassified = classifyGeminiError(innerErr);
          }
        } else {
          lastClassified = classifyGeminiError(err);
        }

        if (!lastClassified.retryableWithFallback) {
          throw lastClassified;
        }

        if (attempt < maxAttempts || i < FALLBACK_MODELS.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
        }
      }
    }
  }

  throw (
    lastClassified ?? {
      status: 503,
      code: 'MODEL_UNAVAILABLE' as GeminiErrorCode,
      message: 'All Gemini models are temporarily unavailable.',
      retryableWithFallback: false,
    }
  );
}

function parseJsonResponse<T = Record<string, unknown>>(text: string | undefined): T {
  const cleaned = (text ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw {
      status: 502,
      code: 'INVALID_RESPONSE' as GeminiErrorCode,
      message: 'Gemini returned an empty response.',
    };
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw {
      status: 502,
      code: 'INVALID_RESPONSE' as GeminiErrorCode,
      message: 'Gemini returned malformed JSON.',
    };
  }
}

function sanitizeSvg(svg: string): string | null {
  const trimmed = svg.trim();
  const match = trimmed.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  return match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '');
}

export function getGeminiHealth(): HandlerResult {
  const ai = getGeminiClient();
  return {
    status: 200,
    body: {
      ok: true,
      aiConfigured: Boolean(ai),
      verified: false,
      model: PRIMARY_MODEL,
      fallbackModels: FALLBACK_MODELS,
    },
  };
}

export async function handleVerifyGemini(): Promise<HandlerResult> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        ok: false,
        aiConfigured: false,
        verified: false,
        error: 'GEMINI_API_KEY is not configured in server environment.',
        code: 'NO_API_KEY',
      },
    };
  }

  try {
    const { result: response, model } = await generateWithModelFallback((candidateModel, includeThinking) =>
      ai.models.generateContent({
        model: candidateModel,
        contents: 'Reply with the single word: OK',
        config: {
          maxOutputTokens: 32,
          ...(includeThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      })
    );
    const text = (response.text || '').trim();
    if (!text) {
      return {
        status: 502,
        body: {
          ok: false,
          aiConfigured: true,
          verified: false,
          error: 'Gemini returned an empty verification response.',
          code: 'INVALID_RESPONSE',
        },
      };
    }
    return {
      status: 200,
      body: {
        ok: true,
        aiConfigured: true,
        verified: true,
        model,
      },
    };
  } catch (err) {
    const classified =
      typeof err === 'object' && err !== null && 'code' in err && 'status' in err
        ? (err as { status: number; code: GeminiErrorCode; message: string })
        : classifyGeminiError(err);
    return {
      status: classified.status,
      body: {
        ok: false,
        aiConfigured: true,
        verified: false,
        error: classified.message,
        code: classified.code,
      },
    };
  }
}

export async function handleGenerateGame(payload: Record<string, unknown> = {}): Promise<HandlerResult> {
  const startedAt = Date.now();
  const {
    prompt = 'Create a space shooter with asteroids and coins.',
    genre = 'auto',
    artStyle = 'Neon Sci-Fi',
    difficulty = 'medium',
    duration = 60,
    interactionType = 'auto',
  } = payload;

  const rawPrompt = String(prompt ?? '').trim();
  const meaningfulWords = rawPrompt
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length >= 2 &&
        !/^(make|create|build|generate|new|a|an|the|my|game|please|test|hi|hello|something|cool|fun)$/i.test(w)
    );

  if (rawPrompt.length < 10 || meaningfulWords.length < 2) {
    return {
      status: 200,
      body: {
        needsClarification: true,
        clarificationMessage:
          'Your prompt is too brief to design a complete game. Please describe the game type, how the player moves/controls it, and your enemies, obstacles, or scoring goal.',
        source: 'validation',
      },
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'GEMINI_API_KEY is not configured in server environment.',
        code: 'NO_API_KEY',
        fallbackAvailable: true,
      },
    };
  }

  const normalizedInteraction =
    interactionType === 'no-command' || interactionType === 'command-based'
      ? interactionType
      : 'auto';
  const isAutoInteraction = normalizedInteraction === 'auto';
  const isNoCommand = normalizedInteraction === 'no-command';

  const allowedGenresText = isAutoInteraction
    ? 'Command-Based ("space-shooter", "platformer", "endless-runner", "snake", "racing", "adventure") OR No-Command ("bubble-shooter", "match-3", "idle-clicker", "jigsaw-puzzle", "memory-match", "color-sorting")'
    : isNoCommand
      ? '"bubble-shooter", "match-3", "idle-clicker", "jigsaw-puzzle", "memory-match", or "color-sorting"'
      : '"space-shooter", "platformer", "endless-runner", "snake", "racing", or "adventure"';

  const interactionConstraint = isAutoInteraction
    ? 'Decide interactionType ("command-based" if keyboard/movement/shooting keys are described or implied, or "no-command" if mouse/touch-only puzzle or clicker gameplay is described). If no-command, do NOT put keyboard movement keys in rules.controlsHint.'
    : isNoCommand
      ? 'This MUST have interactionType: "no-command" controlled purely by mouse clicks, touch taps, drag-and-drop, or automatic progression. Do NOT mention keyboard movement keys (WASD, Arrows, Spacebar, Shift) in rules.controlsHint.'
      : 'This MUST have interactionType: "command-based". Mention the exact requested controls clearly in rules.controlsHint.';

  const genreHintLine =
    typeof genre === 'string' && genre !== 'auto'
      ? `Preferred Genre Hint: "${genre}" (override if the prompt explicitly describes a different game type)`
      : 'Preferred Genre Hint: Auto-detect the best matching genre from the prompt';

  try {
    const { result: response, model } = await generateWithModelFallback((candidateModel, includeThinking) =>
      ai.models.generateContent({
        model: candidateModel,
        contents: `Design a complete playable 2D game prototype configuration based on this complete user prompt:
Prompt: "${String(prompt).slice(0, 2000)}"
Requested Interaction Category: "${normalizedInteraction}"
${genreHintLine}
Preferred Art Style: "${String(artStyle)}"
Difficulty Preset: "${String(difficulty)}"
Target Duration (seconds): ${Number(duration) || 60}

Supported Genres: ${allowedGenresText}.
${interactionConstraint}

CRITICAL INSTRUCTIONS:
1. VALIDATION / CLARIFICATION:
   - Set "needsClarification": true and provide a helpful "clarificationMessage" ONLY if the prompt is completely gibberish or missing any playable concept (fewer than 2 meaningful game words). If the user gave a real game idea (even briefly), set "needsClarification": false and design the game.
2. UNSUPPORTED MECHANICS:
   - Our engine supports 2D arcade, platformer, runner, snake, top-down racing, top-down adventure, and 2D mouse/touch puzzles/clickers.
   - If the user asks for unsupported mechanics (3D graphics/FPS, real-time online multiplayer/MMO, VR/AR, webcam/voice controls, physics sandbox coding, blockchain/NFTs), DO NOT pretend those work: add concise honest explanations in "unsupportedNotes" and map the game to the closest supported 2D single-player mechanic. Otherwise set "unsupportedNotes": [].
3. CUSTOM CONTROLS EXTRACTION:
   - Carefully parse any controls specified by the user (e.g. "W = Move forward", "A = Move left", "D = Move right", "S = Move backward", "Space = Jump", "Enter = Start game", "Mouse click = Shoot", "Arrows", etc.).
   - Populate "controls" using ONLY standardized tokens:
     * Letters/digits: "A"-"Z", "0"-"9"
     * Arrows: "UP", "DOWN", "LEFT", "RIGHT"
     * Special keys: "SPACE", "ENTER", "SHIFT", "TAB"
     * Mouse click: "MOUSE_LEFT"
   - Fields in "controls":
     * moveUp: forward/up movement key (default "W")
     * moveDown: backward/down/fast-drop key (default "S")
     * moveLeft: left movement/steer key (default "A")
     * moveRight: right movement/steer key (default "D")
     * jump: jump key (default "SPACE")
     * action: shoot/fire/stun/primary action key or "MOUSE_LEFT" (default "SPACE" for shooter, "E" for adventure)
     * dash: dash/boost key (default "SHIFT")
     * start: start game key (default "ENTER")
4. PARAMETERS & SCORING:
   - playerSpeed: integer 120 to 500
   - enemySpeed: integer 60 to 420
   - gravity: integer 0 (all except platformer/endless-runner) or 500 to 1100 (for platformer or endless-runner)
   - difficulty: integer 1 to 10
   - spawnRate: integer 1 to 10
   - playerHealth: integer 1 to 10
   - gameDuration: integer 20 to 180
   - pointsPerCollectible: integer 5 to 200 (honor any score rule in prompt)
   - pointsPerEnemy: integer 0 to 300 (honor any score rule in prompt)

Return clear win/lose rules in "rules", thematic entity names in "entities", vivid hex colors in "assets", and 3 balancing notes in "balanceNotes".`,
        config: {
          systemInstruction:
            'You are a lead 2D game systems designer for GameForge AI. Return strictly valid JSON matching the schema. Honor custom player controls and scoring rules verbatim.',
          responseMimeType: 'application/json',
          ...(includeThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              needsClarification: { type: Type.BOOLEAN },
              clarificationMessage: { type: Type.STRING },
              unsupportedNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              title: { type: Type.STRING },
              tagline: { type: Type.STRING },
              interactionType: { type: Type.STRING },
              genre: { type: Type.STRING },
              artStyle: { type: Type.STRING },
              controls: {
                type: Type.OBJECT,
                properties: {
                  moveUp: { type: Type.STRING },
                  moveDown: { type: Type.STRING },
                  moveLeft: { type: Type.STRING },
                  moveRight: { type: Type.STRING },
                  jump: { type: Type.STRING },
                  action: { type: Type.STRING },
                  dash: { type: Type.STRING },
                  start: { type: Type.STRING },
                },
                required: [
                  'moveUp',
                  'moveDown',
                  'moveLeft',
                  'moveRight',
                  'jump',
                  'action',
                  'dash',
                  'start',
                ],
              },
              parameters: {
                type: Type.OBJECT,
                properties: {
                  playerSpeed: { type: Type.INTEGER },
                  enemySpeed: { type: Type.INTEGER },
                  gravity: { type: Type.INTEGER },
                  difficulty: { type: Type.INTEGER },
                  spawnRate: { type: Type.INTEGER },
                  playerHealth: { type: Type.INTEGER },
                  gameDuration: { type: Type.INTEGER },
                },
                required: [
                  'playerSpeed',
                  'enemySpeed',
                  'gravity',
                  'difficulty',
                  'spawnRate',
                  'playerHealth',
                  'gameDuration',
                ],
              },
              assets: {
                type: Type.OBJECT,
                properties: {
                  playerColor: { type: Type.STRING },
                  enemyColor: { type: Type.STRING },
                  obstacleColor: { type: Type.STRING },
                  collectibleColor: { type: Type.STRING },
                  backgroundColor: { type: Type.STRING },
                  accentColor: { type: Type.STRING },
                },
                required: [
                  'playerColor',
                  'enemyColor',
                  'obstacleColor',
                  'collectibleColor',
                  'backgroundColor',
                  'accentColor',
                ],
              },
              rules: {
                type: Type.OBJECT,
                properties: {
                  objective: { type: Type.STRING },
                  controlsHint: { type: Type.STRING },
                  winCondition: { type: Type.STRING },
                  hazardSummary: { type: Type.STRING },
                  pointsPerCollectible: { type: Type.INTEGER },
                  pointsPerEnemy: { type: Type.INTEGER },
                },
                required: [
                  'objective',
                  'controlsHint',
                  'winCondition',
                  'hazardSummary',
                  'pointsPerCollectible',
                  'pointsPerEnemy',
                ],
              },
              entities: {
                type: Type.OBJECT,
                properties: {
                  playerName: { type: Type.STRING },
                  enemyName: { type: Type.STRING },
                  obstacleName: { type: Type.STRING },
                  collectibleName: { type: Type.STRING },
                },
                required: ['playerName', 'enemyName', 'obstacleName', 'collectibleName'],
              },
              balanceNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'needsClarification',
              'clarificationMessage',
              'unsupportedNotes',
              'title',
              'tagline',
              'interactionType',
              'genre',
              'artStyle',
              'controls',
              'parameters',
              'assets',
              'rules',
              'entities',
              'balanceNotes',
            ],
          },
        },
      })
    );

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text);
    const generationTimeMs = Date.now() - startedAt;

    if (parsed.needsClarification === true && typeof parsed.clarificationMessage === 'string' && parsed.clarificationMessage.trim()) {
      return {
        status: 200,
        body: {
          needsClarification: true,
          clarificationMessage: parsed.clarificationMessage.trim(),
          generationTimeMs,
          model,
          source: 'gemini',
        },
      };
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.title !== 'string' ||
      !parsed.parameters ||
      !parsed.rules ||
      !parsed.entities
    ) {
      return {
        status: 502,
        body: {
          error: 'Gemini returned an incomplete game configuration JSON object.',
          code: 'INVALID_RESPONSE',
          fallbackAvailable: true,
        },
      };
    }

    return {
      status: 200,
      body: {
        config: {
          ...parsed,
          source: 'gemini',
          generationTimeMs,
        },
        generationTimeMs,
        model,
        source: 'gemini',
      },
    };
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'code' in err && 'status' in err) {
      const classified = err as { status: number; code: GeminiErrorCode; message: string };
      return {
        status: classified.status,
        body: {
          error: classified.message,
          code: classified.code,
          fallbackAvailable: true,
        },
      };
    }
    const classified = classifyGeminiError(err);
    return {
      status: classified.status,
      body: {
        error: classified.message,
        code: classified.code,
        fallbackAvailable: true,
      },
    };
  }
}

export async function handleBalanceAdvice(payload: Record<string, unknown> = {}): Promise<HandlerResult> {
  const { parameters, genre } = payload;
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'GEMINI_API_KEY is not configured in server environment.',
        code: 'NO_API_KEY',
        fallbackAvailable: true,
      },
    };
  }

  try {
    const { result: response, model } = await generateWithModelFallback((candidateModel, includeThinking) =>
      ai.models.generateContent({
        model: candidateModel,
        contents: `Evaluate these live 2D ${String(genre)} game parameters and return 3 concise, actionable gameplay balance suggestions:
${JSON.stringify(parameters)}`,
        config: {
          systemInstruction:
            'You are a gameplay balance tuner. Give 3 short, concrete, numeric suggestions referencing the actual slider values. Set severity strictly to "warning", "balanced", or "tip".',
          responseMimeType: 'application/json',
          ...(includeThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    severity: {
                      type: Type.STRING,
                      description: 'Must be one of: "warning", "balanced", or "tip".',
                    },
                    title: { type: Type.STRING },
                    message: { type: Type.STRING },
                  },
                  required: ['severity', 'title', 'message'],
                },
              },
            },
            required: ['suggestions'],
          },
        },
      })
    );

    const data = parseJsonResponse<{ suggestions?: unknown[] }>(response.text);
    return {
      status: 200,
      body: {
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        model,
        source: 'gemini',
      },
    };
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'code' in err && 'status' in err) {
      const classified = err as { status: number; code: GeminiErrorCode; message: string };
      return {
        status: classified.status,
        body: {
          error: classified.message,
          code: classified.code,
          fallbackAvailable: true,
        },
      };
    }
    const classified = classifyGeminiError(err);
    return {
      status: classified.status,
      body: {
        error: classified.message,
        code: classified.code,
        fallbackAvailable: true,
      },
    };
  }
}

export async function handleGenerateAsset(payload: Record<string, unknown> = {}): Promise<HandlerResult> {
  const {
    target = 'player',
    theme = 'Neon Sci-Fi',
    prompt = 'Futuristic starfighter',
    palette = {},
  } = payload as {
    target?: string;
    theme?: string;
    prompt?: string;
    palette?: { primary?: string; accent?: string };
  };

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      body: {
        error: 'GEMINI_API_KEY is not configured in server environment.',
        code: 'NO_API_KEY',
        fallbackAvailable: true,
      },
    };
  }

  try {
    const { result: response, model } = await generateWithModelFallback((candidateModel, includeThinking) =>
      ai.models.generateContent({
        model: candidateModel,
        contents: `Create a clean, crisp 64x64 SVG game sprite for a 2D game entity.
Entity role: ${target}
Visual theme: ${theme}
Description: "${String(prompt).slice(0, 240)}"
Primary color: ${palette?.primary || '#22d3ee'}
Accent color: ${palette?.accent || '#8b5cf6'}

Requirements for svgMarkup:
- Use viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"
- Transparent background (unless target is "background", in which case use a dark atmospheric backdrop)
- Clean geometric paths, polygons, or pixel rects with high-contrast silhouettes
- No <script>, no external hrefs, no <text> tags.`,
        config: {
          systemInstruction:
            'You are a 2D game sprite vector artist. Output valid JSON containing a clean self-contained SVG string.',
          responseMimeType: 'application/json',
          ...(includeThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              assetName: { type: Type.STRING },
              designNotes: { type: Type.STRING },
              svgMarkup: { type: Type.STRING },
            },
            required: ['assetName', 'designNotes', 'svgMarkup'],
          },
        },
      })
    );

    const parsed = parseJsonResponse<{
      assetName?: string;
      designNotes?: string;
      svgMarkup?: string;
    }>(response.text);
    const cleanSvg = sanitizeSvg(String(parsed.svgMarkup || ''));
    if (!cleanSvg) {
      return {
        status: 422,
        body: {
          error: 'Generated SVG was invalid',
          code: 'INVALID_RESPONSE',
          fallbackAvailable: true,
        },
      };
    }

    return {
      status: 200,
      body: {
        assetName: parsed.assetName || 'Custom Sprite',
        designNotes: parsed.designNotes || 'Generated with Gemini AI.',
        svgMarkup: cleanSvg,
        model,
        source: 'gemini',
      },
    };
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'code' in err && 'status' in err) {
      const classified = err as { status: number; code: GeminiErrorCode; message: string };
      return {
        status: classified.status,
        body: {
          error: classified.message,
          code: classified.code,
          fallbackAvailable: true,
        },
      };
    }
    const classified = classifyGeminiError(err);
    return {
      status: classified.status,
      body: {
        error: classified.message,
        code: classified.code,
        fallbackAvailable: true,
      },
    };
  }
}
