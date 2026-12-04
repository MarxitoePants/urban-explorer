# Urban Explorer

Static photo-based room explorer using the original eight-div layout.

## Files

- `index.html` — the original 20% / 60% / 20% div layout with IDs for navigation.
- `style.css` — desktop layout, button artwork, room photos, and mobile camera-control styling.
- `script.js` — room navigation and mobile-only photo panning.
- `images/` — all supplied room photos and both original button images, converted to PNG and renamed without spaces.

## Desktop

- The original room navigation remains active.
- Start → Main Entrance Foyer: only the front door is clickable; the window is not clickable.
- Main Entrance Foyer → Dark Room.
- Dark Room → Brick Doorway: use the curved bottom arrow to turn around.
- Brick Doorway → Dark Room: use the curved bottom arrow to turn back.
- Brick Doorway has no other entrance.

## Mobile (screen width 700px or narrower)

- The bottom-left div turns the view left and shows the original curved back-arrow PNG rotated sideways.
- The bottom-right div turns the view right using the same PNG rotated the opposite way.
- The photo slides smoothly and is clamped to its actual left and right edges. It cannot slide into empty space.
- The bottom-left and bottom-right room exits are moved to upper divs on mobile where needed: the foyer's stairwell exit moves to `topLeft`, and the brick doorway's stairwell exit moves to `topRight`.
- The centered bottom curved-arrow control continues to work as the room's back/turn-around action.
- Dark Room uses the centered curved back button to turn around into Brick Doorway.
- Yellow Classroom uses the centered back button to enter Green Stairwell; from Green Stairwell, the upper doorway continues to Tiled Corridor, and the centered back button returns to Yellow Classroom.
- When the viewport becomes wider than 700px, the mobile camera controls disappear and the desktop room interactions return.

## GitHub Pages

Upload the contents of this folder to the root of the repository. `index.html`, `style.css`, `script.js`, `.nojekyll`, and `images/` should all be at the top level. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.

The Green Stairwell is connected between Yellow Classroom and Tiled Corridor as requested.
