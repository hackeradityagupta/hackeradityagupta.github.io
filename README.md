# Aditya Gupta — Portfolio

A dependency-free, single-page portfolio built with plain HTML, CSS and JavaScript.
Ember-red "cyber" theme with a cinematic particle intro that assembles the interface,
then an animated terminal hero, gradient glow background, bento layout, scroll reveals,
counters, tilt and responsive navigation.

## Sections

- **Intro** — scroll-driven cinematic sequence: red spinner, orange **AG** orb, multicolor
  confetti, Figma-style wireframe panels filled with real profile data, giant PORTFOLIO
  outline and a tech-stack marquee (skippable, replayable; the page opens only after you
  scroll through the sequence)
- **Hero** — name, availability status, interactive terminal (`help`, `whoami`, `projects`, `contact`…), quick actions
- **Stats** — TryHackMe rank, rooms, points, badges plus GitHub / LinkedIn / TryHackMe profile cards
- **About** — bio, profile strip, education / experience / focus cards, principles
- **Skills** — security, blue team, tooling, programming, systems, methodology
- **Experience** — internship, industry job simulations, degree and self-directed labs timeline
- **Projects** — IDS, file encryption, firewall, password checker + GitHub CTA
- **Certifications** — SOC Level 1, Jr Penetration Tester, Cisco, AWS, NPTEL, Forage, null and more
- **Contact** — email, GitHub, LinkedIn, X and TryHackMe

## Motion

- The intro scrubs entirely on scroll; the page opens at 100%, with Skip / Esc as shortcuts.
- When the intro hands over, the nav drops in, the hero staggers upward, the giant
  **PORTFOLIO** word settles, and the marquee slides in.
- Scrolling adds a gentle hero-word parallax, section-rule draw-ins, staggered card
  reveals, number counters and the terminal typing effects.
- Everything above is disabled for `prefers-reduced-motion`.

## Run locally

Just open `index.html` in a browser, or serve the folder:

```bash
cd portfolio
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy

The site is fully static, so any static host works.

- **Netlify Drop** — drag the `portfolio` folder onto <https://app.netlify.com/drop>
- **GitHub Pages** — push the folder to a repo, then Settings → Pages → deploy from branch
- **Vercel** — `vercel` inside the folder, framework preset: Other
- **Cloudflare Pages** — upload the folder as a direct upload

## Customise

- **Content** — edit `index.html`
- **Theme** — colours, fonts, spacing and radius live in `:root` in `styles.css`
  - `--accent` is the ember red; `--accent-2` is the orange glow
  - Set `--accent` back to `#35f0a4` (and its related tokens) for the original neon-green look
- **Intro** — the scroll sequence and stage thresholds live in `renderIntroProgress()` in
  `script.js`; panel data and labels in `index.html`; wireframe positions in `.wire-*`
  and `.wire-copy` in `styles.css`
- **Terminal** — commands and output live in the `commands` object in `script.js`;
  add a key there to extend the shell (history, tab completion and quick chips work automatically)
- **Résumé** — replace `assets/Aditya_Gupta_Resume.pdf`
- **Links** — search for `hackeradityagupta`, `AadityaGupta`, `adityaggupta0976`

## Structure

```
portfolio/
├── index.html
├── styles.css
├── script.js
├── assets/
│   └── Aditya_Gupta_Resume.pdf
└── README.md
```

## Accessibility & performance

- Semantic landmarks, skip link, visible focus rings, ARIA labels
- Respects `prefers-reduced-motion`
- No frameworks, no build step, no external JS
- System font fallbacks if Google Fonts is unavailable
