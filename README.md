# Urban Explorer — Corrected Layout

This is the corrected project package for GitHub Pages.

## Current layout fixes
- Desktop shows exactly two vertical black side bars, one at the left edge and one at the right edge. There is no top/bottom frame border and no page margin.
- The PC and mobile camera-turn hit areas use the original curved back-button artwork (`images/Untitled_Artwork-Photoroom.png`) rotated sideways. They do not use the eye-arrow illustrations.
- The bottom-center Back / Turn Around control continues to use the same original curved back-button artwork in its normal orientation.
- The room-entry arrows remain separate click targets and keep using the supplied up/down/left/right arrow artwork where assigned.
- The original hand-drawn minimap stays shadow-free.
- The monster is composited into the room photo background only when it is in the same room as the player. The blood marker appears on the minimap at the shared node.

## Files
- `index.html` — original eight-div structure plus minimap overlay
- `style.css` — room viewer, side bars, arrow/back-button visuals
- `script.js` — room navigation, camera panning, minimap and monster logic
- `images/` — room photos and supplied artwork

Upload the contents of this folder to the root of the `urban-explorer` GitHub repository. Keep the `images` folder beside `index.html`.
