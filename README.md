# Chahat Saini — Portfolio

High-tech but feminine portfolio (burgundy / rose / blush). React + Vite + Framer Motion, with a
serverless LLM endpoint for the **Ask Chahat** terminal.

## Run it locally

```bash
npm install
npm run dev          # site at http://localhost:5173
```

In this mode `/api/chat` doesn't exist, so the Ask terminal automatically uses
its **offline knowledge base** (keyword matching). The HUD panel will say
`offline KB`. That's expected.

To test the real LLM locally:

```bash
npm i -g vercel
vercel dev           # serves the site AND /api/chat
```

Create a `.env.local` file first (never commit it):

```
GROQ_API_KEY=your_key_here
# optional backup key for failover:
# GROQ_API_KEY_2=another_key
```

Get a free key at https://console.groq.com.

## Where to edit things

| I want to change… | Edit this |
|---|---|
| Name, tagline, links, projects, skills, education | `src/data/projects.js` |
| Colours, fonts, glow, spacing | top of `src/styles.css` (`:root` variables) |
| Boot screen text | `src/components/Boot.jsx` |
| Command palette actions | `commands` list in `src/App.jsx` |
| What the AI is allowed to say | `SYSTEM_PROMPT` in `api/chat.js` |

Project GitHub / live links are `null` in `projects.js` — fill them in and the
buttons appear automatically.

**Add your photo:** put an image in a `public/` folder (e.g. `public/me.jpg`) and set
`photo: "/me.jpg"` in `projects.js`. A tilted polaroid appears in the hero. Edit the
`stickers` list there too to change the little tilted tags.

## Deploy on Vercel (free)

1. Create a GitHub repo and push this folder:
   ```bash
   git init
   git add .
   git commit -m "portfolio v1"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. Go to https://vercel.com → **Add New → Project** → import the repo.
   Vercel auto-detects Vite. Leave the defaults (build `npm run build`, output `dist`).
3. Before deploying, open **Environment Variables** and add `GROQ_API_KEY`
   (and optionally `GROQ_API_KEY_2`).
4. Click **Deploy**. Every future `git push` redeploys automatically.
5. Optional: **Settings → Domains** to add a custom domain.

If you add or change an env var later, redeploy for it to take effect.

## How the Ask Chahat feature works (interview notes)

- Browser → `POST /api/chat` (serverless function in `api/chat.js`).
- The function rate-limits by IP, checks an in-memory cache, then calls Groq,
  trying each API key and each model in order until one succeeds (**failover**).
- The model is grounded only on facts built from `projects.js`, and told to say
  "I don't know" instead of inventing anything.
- If the API is unreachable, the frontend falls back to an offline keyword KB.
- Keys live only on the server; the browser never sees them.
- Limits: the cache and rate limiter are per serverless instance (best effort).
  A production version would use Redis/Upstash.

## Cursor effects

`src/components/CursorFx.jsx` does two things: the background glow follows your
cursor and shifts colour (wine → pink → blush → lilac), and moving the mouse leaves
a fading trail of chunky pixels. Tweak `CELL` for bigger/smaller pixels, the
`STOPS` colours for the palette, and `c.life -= 0.016` for how long the trail lasts.
It's skipped on touch devices, in simple view, and for reduced-motion users.

## Simple view

The **simple view** button (nav) removes the canvas, grain and animations —
a fast, clean version for recruiters and slow devices. It's remembered per browser.
Animations also switch off automatically for users with "reduce motion" enabled.
