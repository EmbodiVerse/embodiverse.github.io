# EmbodiVerse

Project website: https://embodiverse.github.io/

The static website is published from the root of the `main` branch through GitHub Pages. `index.html` is the homepage; the other HTML files provide the embodiment gallery, documentation, leaderboard, and evaluation interface.

- `assets/`: scripts, styles, data, and browser libraries.
- `media/`: models, images, videos, and environment maps.
- `fonts/`: local web fonts and their licenses.
- `tools/preview.command`: launches a local preview.

For local preview, double-click `tools/preview.command`, or run `python3 -m http.server 8000` in this directory and open `http://localhost:8000/`. Browser modules and asset requests require HTTP; opening `index.html` directly with `file://` is not supported.

GitHub Pages hosts the static frontend. The evaluation interface requires its evaluation service to run submissions.
