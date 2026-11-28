/* ============================================================
   THE SILENT MACHINE — Portfolio Content
   Agrim Jain — BTech CSE (1st Year, KIET)
   ============================================================
   All site copy, links, projects, and configurations live
   in `window.content` below as the single source of truth.
   ============================================================ */

window.content = {
  // ── Personal & Metadata ────────────────────────────────────
  meta: {
    name: 'Agrim Jain',
    title: 'Agrim Jain — AI & Agentic Systems Builder',
    tagline: 'Building agentic systems.',
    email: 'jain.agrim1510@gmail.com',
    location: 'Delhi NCR / India',
  },

  // ── Navigation Bar Links ───────────────────────────────────
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Work', href: '#work' },
    { label: 'Skills', href: '#skills' },
    { label: 'Timeline', href: '#achievements' },
    { label: 'Contact', href: '#contact' },
  ],

  // ── About Section ──────────────────────────────────────────
  about: {
    text: 'I am a builder at the intersection of artificial intelligence and agentic systems. Currently a first-year BTech Computer Science student at KIET, I design and develop multi-agent architectures that think, collaborate, and act autonomously. My focus is on pushing the boundaries of what autonomous systems can accomplish — from intelligent orchestration to verifiable adversarial security.',
    stats: [
      { label: 'Currently', value: 'BTech CSE — Year 1' },
      { label: 'Institution', value: 'KIET' },
      { label: 'Focus', value: 'AI / Agentic Systems' },
    ],
  },

  // ── Flagship Projects ──────────────────────────────────────
  projects: [
    {
      id: 'cybersentinel',
      title: 'CyberSentinel',
      stage: 'Hackathon 1st Runner-Up · Working Prototype',
      subtitle: 'Multi-Agent Intrusion Detection & Adaptive Defense',
      year: '2026',
      category: 'Agentic Cybersecurity',
      image: 'assets/command-centre.png',
      imageWebp: 'assets/command-centre.webp',
      imageSrcset: 'assets/command-centre-480.webp 480w, assets/command-centre-768.webp 768w, assets/command-centre-1200.webp 1200w, assets/command-centre.webp 1536w',
      imageWidth: 1536,
      imageHeight: 1024,
      description: 'International Agentic AI Hackathon 2026 (Track 1) 1st Runner-Up. An autonomous 5-agent network intrusion defense platform achieving 99.996% accuracy and 0.99990 Macro-F1 across 114,185 validation flows — orchestrating threat detection, anomaly analysis, evidence fusion, and stateful adaptive defense.',
      link: 'https://github.com/Agrim8800/cybersentinel',
      linkText: 'View Repository',
      tech: ['Python', 'LangChain', 'CatBoost', 'FastAPI', 'Causal Replay', 'Multi-Agent Mesh'],
      caseStudy: [
        {
          step: '01',
          label: 'Problem',
          title: 'Autonomous Network Intrusion Defense',
          body: 'Network intrusion defense requires coordinated real-time classification and response across 114,185 validation flows without manual intervention bottlenecks.',
          metric: '114,185 VALIDATION FLOWS',
        },
        {
          step: '02',
          label: 'Architecture',
          title: 'Five Agents Under Command Orchestrator',
          body: 'Five coordinated agents operate under a central Command Orchestrator: Threat Detection (A1), Anomaly Detection (A2), Evidence Fusion (A3), and Adaptive Defense (A5), powered by Python, LangChain, CatBoost, and FastAPI.',
          metric: '5 COORDINATED AGENTS',
        },
        {
          step: '03',
          label: 'Mitigation',
          title: 'Stateful Policy Engine & Causal Replay',
          body: 'An autonomous policy engine executes stateful policy activation, IP block mitigation, temporal expiry, and causal replay intervention once consensus crosses threshold.',
          metric: 'STATEFUL POLICY · CAUSAL REPLAY',
        },
        {
          step: '04',
          label: 'Results',
          title: 'Benchmarked at Hackathon Scale',
          body: 'Achieved 99.996% accuracy and 0.99990 Macro-F1 across 114,185 validation flows, earning 1st Runner-Up at the International Agentic AI Hackathon 2026 (Track 1) / JAI Jaypee Agentic AI Hackathon.',
          metric: '99.996% ACC · 0.99990 MACRO-F1 · 1ST RUNNER-UP',
        },
      ],
    },
    {
      id: 'glitch-reality',
      title: 'Glitch Reality',
      stage: 'Working Prototype · Verified SQLi Contract',
      subtitle: 'Red/Blue Code Audit With Checkable Patches',
      year: '2026',
      category: 'Adversarial AppSec',
      image: 'assets/glitch-reality.jpg',
      imageWebp: 'assets/glitch-reality.webp',
      imageSrcset: 'assets/glitch-reality-480.webp 480w, assets/glitch-reality-768.webp 768w, assets/glitch-reality.webp 1024w',
      imageWidth: 1024,
      imageHeight: 517,
      description: 'A Red/Blue code audit platform with checkable patches for TypeScript and JavaScript files. A Red agent (LLM) reports structured security findings, a Blue agent proposes a minimal patch, and an independent verifier checks it — keeping what was CLAIMED, PROPOSED, and CHECKED visibly separate.',
      link: 'https://github.com/Agrim8800/glitch-reality',
      linkText: 'View Repository',
      tech: [
        'Next.js 14',
        'React',
        'TypeScript',
        'Zod',
        'SSE Streaming',
        'Zustand',
        'Monaco Editor',
        'Gemini / Nemotron / HF Qwen2.5-Coder',
        'Docker Runner',
        'Playwright DAST',
        'GitHub PR Automation',
        '82 Vitest Tests',
      ],
      knownLimits: [
        'Live mode is untested against a real LLM provider in the repository checks (test suite uses mocked providers).',
        'Opt-in Docker fixture runner was not exercised in development (Docker flags and secret handling are unit-tested; harness tested locally on trusted fixtures).',
        'Executable fixture verification covers one SQL injection contract (authenticateUser with db.raw/db.query and no imports).',
        'SSRF and OS command-injection presets are illustrative only (syntax checks only, no execution fixture).',
      ],
      caseStudy: [
        {
          step: '01',
          label: 'Epistemic Separation',
          title: 'Claimed, Proposed & Checked Stay Separate',
          body: 'A Red agent (LLM) reports security findings in a TS/JS file, a Blue agent proposes a minimal patch, and an independent verifier checks it. Model assertions about a patch never count as verification.',
          metric: 'CLAIMED · PROPOSED · CHECKED',
        },
        {
          step: '02',
          label: 'Pipeline & Stack',
          title: 'Zod-Validated Streams & Multi-Provider Audit',
          body: 'Built with Next.js 14, React, TypeScript, Zod-validated model output, SSE streaming, Zustand, and Monaco editor across Gemini, Nemotron, and Hugging Face (Qwen2.5-Coder) providers — paired with Playwright DAST probes, GitHub PR automation, CI audit workflow, and 82 Vitest tests.',
          metric: '82 VITEST TESTS · ZOD + SSE',
        },
        {
          step: '03',
          label: 'Strongest Path',
          title: 'Executable SQLite SQL Injection Fixture',
          body: 'An opt-in Docker-isolated SQLite harness runs six login cases against original vs. patched handlers: the injection reproduces on the original, the parameterized patch rejects it, and legitimate logins (including a username containing a quote) still work.',
          metric: 'SQLITE FIXTURE · QUOTE-SAFE AUTH',
        },
        {
          step: '04',
          label: 'Honest Scope',
          title: 'Verified Contracts & Known Limits',
          body: 'Every outcome reports exact verification scope — controlled fixture execution vs. static checks only vs. illustrative preset — rather than generic pass scores.',
          metric: 'TRANSPARENT SCOPE · ZERO HYPE',
        },
      ],
    },
  ],

  // ── Technical Skills ───────────────────────────────────────
  skills: [
    'Python', 'TypeScript', 'JavaScript', 'Next.js 14', 'React', 'Multi-Agent Systems',
    'AI/ML', 'LangChain', 'Zod', 'SSE Streaming', 'Docker', 'Playwright',
    'Node.js', 'SQLite', 'FastAPI', 'Git', 'C++',
  ],

  // ── Timeline / Achievements ────────────────────────────────
  achievements: [
    {
      year: '2026',
      title: '1st Runner-Up — International Agentic AI Hackathon (JAI)',
      description: 'Secured 1st Runner-Up honors in Track 1 at the International Agentic AI Hackathon 2026 (Jaypee Agentic AI Hackathon).',
      badge: '1st Runner-Up · Track 1',
    },
    {
      year: '2026',
      title: 'Began BTech CSE at KIET',
      description: 'Started Computer Science Engineering while competing in AI hackathons and researching autonomous systems.',
      badge: null,
    },
  ],

  // ── External Links ─────────────────────────────────────────
  links: {
    github: 'https://github.com/Agrim8800',
    linkedin: 'https://www.linkedin.com/in/agrim-jain-381364422/',
    hackathon: 'https://github.com/Agrim8800/cybersentinel',
    glitchReality: 'https://github.com/Agrim8800/glitch-reality',
  },
};

// Export for Node/CommonJS environments if ever imported
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.content;
}
