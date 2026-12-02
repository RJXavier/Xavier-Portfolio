# xavier. — Aqua Remix portfolio

A one-page portfolio for Xavier Rozario, built with **Next.js 15**, **React 19** and **TypeScript**.
The look mixes Y2K gel and glass (pearly buttons, chrome, translucent cards) with bits of cybercore and vaporwave.
Fonts are Zen Dots, Nunito, Silkscreen, VT323 (the flip phone screen) and Caveat (the polaroid handwriting), bundled through Fontsource so the build doesn't need the internet.

![The hero: a chrome polaroid next to "hi, i'm xavier."](docs/screenshots/hero.webp)

## Screenshots

| Intro | On a phone |
|---|---|
| <img src="docs/screenshots/intro.webp" alt="Intro screen: the polaroid over the dark chrome video" width="560"> | <img src="docs/screenshots/mobile.webp" alt="The hero on a phone-sized screen" width="220"> |

<details open>
<summary><b>Every section</b></summary>

**Stack:** skills on tinted glass memory cards
![Tech stack section](docs/screenshots/stack.webp)

**Projects:** digicams with filters
![Projects section](docs/screenshots/projects.webp)

**Journey:** the transit map and its ticket
![Journey section](docs/screenshots/journey.webp)

**Certifications:** the CD shelf
![Certifications section](docs/screenshots/certs.webp)

**Milestones:** awards as receipts
![Milestones section](docs/screenshots/milestones.webp)

**Contact:** the flip phone, opened
![Contact section](docs/screenshots/contact.webp)

</details>

Screenshots are in `docs/screenshots/`, taken at 1440 px wide (the phone one at 390 px).

## Sections

Top to bottom:

| Section | What it is |
|---|---|
| Intro | Your polaroid drops in over the looping chrome video and develops like an instant photo. Tap the photo (or hit Enter) to lift it away into the site. Shown once per browser session |
| Top bar | A glass bar: a power button that switches the page off like an old TV and replays the intro, the name, and a numbered list of sections that highlights the one you are on (folds into a menu on smaller screens) |
| Hero | Your photo in a taped polaroid. Tap it to flip it over to your stats and the "view work" / "say hi" buttons |
| Stack | Skills grouped onto tinted glass memory cards |
| Projects | Digicams with filters (latest, apps, games, ai & research, web, all): click a screen or ▶ play to flip it to the links |
| Journey | A transit map: study and work run down the main line, volunteering branches off as side quests. Click a stop to see its ticket |
| Certifications | CD covers, synced with LinkedIn: pick a case and its disc slides out with the tracklist, credential ID and verify link |
| Milestones | Awards printed as receipts: "open" shows the full story |
| Contact | A flip phone: click it open, write a message and send it as an email draft. The keypad also links to email, GitHub and LinkedIn, and keys 4–6 drop in a ready-made opener |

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
- **Résumé button:** put `resume.pdf` in `public/` and set `resume: "/resume.pdf"`. The button stays hidden until you do.
- **Project screenshots:** they live in `public/images/projects/` and were made from the screenshots in each GitHub repo. Add `image: "/images/projects/name.jpg"` to a project to show one.
- **Projects order:** newest first. The "latest" filter shows the first `LATEST_COUNT` (6).
- **Links:** a link with an empty `href` shows as "coming soon" instead of a dead link.
- **Journey:** keep the years in date order, oldest first. `status` is `"done"`, `"now"` (still going) or `"side"` (volunteering).

## How it's built

| File | What it does |
|---|---|
| `app/page.tsx` | Puts the sections together |
| `app/globals.css` | All the styling: colours, buttons, glass, animations, phone layout |
| `components/site/*` | One file per section, plus `Intro`, `PolaroidPrint` (the photo in its polaroid frame), `ChromeVideo` (the looping chrome video, recoloured), `Background` (a frosted copy of the video), `Nav` and `Reveal` |
| `lib/motion.ts` | Small shared helpers: reduced-motion checks, section scrolling, the polaroid "developed" flag and the Tab trap for pop-ups |
| `lib/portfolio.ts` | The content |

Animations switch off for visitors who have "reduce motion" turned on. To see the intro again, press the power button in the top bar.

The chrome video (`public/video/chrome-loop.mp4`) is only downloaded when it will play: never with "reduce motion" or a data saver on, and the background copy waits until the intro has gone. The gradient behind it shows until then.
