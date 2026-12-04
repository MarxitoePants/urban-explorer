console.log("JavaScript is linked and ready to go!");

// ---------- THE EIGHT ORIGINAL CLICKABLE DIVS ----------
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

// Mobile mode only turns on at 700px wide or narrower.
var mobileScreen = window.matchMedia("(max-width: 700px)");

// Camera position and the furthest it is allowed to move.
var panOffset = 0;
var maxPanOffset = 0;
var panLoadNumber = 0;
var currentRoom = "start";
var stairsPreviousRoom = "foyer";

// ---------- ROOM INFORMATION ----------
// image is also used by JavaScript to calculate the photo's real edges.
var rooms = {
  start: {
    className: "startRoom",
    image: "images/Screenshot_2026-11-09_181003.png"
  },
  foyer: {
    className: "foyerRoom",
    image: "images/Screenshot_2026-11-09_181035.png"
  },
  darkRoom: {
    className: "darkRoom",
    image: "images/Screenshot_2026-11-09_181055.png"
  },
  stairsDown: {
    className: "stairsDownRoom",
    image: "images/Screenshot_2026-11-09_181127.png"
  },
  brickDoor: {
    className: "brickDoorRoom",
    image: "images/Screenshot_2026-11-09_181313.png"
  },
  path: {
    className: "pathRoom",
    image: "images/Screenshot_2026-11-09_181407.png"
  },
  trees: {
    className: "treesRoom",
    image: "images/Screenshot_2026-11-09_181511.png"
  },
  chimney: {
    className: "chimneyRoom",
    image: "images/Screenshot_2026-11-09_181527.png"
  },
  tileCorridor: {
    className: "tileCorridorRoom",
    image: "images/Screenshot_2026-11-09_181643.png"
  },
  classroom: {
    className: "classroomRoom",
    image: "images/Screenshot_2026-11-09_181733.png"
  },
  greenStairs: {
    className: "greenStairsRoom",
    image: "images/Screenshot_2026-11-09_182018.png"
  }
};

// ---------- RESET ALL DIVS ----------
function resetDivs() {
  allDivs.forEach(function (div) {
    div.onclick = null;
    div.onkeydown = null;
    div.classList.remove("clickable", "mobile-turn-control", "mobile-turn-left", "mobile-turn-right", "at-edge");
    div.removeAttribute("role");
    div.removeAttribute("tabindex");
    div.removeAttribute("aria-label");
    div.removeAttribute("aria-disabled");
  });
}

