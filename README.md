# SOC Arena

A beginner-to-L1 SOC analyst course, built as a static site for GitHub Pages.

22 modules across 5 phases, 22 practicals and two capstones, written for people starting in security operations.
guides the learner and teaches the videos. PC-first, black and white with a single yellow
accent, no build step: plain HTML, CSS and JS.

## Run it

Open `index.html`, or serve the folder:

    python3 -m http.server 8000

## Layout

- `index.html` home, `path.html` course map, `module.html?m=slug`, `lesson.html?m=slug&l=n`
- `video.html?v=id`, `test.html?m=slug`, `practical.html?p=slug`, `practice.html`
- `progress.html`, `notes.html`
- `data.js` all course content (modules, lessons, videos, test questions)
- `app.js` state, progress, page renderers. `styles.css` the design system
- `syllabus.pdf` the course syllabus

Progress, XP, streaks and notes live in the browser's localStorage, so nothing needs a server.
