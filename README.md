# Md Shariful Islam — Portfolio

Personal portfolio site for Md Shariful Islam, Software Engineer (PHP, Laravel, CakePHP & Vue.js).
It's a static site with plain HTML, CSS and JavaScript. It has no build step and no dependencies.

## Folder structure

```
sharifulprofile/
├── index.html               # The portfolio (single page)
├── 404.html                 # Not-found page
├── favicon.ico              # Kept in the root: browsers request /favicon.ico automatically
├── site.webmanifest         # App name + icons for Android / installed web app
├── robots.txt
└── assets/
    ├── css/
    │   ├── main.css         # Entry point: @imports every file below, in cascade order
    │   ├── base/            # reset.css (reset + design tokens), typography.css, cursor.css
    │   ├── layout/          # nav.css (desktop pill + mobile menu), footer.css
    │   ├── components/      # buttons.css, cv-modal.css
    │   ├── sections/        # hero, about, skills, experience, projects, education, contact
    │   ├── utilities/       # animations.css, responsive.css, print.css
    │   └── pages/           # 404.css (loaded only by 404.html)
    ├── js/
    │   └── main.js          # All interactivity. The header comment lists each part
    ├── images/
    │   └── og-image.png     # 1200×630 social-share preview
    ├── icons/               # favicon.svg, apple-touch-icon.png, app icons (192/512/maskable)
    └── documents/
        └── Md-Shariful-Islam-CV.pdf
```

## Run locally

- **Laragon:** open <http://localhost/sharifulprofile/> (or the auto virtual host, e.g. `http://sharifulprofile.test`).
- **Any static server:** `python -m http.server 8000`, then open <http://localhost:8000>.

Opening `index.html` directly from disk also works. Serving it over HTTP is closer to production.

## Common updates

| To change… | Edit |
|---|---|
| Text, jobs, projects, education | `index.html`. Each section is marked with a `<!-- ===== NAME ===== -->` comment |
| Colours, radii, shadows | The `:root` tokens in `assets/css/base/reset.css` |
| A section's look | The matching file in `assets/css/sections/` |
| Mobile / tablet layout | `assets/css/utilities/responsive.css` (breakpoints 1024 / 768 / 480px) |
| The CV | Replace `assets/documents/Md-Shariful-Islam-CV.pdf`, keeping the same filename so every link keeps working |

### CSS conventions

- Class names follow a light BEM style: `block__element--modifier`, e.g. `proj-card__name`, `tl__dot--active`.
- **Order matters.** `main.css` imports files in cascade order, and later files override earlier ones. When you add a
  stylesheet, add its `@import` in the right place. Responsive and print overrides go last.
- Use the design tokens (`var(--accent)`, `var(--text-dim)`, `var(--border)` and so on) rather than hard-coded colours.

## Before deploying

Social previews (LinkedIn, Facebook, Slack) need **absolute** URLs. Once the domain is known, update `index.html`:

1. Change both `og:image` and `twitter:image` to `https://<your-domain>/assets/images/og-image.png`.
2. Add `<meta property="og:url" content="https://<your-domain>/">` and `<link rel="canonical" href="https://<your-domain>/">`.

`404.html` uses relative paths. That works when it's served from the site root. Serving it from a nested URL
needs root-relative paths (`/assets/...`).
