# Fayas KP · Developer portfolio

React, TypeScript and Vite generate eight static HTML documents. Each page contains the full content before JavaScript runs. React hydrates the body so the original flex layout, CSS selectors and URLs keep working.

## Run locally

Use Node.js 22.12 or later. From the directory containing this README, run these commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. For a production build, run `npm run build` followed by `npm run preview`. Serve the site over HTTP so browsers can load ES modules.

## Update the portfolio

1. Edit `content.json`. It supplies profile details, training, education, social links, skills, project descriptions and the résumé. Project IDs also identify the direct project links.
2. Use `featured` to include a project on the homepage and résumé. For a team project, use `summary` for the product description, `role` for the card, `teamStack` for the team's technologies and `features` for personal contributions. Use `resumeSource` to include a source link in the PDF.
3. Update artwork in `tools/assets.mjs` for new projects. That script also builds the one-page PDF and checks its bounds. Run `npm run assets` again when editing data during a development session.
4. Run `npm test`. Commit the source and any regenerated SVG and PDF changes together.

The stylesheet at `assets/css/portfolio.css` is copied unchanged. Keep the existing class names, DOM hierarchy and asset paths when editing components. The local Plus Jakarta Sans font includes its OFL in `assets/fonts/`. Original template credits remain in the repository.

## Existing routes

- `index.html` · Profile and selected work
- `Projects.html` · All projects, with filters, demos and project details. Link directly to a project using its ID, for example `Projects.html#zigo`.
- `Skills.html` · Technology and problem solving
- `about.html` · Background and profiles
- `resume.html` · Training, skills, education and featured projects, with a PDF at `assets/resume.pdf`
- `contact.html` · Map and EmailJS contact form
- `portfolio-detailss.html` · Original secondary contact route
- `starter-page.html` · Starting point for an additional page

Keep the original route names and capitalisation for existing bookmarks. The site uses relative links for hosting under a repository path.


## Implementation

- `src/content.ts` holds the page list and metadata. `src/App.tsx` selects the page component.
- `src/render.tsx` renders HTML for development and production. `src/main.tsx` hydrates it in the browser.
- `src/motion.ts` handles scroll reveals, pointer depth and motion preferences. The original CSS controls intro timing and scroll timelines. The gallery handles filter transitions and the native project dialog.
- `src/pages/Contact.tsx` loads the EmailJS browser SDK only on the contact page. Keep private credentials out of client code. The existing email and phone links remain available without JavaScript.
- `tools/build.ts` produces the static site in `dist/`. Publish only that directory. Keep the existing case-sensitive filenames and leave clean URLs disabled. A catch-all rewrite to the homepage would break deep links.

## Tests

- `npm run build` regenerates the illustrations and PDF, checks TypeScript, builds pages and validates local references, contribution text, form labels and PDF contents.
- `npm test` runs the build and browser tests. Chrome is the default. Set the environment variable `BROWSER` to `msedge`, `firefox`, `webkit` or `chromium` to run another engine. Playwright's bundled engines require the corresponding runtime, for example `npx playwright install chromium`. Set `TEST_URL` to test a hosted preview. EmailJS requests are intercepted and the map is stubbed to avoid external side effects.
- `npm run test:visual` compares the built pages against the pre-migration checkout in `../baseline`. To recreate it, run `git worktree add --detach ../baseline 0584866`. Alternatively set `BASELINE` to another copy of that version. Run after building. The suite compares fonts, stylesheet, PDF, metadata, links, images, element geometry and full-page screenshots at six widths with motion reduced, plus two open-dialog comparisons. Interaction tests exercise motion separately. Differences are written to `test-results/`.

## Preview and release

The local migration branch is separate from the GitHub Pages source. Keep the Pages branch intact until the hosting cutover is complete. The Vercel settings use `npm ci`, `npm run build` and the `dist` output directory. A temporary preview can be made by deploying an isolated copy of `dist` using `vercel deploy --temporary`. Its URL expires unless claimed. No DNS change is needed to review a preview.
