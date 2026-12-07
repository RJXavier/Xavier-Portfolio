# xavier. — a portfolio in liquid metal and glass

My one-page portfolio, built with **Next.js 16**, **React 19** and **TypeScript**. My name is poured in liquid metal, my portrait sits behind a pane of fogged glass you can rub clear, and the whole page is laid out like a gig poster pinned to grid paper.

![The splash screen: the name pours in, the fogged portrait is rubbed clear, a role sticker is dragged across, and the liquid-metal "peel me" sticker is peeled off, flying the name and portrait onto the hero poster](docs/intro.gif)

## The story behind it

Before I wrote software for a living, I designed for a living. In 2021 I started as a graphic design intern at Lead Gravity in Dhaka and moved up to designer, making ads, landing pages and brand identities. A year later I was a software engineer at AlgoSoft, building Django APIs and React dashboards. Then in 2024 I moved to Wollongong for a Master of IT. I've always lived between the two: the part of me that wants things to work, and the part that wants them to feel like something. This site is where I let both have their say.

**The first version** was a love letter to growing up in the early 2000s. It was all Y2K chrome and gel: a polaroid that developed as it dropped in, projects on digicam screens, certificates as CD cases, awards printed as receipts, and a flip phone for a contact form. I loved it, but it said more about my childhood than about me now.

**This version** started from a different question: what does my work actually feel like? Most of it is taking something murky and making it clear. A messy dataset, a confusing system, a user who's stuck. That became the core idea: **liquid and glass**. Fluid, but with structure, and you have to touch it to see through it.

I didn't want to guess my way there, so I designed it the way I'd approach any project: lots of options, side by side, then cut. Everything I tried is still in [`mockups/`](mockups):

- **Colour.** I went through white schemes (porcelain, pearl, blush, sage), silver schemes (chrome, platinum, champagne, holo, sterling) and finally sage-and-silver blends. I landed on near-white paper with sage green and walnut accents, quiet enough that the metal and the glass do the talking.
- **The hero.** I sketched five concepts: a poster, a chat, an orbit, a spec sheet and a water surface. The **gig poster** won. My full name blown up past both edges of the screen, the roles stuck on like stickers, all on drafting paper, because a portfolio is a bit of a show and a bit of a working notebook.
- **The way in.** The splash went through a cutting mat, a sticker sheet, a ticket and tape. I kept the **tape**: one strip with a few facts about me, one with a welcome. In the middle there's a sticker you have to physically peel off to get in. It's now poured in the same liquid metal as my name.
- **The portrait.** I tried several treatments before settling on **fogged glass**. You only see me properly once you rub the mist away, and it slowly fogs back up. It's a small thing, but it's honest. People are a little blurry until you spend some time with them.

Along the way I wrote the glass and metal as real shaders instead of faking them with CSS. The glass bends whatever is behind it, and the bubbles in the hero pop and carry you to their section. I also made sure the whole thing still works without them: on phones, with reduced motion, or with no WebGL at all, you get a calm, readable version of the same page.

## What's on the page

Top to bottom:

| Section | What it is |
|---|---|
| Splash | Grid paper between two tapes: a few facts about me on top, a welcome along the bottom. Rub the fogged portrait clear, drag the role stickers around, then peel the liquid-metal sticker to get in. The name, portrait and stickers fly onto their spots in the hero. Shown once per tab session (add `?intro` to the URL to see it again) |
| Top bar | A glass pill: home, the sections (the one you're on is highlighted) and replay, which takes you back to the splash. A frosted strip fades in behind it once you scroll |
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

## Change the content

Most of the words are in **`lib/portfolio.ts`**: profile, skills, projects, journey, certifications and milestones.

- **Photo:** put it in `public/images/` and set `photo` in `PROFILE`.
- **Roles:** `role` in `PROFILE`, separated by ` · `. Each one becomes a sticker.
- **Splash top tape:** `facts` in `PROFILE`. **Hero notes:** `glance` in `PROFILE`.
- **Résumé:** put `resume.pdf` in `public/` and set `resume: "/resume.pdf"`. The résumé sticker and button stay hidden until you do.
- **Project screenshots:** `public/images/projects/`. Use `image` for a wide shot, or `screens` for phone screenshots side by side.
- **Journey:** keep the years in date order, oldest first.

Section headings and a few small labels ("scroll ↓", "peel me", the welcome tape and ribbon) live in their section's file in `components/liquid/`. The page title and description are in `app/layout.tsx`.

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
| `components/liquid/GradientCanvas.tsx` | The [ShaderGradient](https://github.com/ruucm/shadergradient) background, with colours that ease between sections |
| `components/liquid/sections/*` | One file per section |
| `lib/liquid/fogGlass.ts` | The portrait's and bubbles' glass: a refracting dome, frosted wherever the mist mask says |
| `lib/liquid/metal.ts`, `poisson.worker.ts` | The liquid-metal shader and the worker that bevels shapes for it, from [paper-design/liquid-logo](https://github.com/paper-design/liquid-logo) (PolyForm Shield 1.0.0) |
| `lib/liquid/glass.ts` | Liquid glass, ported from [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) (MIT) onto one shared WebGL canvas |
| `lib/liquid/ticker.ts`, `store.ts` | One animation loop for everything, and the shared state it reads |
| `lib/portfolio.ts` | The content |
| `mockups/` | The design explorations behind it: palettes, hero, splash, portrait and toolkit concepts |

Fonts are Unbounded and Nunito, bundled through Fontsource so the build doesn't need the internet.

## License

The code is MIT (see [LICENSE](LICENSE)), apart from the liquid-metal shader and worker, which keep paper-design's PolyForm Shield 1.0.0 license.
