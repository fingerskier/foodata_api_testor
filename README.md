# FoodData Central API tester

A browser-based tester for the USDA FoodData Central API. Live lookups require an internet connection; after the first online visit the installed app shell can reopen offline.

## Run locally

Use Node 24 and `npm ci`. Run `npm start` for development, `npm test -- --watchAll=false --runInBand` for the unit tests, and `npm run build` to create the static site in `build/`. Use localhost or HTTPS to test the production service worker; opening `index.html` as a file is not equivalent.

## GitHub Pages

In repository Settings → Pages → Build and deployment, select **GitHub Actions** once. `.github/workflows/pages.yml` tests and builds every branch push, but only deploys a successful default-branch build. It can also be run manually. No deploy token or USDA key is needed by Actions.

After deployment, open https://fingerskier.github.io/foodata_api_testor/ and use the browser's Install option (on iOS, Share → Add to Home Screen). To check offline support, open the site online first, wait for the worker to activate, then disconnect and reopen it. Reconnect before testing a new USDA search.
