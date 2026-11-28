# The Silent Machine — Portfolio of Agrim Jain

A brutalist luxury portfolio website built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step — opens directly in a browser or via any static server.

![Monochrome](https://img.shields.io/badge/Design-Brutalist%20Luxury-050505?style=flat-square&labelColor=EDEDE8)

## Quick Start

1. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari) or serve locally (`npx serve .`).
2. No installation or build step required.

> **Note**: Internet access is needed on first load to fetch Google Fonts and pinned CDN libraries (Three.js r160, GSAP 3.12.5, Lenis 1.1.13).

## Editing Content

All site content lives in a single `window.content` object in `script.js`:

```javascript
window.content = {
  meta: { name: '...', tagline: '...', email: '...' },
  nav: [ { label: '...', href: '...' } ],
  about: { text: '...', stats: [...] },
  projects: [ { id: '...', title: '...', stage: '...', description: '...', link: '...', caseStudy: [...] } ],
  skills: ['Python', 'TypeScript', ...],
  achievements: [ { year: '2026', title: '...', description: '...' } ],
  links: { github: '...', linkedin: '...', hackathon: '...', glitchReality: '...' },
};
```

## File Structure

```
portfolio/
├── index.html              # Main page — semantic HTML5
├── script.js               # Single source of truth for all content
├── README.md               # Documentation & setup guide
├── assets/                 # Responsive WebP + fallback media
├── css/
│   └── style.css           # Design tokens, brutalist layout, transitions
└── js/
    ├── main.js             # Controller — preloader, Lenis, GSAP, cursor, modal, Cmd+K
    ├── three-scene.js      # Three.js chrome sculpture (hero section)
    ├── agents.js           # Canvas 2D CyberSentinel 5-agent mesh simulation
    └── glitch-reality.js   # Glitch Reality Red/Blue audit & SQLi contract duel
```

## Featured Systems

- **CyberSentinel** ([Agrim8800/cybersentinel](https://github.com/Agrim8800/cybersentinel)) — Multi-agent intrusion detection & adaptive defense achieving 99.996% accuracy and 0.99990 Macro-F1 across 114,185 validation flows (International Agentic AI Hackathon 2026 Overall 1st Runner-Up), paired with a simulated 5-agent canvas and event log.
- **Glitch Reality** ([Agrim8800/glitch-reality](https://github.com/Agrim8800/glitch-reality)) — Red/Blue TypeScript/JavaScript code audit with checkable patches keeping CLAIMED (Red agent), PROPOSED (Blue agent), and CHECKED (Independent verifier) visibly separate, plus an interactive SQLite SQLi contract duel and collapsed Known Limits disclosure.

## Features

- Preloader tied to real font, hero Three.js canvas, and image milestones
- Three.js liquid-metal 3D sculpture with cursor-reactive light and scroll-linked morph
- Pinned case-study narratives, hover preview cards, and focus-trapped project dossier modal
- Tabbed Interactive Systems workbench (CyberSentinel 5-agent simulation + Glitch Reality Red/Blue audit & SQLi duel with module-confined, flash-safe chromatic event bursts)
- Velocity-reactive skills marquee, Cmd/Ctrl+K command palette, opt-in Web Audio UI clicks
- Fully responsive (360px to 4K), keyboard operable, `prefers-reduced-motion` compliant

## Browser Support

Chrome 90+, Firefox 90+, Edge 90+, Safari 15+

## License

Made by Agrim Jain. All rights reserved.
