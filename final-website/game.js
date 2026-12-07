const ROOM_IMAGE = "assets/background.png";
const PLAYER_IMAGE = "assets/spriteforproject.png";
const ITEM_IMAGE = "assets/item.png";

const PLAYER_SIZE = 24;
const ITEM_SIZE = 20;
const SPEED = 2;

const PLAYER_START = { x: 30, y: 110 };

/**
 * where the item is placed for each loop
 */
const ITEM_SPOTS = [
    { x: 260, y: 100 },
    { x: 260, y: 30 },
    { x: 40, y: 200 },
    { x: 250, y: 190 }
];

/**
 * the walls 
 */
const WALLS = [];

/**
 * for the loops
 * loop 4 goes to the end page
 */
function pageAfterGame(loop) {
    if (loop < 4) {
        return "terms-" + (loop + 1) + ".html";
    }
    return "end.html";
}


/**
 * setup 
 */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const statusText = document.getElementById("status");

/**
 * to know which loop we are in
 */
const loop = Math.min(4, Math.max(1, parseInt(new URLSearchParams(location.search).get("loop"), 10) || 1));
const nextPage = pageAfterGame(loop);

function loadImage(src) {
    const img = new Image();
    img.ready = false;
    img.onload = function () { img.ready = true; };
    img.src = src;
    return img;
}

const roomImg = loadImage(ROOM_IMAGE);
const playerImg = loadImage(PLAYER_IMAGE);
const itemImg = loadImage(ITEM_IMAGE);

const player = { x: PLAYER_START.x, y: PLAYER_START.y };
const item = { x: ITEM_SPOTS[loop - 1].x, y: ITEM_SPOTS[loop - 1].y };
let claimed = false;


/**
 * the basic controls
 */
const keys = { up: false, down: false, left: false, right: false };

const KEY_MAP = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
};

document.addEventListener("keydown", function (e) {
    const dir = KEY_MAP[e.key];
    if (dir) {
        /**
         * to stop scrolling on the screen
         */
        e.preventDefault();
        keys[dir] = true;
    }
});

document.addEventListener("keyup", function (e) {
    const dir = KEY_MAP[e.key];
    if (dir) {
        keys[dir] = false;
    }
});

/**
 * for making the buttons look held on the screen
 */
document.querySelectorAll(".pad button").forEach(function (button) {
    const dir = button.dataset.dir;
    const press = function (e) { e.preventDefault(); keys[dir] = true; };
    const release = function () { keys[dir] = false; };

    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("contextmenu", function (e) { e.preventDefault(); });
});


/**
 * AABB collision detector
 */

function overlaps(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * for detection return value
 */
function hitsWall(x, y) {
    return WALLS.some(function (wall) {
        return overlaps(x, y, PLAYER_SIZE, PLAYER_SIZE, wall.x, wall.y, wall.w, wall.h);
    });
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function update() {
    let dx = 0;
    let dy = 0;
    if (keys.left) { dx -= SPEED; }
    if (keys.right) { dx += SPEED; }
    if (keys.up) { dy -= SPEED; }
    if (keys.down) { dy += SPEED; }

    /**
     * for moving along the walls
     */
    const newX = clamp(player.x + dx, 0, canvas.width - PLAYER_SIZE);
    if (!hitsWall(newX, player.y)) {
        player.x = newX;
    }
    const newY = clamp(player.y + dy, 0, canvas.height - PLAYER_SIZE);
    if (!hitsWall(player.x, newY)) {
        player.y = newY;
    }

    if (overlaps(player.x, player.y, PLAYER_SIZE, PLAYER_SIZE, item.x, item.y, ITEM_SIZE, ITEM_SIZE)) {
        claimItem();
    }
}

/**
 * for claiming the item
 */
function claimItem() {
    if (claimed) {
        return;
    }
    claimed = true;
    keys.up = keys.down = keys.left = keys.right = false;
    statusText.textContent = "Item claimed. Verifying...";
    setTimeout(function () {
        location.replace(nextPage);
    }, 1200);
}


/**
 * draws the functions
 */

function draw() {
    /**
     * the room
     */
    if (roomImg.ready) {
        ctx.drawImage(roomImg, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#e9e4d6";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#d6cfbc";
        for (let x = 0; x < canvas.width; x += 20) {
            for (let y = 0; y < canvas.height; y += 20) {
                if ((x + y) % 40 === 0) {
                    ctx.fillRect(x, y, 20, 20);
                }
            }
        }
    }

    /**
     * the item on screen
     */
    if (itemImg.ready) {
        ctx.drawImage(itemImg, item.x, item.y, ITEM_SIZE, ITEM_SIZE);
    } else {
        ctx.beginPath();
        ctx.arc(item.x + ITEM_SIZE / 2, item.y + ITEM_SIZE / 2, ITEM_SIZE / 2, 0, Math.PI * 2);
        ctx.strokeStyle = "#b00020";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    /**
     * Udo drwan on screen(i.e the player controller)
     */
    if (playerImg.ready) {
        ctx.drawImage(playerImg, player.x, player.y, PLAYER_SIZE, PLAYER_SIZE);
    } else {
        ctx.fillStyle = "#000080";
        ctx.fillRect(player.x, player.y, PLAYER_SIZE, PLAYER_SIZE);
    }
}

function frame() {
    if (!claimed) {
        update();
    }
    draw();
    requestAnimationFrame(frame);
}

frame();