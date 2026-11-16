<div align="center">

# Notes.

**Your Personal Knowledge Hub**

A modern, installable notes application for organizing websites and bookmarks — beautifully grouped, lightning fast, and available offline.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087ea4?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-e74694?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![PWA](https://img.shields.io/badge/PWA-Installable-5a0fc8?style=flat-square&logo=pwa)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)

</div>

---

## Overview

**Notes.** is a premium dark-themed notes application inspired by modern productivity tools like Notion and Linear. Notes are automatically grouped by their title — each title becomes its own visual section, and every note displays its saved websites as compact chips. The app is a fully installable **Progressive Web App (PWA)**: install it from Chrome and it runs in its own standalone window, completely free of browser UI, with offline support out of the box.

## Features

### User Experience

- **Splash Screen** — Elegant intro with animated logo, gradient orbs, and a progress bar; auto-navigates to the home page after ~2 seconds.
- **Grouped by Title** — Every note title acts as a section header. Notes sharing the same title are rendered inside the same section with a live note counter.
- **Glassmorphism Note Cards** — Cards show only website names as rounded chips with a globe icon, backed by frosted glass surfaces and subtle hover elevation.
- **Add Note Modal** — A polished popup with scale/fade entrance and a blurred backdrop. Three fields only: title, websites, and description.
- **Website Chips Input** — Type a website and press `Enter` to add it as a chip; remove any chip with one click. Unlimited entries, duplicates prevented.
- **One-Click Delete** — Hover any card to reveal a delete button with a smooth exit animation.
- **Empty State** — A friendly onboarding prompt when no notes exist yet.

### Design & Motion

- **True Dark Theme** — Deep `#0a0a0f` canvas with a purple accent system and ambient gradient orbs.
- **Framer Motion Everywhere** — Coordinated animations for splash-to-home transitions, staggered card entrances, section reveals, modal open/close, hover feedback, and delete exits.
- **Fully Responsive** — Optimized layouts for desktop, tablet, and mobile breakpoints.

### Progressive Web App

- **Installable** — Ships with a valid web app manifest (`display: standalone`, `display_override`) so Chrome installs it as a real desktop/mobile app with **no browser UI**.
- **Offline Support** — A service worker caches app resources with a network-first strategy and graceful cache fallback.
- **App-Like Chrome** — Custom theme color, maskable icons (192px + 512px), and mobile web app meta tags for iOS/Android.

### Data

- **LocalStorage Persistence** — Notes survive page reloads and browser restarts, no backend required.

## Screenshots

| Desktop | Mobile |
| :---: | :---: |
| ![Desktop screenshot](screenshots/notes-desktop.png) | ![Mobile screenshot](screenshots/notes-mobile.png) |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI Library | [React 19](https://react.dev) |
| Language | [TypeScript 5](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) |
| Animations | [Framer Motion 12](https://www.framer.com/motion) |
| Icons | [Lucide React](https://lucide.dev) |
| Storage | Browser LocalStorage |
| PWA | Web App Manifest + Service Worker |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18.18+ (or [Bun](https://bun.sh) 1.x)
- npm, pnpm, yarn, or bun as your package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd notes-app

# Install dependencies
bun install        # or: npm install

# Start the development server
bun run dev        # or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

### Production Build

```bash
bun run build      # compile an optimized production bundle
bun run start      # serve the production build
```

## Usage

### Adding a Note

1. Click **Add Note** in the header (or **Add your first note** on the empty state).
2. Enter a **title** — this becomes the section name (e.g. `Android Development`).
3. Type a website and press **Enter** to add it as a chip; repeat for as many sites as you need.
4. Optionally add a **description**.
5. Click **Save Note** — the modal closes and your note appears grouped under its title.

### Deleting a Note

Hover over any card and click the **trash icon** that appears in the top-right corner.

### Installing as a Desktop App (PWA)

1. Open the app in Chrome.
2. Click the **install icon** in the address bar, or open the menu and choose **Install Notes.**
3. The app now launches in its **own standalone window** — no tabs, no address bar, no browser chrome.
4. Launch it anytime from your OS app launcher, dock, or home screen.

> Note: if a previous version was installed, uninstall it first and clear Chrome's cache so the latest manifest is picked up.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, PWA metadata & viewport config
│   ├── page.tsx            # Entry page — renders HomePage
│   └── globals.css         # Tailwind theme & design tokens
├── components/
│   └── notes/
│       ├── HomePage.tsx    # Main page: header, sections, splash orchestration
│       ├── SplashScreen.tsx# Animated intro screen
│       ├── NoteSection.tsx # Title-based section wrapper
│       ├── NoteCard.tsx    # Website-chip card with delete action
│       ├── AddNoteModal.tsx# Popup form with chip input
│       └── PWARegister.tsx # Service worker registration
├── hooks/
│   └── useNotes.ts         # Notes state hook (add/delete/grouping)
├── services/
│   └── noteService.ts      # LocalStorage read/write & grouping logic
├── types/
│   └── note.ts             # TypeScript interfaces
public/
├── manifest.json           # PWA manifest (standalone display)
├── sw.js                   # Service worker (offline caching)
├── icon-192x192.png        # PWA icon
└── icon-512x512.png        # PWA icon
```

## Data Model

Notes live in LocalStorage under the key `notes-app-data` as a flat array; grouping by title is derived at render time.

```ts
interface Note {
  id: string;          // generated unique id
  title: string;       // section/group name, e.g. "Android Development"
  websites: string[];  // list of website names shown as chips
  description: string; // optional free-text description
  createdAt: number;   // unix timestamp
}
```

```
Title ("Android Development")
 └── Note[]
      ├── websites[]
      └── description
```

## Available Scripts

| Command | Description |
| --- | --- |
| `dev` | Start the development server on port 3000 |
| `build` | Create an optimized production build |
| `start` | Serve the production build |
| `lint` | Run ESLint across the project |
| `db:push` | Push the Prisma schema to the database* |
| `db:generate` | Generate the Prisma client* |
| `db:migrate` | Run Prisma migrations* |
| `db:reset` | Reset the database* |

\* The app currently persists data in LocalStorage; Prisma is available in the scaffold if you want to add a backend later.

## How the PWA Works

- **`public/manifest.json`** — Declares `display: standalone` (plus `display_override: ["standalone"]`), theme/background colors, scope, and four icon entries (any + maskable at 192px and 512px).
- **`public/sw.js`** — Network-first caching: responses are cached as they arrive, and when the network is unavailable the cache is used as a fallback.
- **`PWARegister.tsx`** — Registers the service worker on the client after mount.

## License

This project is provided for personal and educational use. Feel free to fork, modify, and build upon it.
