// doing this for background music

const MUSIC_FILE = "assets/satie-gymnopedie.mp3";

const music = new Audio(MUSIC_FILE);
music.loop = true;
music.volume = 0.6;

// carry on from where the previous page stopped
const savedTime = parseFloat(sessionStorage.getItem("musicTime"));

if (savedTime) {
    music.addEventListener("loadedmetadata", function () {
        music.currentTime = savedTime;
    });
}

function startMusic() {
    music.play().catch(function () { });
}

music.play().catch(function () {
    document.addEventListener("click", startMusic, { once: true });
    document.addEventListener("keydown", startMusic, { once: true });
    document.addEventListener("touchstart", startMusic, { once: true });
});

window.addEventListener("pagehide", function () {
    sessionStorage.setItem("musicTime", music.currentTime);
});