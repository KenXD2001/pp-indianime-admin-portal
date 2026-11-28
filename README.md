# PP Indianime — Admin Portal

Internal dashboard for managing the PP Indianime catalog: anime, episodes,
genres, seasons, studios, users, and site settings.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4, lucide-react, framer-motion
- TanStack Query, zustand, react-hook-form + zod, axios

## Getting started

```bash
npm install
cp .env.example .env        # adjust NEXT_PUBLIC_API_URL if needed
npm run dev                 # http://localhost:3031
```

`NEXT_PUBLIC_API_URL` must point at a running `pp-indianime-main-server`
(default `http://localhost:8081`).

## Scripts

| Command         | Description                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Dev server on localhost:3031             |
| `npm run build` | Production build                         |
| `npm start`     | Serve the production build on :3031      |
| `npm run lint`  | ESLint                                   |

## Structure

- `src/app` — routes (`/login`, `/dashboard/*`)
- `src/features/<domain>` — feature slices (hooks + services per domain)
- `src/services/api.ts` — axios client with JWT refresh interceptor
- `src/lib/api-error.ts` — typed helper to surface API error messages
