# SJCU Frontend — Design Snapshot (before Christmas 2026)

Git tag: `pre-christmas-2026` · captured 2026-12-04

## Stack
| Item | Version / note |
|---|---|
| Svelte | **5** (`^5.55.2`), runes forced for all project files (`svelte.config.js`) |
| SvelteKit | `^2.57.0`, `adapter-auto` |
| Vite / TS | Vite `^8.0.7`, TypeScript `^6.0.2` |
| Tailwind | **Yes**, `^3.4.19` (+ postcss, autoprefixer) |
| Animation libs | `gsap ^3.15.0`, `lenis ^1.3.23` (smooth scroll, `lerp 0.08`), `three ^0.166.1` (installed), `swiper ^11.2.10` |
| Other | `axios`, `lucide-svelte` (icons), `zod` |

## Colour tokens (`src/app.css`, space-separated RGB → Tailwind `sjcu.*`)
| Token | Dark (default `:root`) | Light (`[data-theme="light"]`) |
|---|---|---|
| `--sjcu-dark` | `#05050f` | `#fdf8ff` |
| `--sjcu-navy` | `#0a0a1a` | `#f3edff` |
| `--sjcu-navy-2` | `#0d0d23` | `#ede4fd` |
| `--sjcu-card` | `#111128` | `#ffffff` |
| `--sjcu-card-2` | `#16163a` | `#f8f4ff` |
| `--sjcu-border` | `#1e1e4a` | `#d6befc` |
| `--sjcu-purple` | `#7c3aed` | `#7c3aed` |
| `--sjcu-purple-light` | `#8b5cf6` | `#8b5cf6` |
| `--sjcu-purple-dim` | `#4c1d95` | `#6d28d9` |
| `--sjcu-violet` | `#6d28d9` | `#6d28d9` |
| `--sjcu-accent` | `#a78bfa` | `#6d28d9` |
| `--sjcu-accent-2` | `#c4b5fd` | `#5b21b6` |
| `--sjcu-gold` | `#f59e0b` | `#b45309` |
| `--sjcu-text-primary` | `#f1f5f9` | `#1e1b4b` |
| `--sjcu-text-secondary` | `#94a3b8` | `#4a3770` |
| `--sjcu-text-muted` | `#64748b` | `#7c70a8` |
| `--note-r/g/b` (floating notes) | `167 139 250` | `109 40 217` |

Gradients: `bg-hero-gradient` = `radial-gradient(ellipse at top, #1e1b4b 0%, #05050f 60%)` (light: `#e8d8ff → #fdf8ff`); `bg-purple-glow`; `.purple-gradient-text` (`#7c3aed → #a855f7 → #9333ea`, animated `gradientFlow 5s`).

**Fonts:** `font-display` = **Syne** (400–800), `font-sans` = **Inter** (300–700), Google Fonts import at top of `app.css`.

**Radius:** `rounded-2xl` (glass cards), `rounded-3xl` (section cards / modals), `rounded-full` (buttons, pills, logos).
**Shadows:** `shadow-purple-glow` `0 0 40px rgba(124,58,237,.3)`, `shadow-purple-glow-lg` `0 0 80px rgba(124,58,237,.4)`, `shadow-glass` inset 1px white/5; `.glass-card` `0 20px 60px rgba(0,0,0,.4)`; `.btn-primary` `0 0 30px rgba(124,58,237,.4)` → `.6` on hover.

## Light / dark mode
- Store: `src/lib/stores/theme.ts` (`themeStore`, values `dark | light`, default **dark**), saved in `localStorage['sjcu-theme']`.
- `<html data-theme="dark">` in `app.html`; inline script there applies the saved value before paint (no flash).
- `+layout.svelte` calls `themeStore.init()` on mount. Toggle = pill switch (Moon/Sun) in `Navbar.svelte` (desktop + mobile).
- All light overrides live in `app.css` under `[data-theme="light"]`.

