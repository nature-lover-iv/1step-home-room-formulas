# Room formulas

The formulas behind three free calculators on [1Step Home Ideas](https://ideas.1step.ink/en/), the guides site of the 1Step Home iOS app. Each formula section links to its live calculator. Sources are listed at the end.

Lengths, areas and paint volumes are calculated in metric. Lengths in feet and coverage per US gallon are converted first. TV diagonals stay in inches.

## Paint: how much wall paint a room needs

Live calculator: https://ideas.1step.ink/en/paint-calculator/

```
wall area = 2 × (length + width) × height − doors and windows   (never below 0)
litres    = wall area × coats ÷ coverage per litre
```

- **Defaults:** 2 coats and 9 m² per litre per coat (about 365 sq ft per US gallon). The cited emulsion data sheet gives about 8–10 m² per litre per coat.
- **Openings:** each door counts as 1.6 m² and each window as 1.7 m².
- **Walls only:** the calculator leaves out ceilings and primer. Calculate those separately.
- **Cans:** in metric mode, the calculator finds the smallest can total that covers the paint needed, then picks the combination with the fewest cans within one smallest can's volume above that total. With 10, 5, 2.5 and 1 L cans, 6.3 L becomes 5 L + 2.5 L, not 2.5 L + four 1 L cans.

Example: a 4 × 3 m room, 2.6 m high, with one door and one window has 33.1 m² of wall. Two coats need about 7.4 L, so you buy 5 L + 2.5 L.

## Rug size: living room, bedroom, dining room

Live calculator: https://ideas.1step.ink/en/rug-size-calculator/

```
long side needed  = (sofa width, bed width or table length) + 2 × overhang
short side needed = table width + 2 × overhang   (dining only)
room space        = room length and width − 2 × 30 cm of bare floor
```

| Room | Furniture | Overhang |
|---|---|---|
| Living room | sofa | 15 cm at each end |
| Bedroom | bed (the rug runs across it) | 50 cm on each side |
| Dining room | table | 24 in (60.96 cm) on all four sides, so pulled-out chairs stay on the rug |

In metric mode the standard sizes are 1.2 × 1.7, 1.6 × 2.3, 2.0 × 2.9 and 2.4 × 3.4 m; in feet they are 5 × 8, 6 × 9, 8 × 10 and 9 × 12. The calculator returns the smallest standard size that meets the overhang and fits the room space. If no size meets both, it returns the largest that fits. If none fits, it says so.

Example: a 160 cm bed in a 4 × 3.5 m bedroom needs a rug at least 2.6 m long, so the result is 2.0 × 2.9 m.

## TV size and viewing distance

Live calculator: https://ideas.1step.ink/en/tv-size-distance/

```
screen width = diagonal × 16 ÷ √(16² + 9²)        (16:9 screen; × 0.0254 turns inches into metres)
distance     = screen width ÷ (2 × tan(angle ÷ 2))
```

- **Closest seat:** the screen fills 40° of your view, the angle THX recommends.
- **Farthest seat:** the screen fills 30° of your view, widely quoted as the SMPTE figure.
- **The other direction:** for a seat at a given distance, the same formula gives the range of screen sizes that suit it.

Example: a 55-inch 16:9 screen is about 1.22 m wide, so at 30° to 40° the viewing distance is about 1.67 to 2.27 m.

## Files

- [room-formulas.js](room-formulas.js): the paint, rug and TV formulas as a JavaScript module with no dependencies.
- [bed-sizes.md](bed-sizes.md) and [bed-sizes.csv](bed-sizes.csv): US, UK and European mattress sizes, and the room width a bed needs.
- [clearances.md](clearances.md): common gaps in kitchens, bathrooms, dining rooms and living rooms.

## Use the code

```js
import { wallArea, paint, rugSize, tvDistance } from './room-formulas.js';

const area = wallArea({ lengthM: 4, widthM: 3, heightM: 2.6, openingsM2: 1.6 + 1.7 });
paint({ areaM2: area });                    // about 7.36 L: one 5 L and one 2.5 L can
rugSize({ room: 'bedroom', anchorWidthM: 1.6, roomLengthM: 4, roomWidthM: 3.5 }); // 2.9 × 2.0 m
tvDistance({ diagonalIn: 55 });             // about 1.67 to 2.27 m
```

The code is under the MIT licence: see [LICENSE](LICENSE).

## Sources

- Paint coverage: [emulsion paint data sheet (PDF)](https://res.cloudinary.com/dzqbspc1j/image/upload/v1705658827/1_dt_3_5_int_and_ext_trade100matt_f3221cf11c.pdf), [Bob Vila: how much paint do I need](https://www.bobvila.com/articles/how-much-paint-do-i-need/)
- Rug overhangs and sizes: [Birch Lane rug size guide](https://www.birchlane.com/sca/the-home-guide/guides/how-to-choose-the-right-rug-size-T6143), [Ruggable size guide](https://ruggable.com/pages/size-guide), [Rug Love: most popular rug sizes](https://www.ruglove.co.uk/blogs/rugs/most-popular-rug-sizes)
- Viewing angles: [Optimum HDTV viewing distance (Wikipedia)](https://en.wikipedia.org/wiki/Optimum_HDTV_viewing_distance), [Samsung TV buying guide](https://www.samsung.com/sg/tvs/tv-buying-guide/what-size-tv-should-i-get/)
