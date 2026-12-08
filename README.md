# Urban Explorer

Static HTML/CSS/JavaScript room explorer. The page keeps the original eight-div layout.

## Files
- `index.html` — original eight-div layout plus minimap and monster overlay.
- `style.css` — room backgrounds, click artwork, desktop recording borders, and mobile camera controls.
- `script.js` — navigation, photo panning, the 10-node minimap, and random monster movement.
- `images/` — room photos, original buttons, monster artwork, and minimap artwork.
- `Urban-Explorer-Updated-10-Node-Minimap.png` — labeled reference showing the 10 minimap locations.

## Minimap grouping
There are 12 photo views but exactly 10 physical minimap locations. Two pairs share one map node:
- **Main Entrance Foyer + Brick Doorway** share node 3.
- **Yellow Classroom + Green Stairwell** share node 10.

The in-game minimap uses `images/minimap_layout.png`, the original ten-circle artwork. The separate `images/room_map.png` is a detailed route reference, not the live minimap background.

### The 10 minimap locations
1. Look Over the Rail
2. Red-Rail Stairwell
3. Main Entrance Foyer / Brick Doorway
4. Dark Room
5. Outside Building / Start
6. Overgrown Path
7. Chimney Courtyard
8. Trees / Courtyard Path
9. Tiled Corridor
10. Yellow Classroom / Green Stairwell

The player's green marker and monster's red marker use the same node positions. If the player and monster are in different photo views that share a node, they still count as occupying the same physical location: the blood alert appears and the monster overlay is shown.

## Room navigation
- Outside → Main Foyer through the front door only; the window is not clickable.
- Main Foyer → Dark Room.
- Dark Room → Brick Doorway using the turn-around interaction; the back button returns outside.
- Brick Doorway connects to the red-railing stairwell near the rails.
- Stairwell ↔ Look Over the Rail.
- Outside ↔ Overgrown Path ↔ Trees / Courtyard.
- Trees / Courtyard connects to Chimney Courtyard and Tiled Corridor.
- Tiled Corridor → Yellow Classroom → Green Stairwell; the Green Stairwell continues to Tiled Corridor.

## Desktop and mobile
- Desktop has plain black recording borders.
- Mobile mode activates at 700px wide or narrower. Lower-left and lower-right areas are camera-look controls only; room entrances remain separate Go Here click zones.
- Mobile camera panning is bounded by the actual photo edges.

## Monster
- The monster moves randomly along the room connection graph.
- Green = player location; red = monster location.
- The blood icon and in-room monster art appear when the player and monster share a physical minimap node, including the two merged pairs above.

## GitHub Pages
Upload the contents of this folder to the repository root. Keep `index.html`, `style.css`, `script.js`, and `images/` together. In **Settings → Pages**, choose **Deploy from a branch**, `main`, and `/(root)`.
