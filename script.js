console.log("Urban Explorer is ready!");

// ---------- THE ORIGINAL EIGHT DIVS ----------
var leftTopDiv = document.getElementById("leftTop");
var leftBottomDiv = document.getElementById("leftBottom");
var topLeftDiv = document.getElementById("topLeft");
var topCenterDiv = document.getElementById("topCenter");
var topRightDiv = document.getElementById("topRight");
var bottomDiv = document.getElementById("bottom");
var rightTopDiv = document.getElementById("rightTop");
var rightBottomDiv = document.getElementById("rightBottom");

var allDivs = [
  leftTopDiv, leftBottomDiv, topLeftDiv, topCenterDiv,
  topRightDiv, bottomDiv, rightTopDiv, rightBottomDiv
];

var mobileScreen = window.matchMedia("(max-width: 700px)");
var currentRoom = "start";
var stairsPreviousRoom = "foyer";

// ---------- ROOM DATA ----------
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
    name: "Main Foyer",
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

// ---------- ORIGINAL 10-NODE MINI-MAP POSITIONS ----------
// Photo views that show the same physical place share one map light:
// Main Foyer + Brick Doorway = node 3.
// Yellow Classroom + Green Stairwell = node 10.
// The positions below match the ten circles in images/minimap_layout.png.
var mapPositions = {
  lookOverRail: { x: 9.8, y: 12.7 },       // 1
  stairsDown: { x: 35.2, y: 12.7 },        // 2
  foyer: { x: 61.5, y: 13.7 },             // 3
  brickDoor: { x: 61.5, y: 13.7 },         // 3 (same light as Main Foyer)
  darkRoom: { x: 90.8, y: 12.7 },          // 4
  start: { x: 34.2, y: 52.7 },             // 5
  path: { x: 61.5, y: 52.7 },              // 6
  chimney: { x: 9.8, y: 85.0 },             // 7
  trees: { x: 34.2, y: 85.9 },             // 8
  tileCorridor: { x: 61.5, y: 85.9 },      // 9
  classroom: { x: 90.8, y: 85.9 },         // 10
  greenStairs: { x: 90.8, y: 85.9 }        // 10 (same light as Yellow Classroom)
};

// ---------- MINIMAP ELEMENTS ----------
var playerMapMarker = document.getElementById("playerMapMarker");
var monsterMapMarker = document.getElementById("monsterMapMarker");
var bloodAlert = document.getElementById("bloodAlert");
var monsterInRoom = document.getElementById("monsterInRoom");
var monsterPhoto = document.getElementById("monsterPhoto");

// The four silhouettes supplied by the user.
// A random one is shown whenever the monster enters the player's room.
var monsterPhotos = [
  "images/monster_1.png",
  "images/monster_2.png",
  "images/monster_3.png",
  "images/monster_4.png"
];

// ---------- MONSTER MOVEMENT GRAPH ----------
// An arrow on the room map is a one-way route.
// A plain line is represented in both directions.
var monsterRoutes = {
  lookOverRail: ["stairsDown"],
  stairsDown: ["lookOverRail", "brickDoor"],
  brickDoor: ["stairsDown"],
  darkRoom: ["brickDoor", "start"],
  foyer: ["darkRoom", "stairsDown", "start"],
  start: ["foyer", "path"],
  path: ["start", "trees"],
  chimney: ["trees"],
  trees: ["path", "chimney", "tileCorridor"],
  tileCorridor: ["trees", "classroom"],
  classroom: ["greenStairs"],
  greenStairs: ["tileCorridor"]
};

var monsterRoom = "chimney";
var previousMonsterRoom = null;
var monsterTimer = null;
var monsterStarted = false;
var monsterWasHere = false;

// ---------- MOBILE PHOTO PAN ----------
var panX = 0;
var panY = 0;
var maxPanX = 0;
var maxPanY = 0;
var panRequestId = 0;

// ---------- RESET ALL DIVS ----------
function resetDivs() {
  allDivs.forEach(function (div) {
    div.onclick = null;
    div.onkeydown = null;
    div.classList.remove(
      "clickable",
      "icon-turn",
      "icon-back",
      "mobile-look-control",
      "mobile-look-left",
      "mobile-look-right",
      "at-edge"
    );

    div.removeAttribute("role");
    div.removeAttribute("tabindex");
    div.removeAttribute("aria-label");
    div.removeAttribute("aria-disabled");
  });
}

