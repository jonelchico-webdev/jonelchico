# Jonel Chico, portfolio

The source of [jonelchico.vercel.app](https://jonelchico.vercel.app).

I care about the parts users never see, so this site shows them. The home page charts its own load in your
browser and reports how the visit went at the end. The claims in between come with something to try: a
100,000-row table, real AES-256-GCM encryption, and build times drawn to scale.

Built with Next.js 15, React 19, TypeScript and Tailwind CSS 4. There are no other runtime dependencies.

## Run it

```bash
yarn install
yarn dev
```

Then open [localhost:3000](http://localhost:3000).

| Command       | What it does                                                       |
| ------------- | ------------------------------------------------------------------ |
| `yarn dev`    | Development server                                                 |
| `yarn build`  | Production build. `yarn start` serves it                           |
| `yarn test`   | Unit tests, on Node's own test runner (Node 22.18 or newer)        |
| `yarn lint`   | ESLint                                                             |
| `yarn resume` | Renders `resume/resume.html` to the CV in `public/` (see below)    |
| `yarn share`  | Renders `share/cards.html` to the link previews in `public/share/` |
| `yarn fonts`  | Rebuilds the fonts. Needs HarfBuzz: `brew install harfbuzz`        |

The CV on the site has no phone number, because this repository is public. For a copy to send with job
applications, give the number and somewhere outside the repository to save it:
`yarn resume "<phone number>" ~/Documents/CV.pdf`.

The build uses webpack, because in this version of Next.js it makes about 10 KB less script per page than
Turbopack does. That's worth measuring again after an upgrade.

## Where things are

- `src/app/data/` has the facts: jobs, technologies and links.
- `src/app/projects/project-data.ts` has the case studies.
- `src/app/components/` has the page sections, with the interactive pieces in `demos/`.
- `src/app/lib/` has the logic behind those pieces, kept apart from the markup so `tests/` can cover it.

## Changing things

**A new job** goes at the top of `data/experience.ts`. `start` and `end` place it on the career chart, and
`compact` moves it to "Earlier roles".

**A new project** needs an entry in `project-data.ts`, a picture in `projects/images/`, and a card in
`share/cards.html` with its name added to the list in `share/build.sh`.

**Colour** is reserved for time. The yellow-to-red ramp in `globals.css` only appears on things that measure
it, from early or quick to late or slow. Everything else is ink on a plain ground.

**Type** is Plain Sans, a cut-down [Hubot Sans](https://github.com/github/hubot-sans): 26 KB for every weight
and width on the site, where the full Latin file is 93 KB. Accented letters and symbols are in a second file,
which browsers only fetch for a page that uses one. Both fonts are under the
[SIL Open Font License](fonts/OFL.txt). To use a weight or width outside the current range, widen it in
`fonts/build.mjs` and in `globals.css`. Give the file a new name as well (it's also in `layout.tsx`), because
browsers keep the current one for a year.

## Contact

[jonelrocchico@gmail.com](mailto:jonelrocchico@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/jonelchico) ·
[GitHub](https://github.com/jonelchico-webdev)
