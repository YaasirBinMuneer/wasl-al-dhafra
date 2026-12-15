# Wasl Al Dhafra (وصل الظفرة)

**Live Demo:** [View Website](https://your-project.vercel.app)

Local-first React + Vite + TypeScript + Tailwind app. Mock data and demo accounts for now; backend and Supabase come later.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173

- `npm run typecheck` checks TypeScript.
- `npm run build` type-checks and builds to `dist/`.
- Copy `.env.example` to `.env` if it is missing. `VITE_API_MODE=mock` enables demo accounts and the dev banner.

## Demo accounts (development only, no passwords)

Use the "Viewing as" switcher in the dark bar at the top, or the Sign in page.

| Account | Role | State |
|---|---|---|
| admin@wasl.test | Administrator | active |
| salem@wasl.test, khalifa@wasl.test | Farmer | active |
| hamad@wasl.test | Farmer | pending approval (shows the approval screen) |
| fatima@wasl.test, noura@wasl.test | Customer | active |

## Structure

See `docs/PROGRESS.md` for completed work, decisions and what comes next.