## Animations
| Name | File | What it does |
|---|---|---|
| Floating music notes (♩♪♫♬♭♮♯𝄞) | `ui/FloatingNotes.svelte` | Spawns notes that rise & rotate via WAAPI; used as section backgrounds (opacity/size/speed props) |
| Hero floating notes | `sections/Hero.svelte` | Same idea, denser (spawn every 600 ms, 12-note burst) |
| Hero particle canvas | `sections/Hero.svelte` | 80 drifting purple dots, rAF |
| Hero mouse spotlight | `sections/Hero.svelte` | Lerped radial spotlight follows cursor, MutationObserver on theme |
| `soundWave`, `floatMic`, `floatHeadphones`, `eqBounce` | `sections/Hero.svelte` | Sound rings, floating SJCU logo, equaliser bars |
| GSAP hero entrance | `sections/Hero.svelte` | tag/title/subtitle/CTAs/stats fade-up |
| GSAP ScrollTrigger reveals | Events, Members, MemorableEvents, Partners, Productions | Cards `opacity 0,y 50 → 1,0`, stagger 0.12 |
| `Reveal` | `ui/Reveal.svelte` | IntersectionObserver blur + translateY entrance wrapper |
| `tilt` action | `actions/tilt.ts` | 3D perspective tilt on hover (production + member cards) |
| `magnetic` action | `actions/magnetic.ts` | Magnetic hover on hero CTAs |
| `countUp` action | `actions/countUp.ts` | Number count-up |
| Cursor spotlight | `ui/CursorSpotlight.svelte` | Page-wide cursor glow |
| Scroll progress bar | `routes/+page.svelte` + `.scroll-progress-bar` | Top 2.5px gradient bar |
| Lenis smooth scroll | `routes/+page.svelte` | `lerp 0.08` |
| `fadeUp`, `float`, `pulse-slow`, `modalSpring`, `ringPulse`, `glowPulse`, `gradientFlow`, `shimmerSweep`, `focusRingPop`, `iconSpring`, `scanLine`, `countUp` | `tailwind.config.js` | Utility animations |
| `rippleExpand`, `borderSpin` (conic border) | `app.css` | Card click ripple, rotating conic border |
| `.nav-link` underline, `.tag-shimmer`, `.img-scan`, `.icon-bounce`, `.card-ring-hover`, `.btn-glow-hover` | `app.css` | Micro-interactions |
| `flipRoll`, `livePulse` | `sections/Events.svelte` | Flip clock + live badge |
| `shimmer`, `tm-spring`, `emoji-bounce`, `marquee-scroll` | `sections/Testimonials.svelte` | Testimonial marquee + modal |
| `up-shimmer`, `modal-spring`, `dot-blink`, `tl-*`, `blink-dot` | `sections/UpcomingProjects.svelte` | Stage timeline |
| `shimmer`, `modal-in` | Partners, MemorableEvents | Modal entrance |
| `orbA/B/C`, `ghostPulse`, `floatUp`, `sExpand`, `lReveal`, `eqB`, `dotBounce` | `ui/LoadingScreen.svelte` | Loading screen |
| `typingBounce` | `ui/ChatBot.svelte` | Typing dots |

## Logos / favicon / OG
| File | Used in |
|---|---|
| `static/favicon.png` (64×64) | `app.html` `<link rel="icon">` |
| `static/logo.png` (512×512) | `app.html` apple-touch-icon, `+layout.svelte` preload, Navbar, Footer, EnquiryCTA, LoadingScreen, production-enquiry page, AdminSidebar, OG image on `/` |
| `static/SJCULOGO.png` (1920×1080) | Hero right-side floating logo |
| `static/logo.svg`, `logo-family.png`, `logo-normal.png`, `static/images/{mic,headphones}.png` | Not referenced by public components |
| `src/lib/assets/favicon.svg` | Unused SvelteKit default |
| Team OG | `team/[slug]` uses member photo as `og:image` |

## Routes (local)
Public:
- http://localhost:5173/ (sections: `#about #productions #upcoming-projects #auditions #memorable #members #partners #events #gallery #testimonials #enquiry-cta`)
- http://localhost:5173/production-enquiry
- http://localhost:5173/terms-and-conditions
- http://localhost:5173/team/[slug] — e.g. http://localhost:5173/team/gr-ponsekar-gnanadurai
- http://localhost:5173/auditions/[id]
- http://localhost:5173/sitemap.xml

Admin: http://localhost:5173/admin, `/admin/login`, `/admin/dashboard`, `/admin/accept-invite`, `/admin/admins`, `/admin/auditions`, `/admin/auditions/[id]/applications`, `/admin/contacts`, `/admin/enquiries`, `/admin/events`, `/admin/gallery`, `/admin/members`, `/admin/memorable-events`, `/admin/partners`, `/admin/productions`, `/admin/profile`, `/admin/settings`, `/admin/testimonials`, `/admin/upcoming`

## Components
| File | Purpose |
|---|---|
| `layout/Navbar.svelte` | Fixed top nav, anchor links, theme switch, Contact CTA, mobile menu |
| `layout/Footer.svelte` | Logo, blurb, socials, quick links, contact info (from settings) |
| `sections/Hero.svelte` | Full-screen hero: particles, notes, spotlight, floating logo, CTAs, stats |
| `sections/About.svelte` | About the choir |
| `sections/Productions.svelte` | Filterable YouTube productions grid |
| `sections/UpcomingProjects.svelte` | Projects with 6-stage timeline |
| `sections/Auditions.svelte` | Open auditions listing |
| `sections/MemorableEvents.svelte` | Past events + gallery lightbox |
| `sections/Members.svelte` | Team cards by category |
| `sections/Partners.svelte` | Partner cards + modal |
| `sections/Events.svelte` | Events with flip-clock countdown |
| `sections/Gallery.svelte` | Image/video gallery |
| `sections/Testimonials.svelte` | Testimonial marquee, detail modal, review submission |
| `sections/EnquiryCTA.svelte` | "Have Something to Say?" CTA box |
| `ui/ChatBot.svelte` | Bottom-right chat widget |
| `ui/CursorSpotlight.svelte` | Cursor glow |
| `ui/FloatingNotes.svelte` | Decorative rising music notes |
| `ui/LoadingScreen.svelte` | Full-screen loader |
| `ui/LoadingSpinner.svelte` | Inline spinner |
| `ui/Modal.svelte` | Generic modal (`open` not bindable, needs `onClose`) |
| `ui/Reveal.svelte` | Scroll reveal wrapper |
| `ui/ToastContainer.svelte` | Toasts |
| `admin/AdminSidebar.svelte`, `admin/AdminTopbar.svelte` | Admin chrome |
