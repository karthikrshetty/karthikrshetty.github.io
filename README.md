# karthikrshetty.github.io

My portfolio, built with React and Vite. It has day and night themes and works on phones, tablets and desktops.

- `src/data.js` holds every fact shown on the site.
- `src/search.js` is the small keyword search behind "Ask my resume". It runs in the browser and only returns text from `data.js`.
- `scripts/resume.mjs` builds the resume PDF from the same data.

## Run it

```
npm install
npm test
npm run dev
```

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages.
