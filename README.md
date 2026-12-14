# Wordle Art

**Play it: https://ibrahimahtsham.github.io/wordle-art/**

Turn today's Wordle into pixel art. Type in the day's answer, pick a picture, and it tells you which guesses to play to draw it on your board.

![Enter today's word](screenshots/enter.png)

## How it works

1. **Type today's word.** Same five tiles as the real game.
2. **Pick a picture.** The gallery only shows art that can actually be made with today's answer: hearts, smiles, arrows, letters, checkers and more, in green, yellow, or a mix of both.
   - **Win** – the art ends with the solved row.
   - **Lose** – six rows of art, never solved.
3. **Play the words.** Click a picture to see the guess for each row. Not a fan of a word? Hit **Other words**.

| Gallery | The words to play |
| --- | --- |
| ![Gallery](screenshots/gallery.png) | ![Board](screenshots/art.png) |

![Lose mode](screenshots/lose.png)

## Run it

Play online at https://ibrahimahtsham.github.io/wordle-art/, or open `index.html` locally. No install, no build.

Shortcut links: `index.html#crane` opens the gallery for a word, `index.html#crane/lose/3` opens a picture directly.

## Files

```
index.html        the page
css/style.css     looks
js/words.js       word list (~2.3k common answers + ~12.5k other valid guesses)
js/wordle.js      Wordle's coloring rules + finding words for a row
js/shapes.js      the pictures
js/app.js         screens, gallery, picking words
```

Word lists from [tabatkins/wordle-list](https://github.com/tabatkins/wordle-list) and [cfreshman's answers list](https://gist.github.com/cfreshman/a03ef2cba789d8cf00c08f767e0fad7b).

Fan project, not affiliated with The New York Times.
