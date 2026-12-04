console.log("JavaScript is linked and ready to go!");

// ---------- THE EIGHT ORIGINAL CLICKABLE DIVS ----------
const roomDivs = {
  leftTop: document.getElementById("leftTop"),
  leftBottom: document.getElementById("leftBottom"),
  topLeft: document.getElementById("topLeft"),
  topCenter: document.getElementById("topCenter"),
  topRight: document.getElementById("topRight"),
  bottom: document.getElementById("bottom"),
  rightTop: document.getElementById("rightTop"),
  rightBottom: document.getElementById("rightBottom")
};

// Only rooms with photographs supplied for this project are included here.
// Each exit uses one of the eight original div areas.
const rooms = {
  start: {
    className: "startRoom",
    exits: [
      { div: "topCenter", to: "foyer", label: "Enter the front doorway" },
      { div: "leftTop", to: "brickDoor", label: "Go to the side doorway" },
      { div: "bottom", to: "path", label: "Follow the path beside the building" }
    ]
  },

  foyer: {
    className: "foyerRoom",
    exits: [
      { div: "topCenter", to: "darkRoom", label: "Go through the open doorway" },
      { div: "leftBottom", to: "stairsDown", label: "Go down the stairs" }
    ]
  },

  darkRoom: {
    className: "darkRoom",
    exits: []
  },

  stairsDown: {
    className: "stairsDownRoom",
    exits: []
  },

  brickDoor: {
    className: "brickDoorRoom",
    exits: [
      { div: "rightBottom", to: "stairsDown", label: "Go through the doorway toward the stairs" }
    ]
  },

  path: {
    className: "pathRoom",
    exits: [
      { div: "topCenter", to: "trees", label: "Continue along the path" }
    ]
  },

  trees: {
    className: "treesRoom",
    exits: [
      { div: "topCenter", to: "chimney", label: "Go toward the chimney" },
      { div: "topRight", to: "tileCorridor", label: "Enter the tiled corridor" }
    ]
  },

  chimney: {
    className: "chimneyRoom",
    exits: []
  },

  tileCorridor: {
    className: "tileCorridorRoom",
    exits: [
      { div: "topCenter", to: "classroom", label: "Go through the doorway to the classroom" }
    ]
  },

  classroom: {
    className: "classroomRoom",
    exits: []
  }
};

let currentRoom = "start";
const roomHistory = [];

// Turn all eight divs off before setting up the next room.
function resetDivs() {
  Object.values(roomDivs).forEach(function (div) {
    div.onclick = null;
    div.onkeydown = null;
    div.classList.remove("clickable");
    div.removeAttribute("role");
    div.removeAttribute("tabindex");
    div.removeAttribute("aria-label");
  });
}

// Add the Go Here? or Back artwork and click action to a div.
function makeClickable(divId, action, label) {
  const div = roomDivs[divId];
  if (!div) return;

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

// Display one room and activate only the exits available in that room.
function showRoom(roomName) {
  const room = rooms[roomName];
  if (!room) {
    console.error("Room not found:", roomName);
    return;
  }

  resetDivs();
  currentRoom = roomName;
  document.body.className = room.className;

  room.exits.forEach(function (exit) {
    makeClickable(exit.div, function () {
      goToRoom(exit.to);
    }, exit.label);
  });

  // The bottom area is the Back button in every room except the start.
  if (roomName !== "start" && roomHistory.length > 0) {
    makeClickable("bottom", goBack, "Go back to the previous room");
  }
}

// Move to another room and remember the room you came from.
function goToRoom(roomName) {
  if (!rooms[roomName]) return;
  roomHistory.push(currentRoom);
  showRoom(roomName);
}

// Return to the previous room.
function goBack() {
  if (roomHistory.length === 0) return;
  const previousRoom = roomHistory.pop();
  showRoom(previousRoom);
}

// Start the explorer at the outside photograph.
function goToStart() {
  roomHistory.length = 0;
  showRoom("start");
}
