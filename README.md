# Fayas KP · Developer portfolio

A static portfolio with a responsive layout, local type and project illustrations. The HTML is already built. Open `index.html` directly, or use a local static server. No package install or build service is needed.

## Update the portfolio

1. Edit `content.json` for the profile, training, social links, project descriptions, URLs, education and skills.
2. Run `node tools/build.mjs` from the repo root with Node.js 18 or later after content, CSS or script changes. The build versions stylesheet, portfolio script and résumé links from their contents. Commit the generated HTML, SVG covers and PDF together with the source changes.
3. Run `node tools/check.mjs`. This checks local routes, heading and label structure, project links, the PDF cross-reference table and interaction logic with simulated events. The tests never send email.
4. Check the rendered pages at phone, tablet and laptop widths. Try keyboard navigation, the menu, filters, project dialogs, reduced motion and the contact form's invalid fields.

The home page and the one-page résumé use projects marked `featured` in `content.json`. All projects remain on `Projects.html`. The `features` entries supply the contribution bullets for the project detail and résumé. For a team project, add a short `role` for the card, a `summary` describing the team’s product and a `teamStack` array of `[category, description]` pairs in place of `tools`. Keep `features` focused on your own work. Set `resumeSource` to include a project's source link in the PDF. Live demos and source links are optional. The build checks the page bounds before writing the PDF. Layout and project artwork are in `tools/build.mjs`. Each project ID needs a matching SVG in `assets/img/work/`. The covers are illustrative mockups.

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

## Implementation notes

- `assets/css/portfolio.css` contains the palette, responsive breakpoints, print layout and motion preferences. The reading indicator, portrait layers and project covers use native scroll timelines where supported. The intro replay, card tilt, filter transitions and project dialog animations respect reduced motion.
- `assets/js/portfolio.js` adds the mobile menu, project filters, dialogs and copy action. An IntersectionObserver triggers section entrances once. The page stays readable without it and respects reduced motion. If scripts are disabled, the navigation and complete project descriptions remain visible.
- `assets/js/contact.js` uses the existing EmailJS browser integration. The mail service and embedded Google map require a connection. A direct email link remains available.
- The local Plus Jakarta Sans font is distributed with its OFL in `assets/fonts/`. The original Kelly template assets and credits remain in the repository.
