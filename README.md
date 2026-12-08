# GameForge AI — AI-Powered Game Prototype Creator

GameForge AI is an AI-powered 2D game creation studio and interactive game library that converts natural-language game descriptions into playable prototypes with real-time parameter tuning, visual asset customization, Local Storage persistence, and runtime analytics.

## Features

- **Dual-Category Game Library (12 Playable Games)**:
  - **Command-Based Games (Keyboard Controlled)**: Space Shooter, 2D Platformer, Endless Runner, Snake Game, Racing Game, and Adventure Game powered by **Phaser 3** with clear keyboard bindings, pause/resume, and restart.
  - **No-Command Games (Pointer / Touch / Drag-and-Drop / Auto)**: Bubble Shooter, Match-3 Puzzle, Idle Clicker, Jigsaw Puzzle, Memory Match, and Color Sorting Puzzle — playable with zero keyboard input.
- **Natural-Language AI Game Creator**: Choose **Command-Based** or **No-Command**, describe your game idea, and generate a validated JSON blueprint via **Gemini AI** (`gemini-4-hydrogen`), complete with a clearly labeled **Demo Mode** fallback when offline.
- **Dedicated Playable Experiences**: Every game card launches a dedicated playable viewport tailored to its interaction model, live scoring, countdown timer, and synthesized Web Audio sound effects.
- **Asset Studio**: Customize characters, enemies, obstacles, collectibles, and backgrounds across 5 visual themes (`Neon Sci-Fi`, `Pixel Art`, `Cartoon`, `Minimalist`, `Retro Arcade`) and color palettes, or generate custom SVG sprites via Gemini AI.
- **Live Game Parameter Optimization**: Tune physics, difficulty, spawn rate, health, and duration live with Easy/Medium/Hard presets and AI balance suggestions.
- **My Projects (Local Storage)**: Filter by category or genre, save, rename, duplicate, delete, import, and export game configurations as JSON.
- **Game Analytics**: Real-time FPS, active entity counts, generation latency, difficulty comparisons, and radar parameter profiles built with **Recharts**.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **2D Game Engines**: Phaser (Command-Based Arcade Physics) + Interactive HTML5 Canvas & Pointer Engines (No-Command Puzzles)
- **AI Integration**: `@google/genai` SDK (`gemini-4-hydrogen`) with exponential-backoff retry handling, served via Express (`server.ts`) locally and Vercel Serverless Functions (`/api/*`) in production
- **Analytics**: Recharts
- **Persistence**: Browser `localStorage`

## Project Structure

```text
├── api/                            # Vercel serverless API functions
│   ├── _utils.ts                   # Shared JSON body & response helpers
│   ├── health.ts                   # GET /api/health
│   ├── generate-game.ts            # POST /api/generate-game
│   ├── balance-advice.ts           # POST /api/balance-advice
│   └── generate-asset.ts           # POST /api/generate-asset
├── lib/
│   └── geminiHandlers.ts           # Shared Gemini SDK & retry logic (Express + Vercel)
├── server.ts                       # Express + Vite server wired to shared handlers
├── vercel.json                     # Vercel Vite build & SPA rewrite config
├── vite.config.ts                  # Vite dev/build configuration
├── .env.example                    # Environment variable template
├── index.html                      # Entry HTML & typography
├── metadata.json                   # Applet metadata & server capability
├── src/
│   ├── App.tsx                     # Workspace layout & navigation orchestration
│   ├── index.css                   # Tailwind v4 & custom slider styling
│   ├── types/game.ts               # Shared TypeScript interfaces
│   ├── data/presets.ts             # 12-game library, palettes, validation & demo builder
│   ├── utils/
│   │   ├── api.ts                  # Client wrappers for /api/* & fallback logic
│   │   └── storage.ts              # Browser Local Storage & JSON import/export
│   ├── game/
│   │   ├── GamePreviewPlayer.tsx   # Interaction-aware engine router
│   │   ├── PhaserGameCanvas.tsx    # Command-Based Phaser 3 runtime (6 genres)
│   │   ├── NoCommandGameCanvas.tsx # No-Command interactive runtime (6 genres)
│   │   ├── textureGenerator.ts     # Procedural & SVG-to-Phaser texture builder
│   │   └── soundFx.ts              # Web Audio API sound effects synthesizer
│   └── components/
│       ├── DashboardView.tsx       # Welcome hero, templates & recent projects
│       ├── GameLibraryView.tsx     # Dual-category library, search & filters
│       ├── DedicatedGameView.tsx   # Individual playable game view & controls
│       ├── GameCreatorView.tsx     # AI prompt creator + live preview
│       ├── ParameterOptimizer.tsx  # Live sliders, presets & AI balance advice
│       ├── MyProjectsView.tsx      # Saved prototypes CRUD & JSON export
│       ├── AssetStudioView.tsx     # Theme, palette & AI sprite studio
│       ├── GameAnalyticsView.tsx   # Recharts runtime & balance analytics
│       └── SettingsView.tsx        # Theme, defaults, AI & Demo Mode status
```

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Create a `.env` file based on `.env.example`:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```
   *(If `GEMINI_API_KEY` is omitted, GameForge AI automatically provides Demo Mode with local preset generation.)*

3. **Run in development**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

4. **Production build & start**
   ```bash
   npm run build
   npm start
   ```

## Deploying to Vercel

1. Push your repository to GitHub (or import it directly in Vercel).
2. Vercel automatically detects `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Serverless API Routes**: `/api/health`, `/api/generate-game`, `/api/balance-advice`, and `/api/generate-asset` are deployed automatically from `api/*.ts`
3. In your Vercel project's **Settings > Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key *(optional — if omitted or temporarily unavailable, the app automatically falls back to Demo Mode)*
4. Redeploy so the environment variable takes effect.

## Deploying to Node.js Cloud Hosting

To deploy to a Node.js hosting provider (Render, Railway, Cloud Run, or Fly.io):
- Set **Build Command**: `npm install && npm run build`
- Set **Start Command**: `npm start`
- Add `GEMINI_API_KEY` and `NODE_ENV=production` in the host's environment settings.
