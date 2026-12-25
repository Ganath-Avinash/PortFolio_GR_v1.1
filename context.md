# Portfolio_3rd (Version 2) — Context for Claude

Written 2026-12-25 from a full read of the folder. Read this before editing. This is the **Next.js** version 2 portfolio, NOT the older plain-HTML `Portfolio_GR`.

## Identity and remotes
- Owner: Ganath Avinash G R ("Luna"), B.Tech CSE at Amrita Vishwa Vidyapeetham, Chennai (2024-2028).
- Local folder: `C:\Users\HP\OneDrive\ドキュメント\Front-end\Projects\Portfolio_3rd`
- Git: branch `main`, **origin = https://github.com/Ganath-Avinash/PortFolio_GR_v1.1.git** (matches the project repo). Working tree was clean when analysed. Latest commit: "AI-Google-Search-Optimisation".
- Live site: https://ganathavinash.site (metadata/canonical/sitemap use this, without `www`). Luna also mentioned https://www.ganathavinash.site/. Hosting is probably Vercel (`.vercel` is gitignored); not verified.
- Note: the older `Portfolio_GR` folder had origin `PortFolio_GR.git`; this folder does not.

## IMPORTANT: Next.js is a newer version
`next 16.2.6`, `react 19.2.4`, Tailwind v4. `AGENTS.md` (CLAUDE.md imports it) says APIs differ from training data: **read `node_modules/next/dist/docs/` (01-app, 02-pages, 03-architecture) before writing Next-specific code** and heed deprecations.

