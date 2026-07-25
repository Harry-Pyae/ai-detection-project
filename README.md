# AI Detector UI

A comprehensive AI content detection, masking, and humanization platform built with Next.js 16 and Supabase. Analyze text, images, and audio for AI-generated patterns, apply anti-detection masking, humanize AI text, and test your knowledge with an interactive quiz system.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Language** | JavaScript (JSX) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com) |
| **UI Icons** | [Lucide React](https://lucide.dev) |
| **Charts** | [Recharts](https://recharts.org) |
| **Database** | [Supabase](https://supabase.com) (PostgreSQL) |
| **Auth** | Supabase Auth (email/password + Google/Apple OAuth) |
| **Storage** | Supabase Storage (avatars, analysis images) |
| **AI / LLM** | [Groq SDK](https://console.groq.com) — `qwen/qwen3.6-27b` (text + vision), `whisper-large-v3-turbo` (audio transcription) |
| **Fonts** | Geist Sans + Geist Mono (via `next/font/google`) |
| **Linting** | ESLint (flat config, `next/core-web-vitals`) |

## Architecture

```
                     ┌──────────────────────┐
                     │   Next.js 16 App     │
                     │   (SPA-like, all     │
                     │   pages are clients) │
                     └──────┬───────────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
       ┌──────────┐  ┌──────────┐  ┌──────────┐
       │ Supabase │  │  Groq   │  │localStorage│
       │ (DB,Auth,│  │(AI/LLM) │  │(offline   │
       │ Storage) │  │         │  │ fallback) │
       └──────────┘  └──────────┘  └──────────┘
```

**Key architectural notes:**

- **Client-side only** — all pages use `"use client"`, making the app a full SPA-like experience with Next.js as the shell.
- **Local-first storage** — each tool (detection, masking, humanizing, quiz, chat, feedback) persists data to `localStorage` first. Supabase sync is used for authenticated users as an enhancement.
- **Blended AI detection** — text analysis combines statistical metrics (55% weight from `analyzeText.js`) with Groq LLM qualitative assessment (45% weight) for a hybrid confidence score.
- **Mock fallback** — when `GROQ_API_KEY` is not configured, the detection endpoint returns realistic mock data, enabling full frontend development without API access.
- **Client-side masking/humanizing** — current implementations use local replacement rules only (no API calls).

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── layout.js              # Root layout (ThemeProvider → AuthProvider)
│   │   ├── page.js                # Dashboard / landing page
│   │   ├── globals.css            # Tailwind v4 global styles
│   │   │
│   │   ├── login/page.js          # Sign in / Sign up (email + OAuth)
│   │   ├── detect/page.js         # AI Detection (text, image, audio)
│   │   ├── masking/page.js        # AI Pattern Masking (light/balanced/strong)
│   │   ├── humanize/page.js       # AI Text Humanizing (4 tone options)
│   │   ├── quiz/page.js           # AI Awareness Quiz + streak system
│   │   ├── profile/page.js        # User profile (protected)
│   │   ├── feedback/
│   │   │   ├── page.js            # FAQ accordion + feedback form
│   │   │   ├── faq/page.js        # Full 15-item FAQ page
│   │   │   └── chat/page.js       # AI Assistant chat UI
│   │   │
│   │   ├── api/
│   │   │   ├── detect/route.js    # POST — AI analysis (text/image/audio)
│   │   │   ├── history/route.js   # GET/POST/DELETE — analysis history CRUD
│   │   │   ├── profile/route.js   # GET/PUT — user profile
│   │   │   ├── upload/route.js    # POST — file upload to Supabase Storage
│   │   │   └── storage/route.js   # GET — signed file URLs
│   │   │
│   │   └── auth/callback/route.js # OAuth callback handler
│   │
│   ├── components/
│   │   ├── AppSidebar.js          # Sidebar placeholder (not used)
│   │   └── UserMenu.jsx           # User avatar/dropdown menu
│   │
│   ├── context/
│   │   ├── AuthContext.jsx        # Supabase auth provider
│   │   └── ThemeContext.jsx       # Dark/light mode (localStorage-persisted)
│   │
│   └── lib/
│       ├── analyzeText.js         # Statistical text analysis engine
│       └── supabase/
│           ├── client.js          # Browser client factory
│           ├── server.js          # Server Component client factory
│           ├── middleware.js       # Middleware client factory
│           └── api.js             # API route client factory
│
├── supabase/
│   └── migrations/
│       └── 00001_initial.sql      # Schema: profiles, analysis_history, storage buckets
│
├── middleware.js                   # Supabase session refresh for every request
├── next.config.mjs                 # Next.js configuration
├── package.json
├── postcss.config.mjs              # PostCSS + Tailwind v4
├── eslint.config.mjs               # ESLint flat config
└── jsconfig.json                   # Path alias: @/ → src/
```

## Features

### AI Detection (`/detect`)
- **4 modes**: Text, Image, Audio, Video (disabled)
- **Hybrid analysis** — statistical metrics (burstiness, repetition, perplexity, readability) blended with Groq LLM assessment
- **Visualizations**: Gauge (confidence), radar chart (category breakdown), bar chart (highlighted sentences), area chart (score trends)
- **Image analysis**: Vision AI + forensic prompts with heatmap overlay
- **Audio analysis**: Whisper transcription → text analysis pipeline
- **Sentence highlighting** — suspicious phrases are highlighted inline
- **History** — localStorage + Supabase sync with search and delete

### AI Masking (`/masking`)
- Side-by-side original/masked text editor
- **3 levels**: Light (minimal swaps), Balanced, Strong (aggressive rewrites)
- Local replacement rule engine with categorized word swaps
- Copy to clipboard, reset, history with click-to-restore

### AI Humanizing (`/humanize`)
- Side-by-side editor with **4 tones**: Natural, Friendly, Professional, Simple
- Sentence restructuring + phrase replacement engine
- Paste from clipboard, try sample text, full history

### Quiz (`/quiz`)
- **10 questions** — mix of MCQ and "AI or Real" classification
- **Streak system** — tracked in localStorage with milestones at 1/3/7/14/30 days
- Visual rewards: ProgressRing, FlameSticker, StreakMilestones, QuizJourney

### Dashboard (`/`)
- Welcome back greeting, stats cards (analyses today, confidence, tasks completed)
- 4 tool cards with inline preview animations
- Sidebar with navigation and recent history
- Pro Tip banner

### Feedback (`/feedback`, `/feedback/faq`, `/feedback/chat`)
- FAQ accordion (3 of 4 items shown on main page, full 15-item on `/faq`)
- Feedback form stored to localStorage
- AI Assistant chat with suggested questions, follow-up chips, message history

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- (Optional) A [Groq API key](https://console.groq.com) for AI analysis

### Installation

```bash
git clone <repository-url>
cd ai-detection-project
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

> **Note**: Without `GROQ_API_KEY`, the detection endpoint returns mock data, which is useful for frontend development.

### Database Setup

Run the Supabase migration to create the required tables and storage buckets:

```bash
supabase db push
```

Or execute `supabase/migrations/00001_initial.sql` manually against your Supabase project.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Webpack) |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## API Reference

### `POST /api/detect`
Analyze text, image, or audio for AI-generated content.

**Request body:**
```json
{
  "type": "text",
  "data": "The quick brown fox...",
  "userId": "optional-user-uuid"
}
```

**Response:**
```json
{
  "confidence": 0.85,
  "categories": { "burstiness": 0.3, "repetition": 0.7, ... },
  "highlightedSections": [...],
  "analysis": "Detailed analysis summary...",
  "regions": []
}
```

### `GET /api/history`
List authenticated user's analysis history.

### `POST /api/history`
Save an analysis result to user history.

### `DELETE /api/history?id=<id>`
Delete a history entry.

### `GET /api/profile`
Get the authenticated user's profile.

### `PUT /api/profile`
Update the user's full name.

### `POST /api/upload`
Upload a file to Supabase Storage.

### `GET /api/storage?path=<path>`
Get a signed URL for a stored file.

## Database Schema

### `profiles`
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK, FK to auth.users) | User ID |
| `email` | TEXT | User email |
| `full_name` | TEXT | Display name |
| `avatar_url` | TEXT | Avatar file path in storage |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

### `analysis_history`
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | History entry ID |
| `user_id` | UUID (FK to auth.users) | Owner |
| `type` | TEXT | Analysis type (text/image/audio) |
| `input_text` | TEXT | Input text content |
| `file_url` | TEXT | Public file URL |
| `file_storage_path` | TEXT | Storage path |
| `result` | JSONB | Analysis result payload |
| `created_at` | TIMESTAMPTZ | Creation timestamp |

## Data Persistence

All tool data uses a **local-first strategy**:

| Feature | Key |
|---------|-----|
| Theme | `ai-tools-theme` |
| Detection history | `ai-detection-tool-history` + Supabase |
| Masking history | `ai-masking-history` |
| Humanizing history | `ai-humanizing-history` |
| Quiz (history, streak, best) | `ai-quiz-history` / `ai-quiz-streak` / `ai-quiz-best` |
| AI Chat messages | `ai-assistant-chat` |
| Feedback submissions | `ai-tools-feedback` |

## Deployment

The app can be deployed to any platform that supports Node.js:

```bash
npm run build
npm start
```

For Vercel deployment:

```bash
vercel --prod
```
