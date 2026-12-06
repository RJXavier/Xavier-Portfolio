# xavier. — liquid portfolio

My one-page portfolio, built with **Next.js 15**, **React 19** and **TypeScript**.
Everything sits on a moving shader-gradient background. My name and portrait are drawn in liquid metal, and the buttons and panels are refracting liquid glass.
The hero is laid out like a gig poster on grid paper. Fonts are Unbounded and Nunito, bundled through Fontsource so the build doesn't need the internet.

![The splash screen: peeling a sticker, flinging the liquid-metal portrait, then entering as the name, portrait and stickers fly onto the hero poster](docs/intro.gif)

## Sections

Top to bottom:

| Section | What it is |
|---|---|
| Splash | A sheet of stickers on grid paper between two scrolling tapes ("open to work" and "welcome to my portfolio"). Peel the role stickers and the "hire me" badge off and stick them anywhere. Grab the portrait and fling it: it stretches and springs back, and its metal rim ripples. Entering flies the name, portrait and stickers onto their spots in the hero. Shown once per tab session (add `?intro` to the URL to see it again) |
| Top bar | A glass pill: home, the sections (the one you're on is highlighted), and replay, which goes back to the splash |
| Hero | The gig poster: the full name in liquid metal running off both edges, the portrait stamped over it, the roles as glass stickers, a spinning "hire me" badge and a ribbon of skills |
| Stack | Two bands of skills that drift in opposite directions and tilt as you scroll |
| Work | Scrolling down slides a row of glass project cards sideways. On phones it's a swipeable row |
| Journey | Two timelines, education & work and volunteering, with a glass rail that fills as you scroll |
| Certifications | A list, plus a glass panel showing the one you pick |
| Milestones | Cards that pin and pile up as you scroll |
| Contact | "contact me." in liquid metal, the email, and glass drops for copying the email, LinkedIn, GitHub and the résumé |

With reduced motion turned on, the splash is skipped and the page holds still.

## Run it

You need Node.js 18.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a production build: `npm run build` then `npm start`.

## Change the content

Every word on the site is in **`lib/portfolio.ts`**: profile, skills, projects, journey, certifications and milestones.

- **Photo:** put it in `public/images/` (e.g. `public/images/profile.jpg`) and set `photo: "/images/profile.jpg"` in `PROFILE`.
- **Roles:** `role` in `PROFILE`, separated by ` · `. Each one becomes a sticker.
- **Résumé button:** put `resume.pdf` in `public/` and set `resume: "/resume.pdf"`. The button stays hidden until you do.
- **Project screenshots:** they live in `public/images/projects/`. Add `image: "/images/projects/name.webp"` to a project to show one.
- **Journey:** keep the years in date order, oldest first.

## How it's built

| File | What it does |
|---|---|
| `app/page.tsx` | Puts the sections together |
| `app/liquid.css` | All the styling: layout, the poster, stickers, CSS glass, animations, phone layout |
| `components/liquid/LiquidShell.tsx` | The background and glass layers, the splash, and the two "actors" (the metal name and the portrait). The actors are shared by the splash and the hero, so entering flies them across instead of swapping pages |
| `components/liquid/SplashStickers.tsx` | The peelable stickers and their hand-off to the hero |
| `components/liquid/LiquidMetal.tsx` | Text or a shape in liquid metal, which pours in when it appears |
| `components/liquid/Glass.tsx` | An element drawn as liquid glass |
| `components/liquid/GradientCanvas.tsx` | The [ShaderGradient](https://github.com/ruucm/shadergradient) background, with colours that ease between sections |
| `components/liquid/sections/*` | One file per section |
| `lib/liquid/metal.ts`, `poisson.worker.ts` | The liquid-metal shader and the worker that bevels shapes for it, from [paper-design/liquid-logo](https://github.com/paper-design/liquid-logo) (PolyForm Shield 1.0.0) |
| `lib/liquid/glass.ts` | Liquid glass, ported from [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) (MIT) onto one shared WebGL canvas |
| `lib/liquid/ticker.ts`, `store.ts` | One animation loop for everything, and the shared state it reads |
| `lib/portfolio.ts` | The content |