// ---------- MAKE A DIV CLICKABLE ----------
function makeClickable(div, action, label) {
  div.classList.add("clickable");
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

// ---------- MOBILE TURN CONTROLS ----------
function updateTurnControlEdges() {
  if (!mobileScreen.matches) return;

  // Left control reaches the left edge of the photo.
  var leftAtEdge = panOffset >= maxPanOffset - 1;
  // Right control reaches the right edge of the photo.
  var rightAtEdge = panOffset <= -maxPanOffset + 1;

  leftBottomDiv.classList.toggle("at-edge", leftAtEdge || maxPanOffset === 0);
  rightBottomDiv.classList.toggle("at-edge", rightAtEdge || maxPanOffset === 0);

  leftBottomDiv.setAttribute("aria-disabled", String(leftAtEdge || maxPanOffset === 0));
  rightBottomDiv.setAttribute("aria-disabled", String(rightAtEdge || maxPanOffset === 0));
}

function setPanOffset(value) {
  panOffset = Math.max(-maxPanOffset, Math.min(maxPanOffset, value));
  document.body.style.setProperty("--pan-offset", panOffset + "px");
  updateTurnControlEdges();
}

function turnViewLeft() {
  if (!mobileScreen.matches || maxPanOffset <= 0) return;

  // Moving the image right reveals the left side of the photograph.
  var step = Math.max(70, Math.round(document.documentElement.clientWidth * 0.28));
  setPanOffset(panOffset + step);
}

function turnViewRight() {
  if (!mobileScreen.matches || maxPanOffset <= 0) return;

  // Moving the image left reveals the right side of the photograph.
  var step = Math.max(70, Math.round(document.documentElement.clientWidth * 0.28));
  setPanOffset(panOffset - step);
}

function addMobileTurnControls() {
  if (!mobileScreen.matches) return;

  leftBottomDiv.classList.add("mobile-turn-control", "mobile-turn-left");
  rightBottomDiv.classList.add("mobile-turn-control", "mobile-turn-right");

  makeClickable(leftBottomDiv, turnViewLeft, "Turn view left");
  makeClickable(rightBottomDiv, turnViewRight, "Turn view right");

  updateTurnControlEdges();
}

// Calculate the visible photo size using its actual dimensions.
// This makes the pan stop exactly at the left and right photo edges.
function calculatePanBounds(roomName) {
  var requestNumber = ++panLoadNumber;
  panOffset = 0;
  maxPanOffset = 0;
  document.body.style.setProperty("--pan-offset", "0px");

  if (!mobileScreen.matches) return;

  var photo = new Image();
  photo.onload = function () {
    // Ignore an older image if the user changed rooms while it loaded.
    if (requestNumber !== panLoadNumber || roomName !== currentRoom || !mobileScreen.matches) {
      return;
    }

    var viewportWidth = document.documentElement.clientWidth;
    var viewportHeight = document.documentElement.clientHeight;

    // CSS background-size is cover, so use the same scale calculation.
    var scale = Math.max(
      viewportWidth / photo.naturalWidth,
      viewportHeight / photo.naturalHeight
    );

    var displayedPhotoWidth = photo.naturalWidth * scale;
    maxPanOffset = Math.max(0, (displayedPhotoWidth - viewportWidth) / 2);

    setPanOffset(0);
  };

  photo.onerror = function () {
    console.error("Could not load room image:", rooms[roomName].image);
  };

  photo.src = rooms[roomName].image;
}

// ---------- STARTING ROOM ----------
function goToStart() {
  showRoom("start");
}

// ---------- MAIN ROOM DISPLAY ----------
function showRoom(roomName) {
  var room = rooms[roomName];
  if (!room) return;

  resetDivs();
  currentRoom = roomName;
  document.body.className = room.className;

  // On desktop, keep the original clickable layout.
  // On mobile, use the upper divs for exits when a lower corner is a turn control.
  if (roomName === "start") {
    makeClickable(topCenterDiv, goToFoyer, "Enter through the front door");
    makeClickable(bottomDiv, goToPath, "Follow the path beside the building");
  }

  if (roomName === "foyer") {
    makeClickable(topCenterDiv, goToDarkRoom, "Go through the open doorway");

    if (mobileScreen.matches) {
      makeClickable(topLeftDiv, function () {
        stairsPreviousRoom = "foyer";
        goToStairsDown();
      }, "Go toward the stairwell");
    } else {
      makeClickable(leftBottomDiv, function () {
        stairsPreviousRoom = "foyer";
        goToStairsDown();
      }, "Go toward the stairwell");
    }

    makeClickable(bottomDiv, goToStart, "Return outside");
  }

  if (roomName === "darkRoom") {
    makeClickable(leftTopDiv, goToFoyer, "Return through the doorway to the foyer");
    makeClickable(bottomDiv, goToBrickDoor, "Turn around to face the brick doorway");
  }

  if (roomName === "brickDoor") {
    makeClickable(bottomDiv, goToDarkRoom, "Turn back toward the dark room");

    if (mobileScreen.matches) {
      makeClickable(topRightDiv, function () {
        stairsPreviousRoom = "brickDoor";
        goToStairsDown();
      }, "Continue toward the stairwell");
    } else {
      makeClickable(rightBottomDiv, function () {
        stairsPreviousRoom = "brickDoor";
        goToStairsDown();
      }, "Continue toward the stairwell");
    }
  }

  if (roomName === "stairsDown") {
    makeClickable(bottomDiv, function () {
      if (stairsPreviousRoom === "brickDoor") {
        goToBrickDoor();
      } else {
        goToFoyer();
      }
    }, "Return to the room you came from");
  }

  if (roomName === "path") {
    makeClickable(topCenterDiv, goToTrees, "Continue along the overgrown path");
    makeClickable(bottomDiv, goToStart, "Return to the starting area");
  }

  if (roomName === "trees") {
    makeClickable(topCenterDiv, goToChimney, "Go toward the chimney");
    makeClickable(topRightDiv, goToTileCorridor, "Enter the tiled corridor");
    makeClickable(bottomDiv, goToPath, "Return to the path");
  }

  if (roomName === "chimney") {
    makeClickable(bottomDiv, goToTrees, "Return to the trees and courtyard");
  }

  if (roomName === "tileCorridor") {
    makeClickable(topCenterDiv, goToClassroom, "Go through the doorway to the classroom");
    makeClickable(bottomDiv, goToTrees, "Return to the trees and courtyard");
  }

  if (roomName === "classroom") {
    // The curved back button leads from the Yellow Classroom to Green Stairwell.
    makeClickable(
      bottomDiv,
      goToGreenStairs,
      "Go back to the green stairwell"
    );
  }

  if (roomName === "greenStairs") {
    // Continue through the upper doorway to the tiled corridor.
    makeClickable(
      topCenterDiv,
      goToTileCorridor,
      "Continue to the tiled corridor"
    );

    // The curved back button returns to the Yellow Classroom.
    makeClickable(
      bottomDiv,
      goToClassroom,
      "Go back to the yellow classroom"
    );
  }

  // The bottom-left and bottom-right divs become camera controls on mobile only.
  // On desktop they remain available for the room exits above.
  addMobileTurnControls();
  calculatePanBounds(roomName);
}

// ---------- ROOM NAVIGATION FUNCTIONS ----------
function goToFoyer() {
  showRoom("foyer");
}

function goToDarkRoom() {
  showRoom("darkRoom");
}

function goToBrickDoor() {
  showRoom("brickDoor");
}

function goToStairsDown() {
  showRoom("stairsDown");
}

function goToPath() {
  showRoom("path");
}

function goToTrees() {
  showRoom("trees");
}

function goToChimney() {
  showRoom("chimney");
}

function goToTileCorridor() {
  showRoom("tileCorridor");
}

function goToClassroom() {
  showRoom("classroom");
}

function goToGreenStairs() {
  showRoom("greenStairs");
}

// Rebuild the current room's interactions if the screen crosses the mobile breakpoint.
mobileScreen.addEventListener("change", function () {
  showRoom(currentRoom);
});

// Recalculate the photo edges after the phone rotates or the browser resizes.
window.addEventListener("resize", function () {
  calculatePanBounds(currentRoom);
});
