# PS2 orb clock

The seven glowing orbs of the PlayStation 2's system clock, for the browser. One small JavaScript file, no dependencies, drawn on a 2D canvas.

**[Open the demo](https://cgiangreco.github.io/ps2-orb-clock.js/)**

They really tell the time. The orbs circle one ring at 21, 22, 23, 24, 25, 26 and 27 laps a minute, so they form groups that follow the seconds:

| Seconds | Groups |
| --- | --- |
| :00 | all together |
| :10, :50 | 6 |
| :12, :24, :36, :48 | 5 |
| :15, :45 | 4 |
| :20, :40 | 3 |
| :30 | 2 |

## Use

```html
<canvas style="width: 400px; height: 400px; background: #000"></canvas>
<script type="module">
  import { orbClock } from "./ps2-orb-clock.js";
  const stop = orbClock(document.querySelector("canvas"));
</script>
```

The canvas is transparent and is best on black. `orbClock(canvas, options)` returns a function that stops the clock. Options:

- `radius`: the ring's radius as a part of the canvas's shorter side (default `0.22`)
- `now`: a function returning the time to show, in milliseconds since 1970 (default `Date.now`)

To draw into a canvas or loop of your own:

- `drawOrbClock(ctx, x, y, radius, ms)` draws one frame, in pixels
- `orbAt(i, ms)` gives the place `[x, y, z]` of orb `i` (0 to 6) on a ring of radius 1, for WebGL, three.js or anything else

## Demo

[cgiangreco.github.io/ps2-orb-clock.js](https://cgiangreco.github.io/ps2-orb-clock.js/) is the clock on a black page (`index.html`). To run it yourself: browsers don't load modules from a file opened directly, so serve the folder, for example with `npx serve`.

## How close is it?

The speeds, the turning of the ring and its slant were measured frame by frame from a recording of a console. This is not Sony's code. The glow and tails are matched by eye, and the rest of the clock screen (the glass rods and background) is not included. The ring's own turning runs at the measured speed, but its position at a given time of day is a guess.

Not affiliated with Sony. PlayStation is a trademark of Sony Interactive Entertainment.

## License

MIT