## Stack
Next.js App Router + TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/postcss`, no tailwind.config), shadcn/ui (style `radix-nova`, config in `components.json`, `ui` alias `@/components/ui` but that folder does not exist yet), `next-themes`, Framer Motion, GSAP (+ScrollTrigger, SplitText), React Bits components (registry `@react-bits`), `ogl` (WebGL gallery and DotGrid-style effects), `react-icons`, `lucide-react`, `react-github-calendar`, `resend` (contact email). Installed but **unused in source**: `@react-three/fiber`, `drei`, `rapier`, `three`, `meshline` (leftover from a 3D lanyard idea; `public/card.glb` and `lanyard.png` are unused).
- Path alias: `@/*` -> `src/*`. Scripts: `npm run dev | build | start | lint`.
- Font: `Geist_Mono` via next/font (`--font-geist-mono`); body font is SF Pro Display imported from fonts.cdnfonts.com in `globals.css`.

## Environment / secrets
- `.env.local` (gitignored, never commit/print) holds `RESEND_API_KEY`. Must also be set on the host for the contact form to work.

## Architecture (how the page works)
Single-page site, one route `/`.
1. `src/app/layout.tsx`: SEO metadata (title template, OG, twitter, robots), `<PersonSchema/>` JSON-LD, `ThemeProvider` (`attribute="class"`, **defaultTheme light, enableSystem false**).
2. `src/app/page.tsx` renders `components/MainApp.tsx`.
3. `MainApp.tsx` (client) has `viewMode`: `loading | terminal | transition | gui`. First visit shows the **fake terminal** (`terminal/Terminal.tsx`); typing `gui` launches the graphical site (sets `sessionStorage.portfolio_cli_skipped`, shows a spinner ~1.5s, then fades in GUI). Returning in the same session goes straight to GUI. `PortfolioGUI` is pre-mounted (opacity 0) under the terminal to avoid 3D/WebGL lag. After switching to GUI it calls `ScrollTrigger.refresh(true)` at 100ms and 500ms.
4. `portfolio/PortfolioGUI.tsx`: fixed `DotGrid` background, `CardNav` top nav (3 groups: Profile, Work, Connect), then every section wrapped in an identical `motion.div` fade-up (`whileInView`, `once:false`), then `Footer` and `FloatingControls`. **To add/reorder a section, edit this file** (and nav links if wanted).

### Section order and files (all in `src/components/portfolio/`)
| Order | Component | Anchor id | Notes |
|---|---|---|---|
| 1 | Hero.tsx | `#home` | Name, rotating titles (3s), buttons to `#skills` and `#coding-stats`, `ProfileCard` (b&w + coloured photo) |
| 2 | About.tsx | `#about` | "Hello, World" bio text + typing `developer.json` terminal card (uses `dangerouslySetInnerHTML` on static text) |
| 3 | Skills.tsx | `#skills` | `SkillCard` columns with react-icons; edit arrays inline |
| 4 | Experience.tsx | `#experience` | `experiences` array: AAI intern, IEEE; accordion |
| 5 | Projects.tsx | `#projects` | inline `projects` array (6): AAI Assets Mgmt, RAG Triage, TrafficSense, Wits & Bytes, Portfolio v1.1, JS games; images `public/imgs/projects/p1-p6.png` |
| 6 | CodingStats.tsx | `#coding-stats` | LeetCode count fetched live from `alfa-leetcode-api.onrender.com/Ganath/solved` (fallback numbers on failure); GFG=10 and HackerRank=35 are **hardcoded** |
| 7 | GithubFootprint.tsx | none | `react-github-calendar` + contribution total from `github-contributions-api.jogruber.de` (fallback 270) |
| 8 | Achievements.tsx | none | array of 3 |
| 9 | Certifications.tsx | `#certifications` | `certs` array of 5 + "View More" Drive link |
| 10 | Education.tsx | none | array: Amrita (CGPA 9.01), 12th (92%), 10th (88%) |
| 11 | Gallery.tsx | none | "Hobbies & Moments", WebGL `CircularGallery` of `public/imgs/hobbies/q1-q6.jpg` |
| 12 | Testimonials.tsx | `#testimonials` | 4 professor quotes, CSS marquee (inline `<style>`), duplicated list for looping |
| 13 | Contact.tsx | `#contact` | form (name, email, role, subject, message) POSTs JSON to `/api/contact` |
| – | Footer.tsx | – | nav links, LinkedIn/GitHub/mailto |
| – | FloatingControls.tsx | – | fixed bottom-right: theme toggle + "R" resume menu (View = Google Drive link, Download = `/imgs/resume/Ganath_v2.pdf`) |

**Content is hardcoded inside each component** (arrays at top or inside the function). There is no CMS or data folder. To change text/links/images, edit that component and put images under `public/imgs/<category>/`.

### Shared components (`src/components/`)
- `SplitText.tsx`: GSAP SplitText heading animation used by almost every section title (long prop list is copy-pasted per use).
- `ProfileCard.tsx` + `.css`: hero card.
- `DotGrid.tsx` + `.css`: interactive dot background (used in PortfolioGUI).
- `portfolio/CardNav.tsx` + `.css`: the nav actually used.
- `portfolio/CircularGallery.tsx` + `.css`: ogl gallery.
- `terminal/Terminal.tsx`: boot sequence, commands `help, about, skills, projects, clear, gui`; history with arrow keys; prompt `ganath:~$`.
- `PersonSchema.tsx`: JSON-LD Person.
- `theme-provider.tsx`: next-themes wrapper. `lib/utils.ts`: `cn()`.

### Server / SEO files
- `src/app/api/contact/route.ts`: POST; requires name, email, message; sends via Resend from `onboarding@resend.dev` to `ganathavinash.gr@gmail.com` (the Resend sandbox sender, so it can only reach the verified account email unless a domain is verified). Returns 400 on missing fields or Resend error, 500 otherwise.
- `src/app/robots.ts`, `sitemap.ts` (only `/`), `public/llms.txt` (AI-readable profile), `src/app/icon.png` (favicon and OG image).

### Styling conventions
- Tailwind utility classes inline; dark mode is class-based (`@custom-variant dark`), so use `dark:` variants. Palette is mostly zinc/neutral, black/white buttons, `rounded-2xl/3xl`, sections `py-20/24 px-6 max-w-7xl mx-auto`.
- CSS variables (shadcn oklch tokens) in `src/app/globals.css`. Component-specific CSS lives beside components (`ProfileCard.css`, `DotGrid.css`, `CardNav.css`, `CircularGallery.css`).
- Every client component starts with `"use client"`. Images via `next/image` with `fill` + `sizes`.

## Assets (`public/`)
`imgs/{achievements,certifications,educations,hobbies,icon,projects,resume,titlecard}`, `llms.txt`, plus default Next svgs (`file/globe/next/vercel/window.svg`, unused), `card.glb`, `lanyard.png` (unused). Some filenames contain spaces/odd characters (`Amrita Vishwa Vidyapeetham Logo Vector.svg .png`, `b&w.jpg`, `a (1).png`): keep exact spelling in paths.

## Quirks, dead code and risks to know before editing
- **Duplicates / unused**: `src/components/CardNav.tsx` + `CardNav.css` (older copy, differs from `portfolio/CardNav.tsx`; not imported), `portfolio/Navbar.tsx` (not imported), `Gallery`'s alt text is generic, unused `three/rapier/meshline` deps.
- Experience entry says "Summer - 2026 - May"; project "Portfolio v1.1" live link is `#home`; JS games Live link points to the GitHub profile.
- Hardcoded stats (GFG 10, HackerRank 35, LeetCode fallback 125, GitHub fallback 270) will go stale. The LeetCode API is a free Render host and can be slow/down.
- LinkedIn URL is inconsistent: nav uses `linkedin.com/in/ganath`, footer/schema use `www.linkedin.com/in/ganath-avinash`.
- Contact route comment says "Replace with the actual email"; the `alert()` on error is in `Contact.tsx`.
- Light theme is forced default and system preference is ignored.
- `SplitText` props are duplicated in every section; a small wrapper would cut repetition.
- `PortfolioGUI` repeats the same motion wrapper 13 times; could map over a list.
- No tests. Verify changes with `npm run lint` and `npm run build` (the `.next` folder already exists from a previous build).

## How to work on this repo
1. Read `node_modules/next/dist/docs/` for any Next API you touch.
2. Edit the specific component; keep `"use client"`, Tailwind classes with `dark:` pairs, and put new images in `public/imgs/...`.
3. New section: create `portfolio/NewSection.tsx` with an `id`, add it inside `PortfolioGUI.tsx` main, and add a `CardNav` link if needed.
4. Run `npm run dev` and check both light/dark, the terminal -> GUI flow, and mobile width.
5. Commit to the branch the task specifies; never commit `.env.local`.

---

## Update, 25 December 2026: rebuild as the primary portfolio

All words, links, numbers and projects now live in one file: `src/data/content.ts`. Edit that to change the site.

- `src/components/portfolio/`: `SiteHeader` (skip link, nav, resume, theme toggle with the ink transition, background pause button, terminal button), `Hero`, `About`, `Experience`, `Projects` (accordion index grouped AI / Web / More), `Skills` (grouped lists), `CodingStats` (LeetCode live fetch with saved fallback, SVG rating chart), `GithubFootprint` (lazy loaded), `Credentials` (education, certificates, achievements), `Gallery` (plain image grid), `Testimonials`, `Contact`, `Footer`, plus helpers `SectionHeading`, `ExtLink`, `Background` (ShapeGrid, off for reduced motion, small screens, hidden tabs).
- `PortfolioGUI.tsx` assembles the page inside `MotionConfig reducedMotion="user"` and `<main id="main">`.
- `MainApp.tsx` now opens the portfolio directly. The terminal opens from the header button or with `?terminal` in the URL, and has a "Skip to portfolio" button.
- `/api/contact` validates input, length-limits it and has a hidden honeypot field.
- Removed: CardNav, FloatingControls, Navbar, Achievements, Certifications, Education, CircularGallery, DotGrid, ProfileCard. Kept for later comparison: `GhostFibers`.
- Fonts: Inter via next/font (the cdnfonts import is gone). Theme follows the system by default.
- Not run: type check and lint could not finish on the OneDrive mount. Run `npm run build` locally.

**Reverted the same day:** Luna preferred the old UI, so the rebuild above was undone. The old components are back. The rebuild is saved in `_rebuild_backup/` (content.ts plus every new component), not used by the site. The contact API route keeps its new validation and hidden spam field.

**Polish pass (25 Dec, after the revert):** softer dark mode (buttons zinc-300, dark profile card, text 92%), About has the Deskfolio signature (`Signature.tsx`) and a taller JSON box with no scrollbar, Skills are three equal columns with an AI & RAG card, Experience has icons, CodingStats has a rating graph (`RatingChart.tsx`) and an ICPC card, Gallery is a slider with thumbnails, Contact is two columns with a `Globe.tsx` (uses the `cobe` package, added to package.json, so run `npm install`). `_rebuild_backup/*.bak` holds the abandoned rebuild. `npx tsc --noEmit` passes.

**Round 3:** Projects are a uniform filterable grid (every card has Live and Code buttons, greyed placeholders when a link is missing). Experience is a scroll roadmap (XII, Amrita yrs 1-2, AAI, 3rd year, side track). Gallery uses React Bits LiquidDrag (`LiquidDrag.tsx/.css`, WebGL2) with placeholder titles "Moment NN" in `Gallery.tsx`. Sticker icons live in `public/imgs/stickers`.
