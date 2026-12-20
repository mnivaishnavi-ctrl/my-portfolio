# Vaishnavi Choudhary — K-pop inspired portfolio

Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies (only Google Fonts).

## Run locally
```
cd portfolio
python3 -m http.server 8000
```
Open http://localhost:8000

## Structure
```
portfolio/
  index.html
  css/style.css
  js/script.js
  assets/certificates/   certificate PDFs + preview images
  assets/icons/favicon.svg
  assets/images/
  README.md
```

## Add a certificate
Put the PDF and a JPG preview (and a small `-thumb.jpg`) in `assets/certificates/`, then copy one `<article class="cert">` block in `index.html` and change the paths and text.

## Add a project
Copy one `<article class="pcard">` block in the Projects section.

## Needs your attention
The two project cards (Digital Detective, LLM Pipeline Explorer) are intentionally generic and link to the GitHub profile, because the repositories could not be inspected when this was built. Add the real repo URLs and short descriptions once you've checked them.

## Deploy on GitHub Pages
1. Create a repository on GitHub and push the contents of this folder (index.html at the top level).
2. Repository → Settings → Pages.
3. Source: "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.
