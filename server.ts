import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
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
  const raw = err instanceof Error ? err.message : 'Gemini request failed';
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // Raw message is already plain text
  }
  return raw;
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(msg);
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastError;
}

function sanitizeSvg(svg: string): string | null {
  const trimmed = svg.trim();
  const match = trimmed.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  // Strip script tags and inline event handlers for safety
  return match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      model: MODEL_NAME,
    });
  });

  app.post('/api/generate-game', async (req, res) => {
    const startedAt = Date.now();
    const {
      prompt = 'Create a space shooter with asteroids and coins.',
      genre = 'space-shooter',
      artStyle = 'Neon Sci-Fi',
      difficulty = 'medium',
      duration = 60,
      interactionType = 'command-based',
    } = req.body ?? {};

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in environment.',
        code: 'NO_API_KEY',
        fallbackAvailable: true,
      });
      return;
    }

    const isNoCommand = interactionType === 'no-command';
    const allowedGenresText = isNoCommand
      ? '"bubble-shooter", "match-3", "idle-clicker", "jigsaw-puzzle", "memory-match", or "color-sorting"'
      : '"space-shooter", "platformer", "endless-runner", "snake", "racing", or "adventure"';
    const interactionConstraint = isNoCommand
      ? 'This MUST be a No-Command game controlled purely by mouse clicks, touch taps, drag-and-drop, or automatic progression. Do NOT mention keyboard keys (WASD, Arrows, Spacebar, Shift) anywhere in rules.controlsHint.'
      : 'This is a Command-Based keyboard-controlled game. Mention the relevant keyboard controls clearly in rules.controlsHint.';

    try {
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Design a complete playable 2D game prototype configuration based on this user description:
Prompt: "${String(prompt).slice(0, 600)}"
Interaction Category: "${isNoCommand ? 'no-command' : 'command-based'}"
Preferred Genre: "${genre}"
Preferred Art Style: "${artStyle}"
Difficulty Preset: "${difficulty}"
Target Duration (seconds): ${Number(duration) || 60}

Map the concept cleanly to one of these supported engines matching the Interaction Category: ${allowedGenresText}.
${interactionConstraint}
Use these exact parameter scales:
- playerSpeed: integer 120 to 500 (pixels/sec)
- enemySpeed: integer 60 to 420 (pixels/sec)
- gravity: integer 0 (all except platformer/endless-runner) or 500 to 1100 (for platformer or endless-runner)
- difficulty: integer 1 to 10
- spawnRate: integer 1 to 10 (1 = slow spawns, 5 = balanced, 10 = intense)
- playerHealth: integer 1 to 10
- gameDuration: integer 20 to 180 (matching target duration)

Choose thematic entity names, vivid hex colors matching the art style, clear player rules, and 3 concise parameter balancing tips.`,
        config: {
          systemInstruction:
            'You are a lead 2D game systems designer for GameForge AI. Return strictly valid JSON matching the schema. Keep names evocative, concise, and playable.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              tagline: { type: Type.STRING },
              genre: { type: Type.STRING },
              artStyle: { type: Type.STRING },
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
              'title',
              'tagline',
              'genre',
              'artStyle',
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

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      const generationTimeMs = Date.now() - startedAt;

      res.json({
        config: {
          ...parsed,
          source: 'gemini',
          generationTimeMs,
        },
        generationTimeMs,
        source: 'gemini',
      });
    } catch (err) {
      const message = extractGeminiErrorMessage(err);
      res.status(502).json({
        error: message,
        code: 'GEMINI_ERROR',
        fallbackAvailable: true,
      });
    }
  });

  app.post('/api/balance-advice', async (req, res) => {
    const { parameters, genre } = req.body ?? {};
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API unavailable',
        fallbackAvailable: true,
      });
      return;
    }

    try {
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate these live 2D ${genre} game parameters and return 3 concise, actionable gameplay balance suggestions:
${JSON.stringify(parameters)}`,
        config: {
          systemInstruction:
            'You are a gameplay balance tuner. Give 3 short, concrete, numeric suggestions referencing the actual slider values. Set severity strictly to "warning", "balanced", or "tip".',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

      const data = JSON.parse((response.text ?? '{"suggestions":[]}').trim());
      res.json({
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        source: 'gemini',
      });
    } catch (err) {
      const message = extractGeminiErrorMessage(err);
      res.status(502).json({ error: message, fallbackAvailable: true });
    }
  });

  app.post('/api/generate-asset', async (req, res) => {
    const {
      target = 'player',
      theme = 'Neon Sci-Fi',
      prompt = 'Futuristic starfighter',
      palette = {},
    } = req.body ?? {};

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API unavailable',
        fallbackAvailable: true,
      });
      return;
    }

    try {
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a clean, crisp 64x64 SVG game sprite for a 2D game entity.
Entity role: ${target}
Visual theme: ${theme}
Description: "${String(prompt).slice(0, 240)}"
Primary color: ${palette.primary || '#22d3ee'}
Accent color: ${palette.accent || '#8b5cf6'}

Requirements for svgMarkup:
- Use viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"
- Transparent background (unless target is "background", in which case use a dark atmospheric backdrop)
- Clean geometric paths, polygons, or pixel rects with high-contrast silhouettes
- No <script>, no external hrefs, no <text> tags.`,
        config: {
          systemInstruction:
            'You are a 2D game sprite vector artist. Output valid JSON containing a clean self-contained SVG string.',
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const cleanSvg = sanitizeSvg(String(parsed.svgMarkup || ''));
      if (!cleanSvg) {
        res.status(422).json({ error: 'Generated SVG was invalid', fallbackAvailable: true });
        return;
      }

      res.json({
        assetName: parsed.assetName || 'Custom Sprite',
        designNotes: parsed.designNotes || 'Generated with Gemini AI.',
        svgMarkup: cleanSvg,
        source: 'gemini',
      });
    } catch (err) {
      const message = extractGeminiErrorMessage(err);
      res.status(502).json({ error: message, fallbackAvailable: true });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GameForge AI server running on http://localhost:${PORT}`);
  });
}

startServer();
