const DEFAULT_SONG = "assets/satie-gymnopedie.mp3";   // keep the file name you already use for your first song

const song = document.currentScript.dataset.track || DEFAULT_SONG;

const music = new Audio(song);
music.loop = true;
music.volume = 0.6;

// song remembers its own position, so it carries on where it stopped on the last page
const saveKey = "musicTime:" + song;
const savedTime = parseFloat(sessionStorage.getItem(saveKey));

if (savedTime) {
    music.addEventListener("loadedmetadata", function () {
        music.currentTime = savedTime;
    });
}

// browsers block sound until the visitor has clicked, tapped or pressed a key
function startMusic() {
    music.play().catch(function () { });
}

music.play().catch(function () {
    document.addEventListener("click", startMusic, { once: true });
    document.addEventListener("keydown", startMusic, { once: true });
    document.addEventListener("touchstart", startMusic, { once: true });
});

// remember the position when leaving the page
window.addEventListener("pagehide", function () {
    sessionStorage.setItem(saveKey, music.currentTime);
});