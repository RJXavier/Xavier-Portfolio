# xavier. — a portfolio

My one-page portfolio, built with **Next.js 16**, **React 19** and **TypeScript**. My name is poured in liquid metal, my portrait sits behind a pane of fogged glass you can rub clear, and the whole page is laid out on grid paper.

![The splash screen: the name pours in, the fogged portrait is rubbed clear, a role sticker is dragged across, and the liquid-metal "peel me" sticker is peeled off, flying the name and portrait onto the hero poster](docs/intro.gif)

## The story behind it

Before I wrote software for a living, I designed for a living. In 2021 I started as a graphic design intern making ads, landing pages and brand identities and two years later I graduated in Computer Science. I've always lived between the two: the part of me that wants things to work, and the part that wants them to feel like something. This site is where I let both have their say.

This started from a question: what does my work actually feel like? Most of it is taking something murky and making it clear. A messy dataset, a confusing system, a user who's stuck. That became the core idea: **liquid and glass**. Fluid, but with structure, and you have to touch it to see through it. I didn't want to guess my way there, so I designed it the way I'd approach any project: lots of research, iterations and cuts.

- **Colour.** I went through white schemes, silver schemes and finally sage-and-silver blends. I landed on near-white paper with sage green and walnut accents, quiet enough that the metal and the glass do the talking.
- **The hero.** I sketched five concepts: a poster, a chat, an orbit, a spec sheet and a water surface. The **gig poster** with my name blown up past both edges of the screen, the roles stuck on like stickers, all on drafting paper, spoke to me, because a portfolio is a bit of a show and a bit of a working notebook.
- **The portrait.** I tried several treatments before settling on **fogged glass**. You only see me properly once you rub the mist away, and it slowly fogs back up. It's a small thing, but it's honest. People are a little blurry until you spend some time with them.

Along the way I wrote the glass and metal as real shaders where the glass bends whatever is behind it, and the bubbles in the hero pop and carry you to their section. I also made sure the whole thing still works without them: on phones, with reduced motion, or with no WebGL at all, you get a calm, readable version of the same page.

## What's on the page

Top to bottom:

| Section | What it is |
|---|---|
| Top bar | A glass pill: home, the sections and replay, which takes you back to the splash. A frosted strip fades in behind it once you scroll |
| Hero | The gig poster: the name in liquid metal running off both edges, the fogged portrait over it, the roles as glass stickers, four pencilled notes pointing at the name, and two glass bubbles that pop and carry you to my work or to contact |
| Toolkit | Three cards (development, analysis, support) with my skills in smaller groups, and bands of liquid-metal skills drifting past |
| Work | A row of project cards that slides sideways as you scroll, with filters: latest, apps, games, AI & research, web, publications, all |
| Journey | Two timelines, education & work and volunteering & extracurriculars, with a rail that fills as you scroll |
| Certifications | A list of certificates; pick one to see what it covered and verify it |
| Proud moments | Milestones, oldest first |
| Contact | "contact me." in liquid metal, my email, and glass drops to copy it or open LinkedIn and GitHub |

With reduced motion turned on, the splash is skipped and the page holds still. Without WebGL, the metal falls back to plain type and the glass to CSS.

## Run it

You need Node.js 18.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a production build: `npm run build` then `npm start`.


## How it's built

| File | What it does |
|---|---|
| `app/page.tsx` | Puts the sections together |
| `app/liquid.css` | All the styling: layout, the poster, stickers, CSS glass, animations, phone layout |
| `components/liquid/LiquidShell.tsx` | The background and glass layers, the splash, and the two "actors" (the metal name and the fogged portrait). The actors are shared by the splash and the hero, so entering flies them across instead of swapping pages |
| `components/liquid/SplashStickers.tsx` | The draggable role stickers and their hand-off to the hero |
| `components/liquid/PeelSticker.tsx` | The "peel me" sticker: a real paper fold that follows your pointer |
| `components/liquid/GlassBubble.tsx` | The hero's glass bubbles: drift, drag, fling and pop |
| `components/liquid/LiquidMetal.tsx` | Text or a shape in liquid metal, which pours in when it appears |
| `components/liquid/Glass.tsx` | An element drawn as liquid glass |
| `components/liquid/GradientCanvas.tsx` | The gradient background, with colors that ease between sections |
| `components/liquid/sections/*` | One file per section |
| `lib/liquid/fogGlass.ts` | The portrait's and bubbles' glass: a refracting dome, frosted wherever the mist mask says |
| `lib/liquid/metal.ts`, `poisson.worker.ts` | The liquid-metal shader and the worker that bevels shapes for it |
| `lib/liquid/glass.ts` | Liquid glass, ported onto one shared WebGL canvas |
| `lib/liquid/ticker.ts`, `store.ts` | One animation loop for everything, and the shared state it reads |
| `lib/portfolio.ts` | The content |
| `mockups/` | The design explorations behind it: palettes, hero, splash, portrait and toolkit concepts |

Fonts are Unbounded and Nunito, bundled through Fontsource so the build doesn't need the internet.
