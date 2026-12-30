# Site shell — single source

CSS: `assets/css/site-202612293.css?v=307` · Vehicle models: `assets/vehicle-models-202612295.js?v=295`

Desktop nav: Locations · Prices · Sample Report · Reviews · More ▾ (VIN Review $25, DIY Guide $9.99, How It Works, EV & Hybrid Pre-Purchase Inspection (/electric-vehicle-inspection/; /ev-hybrid-inspection/ redirects there), Out-of-State Buyers (/out-of-state-buyers/; old /buying-a-car-in-florida-from-out-of-state/ kept as guide, linked from the new page and home footer), Watch: How It Works (video) (/pre-purchase-inspection-video/), Gallery, Licensed & Insured, Free Buyer Tools, Become an Inspector, FAQ, Contact). Header actions: Call / Text / Book only. No Blog in menu.

Mobile menu: Inspection group (Prices, Sample Report, Google Reviews, Locations, ▶ Watch: How It Works (video)) + VIN/DIY cards + More services / Company accordions.

Generators must not embed their own header/menu/CSS version: import `apply_shell()` from `pagina-web/fase2/site_shell.py` (workspace) — see `tools/site-shell.json`.

More dropdown a11y (Dec 30, 2026, h1-more-a11y): inline script on every hq-more page — Escape closes the panel, aria-expanded tracks hover/focus/click, aria-controls wired to the panel id. Generators must keep it (site_shell.py MENU_JS).
