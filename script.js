console.log("Urban Explorer is ready!");

// ---------- TEACHER'S ORIGINAL EIGHT DIVS ----------
var leftTopDiv = document.getElementById("leftTop");
var leftBottomDiv = document.getElementById("leftBottom");
var topLeftDiv = document.getElementById("topLeft");
var topCenterDiv = document.getElementById("topCenter");
var topRightDiv = document.getElementById("topRight");
var bottomDiv = document.getElementById("bottom");
var rightTopDiv = document.getElementById("rightTop");
var rightBottomDiv = document.getElementById("rightBottom");

var roomView = document.getElementById("roomView");

var allDivs = [
  leftTopDiv, leftBottomDiv, topLeftDiv, topCenterDiv,
  topRightDiv, bottomDiv, rightTopDiv, rightBottomDiv
];

// The starting location is minimap node #6: Outside Building.
var INITIAL_ROOM = "start";
var currentRoom = INITIAL_ROOM;
var monsterStarted = false;

// ---------- THE TEN ACTUAL ROOMS ----------
// Brick Doorway and Green Stairwell have been removed as rooms.
var rooms = {
  lookOverRail: {
    name: "Look Over the Rail",
    className: "lookOverRailRoom",
    image: "images/Screenshot_2026-11-09_181206.png"
  },
  stairsDown: {
    name: "Red-Railing Stairwell",
    className: "stairsDownRoom",
    image: "images/Screenshot_2026-11-09_181127.png"
  },
  foyer: {
    name: "Main Entrance Foyer",
    className: "foyerRoom",
    image: "images/Screenshot_2026-11-09_181035.png"
  },
  darkRoom: {
    name: "Dark Room",
    className: "darkRoom",
    image: "images/Screenshot_2026-11-09_181055.png"
  },
  path: {
    name: "Overgrown Path",
    className: "pathRoom",
    image: "images/Screenshot_2026-11-09_181407.png"
  },
  start: {
    name: "Outside Building",
    className: "startRoom",
    image: "images/Screenshot_2026-11-09_181003.png"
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
  classroom: {
    name: "Yellow Classroom",
    className: "classroomRoom",
    image: "images/Screenshot_2026-11-09_181733.png"
  }
};

// ---------- ORIGINAL TEN-NODE MINIMAP POSITIONS ----------
// Positions follow the hand-drawn map: four top, two middle, four bottom.
var mapPositions = {
  lookOverRail: { x: 9.8, y: 12.7 },
  stairsDown:   { x: 35.2, y: 12.7 },
  foyer:        { x: 61.5, y: 13.7 },
  darkRoom:     { x: 90.8, y: 12.7 },
  path:         { x: 34.2, y: 52.7 },
  start:        { x: 61.5, y: 52.7 },
  chimney:      { x: 9.8, y: 85.0 },
  trees:        { x: 34.2, y: 85.9 },
  tileCorridor: { x: 61.5, y: 85.9 },
  classroom:    { x: 90.8, y: 85.9 }
};

// ---------- MINIMAP ELEMENTS ----------
var playerMapMarker = document.getElementById("playerMapMarker");
var monsterMapMarker = document.getElementById("monsterMapMarker");
var bloodAlert = document.getElementById("bloodAlert");

// White backgrounds/fringes were removed from these supplied cutouts.
// Each monster is composited INTO the room background with canvas, never in a div.
var monsterPhotos = [
  "images/monster_1.png",
  "images/monster_2.png",
  "images/monster_3.png",
  "images/monster_4.png"
];

// Monster routes match the revised ten-room map. No removed rooms appear here.
var monsterRoutes = {
  lookOverRail: ["stairsDown"],
  stairsDown: ["lookOverRail", "foyer"],
  foyer: ["stairsDown", "darkRoom", "start"],
  darkRoom: ["foyer"],
  start: ["foyer", "path"],
  path: ["start", "trees"],
  chimney: ["trees"],
  trees: ["path", "chimney", "tileCorridor"],
  tileCorridor: ["trees", "classroom"],
  classroom: ["tileCorridor"]
};

// Monster starts in a valid room; it only moves after the player changes rooms.
var monsterRoom = "chimney";
var previousMonsterRoom = null;
var currentMonsterPhoto = "";
var previousMonsterPhotoRoom = null;
var backgroundRenderId = 0;

// ---------- CAMERA PAN ----------
var panX = 0;
var panY = 0;
var maxPanX = 0;
var maxPanY = 0;
var panRequestId = 0;
var PHOTO_ZOOM = 1.08;

// Monster placement is blended into the photograph, away from common exit hotspots.
var monsterPlacements = {
  lookOverRail: { x: 0.72, bottom: 0.78, height: 0.34 },
  stairsDown:   { x: 0.78, bottom: 0.82, height: 0.34 },
  darkRoom:     { x: 0.76, bottom: 0.80, height: 0.37 },
  foyer:        { x: 0.78, bottom: 0.82, height: 0.36 },
  start:        { x: 0.78, bottom: 0.80, height: 0.36 },
  path:         { x: 0.72, bottom: 0.82, height: 0.35 },
  chimney:      { x: 0.76, bottom: 0.82, height: 0.36 },
  trees:        { x: 0.78, bottom: 0.82, height: 0.36 },
  tileCorridor: { x: 0.78, bottom: 0.82, height: 0.35 },
  classroom:    { x: 0.76, bottom: 0.82, height: 0.35 }
};

// ---------- IMAGE LOADING + BACKGROUND COMPOSITING ----------
function loadImage(src) {
  return new Promise(function (resolve, reject) {
    var image = new Image();
    image.onload = function () { resolve(image); };
    image.onerror = function () { reject(new Error("Could not load " + src)); };
    image.src = src;
  });
}

function chooseMonsterPhoto() {
  var choices = monsterPhotos.filter(function (photo) {
    return photo !== currentMonsterPhoto;
  });
  if (!choices.length) choices = monsterPhotos.slice();
  currentMonsterPhoto = choices[Math.floor(Math.random() * choices.length)];
}

async function composeRoomBackground(roomName) {
  var renderId = ++backgroundRenderId;
  var room = rooms[roomName];
  if (!room) return;

  var monsterIsHere = roomName === monsterRoom;
  if (monsterIsHere && (!currentMonsterPhoto || previousMonsterPhotoRoom !== monsterRoom)) {
    chooseMonsterPhoto();
    previousMonsterPhotoRoom = monsterRoom;
  }

  try {
    var roomImage = await loadImage(room.image);
    var canvas = document.createElement("canvas");
    canvas.width = roomImage.naturalWidth;
    canvas.height = roomImage.naturalHeight;

    var context = canvas.getContext("2d");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(roomImage, 0, 0, canvas.width, canvas.height);

    // The monster is baked into the room-photo background; no monster div is used.
    if (monsterIsHere) {
      var monsterImage = await loadImage(currentMonsterPhoto);
      var placement = monsterPlacements[roomName] || { x: 0.76, bottom: 0.82, height: 0.36 };
      var targetHeight = canvas.height * placement.height;
      var aspect = monsterImage.naturalWidth / monsterImage.naturalHeight;
      var targetWidth = targetHeight * aspect;
      var drawX = canvas.width * placement.x - targetWidth / 2;
      var drawY = canvas.height * placement.bottom - targetHeight;
      context.drawImage(monsterImage, drawX, drawY, targetWidth, targetHeight);
    }

    if (renderId !== backgroundRenderId || roomName !== currentRoom) return;
    roomView.style.setProperty(
      "--room-image",
      'url("' + canvas.toDataURL("image/png") + '")'
    );
  } catch (error) {
    console.error("Room background composition failed:", error);
    roomView.style.setProperty("--room-image", 'url("' + room.image + '")');
  }
}

// ---------- DIV RESET ----------
function resetDivs() {
  allDivs.forEach(function (div) {
    div.onclick = null;
    div.onkeydown = null;
    div.classList.remove(
      "clickable", "icon-up", "icon-down", "icon-left", "icon-right",
      "icon-back", "icon-turn", "camera-control", "camera-left", "camera-right", "at-edge"
    );
    div.removeAttribute("role");
    div.removeAttribute("tabindex");
    div.removeAttribute("aria-label");
    div.removeAttribute("aria-disabled");
  });
}

// ---------- CLICKABLE ROOM ACTIONS ----------
function makeClickable(div, action, label, iconType) {
  div.classList.add("clickable", "icon-" + iconType);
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

// The bottom Back/Turn Around control always uses the same supplied curved PNG.
// Only its destination changes from room to room.
function makeBackButton(action, label, isTurnAround) {
  makeClickable(bottomDiv, action, label, isTurnAround ? "turn" : "back");
}

// ---------- LEFT / RIGHT CAMERA CONTROLS: PC AND MOBILE ----------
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
  roomView.style.setProperty("--pan-x", panX + "px");
  roomView.style.setProperty("--pan-y", panY + "px");
  updatePanEdges();
}

function turnViewLeft() {
  if (maxPanX <= 0) return;
  var visibleWidth = Math.max(1, roomView.clientWidth);
  setPan(panX + Math.max(70, Math.round(visibleWidth * 0.28)), panY);
}

function turnViewRight() {
  if (maxPanX <= 0) return;
  var visibleWidth = Math.max(1, roomView.clientWidth);
  setPan(panX - Math.max(70, Math.round(visibleWidth * 0.28)), panY);
}

function makeCameraControl(div, action, label, directionClass) {
  // Use a dedicated camera class so room-entry arrow artwork cannot appear here.
  // The CSS pseudo-element displays the curved back-button PNG rotated sideways.
  div.classList.add("clickable", "camera-control", directionClass);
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

function addCameraControls() {
  // Side controls only pan the photograph; they never navigate to another room.
  // Both controls use the original curved back-button artwork, turned sideways.
  makeCameraControl(leftBottomDiv, turnViewLeft, "Turn view left", "camera-left");
  makeCameraControl(rightBottomDiv, turnViewRight, "Turn view right", "camera-right");
  updatePanEdges();
}

function calculatePanBounds(roomName) {
  var requestId = ++panRequestId;
  panX = 0;
  panY = 0;
  maxPanX = 0;
  maxPanY = 0;
  roomView.style.setProperty("--pan-x", "0px");
  roomView.style.setProperty("--pan-y", "0px");

  var photo = new Image();
  photo.onload = function () {
    if (requestId !== panRequestId || roomName !== currentRoom) return;

    var viewportWidth = Math.max(1, roomView.clientWidth);
    var viewportHeight = Math.max(1, roomView.clientHeight);
    var scale = Math.max(
      viewportWidth / photo.naturalWidth,
      viewportHeight / photo.naturalHeight
    ) * PHOTO_ZOOM;

    var renderedWidth = photo.naturalWidth * scale;
    var renderedHeight = photo.naturalHeight * scale;
    maxPanX = Math.max(0, (renderedWidth - viewportWidth) / 2);
    maxPanY = Math.max(0, (renderedHeight - viewportHeight) / 2);

    roomView.style.setProperty("--room-size", renderedWidth + "px " + renderedHeight + "px");
    setPan(0, 0);
  };
  photo.onerror = function () {
    console.error("Could not load room photo:", rooms[roomName].image);
  };
  photo.src = rooms[roomName].image;
}

// ---------- MINIMAP + SAME-ROOM BLOOD INDICATOR ----------
function setMarkerPosition(element, roomName) {
  var position = mapPositions[roomName];
  if (!position) return;
  element.style.left = position.x + "%";
  element.style.top = position.y + "%";
  element.style.transform = "translate(-50%, -50%)";
}

function updateMinimap() {
  // The red light is the monster's ordinary location marker.
  // The blood swirl is NEVER used as the monster's location marker.
  // It replaces both lights only when the player and monster share the
  // exact same room ID (not merely a nearby/shared minimap position).
  var monsterIsInExactSameRoom = currentRoom === monsterRoom;

  if (monsterIsInExactSameRoom) {
    setMarkerPosition(bloodAlert, currentRoom);
    playerMapMarker.hidden = true;
    monsterMapMarker.hidden = true;
    bloodAlert.hidden = false;
  } else {
    setMarkerPosition(playerMapMarker, currentRoom);
    setMarkerPosition(monsterMapMarker, monsterRoom);
    playerMapMarker.hidden = false;
    monsterMapMarker.hidden = false;
    bloodAlert.hidden = true;
  }
}

// ---------- MONSTER TELEPORTS ONLY WHEN THE PLAYER ENTERS ANOTHER ROOM ----------
// The monster does not chase the player, flee from the player, or walk along
// connected routes. Every time the player changes rooms, it teleports to a
// randomly selected different minimap room. Camera panning and waiting do
// not call this function, so they never move the monster.
function teleportMonsterRandomly() {
  var allRoomNames = Object.keys(rooms);
  var possibleRooms = allRoomNames.filter(function (room) {
    return room !== monsterRoom;
  });

  if (!possibleRooms.length) return;

  previousMonsterRoom = monsterRoom;
  monsterRoom = possibleRooms[Math.floor(Math.random() * possibleRooms.length)];

  // Pick a fresh supplied monster cutout if the teleport lands in the
  // player's room, so the room background is recomposited for that encounter.
  currentMonsterPhoto = "";
  previousMonsterPhotoRoom = null;
}

// ---------- SHOW ROOM + NAVIGATION HOTSPOTS ----------
function showRoom(roomName) {
  if (!rooms[roomName]) {
    console.error("Room not found:", roomName);
    return;
  }

  resetDivs();
  var playerChangedRooms = roomName !== currentRoom;
  currentRoom = roomName;

  // Teleport once for every actual room change. Re-renders, waiting, and
  // camera turns do not move the monster.
  if (monsterStarted && playerChangedRooms) teleportMonsterRandomly();

  document.body.className = rooms[roomName].className;
  // Immediately switch to this room's own photo while its optional monster
  // composite is prepared, so a previous room image cannot linger on screen.
  roomView.style.setProperty("--room-image", 'url("' + rooms[roomName].image + '")');
  roomView.style.setProperty("--room-size", "cover");
  roomView.style.setProperty("--pan-x", "0px");
  roomView.style.setProperty("--pan-y", "0px");

  // #6 — OUTSIDE BUILDING. Put the entry arrow directly over the centered front door.
  // topCenterDiv is the middle hotspot; topLeftDiv was incorrectly placing it over the wall/window.
  if (roomName === "start") {
    makeClickable(topCenterDiv, goToFoyer, "Enter through the front door", "up");
    makeBackButton(goToPath, "Turn around toward the Overgrown Path", true);
  }

  // MAIN ENTRANCE FOYER. Both visible doorways use UP arrows.
  if (roomName === "foyer") {
    makeClickable(topLeftDiv, goToStairsDown, "Enter the red-railing stairwell", "up");
    makeClickable(topCenterDiv, goToDarkRoom, "Enter the dark room through the doorway", "up");
    makeBackButton(goToStart, "Return outside", false);
  }

  if (roomName === "darkRoom") {
    makeBackButton(goToFoyer, "Turn back through the doorway to the foyer", false);
  }

  if (roomName === "stairsDown") {
    makeClickable(topCenterDiv, goToLookOverRail, "Go through the opening to look over the rail", "up");
    makeBackButton(goToFoyer, "Return to the Main Entrance Foyer", false);
  }

  if (roomName === "lookOverRail") {
    makeBackButton(goToStairsDown, "Return to the red-railing stairwell", false);
  }

  if (roomName === "path") {
    makeClickable(topCenterDiv, goToTrees, "Continue along the path", "up");
    makeBackButton(goToStart, "Turn around to return to Outside Building", true);
  }

  if (roomName === "trees") {
    makeClickable(topLeftDiv, goToChimney, "Go left toward the Chimney Courtyard", "left");
    makeClickable(topRightDiv, goToTileCorridor, "Enter the Tiled Corridor doorway", "up");
    makeBackButton(goToPath, "Return to the Overgrown Path", false);
  }

  if (roomName === "chimney") {
    makeBackButton(goToTrees, "Return to Trees / Courtyard", false);
  }

  if (roomName === "tileCorridor") {
    makeClickable(topCenterDiv, goToClassroom, "Enter the Yellow Classroom doorway", "up");
    makeBackButton(goToTrees, "Return to Trees / Courtyard", false);
  }

  if (roomName === "classroom") {
    makeBackButton(goToTileCorridor, "Return to the Tiled Corridor", false);
  }

  // Camera controls appear on PC and mobile, with transparent click areas.
  addCameraControls();
  calculatePanBounds(roomName);
  updateMinimap();
  composeRoomBackground(roomName);
}

// ---------- ROOM NAVIGATION ----------
function goToStart() { showRoom("start"); }
function goToFoyer() { showRoom("foyer"); }
function goToDarkRoom() { showRoom("darkRoom"); }
function goToStairsDown() { showRoom("stairsDown"); }
function goToLookOverRail() { showRoom("lookOverRail"); }
function goToPath() { showRoom("path"); }
function goToTrees() { showRoom("trees"); }
function goToChimney() { showRoom("chimney"); }
function goToTileCorridor() { showRoom("tileCorridor"); }
function goToClassroom() { showRoom("classroom"); }

function startExperience() {
  currentRoom = INITIAL_ROOM;
  showRoom(INITIAL_ROOM);
  monsterStarted = true;
  updateMinimap();
  composeRoomBackground(currentRoom);
}

window.addEventListener("resize", function () {
  calculatePanBounds(currentRoom);
});
