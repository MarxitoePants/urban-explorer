console.log("Urban Explorer is ready!");

// ---------- ORIGINAL EIGHT DIVS ----------
var leftTopDiv = document.getElementById("leftTop");
var leftBottomDiv = document.getElementById("leftBottom");
var topLeftDiv = document.getElementById("topLeft");
var topCenterDiv = document.getElementById("topCenter");
var topRightDiv = document.getElementById("topRight");
var bottomDiv = document.getElementById("bottom");
var rightTopDiv = document.getElementById("rightTop");
var rightBottomDiv = document.getElementById("rightBottom");

var allDivs = [
  leftTopDiv,
  leftBottomDiv,
  topLeftDiv,
  topCenterDiv,
  topRightDiv,
  bottomDiv,
  rightTopDiv,
  rightBottomDiv
];

var currentRoom = "start"; // Minimap node #6: Outside Building / Start.
var stairsPreviousRoom = "foyer";
var INITIAL_ROOM = "start";

// ---------- ROOM PHOTOS ----------
var rooms = {
  lookOverRail: {
    name: "Look Over Rail",
    className: "lookOverRailRoom",
    image: "images/Screenshot_2026-11-09_181206.png"
  },
  stairsDown: {
    name: "Red-Railing Stairwell",
    className: "stairsDownRoom",
    image: "images/Screenshot_2026-11-09_181127.png"
  },
  brickDoor: {
    name: "Brick Doorway",
    className: "brickDoorRoom",
    image: "images/Screenshot_2026-11-09_181313.png"
  },
  darkRoom: {
    name: "Dark Room",
    className: "darkRoom",
    image: "images/Screenshot_2026-11-09_181055.png"
  },
  foyer: {
    name: "Main Entrance Foyer",
    className: "foyerRoom",
    image: "images/Screenshot_2026-11-09_181035.png"
  },
  start: {
    name: "Outside Building",
    className: "startRoom",
    image: "images/Screenshot_2026-11-09_181003.png"
  },
  path: {
    name: "Overgrown Path",
    className: "pathRoom",
    image: "images/Screenshot_2026-11-09_181407.png"
  },
  chimney: {
    name: "Chimney Courtyard",
    className: "chimneyRoom",
    image: "images/Screenshot_2026-11-09_181527.png"
  },
  trees: {
    name: "Trees / Courtyard",
    className: "treesRoom",
    image: "images/Screenshot_2026-11-09_181511.png"
  },
  tileCorridor: {
    name: "Tiled Corridor",
    className: "tileCorridorRoom",
    image: "images/Screenshot_2026-11-09_181643.png"
  },
  greenStairs: {
    name: "Green Stairwell",
    className: "greenStairsRoom",
    image: "images/Screenshot_2026-11-09_182018.png"
  },
  classroom: {
    name: "Yellow Classroom",
    className: "classroomRoom",
    image: "images/Screenshot_2026-11-09_181733.png"
  }
};

// ---------- TEN MINIMAP NODES ----------
// The photo minimap displays only Main Entrance Foyer at node 3 and Yellow Classroom at node 10.
// Brick Doorway and Green Stairwell remain navigable views, using those same marker coordinates.
// #5 is Overgrown Path; #6 is Outside Building / Start (initial location).
var mapPositions = {
  lookOverRail: { x: 9.8, y: 12.7 },       // 1
  stairsDown: { x: 35.2, y: 12.7 },        // 2
  foyer: { x: 61.5, y: 13.7 },             // 3
  brickDoor: { x: 61.5, y: 13.7 },         // 3
  darkRoom: { x: 90.8, y: 12.7 },          // 4
  start: { x: 61.5, y: 52.7 },             // 6
  path: { x: 34.2, y: 52.7 },              // 5
  chimney: { x: 9.8, y: 85.0 },            // 7
  trees: { x: 34.2, y: 85.9 },             // 8
  tileCorridor: { x: 61.5, y: 85.9 },      // 9
  classroom: { x: 90.8, y: 85.9 },         // 10
  greenStairs: { x: 90.8, y: 85.9 }        // 10
};

// ---------- MINIMAP / MONSTER ELEMENTS ----------
var playerMapMarker = document.getElementById("playerMapMarker");
var monsterMapMarker = document.getElementById("monsterMapMarker");
var bloodAlert = document.getElementById("bloodAlert");

var monsterPhotos = [
  "images/monster_1.png",
  "images/monster_2.png",
  "images/monster_3.png",
  "images/monster_4.png"
];

