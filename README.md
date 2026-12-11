# Urban Explorer

Updated desktop framing and camera controls:
- The two black side panels are narrower and sized close to the minimap.
- The room photograph fills the space between the side panels; the panels are real black sections, not outer margins.
- The left camera control uses the original curved back-button artwork rotated to point left.
- The right camera control uses the same artwork rotated to point right.
- On mobile, camera controls overlay the room photo and the desktop side panels are disabled.

Room movement, minimap, player/monster markers, same-room blood alert, and the bottom Back / Turn Around button behavior are preserved from the previous portrait-frame build.

For GitHub Pages, keep `index.html`, `style.css`, `script.js`, and the `images` folder together at the repository root.


## Monster movement
- The monster teleports to a randomly chosen different room only when the player enters a different room.
- It does not chase the player, flee from the player, or move when the player waits or pans the camera.
- The green player marker and red monster marker remain separate unless both are in the exact same room; then the minimap shows the blood marker at that room.
