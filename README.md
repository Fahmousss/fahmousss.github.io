# Adzka — Personal Portfolio

Static personal portfolio inspired by classic early-2000s Apple Aqua & Brushed Metal design, powered by pure HTML5, CSS3, lightweight Vanilla ES6 JavaScript, and a centralized JSON data file (`data/portfolio.json`).

## Local Development

Requires Node.js >= 18 (zero external dependencies):

```bash
npm run dev
```

Open `http://127.0.0.1:3000` in your browser. Edit `data/portfolio.json` and refresh to see updates immediately.

## Updating Content

All dynamic content (profile, contact links, latest updates, work experience, client logos, education, projects, and skills) lives in:

- `data/portfolio.json`

Validate JSON and JavaScript syntax before committing:

```bash
npm run validate
```

## Deployment (GitHub Pages)

This site deploys directly from the `main` branch (no GitHub Actions workflow required; `.nojekyll` is included so static files are served as-is).

In your GitHub repository, set **Settings → Pages → Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
