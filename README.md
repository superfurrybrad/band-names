# band-names

A mobile-friendly page that invents stupid fake bands, each with a genre, a debut album and a matching gig poster.

Open `index.html` in a browser. There is nothing to install or build.

- **Add your own jokes:** edit the word lists in `data.js`, and the band stories and merch in `stories.js`.
- **Favourites and the last 100 past bands** are saved in the browser you use (localStorage). They don't sync between devices, and clearing browser data deletes them.

- **On your phone:** open the site, then choose Add to Home Screen. After the first visit it opens without signal.

## Changing it

Phones hold on to files for 10 minutes. When you change more than a joke, raise every `?v=` number in `index.html` by one, so nobody gets the new page with old styling.

## Files

- `style.css` and `patterns/`: how the page looks. `DESIGN.md` explains the choices
- `data.js`: band names, albums and gig details
- `stories.js`: the jokes behind each genre's gigs, band stories, records and merch
- `bandpage.js`: puts together the Meet the band page
- `art.js`: the illustrations, and the words that trigger each one
- `art-combos.js`: hats, glasses, faces and vehicles that turn illustrations into combined pictures
- `posters.js`: colours, fonts and layouts for each genre
- `posters-more.js`: more layouts, plus folds, coffee rings, stickers and torn corners
- `posters-new.js`: the newest layouts, including the 3D ones and those only one genre gets
- `posters-real.js` and `photos/`: posters made from photographs and polished steel. `photos/CREDITS.md` says where the pictures came from
- `posters-scenes.js` and `photos/scenes/`: posters, record sleeves and album covers made from the pictures added in art 9, and which genres each one suits
- `festival.js`: the festival poster made from your favourites
- `music.js`: a few seconds of made-up music for each genre
- `posters-classic.js`: the original posters, kept so older favourites don't change
- `poster-tools.js`: lettering and font loading
- `app.js`: the generator, favourites, past bands, naming your own and sharing
- `sw.js`, `manifest.webmanifest` and `icons/`: the home screen app. Any new file the page needs also goes in the list in `sw.js`
- `tests/check.js`: checks that saved bands keep their posters and nothing is broken. Needs Node and Playwright: `node tests/check.js`
- `fonts/`: free fonts, with their licences in `fonts/licences/`
