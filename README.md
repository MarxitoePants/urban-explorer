# Urban Explorer — PC border and entrance placement repair

This package keeps the current room navigation, monster-in-background compositing, minimap, and same-room blood marker behavior.

## This update
- Adds two solid black vertical bars as fixed overlays flush to the left and right viewport edges on PC. They are not margins or padding.
- Keeps the page and room photo full-bleed behind the bars.
- Moves the Outside Building entry arrow from the left wall hotspot to the center hotspot directly over the front door.
- Keeps the camera controls using the original curved back-button artwork rotated sideways. It does not use the eye-direction icons for camera turning.
- The blood minimap marker appears only when `currentRoom === monsterRoom`; otherwise the separate green player and red monster markers are shown.
- The monster is composited into the room photo background only when it is in the player's current room.

## Upload
Upload the contents of this folder to the root of the existing GitHub Pages repository, replacing the previous project files and `images` folder.
