# BMW Website Redesign – Case Study

A premium, animated BMW site that addresses common UI/UX issues of bmw.com/bmw.in: simpler navigation, fewer clicks to models, clear CTAs, and a consistent experience. **No live scraping** – all model data is loaded from a local JSON file.

## Tech Stack

- HTML5, CSS3, Bootstrap 5, Vanilla JavaScript
- AOS (Animate On Scroll) for subtle scroll animations

## Project Structure

```
bmw-redesign/
├── index.html          # Home: hero, CTAs, model teasers
├── models.html         # All models, category filters, dynamic cards
├── model-details.html  # Single model: specs, highlights (id from query)
├── innovation.html     # Innovation & experience storytelling
├── css/
│   └── style.css       # Design system, animations, responsive
├── js/
│   └── main.js         # Header scroll, smooth scroll, global behavior
├── data/
│   └── models.json     # Model data (name, category, price, engine, etc.)
└── assets/
    └── images/         # placeholder.svg; add model images here
```

## Data Source

- **data/models.json** – Array of models with: `id`, `model_name`, `category` (Sedan/SUV/Electric), `price_range`, `engine`, `power`, `short_description`, `image_url`, `highlights`, `specs`.
- Replace `image_url` with your own paths or keep as-is; broken images fall back to `assets/images/placeholder.svg`.

## How to Run

1. Open the project in a browser via a **local server** (JSON fetch requires same-origin or CORS). For example:
   - VS Code: “Live Server” extension, right-click `index.html` → Open with Live Server
   - Or: `npx serve .` from the project root
2. Navigate to `index.html` (or the root URL). Use **Models** to filter by Sedan/SUV/Electric; click a model for the detail page.

## UX Fixes Addressed

| Issue | Approach |
|-------|----------|
| Complex navigation | Single nav: Home, Models, Innovation + one CTA (Book Test Drive) |
| Too many clicks to models | One Models page with filters; teasers on home link to detail |
| Weak CTAs | Primary “Explore Models” and “Book Test Drive” above the fold and in nav |
| Heavy visuals, low usability | Clear hierarchy, readable type, subtle motion only where it helps |
| Inconsistent experience | One design system (tokens, spacing, components) across all pages |

## Design & Animation

- **Design tokens** in `css/style.css`: colours, font (DM Sans), spacing, motion.
- **Animations**: AOS fade-up on scroll; hover lift on cards and buttons; scroll hint on hero. No flashy effects.
- **Mobile-first**: Layout and filters adapt; sticky filters on desktop only where it helps.

## Licence

Case study only. BMW and related marks are property of BMW AG. Not an official BMW site.