// The monster follows the connections in the room map.
// Brick Doorway also has the clickable door that leads to node #6 (Outside Building / Start).
var monsterRoutes = {
  lookOverRail: ["stairsDown"],
  stairsDown: ["lookOverRail", "brickDoor"],
  brickDoor: ["stairsDown", "foyer", "start"],
  darkRoom: ["brickDoor"],
  foyer: ["darkRoom", "stairsDown", "start"],
  start: ["foyer", "path"],
  path: ["start", "trees"],
  chimney: ["trees"],
  trees: ["path", "chimney", "tileCorridor"],
  tileCorridor: ["trees", "classroom"],
  classroom: ["greenStairs"],
  greenStairs: ["tileCorridor", "classroom"]
};

var monsterRoom = "chimney";
var previousMonsterRoom = null;
var monsterStarted = false;
var monsterWasHere = false;
var currentMonsterPhoto = "";

// ---------- PHOTO PAN / CAMERA ----------
// Left and right camera controls work on both desktop and mobile.
var panX = 0;
var panY = 0;
var maxPanX = 0;
var maxPanY = 0;
var panRequestId = 0;
var PHOTO_ZOOM = 1.08; // Gives desktop screens a little room to pan too.

// ---------- DIV RESET ----------
function resetDivs() {
  allDivs.forEach(function (div) {
    div.onclick = null;
    div.onkeydown = null;
    div.classList.remove(
      "clickable",
      "icon-up",
      "icon-down",
      "icon-left",
      "icon-right",
      "icon-back",
      "icon-turn",
      "camera-control",
      "at-edge"
    );
    div.removeAttribute("role");
    div.removeAttribute("tabindex");
    div.removeAttribute("aria-label");
    div.removeAttribute("aria-disabled");
  });
}

// ---------- CLICKABLE ACTIONS ----------
// Room exits use directional arrow artwork. No Go Here? image is used.
function makeClickable(div, action, label, iconType) {
  div.classList.add("clickable");
  div.classList.add("icon-" + iconType);
  div.setAttribute("role", "button");
  div.setAttribute("tabindex", "0");
  div.setAttribute("aria-label", label);
  div.onclick = action;

  div.onkeydown = function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };
}

// The turn-around arrow is only ever used in the bottom/back-button div.
// It replaces the normal gray back arrow instead of creating another hotspot.
function makeBackButton(action, label, isTurnAround) {
  makeClickable(bottomDiv, action, label, isTurnAround ? "turn" : "back");
}

// ---------- LEFT / RIGHT CAMERA CONTROLS (PC + MOBILE) ----------
function updatePanEdges() {
  var leftAtEdge = panX >= maxPanX - 1;
  var rightAtEdge = panX <= -maxPanX + 1;

  leftBottomDiv.classList.toggle("at-edge", leftAtEdge || maxPanX === 0);
  rightBottomDiv.classList.toggle("at-edge", rightAtEdge || maxPanX === 0);

  leftBottomDiv.setAttribute("aria-disabled", String(leftAtEdge || maxPanX === 0));
  rightBottomDiv.setAttribute("aria-disabled", String(rightAtEdge || maxPanX === 0));
}

function setPan(nextX, nextY) {
  panX = Math.max(-maxPanX, Math.min(maxPanX, nextX));
  panY = Math.max(-maxPanY, Math.min(maxPanY, nextY));
  document.body.style.setProperty("--pan-x", panX + "px");
  document.body.style.setProperty("--pan-y", panY + "px");
  updatePanEdges();
}

function turnViewLeft() {
  if (maxPanX <= 0) return;
  var step = Math.max(70, Math.round(window.innerWidth * 0.27));
  setPan(panX + step, panY);
}

function turnViewRight() {
  if (maxPanX <= 0) return;
  var step = Math.max(70, Math.round(window.innerWidth * 0.27));
  setPan(panX - step, panY);
}

function addCameraControls() {
  // The bottom-left and bottom-right original divs are always camera controls.
  // They never navigate to another room.
  leftBottomDiv.classList.add("camera-control");
  rightBottomDiv.classList.add("camera-control");
  makeClickable(leftBottomDiv, turnViewLeft, "Turn view left", "left");
  makeClickable(rightBottomDiv, turnViewRight, "Turn view right", "right");
  leftBottomDiv.classList.add("camera-control");
  rightBottomDiv.classList.add("camera-control");
  updatePanEdges();
}

