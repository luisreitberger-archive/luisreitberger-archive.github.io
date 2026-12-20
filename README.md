# Luis Reitberger Archive

Personal portfolio, live at https://luisreitberger-archive.github.io

Static HTML, CSS and JavaScript. No build step: GitHub Pages serves the files as they are.

## Look

- Layout and logic: a 2001-era website (tab bar attached to the top, rounded hero box with image grid, link columns, centered search, small footer, 88x31 badges).
- Material: the bloc brand book (white paper, ink #1d1d1f, one orange #ff4f00 for the main action and "new" signals, hairlines, 16 px tiles, frosted glass on controls, flat graphic surfaces with growing-square grids).
- Type: EB Garamond (self-hosted, for headlines) and Lucida Grande / Verdana for text.

## Add a project

1. Put images in `assets/img/` (JPEG or WebP, about 2000 px wide).
2. Copy `projects/placeholder-01.html` to `projects/<slug>.html` and fill in the text.
3. Add an entry at the top of the list in `assets/js/projects.js` and update `LR_UPDATED`.

Index, Archive, search and the project pager all read from `assets/js/projects.js`.

## Before going public

Fill in the placeholders in `imprint.html` (name and address are required for an Impressum in Germany) and the email in `contact.html`.
