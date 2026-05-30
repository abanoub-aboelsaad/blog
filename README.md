# Blogging Website

Full-stack blog app with:
- `server` (Express + MongoDB API)
- `web` (Next.js + shadcn/ui frontend)

## Quick Start

1. Start backend:
   - `cd server`
   - create `.env` (Mongo URI + JWT secret + `PORT=8000`)
   - `node index.js`

2. Start frontend:
   - `cd web`
   - create `.env.local`:
     - `NEXT_PUBLIC_API_URL=http://localhost:8000`
   - `npm run dev`

Frontend runs on `http://localhost:3000`.

