# GameForge AI — AI-Powered Game Prototype Creator

GameForge AI is an AI-powered 2D game creation studio that converts natural-language game descriptions into playable **Phaser 3** prototypes with real-time parameter tuning, visual asset customization, Local Storage persistence, and runtime analytics.

## Features

- **Natural-Language AI Game Creator**: Describe any arcade concept (Space Shooter, 2D Platformer, Endless Runner, or Treasure Collector) and generate a validated JSON game blueprint via **Gemini AI** (`gemini-4-hydrogen`), complete with a clearly labeled **Demo Mode** fallback when offline.
- **Playable Phaser 3 Preview**: Real-time playable 2D engine supporting keyboard controls (`WASD` / `Arrow Keys` / `Spacebar`), score counter, health system, countdown timer, start/pause/resume/restart controls, synthesized Web Audio sound effects, and Game Over summaries.
- **Asset Studio**: Customize player, enemy, obstacle, collectible, and background appearances across 5 visual themes (`Neon Sci-Fi`, `Pixel Art`, `Cartoon`, `Minimalist`, `Retro Arcade`) and color palettes, or generate custom SVG sprites via Gemini AI that render directly in Phaser 3.
- **Live Game Parameter Optimization**: Interactive sliders for Player Speed, Enemy Speed, Gravity, Difficulty, Spawn Rate, Player Health, and Game Duration with Easy/Medium/Hard presets, Defaults Reset, and AI balance suggestions.
- **My Projects (Local Storage)**: Save, rename, open, duplicate, delete, import, and export game configurations as JSON.
- **Game Analytics**: Real-time FPS, active entity counts, generation latency, difficulty comparisons, and radar parameter profiles built with **Recharts**.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **2D Game Engine**: Phaser 3 (Arcade Physics + procedural/SVG textures)
- **AI Integration**: `@google/genai` SDK (`gemini-4-hydrogen`) executed securely through Express backend endpoints (`/api/*`)
- **Analytics**: Recharts
- **Persistence**: Browser `localStorage`

## Project Structure

```text
├── server.ts                       # Express + Vite server & Gemini API routes
├── index.html                      # Entry HTML & typography
├── metadata.json                   # Applet metadata & server capability
├── src/
│   ├── App.tsx                     # Workspace layout & state orchestration
│   ├── index.css                   # Tailwind v4 & custom slider styling
│   ├── types/game.ts               # Shared TypeScript interfaces
│   ├── data/presets.ts             # Templates, palettes, validation & demo builder
│   ├── utils/
│   │   ├── api.ts                  # Client wrappers for /api/* & fallback logic
│   │   └── storage.ts              # Browser Local Storage & JSON import/export
│   ├── game/
│   │   ├── PhaserGameCanvas.tsx    # Multi-genre Phaser 3 runtime & HUD
│   │   ├── textureGenerator.ts     # Procedural & SVG-to-Phaser texture builder
│   │   └── soundFx.ts              # Web Audio API sound effects synthesizer
│   └── components/
│       ├── DashboardView.tsx       # Welcome hero, templates & recent projects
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

## Deploying to GitHub & Cloud Hosting

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: GameForge AI"
   git branch -M main
   git remote add origin https://github.com/<your-username>/gameforge-ai.git
   git push -u origin main
   ```
2. Deploy to any Node.js hosting provider (Render, Railway, Cloud Run, or Fly.io):
   - Set **Build Command**: `npm install && npm run build`
   - Set **Start Command**: `npm start`
   - Add `GEMINI_API_KEY` and `NODE_ENV=production` in the host's environment settings.
