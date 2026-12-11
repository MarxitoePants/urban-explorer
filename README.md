# Urban Explorer — Portrait Phone Frame + Minimap Marker Fix

## What changed

- Desktop now uses a true portrait 9:16 room-view centered on the screen.
- The two wide black side panels are real layout columns, not margins, padding, or overlays placed over the photo.
- The minimap sits in the right black panel. The left and right camera-turn controls sit in the black panels too.
- Camera-turn controls use the original curved back-button artwork rotated sideways: left points left and right points right. No eye icons are used.
- On mobile (700px wide or narrower), the photo returns to full-screen and the camera controls overlay the lower left/right edges; no black PC panels are shown.
- The player marker remains the supplied green light artwork.
- The monster's normal minimap position is a red-tinted version of that same light artwork (`monster_marker_red.png`). The red monster silhouette (`monster_icon.png`) is not used as the location marker.
- `blood_alert.png` appears on the minimap only when `currentRoom === monsterRoom`. When the rooms differ, green and red lights appear separately and the blood marker is hidden.
- The monster is composited into the actual room photo background only when it is in the player's exact current room.
- The monster moves one connected room only when the player changes rooms. Camera turning does not move it.
- The teacher's original eight clickable div layout is preserved; `index.html` only adds the minimap inside the right side panel.

## Files

- `index.html`
- `style.css`
- `script.js`
- `images/` — room photos, monster cutouts, map art, marker art, arrows, and back/turn-around artwork.

## GitHub upload

Extract the ZIP and upload the contents of the `Urban-Explorer-Phone-Frame-Fixed` folder to the root of the existing GitHub repository, replacing the old `index.html`, `style.css`, `script.js`, and `images` folder.