// ---------- CLICKABLE INTERACTIONS ----------
// "go" uses Go Here. "turn" uses the turn-around artwork.
// "back" uses the original curved back-button artwork.
// These are click zones for the room, not a D-pad.
function makeClickable(div, action, label, type) {
  var actionType = type || "go";

  div.classList.add("clickable");
  if (actionType === "turn") div.classList.add("icon-turn");
  if (actionType === "back") div.classList.add("icon-back");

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

// ---------- MOBILE LOOK CONTROLS ----------
// Only left and right photo-panning controls appear on mobile.
// They never navigate to another room. The Go Here markers remain the exits.
function addMobileLookControls() {
  if (!mobileScreen.matches) return;

  leftBottomDiv.classList.add("mobile-look-control", "mobile-look-left");
  rightBottomDiv.classList.add("mobile-look-control", "mobile-look-right");

  makeClickable(leftBottomDiv, turnViewLeft, "Look left", "go");
  makeClickable(rightBottomDiv, turnViewRight, "Look right", "go");

  leftBottomDiv.classList.add("mobile-look-control", "mobile-look-left");
  rightBottomDiv.classList.add("mobile-look-control", "mobile-look-right");

  updatePanEdges();
}

function updatePanEdges() {
  if (!mobileScreen.matches) return;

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
  if (!mobileScreen.matches || maxPanX <= 0) return;

  var step = Math.max(65, Math.round(window.innerWidth * 0.28));
  setPan(panX + step, panY);
}

function turnViewRight() {
  if (!mobileScreen.matches || maxPanX <= 0) return;

  var step = Math.max(65, Math.round(window.innerWidth * 0.28));
  setPan(panX - step, panY);
}

function calculatePanBounds(roomName) {
  var requestId = ++panRequestId;

  panX = 0;
  panY = 0;
  maxPanX = 0;
  maxPanY = 0;

  document.body.style.setProperty("--pan-x", "0px");
  document.body.style.setProperty("--pan-y", "0px");

  if (!mobileScreen.matches) return;

  var photo = new Image();

  photo.onload = function () {
    if (requestId !== panRequestId ||
        roomName !== currentRoom ||
        !mobileScreen.matches) return;

    var viewportWidth = document.documentElement.clientWidth;
    var viewportHeight = document.documentElement.clientHeight;
    var scale = Math.max(
      viewportWidth / photo.naturalWidth,
      viewportHeight / photo.naturalHeight
    );

    var renderedWidth = photo.naturalWidth * scale;
    var renderedHeight = photo.naturalHeight * scale;

    maxPanX = Math.max(0, (renderedWidth - viewportWidth) / 2);
    maxPanY = Math.max(0, (renderedHeight - viewportHeight) / 2);

    setPan(0, 0);
  };

  photo.onerror = function () {
    console.error("Could not load room photo:", rooms[roomName].image);
  };

  photo.src = rooms[roomName].image;
}

// ---------- MINIMAP LIGHTS ----------
function setMarkerPosition(element, roomName) {
  var position = mapPositions[roomName] || mapPositions.start;
  element.style.left = position.x + "%";
  element.style.top = position.y + "%";
}

function updateMinimap() {
  setMarkerPosition(playerMapMarker, currentRoom);
  setMarkerPosition(monsterMapMarker, monsterRoom);

  // Separate photos can represent the same physical map location.
  // If the player and monster occupy the same minimap node, trigger the alert.
  var playerPosition = mapPositions[currentRoom];
  var monsterPosition = mapPositions[monsterRoom];
  var monsterIsHere = !!playerPosition && !!monsterPosition &&
    playerPosition.x === monsterPosition.x &&
    playerPosition.y === monsterPosition.y;

  bloodAlert.hidden = !monsterIsHere;
  monsterInRoom.hidden = !monsterIsHere;

  if (monsterIsHere && !monsterWasHere) {
    chooseMonsterPhoto();
  }

  monsterWasHere = monsterIsHere;
}

function chooseMonsterPhoto() {
  var lastPhoto = monsterPhoto.dataset.lastPhoto || "";
  var choices = monsterPhotos.filter(function (photo) {
    return photo !== lastPhoto;
  });

  var nextPhoto = choices[Math.floor(Math.random() * choices.length)];
  monsterPhoto.src = nextPhoto;
  monsterPhoto.dataset.lastPhoto = nextPhoto;
}

// ---------- RANDOM MONSTER MOVEMENT ----------
function moveMonster() {
  var possibleRooms = (monsterRoutes[monsterRoom] || []).filter(function (room) {
    return room !== previousMonsterRoom;
  });

  if (possibleRooms.length === 0) {
    possibleRooms = monsterRoutes[monsterRoom] || [];
  }

  if (possibleRooms.length > 0) {
    previousMonsterRoom = monsterRoom;
    monsterRoom = possibleRooms[Math.floor(Math.random() * possibleRooms.length)];
    updateMinimap();
  }

  scheduleMonsterMove();
}

function scheduleMonsterMove() {
  if (monsterTimer !== null) clearTimeout(monsterTimer);

  // Irregular movement: 8–16 seconds.
  var delay = 8000 + Math.floor(Math.random() * 8000);
  monsterTimer = setTimeout(moveMonster, delay);
}

function startMonsterMovement() {
  if (monsterStarted) return;

  monsterStarted = true;
  updateMinimap();
  scheduleMonsterMove();
}

// ---------- ROOM DISPLAY AND EXIT POSITIONS ----------
function showRoom(roomName) {
  if (!rooms[roomName]) {
    console.error("Room not found:", roomName);
    return;
  }

  resetDivs();

  currentRoom = roomName;
  document.body.className = rooms[roomName].className;

  // START: only the front door enters the building.
  // The lower button becomes a turn-around toward the outdoor path.
  if (roomName === "start") {
    makeClickable(topCenterDiv, goToFoyer, "Enter through the front door", "go");
    makeClickable(bottomDiv, goToPath, "Turn around toward the outdoor path", "turn");
  }

  // MAIN FOYER.
  if (roomName === "foyer") {
    makeClickable(topCenterDiv, goToDarkRoom, "Enter the dark room", "go");

    // On mobile, lower-left is reserved for camera panning,
    // so move the stairwell Go Here marker to the upper-left div.
    if (mobileScreen.matches) {
      makeClickable(topLeftDiv, function () {
        stairsPreviousRoom = "foyer";
        goToStairsDown();
      }, "Enter the red-railing stairwell", "go");
    } else {
      makeClickable(leftBottomDiv, function () {
        stairsPreviousRoom = "foyer";
        goToStairsDown();
      }, "Enter the red-railing stairwell", "go");
    }

    makeClickable(bottomDiv, goToStart, "Back to the outside building", "back");
  }

  // DARK ROOM.
  // The back button goes directly outside. A separate turn-around click
  // enters the Brick Doorway, so room entry is not controlled by a D-pad.
  if (roomName === "darkRoom") {
    makeClickable(bottomDiv, goToStart, "Back to the outside building", "back");
    makeClickable(topCenterDiv, goToBrickDoor, "Turn around into the Brick Doorway", "turn");
  }

  // BRICK DOORWAY: click near the rails to enter the stairwell.
  if (roomName === "brickDoor") {
    if (mobileScreen.matches) {
      makeClickable(topRightDiv, function () {
        stairsPreviousRoom = "brickDoor";
        goToStairsDown();
      }, "Click near the rails to enter the stairwell", "go");
    } else {
      makeClickable(rightBottomDiv, function () {
        stairsPreviousRoom = "brickDoor";
        goToStairsDown();
      }, "Click near the rails to enter the stairwell", "go");
    }
  }

  // RED-RAILING STAIRWELL.
  if (roomName === "stairsDown") {
    makeClickable(topCenterDiv, goToLookOverRail, "Look over the railing", "go");
    makeClickable(topRightDiv, goToBrickDoor, "Turn around toward the Brick Doorway", "turn");
  }

  // LOOK OVER RAIL / BOILER VIEW.
  if (roomName === "lookOverRail") {
    makeClickable(bottomDiv, goToStairsDown, "Return to the red-railing stairwell", "back");
  }

  // OUTDOOR PATH.
  if (roomName === "path") {
    makeClickable(topCenterDiv, goToTrees, "Continue along the overgrown path", "go");
    makeClickable(bottomDiv, goToStart, "Turn around toward the outside building", "turn");
  }

  // TREES / COURTYARD.
  if (roomName === "trees") {
    makeClickable(topCenterDiv, goToChimney, "Go toward the chimney courtyard", "go");
    makeClickable(topRightDiv, goToTileCorridor, "Enter the tiled corridor", "go");
    makeClickable(bottomDiv, goToPath, "Return along the overgrown path", "back");
  }

  // CHIMNEY COURTYARD.
  if (roomName === "chimney") {
    makeClickable(bottomDiv, goToTrees, "Return to the trees and courtyard", "back");
  }

  // TILED CORRIDOR.
  if (roomName === "tileCorridor") {
    makeClickable(topCenterDiv, goToClassroom, "Continue into the yellow classroom", "go");
    makeClickable(bottomDiv, goToTrees, "Return to the trees and courtyard", "back");
  }

  // YELLOW CLASSROOM -> GREEN STAIRWELL.
  if (roomName === "classroom") {
    makeClickable(bottomDiv, goToGreenStairs, "Back into the green stairwell", "back");
  }

  // GREEN STAIRWELL -> TILED CORRIDOR.
  if (roomName === "greenStairs") {
    makeClickable(topCenterDiv, goToTileCorridor, "Continue into the tiled corridor", "go");
  }

  // Add only the two horizontal camera-look controls on small screens.
  addMobileLookControls();

  calculatePanBounds(roomName);
  updateMinimap();
}

// ---------- ROOM NAVIGATION ----------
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

// Re-render exit positions if the window crosses the mobile breakpoint.
mobileScreen.addEventListener("change", function () {
  showRoom(currentRoom);
});

window.addEventListener("resize", function () {
  calculatePanBounds(currentRoom);
});

// Initial state.
function goToStart() {
  showRoom("start");
  startMonsterMovement();
}
