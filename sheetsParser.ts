@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-bg-base:    #0f2830;
  --color-bg-surface: #193D48;
  --color-bg-card:    #1a3d49;
}

* { box-sizing: border-box; }

body {
  background: var(--color-bg-base);
  color: #F6F7F7;
  -webkit-font-smoothing: antialiased;
}

/* Scrollbar */
::-webkit-scrollbar       { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(206,189,155,0.2); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: rgba(206,189,155,0.35); }

/* Recharts overrides */
.recharts-cartesian-grid-horizontal line,
.recharts-cartesian-grid-vertical line {
  stroke: rgba(206,189,155,0.08) !important;
}
