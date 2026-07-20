# ResearchPlatform — Web Frontend

Next.js frontend for **ResearchPlatform**, an open-science platform inspired by
ResearchHub. This is the user-facing app: the paper feed, journal, notebook,
profiles, AI reports, and a research dashboard.

This is the **frontend** only. It talks to the Django API in the separate
`researchplatform` backend project.

---

## Stack

- **Next.js 14.2** (App Router) + **React 18**
- **TypeScript**
- **Tailwind CSS**
- Token auth — the API token is stored in `localStorage`

---

## Setup

```bash
# 1. install
npm install

# 2. point at the backend (if not localhost:8000)
#    create .env.local with:
#    NEXT_PUBLIC_API_URL=http://localhost:8000/api

# 3. run
npm run dev
```

App runs at `http://localhost:3000`. The backend must be running too.

> After replacing the project folder, delete the Next.js cache before
> running, so you don't get a stale build:
> ```bash
> rm -rf .next && npm run dev
> ```

---

## Project layout

```
researchplatform-web/
├── app/                  # routes (App Router)
├── components/           # shared UI components
└── lib/
    └── api.ts            # all backend API calls + TypeScript types
```

---

## Routes

| Route | Page |
|-------|------|
| `/` | Home — paper feed (with a pixel-art intro splash) |
| `/papers/[slug]` | Paper detail — abstract, conversation, peer reviews, AI report |
| `/login`, `/signup` | Authentication |
| `/submit` | Publish a paper / preprint / post / replication |
| `/points` | Your points ledger |
| `/settings` | Profile + account settings, pixel-avatar picker |
| `/users/[username]` | Public researcher profile |
| `/journal` | The Journal — published manuscripts (pixel splash on open) |
| `/journal/submit` | Submit a manuscript (with PDF upload) |
| `/journal/[slug]` | Manuscript detail — status tracker, editor panel, reviews |
| `/journal/submissions` | Your own manuscript submissions |
| `/notebook` | Notebook home |
| `/notebook/[slug]` | A notebook document (rich editor) |
| `/notebook/saved` | Papers you've bookmarked |
| `/notebook/dashboard` | Research Terminal — live GitHub / HuggingFace / platform dashboard |
| `/about`, `/docs`, `/terms`, `/privacy` | Static pages |

---

## Components

| Component | Role |
|-----------|------|
| `TopBar` | Search, publish button, avatar dropdown (Profile / Settings / Sign out) |
| `LeftSidebar` | Navigation — Home/Publish/Earn, hubs, Journal/Notebook, footer links |
| `HomeFeed` | The paper feed with sorting and hub filtering |
| `PaperCard` | A paper in the feed — vote pill, abstract toggle, bookmark |
| `Avatar` | Renders an uploaded photo, a pixel avatar, or an initials circle |
| `PixelAvatar` | The 10 built-in pixel-art avatars (SVG) |
| `AIPlansPanel` | AI pricing plans (Free / Pro / Lab) — payment is stubbed |
| `HomeSplash` | Pixel-art full-screen intro on the home feed |
| `JournalSplash` | Full-screen intro on the Journal page |
| `Icon` | Bootstrap-style SVG icons |

---

## Key features

- **Paper feed** — vote, comment, bookmark; sort and filter by hub.
- **Journal** — submit manuscripts (PDF upload), track editorial status;
  editors get an in-page review panel.
- **Notebook** — personal documents, saved papers, and the Research Terminal
  dashboard (live GitHub + HuggingFace data, platform stats, activity feed).
- **AI reports** — generate a structured analysis of any paper.
- **Profiles & settings** — pixel-art avatars, reputation, ORCID, website.

---

## Notes

- `lib/api.ts` is the single place all backend calls live — start there to
  see what the frontend expects from the API.
- The Research Terminal's GitHub and HuggingFace panels call those public
  APIs directly from the browser; the activity feed is a sample stream, not
  real visitor data.
- Splash animations on Home and Journal play on every visit (each has a
  skip button).
- Tailwind: custom width config values don't apply to margin utilities —
  explicit values like `ml-[240px]` are used where needed.

---

## Status

Phase 1 — functional development build, paired with the `researchplatform`
backend.
