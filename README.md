Profile website built with SvelteKit: https://kbh1301.github.io/ -> https://kyle-hulvey.dev

## Visual QA

With dependencies installed, run `pnpm exec playwright install chromium webkit` once on a new machine. Run `pnpm qa:visual` from the repository root to build the site, start a temporary loopback server, capture the portfolio and check interactions. Open [the local report](.qa-visual/report/index.html) in a browser. The command exits with a nonzero status for failed checks on the current build. All output is ignored by Git.

- **Compare** shows settled screenshots with reduced motion enabled. Chromium covers eight viewport sizes from 320 × 640 to 1920 × 1080 in light and dark themes. WebKit covers 390 × 844 and 1440 × 900 in both themes when available. Mobile views use touch emulation.
- **Motion** plays four Chromium recordings with chapter controls. Look for the moving avatar outline, the experience timeline, the stagger, scroll reversals, repeat entries, anchor jumps, hover, theme changes and reduced motion. Each filmstrip is decoded from the saved WebM. A small clock in the lower right synchronizes the recorded frames with browser events. It only appears in QA videos.
- **Measurements** compares the gaps between content edges and computed theme colors. **Checks** lists failures and per-viewport observations. The complete measurements and animation events are in `results.json`.

The dashboard opens locally without a server. Keep the whole `.qa-visual/report/` folder together when copying it. The current portfolio bundles its icons and portrait locally. Recordings use browser emulation and cannot measure physical device performance.

### Saving comparison versions

Run the following at the corresponding stages of a design change. Each save replaces that named local snapshot. A clean checkout can run without baselines and will show only available versions.

```sh
pnpm qa:visual --save=original
# After the first set of edits
pnpm qa:visual --save=first
# After further edits, compare the current build with both snapshots
pnpm qa:visual
```

Set `QA_BUILD` to an existing static build directory to skip rebuilding, for example `QA_BUILD=/tmp/original/build pnpm qa:visual --save=original`. Historical snapshots support the old repository-prefixed asset URLs. Only the current build determines the report's pass count.

Playwright uses its default browser binaries unless you set `QA_CHROMIUM` and/or `QA_WEBKIT` to executable paths. You can also save these paths under the keys `chromium` and `webkit` in `.qa-visual/browsers.json`. The environment variables take precedence.

## Publishing the résumé

Pushes to `main` trigger the GitHub Pages deployment workflow. `pnpm build` includes the HTML previews used during development and PDF generation. The workflow generates a fresh PDF, then runs `pnpm prepare:pages` to check that the PDF exists and remove the two preview pages from `build/` before uploading it. To regenerate the PDF locally, run `pnpm generate:pdf`.
