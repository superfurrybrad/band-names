# How the site looks

The page is the function room of a social club, some time in the 1970s. The posters are the loud, varied part. Everything around them comes from that one room.

| Part | What it's made of |
|---|---|
| Background | Mustard wallpaper, tone on tone so words can sit on it (`patterns/wallpaper.svg`) |
| Bottom of the main page | White skirting board, then swirly carpet (`patterns/carpet.svg`) |
| Buttons with words | Raffle tickets (`.ticket`) |
| Buttons with icons | Beer mats (`.mat`): heart and close |
| Messages | A dark strip with one ticket in it (`#note`) |
| Meet the band | Leaves the room and wears the poster's own colours and lettering |

## Colours

| Name | Value | Used for |
|---|---|---|
| `--wall` | `#d99f33` | Background |
| `--carpet` | `#741527` | Bottom of the main page, rims of beer mats |
| `--ink` | `#2b0a12` | All words, outlines and icons |
| `--pink` | `#ff8fb8` | The main button on each page, and saved hearts |
| `--blue` | `#cbe7ee` | Every other ticket |
| `--paper` | `#fffaf0` | Past and Favourites, beer mats, the typing box |

There's one look, with no separate dark version.

## Lettering

- **Caprasimo** for the site name and page titles only.
- **Sofia Sans Semi Condensed** for everything else: 600 for reading, 800 for buttons.
- Posters use their own fonts. Don't borrow Caprasimo for them.

## Never

1. Put words straight on the carpet. They go on a ticket.
2. Use more than one pink ticket on a page (a message can bring its own).
3. Delete something without offering Undo.