function calculatePanBounds(roomName) {
  var requestId = ++panRequestId;
  panX = 0;
  panY = 0;
  maxPanX = 0;
  maxPanY = 0;
  document.body.style.setProperty("--pan-x", "0px");
  document.body.style.setProperty("--pan-y", "0px");

  var photo = new Image();
  photo.onload = function () {
    if (requestId !== panRequestId || roomName !== currentRoom) return;

    var viewportWidth = document.documentElement.clientWidth;
    var viewportHeight = document.documentElement.clientHeight;
    var scale = Math.max(
      viewportWidth / photo.naturalWidth,
      viewportHeight / photo.naturalHeight
    ) * PHOTO_ZOOM;

    var renderedWidth = photo.naturalWidth * scale;
    var renderedHeight = photo.naturalHeight * scale;

    maxPanX = Math.max(0, (renderedWidth - viewportWidth) / 2);
    maxPanY = Math.max(0, (renderedHeight - viewportHeight) / 2);

    // Set ONLY the room-photo layer size. The monster remains its own
    // background-image layer and moves with the room as the camera pans.
    document.body.style.setProperty("--room-size", renderedWidth + "px " + renderedHeight + "px");
    setPan(0, 0);
  };

  photo.onerror = function () {
    console.error("Could not load room photo:", rooms[roomName].image);
  };

  photo.src = rooms[roomName].image;
}

// ---------- MINIMAP / ALERTS ----------
function setMarkerPosition(element, roomName) {
  var position = mapPositions[roomName] || mapPositions.path;
  element.style.left = position.x + "%";
  element.style.top = position.y + "%";
  element.style.transform = "translate(-50%, -50%)";
}

function sameMinimapNode(roomA, roomB) {
  var a = mapPositions[roomA];
  var b = mapPositions[roomB];
  return !!a && !!b && a.x === b.x && a.y === b.y;
}

function chooseMonsterPhoto() {
  var choices = monsterPhotos.filter(function (photo) {
    return photo !== currentMonsterPhoto;
  });
  if (choices.length === 0) choices = monsterPhotos.slice();
  currentMonsterPhoto = choices[Math.floor(Math.random() * choices.length)];
}

function updateMinimap() {
  // The minimap always uses the exact supplied player, monster, and blood artwork.
  setMarkerPosition(playerMapMarker, currentRoom);
  setMarkerPosition(monsterMapMarker, monsterRoom);
  setMarkerPosition(bloodAlert, currentRoom);

  // A shared physical room is shown by ONE blood marker on the shared map node.
  // When rooms differ, show the green player marker and red monster marker separately.
  var monsterIsHere = currentRoom === monsterRoom;
  playerMapMarker.hidden = monsterIsHere;
  monsterMapMarker.hidden = monsterIsHere;
  bloodAlert.hidden = !monsterIsHere;

  // Foyer/Brick Doorway and Classroom/Green Stairwell share map nodes,
  // but they are different rooms: keep both markers visible and offset the red one slightly.
  if (!monsterIsHere && sameMinimapNode(currentRoom, monsterRoom)) {
    monsterMapMarker.style.transform = "translate(-50%, -50%) translate(10px, -10px)";
  } else {
    monsterMapMarker.style.transform = "translate(-50%, -50%)";
  }

  // The monster remains a CSS background-image layer on BODY, never a room hotspot div.
  if (monsterIsHere) {
    if (!monsterWasHere || !currentMonsterPhoto) {
      chooseMonsterPhoto();
    }
    document.body.style.setProperty(
      "--monster-image",
      'url("' + currentMonsterPhoto + '")'
    );
  } else {
    document.body.style.setProperty("--monster-image", "none");
  }

  monsterWasHere = monsterIsHere;
}

// ---------- MONSTER MOVEMENT: ONLY WHEN THE PLAYER CHANGES ROOMS ----------
function moveMonsterOneRoom() {
  var possibleRooms = (monsterRoutes[monsterRoom] || []).filter(function (room) {
    return room !== previousMonsterRoom;
  });

  if (possibleRooms.length === 0) {
    possibleRooms = monsterRoutes[monsterRoom] || [];
  }

  if (possibleRooms.length > 0) {
    previousMonsterRoom = monsterRoom;
    monsterRoom = possibleRooms[Math.floor(Math.random() * possibleRooms.length)];
  }
}

function startMonsterMovement() {
  // No timer: the monster remains still until the player enters another room.
  if (monsterStarted) return;
  monsterStarted = true;
  updateMinimap();
}

