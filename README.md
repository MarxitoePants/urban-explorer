# Urban Explorer — Updated 10-Node Layout

## Minimap photo layout
The photo reference map shows one representative photograph per minimap node. **Brick Doorway** and **Green Stairwell** are not shown as separate minimap entries.

- Node #3 is labeled **Main Entrance Foyer**. The Brick Doorway view remains a separate navigable view in the website, but shares node #3's marker position and is not listed as a separate map entry.
- Node #10 is labeled **Yellow Classroom**. The Green Stairwell view remains a separate navigable view in the website, but shares node #10's marker position and is not listed as a separate map entry.
- All other node photos and connections remain unchanged.

## Start location and numbering
- **Node #6 = Outside Building / Start** (the website starts here).
- **Node #5 = Overgrown Path**.
- The outdoor turn-around from Outside Building leads to node #5.

## 10-node connections from the supplied minimap drawing
- Top row: #1 — #2 — #3 — #4
- #3 connects down to #6.
- #6 connects left to #5.
- #5 connects down to #8.
- Bottom row: #7 — #8 — #9 — #10.

## Markers and monster behavior
- Green marker = player room.
- Red marker = monster room.
- When the monster and player are in the **same exact room**, the supplied blood-splat image replaces both markers at that room's minimap node.
- Shared minimap marker positions do not make two different room views the same room for the blood alert.
- The monster advances one connected room only when the player enters a different room. Waiting and camera turning do not move it.
- The monster is a background-image layer, not an HTML room hotspot div.

## Files
Keep `index.html`, `style.css`, `script.js`, and the `images/` folder together at the repository root.
`PHOTO-MINIMAP-REFERENCE.png` shows the ten minimap nodes using one representative room photograph each.