// ---------- SHOW ROOM / EXACT CLICK TARGETS ----------
function showRoom(roomName) {
  if (!rooms[roomName]) {
    console.error("Room not found:", roomName);
    return;
  }

  resetDivs();
  var playerChangedRooms = roomName !== currentRoom;
  currentRoom = roomName;

  // The monster advances exactly one connected room only when the player
  // navigates to a different room. Camera turning and resizing do not move it.
  if (monsterStarted && playerChangedRooms) {
    moveMonsterOneRoom();
  }

  document.body.className = rooms[roomName].className;
  document.body.style.setProperty("--room-size", "cover");
  document.body.style.setProperty("--monster-image", "none");

  // OUTSIDE BUILDING. Only the front door is an entrance; the window is not clickable.
  if (roomName === "start") {
    makeClickable(topCenterDiv, goToFoyer, "Enter through the front door", "up");
    makeBackButton(goToPath, "Turn around toward the outdoor path", true);
  }

  // MAIN ENTRANCE FOYER. The stairwell exit is positioned on the upper-left hotspot.
  if (roomName === "foyer") {
    makeClickable(topCenterDiv, goToDarkRoom, "Enter the dark room", "up");
    makeClickable(topLeftDiv, function () {
      stairsPreviousRoom = "foyer";
      goToStairsDown();
    }, "Enter the red-railing stairwell", "left");
    makeBackButton(goToStart, "Go back outside", false);
  }

  // DARK ROOM. Turn-around replaces the bottom back button; there is no second turn icon.
  if (roomName === "darkRoom") {
    makeBackButton(goToBrickDoor, "Turn around into the Brick Doorway", true);
  }

  // BRICK DOORWAY. Click the actual door on the left to reach node #6 (Outside Building / Start).
  // Click near the rails on the right to return to the red-railing stairwell.
  if (roomName === "brickDoor") {
    makeClickable(topLeftDiv, goToStart, "Go through the doorway to location #6: Outside Building / Start", "left");
    makeClickable(topRightDiv, function () {
      stairsPreviousRoom = "brickDoor";
      goToStairsDown();
    }, "Click near the rails to enter the stairwell", "right");
    makeBackButton(goToFoyer, "Go back to the Main Entrance Foyer", false);
  }

  // RED-RAILING STAIRWELL. The look-over-rail view is a down-arrow hotspot.
  // Turning around to Brick Doorway uses the bottom back-button position only.
  if (roomName === "stairsDown") {
    makeClickable(topCenterDiv, goToLookOverRail, "Look down over the railing", "down");
    makeBackButton(goToBrickDoor, "Turn around toward the Brick Doorway", true);
  }

  // LOOK OVER RAIL. The regular back button returns to the stairwell.
  if (roomName === "lookOverRail") {
    makeBackButton(goToStairsDown, "Return to the red-railing stairwell", false);
  }

  // OUTDOOR PATH (#5).
  if (roomName === "path") {
    makeClickable(topCenterDiv, goToTrees, "Continue along the overgrown path", "up");
    makeBackButton(goToStart, "Return to the Outside Building", false);
  }

  // TREES / COURTYARD.
  if (roomName === "trees") {
    makeClickable(topLeftDiv, goToChimney, "Go left toward the Chimney Courtyard", "left");
    makeClickable(topRightDiv, goToTileCorridor, "Go right into the Tiled Corridor", "right");
    makeBackButton(goToPath, "Return to the Overgrown Path", false);
  }

  // CHIMNEY COURTYARD.
  if (roomName === "chimney") {
    makeBackButton(goToTrees, "Return to Trees / Courtyard", false);
  }

  // TILED CORRIDOR.
  if (roomName === "tileCorridor") {
    makeClickable(topCenterDiv, goToClassroom, "Continue into the Yellow Classroom", "right");
    makeBackButton(goToTrees, "Return to Trees / Courtyard", false);
  }

  // YELLOW CLASSROOM -> GREEN STAIRWELL via its back button.
  if (roomName === "classroom") {
    makeBackButton(goToGreenStairs, "Go back into the Green Stairwell", false);
  }

  // GREEN STAIRWELL -> TILED CORRIDOR; back returns to Yellow Classroom.
  if (roomName === "greenStairs") {
    makeClickable(topCenterDiv, goToTileCorridor, "Continue into the Tiled Corridor", "left");
    makeBackButton(goToClassroom, "Return to the Yellow Classroom", false);
  }

  // Reuse lower-left/right areas for camera turning on BOTH PC and mobile.
  addCameraControls();
  calculatePanBounds(roomName);
  updateMinimap();
}

// ---------- ROOM NAVIGATION FUNCTIONS ----------
function goToStart() { showRoom("start"); }
function goToFoyer() { showRoom("foyer"); }
function goToDarkRoom() { showRoom("darkRoom"); }
function goToBrickDoor() { showRoom("brickDoor"); }
function goToStairsDown() { showRoom("stairsDown"); }
function goToLookOverRail() { showRoom("lookOverRail"); }
function goToPath() { showRoom("path"); }
function goToTrees() { showRoom("trees"); }
function goToChimney() { showRoom("chimney"); }
function goToTileCorridor() { showRoom("tileCorridor"); }
function goToClassroom() { showRoom("classroom"); }
function goToGreenStairs() { showRoom("greenStairs"); }

// Start at minimap node #6 (Outside Building / Start). The monster only advances after room changes.
function startExperience() {
  showRoom(INITIAL_ROOM);
  startMonsterMovement();
}

// Recalculate the photo position when the browser or device rotates/resizes.
window.addEventListener("resize", function () {
  calculatePanBounds(currentRoom);
});
