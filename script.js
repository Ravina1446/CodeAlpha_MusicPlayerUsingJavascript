/* ── Playlist Data ──────────────────────────────────────
   Using royalty-free demo tracks from the web.
   Swap in your own URLs / local paths as needed.
─────────────────────────────────────────────────────── */
const PLAYLIST = [
  {
    title: "Chill Vibes",
    artist: "Lo-Fi Collective",
    duration: "3:24",
    src: "https://www.bensound.com/bensound-music/bensound-acousticbreeze.mp3",
    label: "LF",
  },
  {
    title: "Summer Breeze",
    artist: "Acoustic Dreams",
    duration: "2:58",
    src: "https://www.bensound.com/bensound-music/bensound-ukulele.mp3",
    label: "SD",
  },
  {
    title: "Deep Space",
    artist: "Synthwave City",
    duration: "3:47",
    src: "https://www.bensound.com/bensound-music/bensound-theelevatorbossanova.mp3",
    label: "SW",
  },
  {
    title: "Morning Coffee",
    artist: "Jazz Ensemble",
    duration: "4:01",
    src: "https://www.bensound.com/bensound-music/bensound-jazzyfrenchy.mp3",
    label: "JE",
  },
  {
    title: "Forest Walk",
    artist: "Nature Sounds",
    duration: "3:15",
    src: "https://www.bensound.com/bensound-music/bensound-sunny.mp3",
    label: "NS",
  },
];

/* ── DOM References ─────────────────────────────────── */
const audio         = document.getElementById("audioPlayer");
const btnPlay       = document.getElementById("btnPlay");
const btnPrev       = document.getElementById("btnPrev");
const btnNext       = document.getElementById("btnNext");
const progressFill  = document.getElementById("progressFill");
const progressThumb = document.getElementById("progressThumb");
const progressTrack = document.getElementById("progressTrack");
const timeCurrent   = document.getElementById("timeCurrent");
const timeTotal     = document.getElementById("timeTotal");
const songTitle     = document.getElementById("songTitle");
const songArtist    = document.getElementById("songArtist");
const songDuration  = document.getElementById("songDuration");
const vinylLabel    = document.getElementById("vinylLabel");
const albumArt      = document.getElementById("albumArt");
const eqBars        = document.getElementById("eqBars");
const volumeSlider  = document.getElementById("volumeSlider");
const volLabel      = document.getElementById("volLabel");
const autoplayToggle= document.getElementById("autoplayToggle");
const playlistEl    = document.getElementById("playlist");

const iconPlay  = btnPlay.querySelector(".icon-play");
const iconPause = btnPlay.querySelector(".icon-pause");

/* ── State ──────────────────────────────────────────── */
let currentIndex = 0;
let isPlaying    = false;
let isDragging   = false;

/* ── Init ───────────────────────────────────────────── */
buildPlaylist();
loadTrack(currentIndex);
audio.volume = parseFloat(volumeSlider.value);

/* ── Build Playlist UI ──────────────────────────────── */
function buildPlaylist() {
  playlistEl.innerHTML = "";
  PLAYLIST.forEach((track, i) => {
    const li = document.createElement("li");
    li.dataset.index = i;
    li.innerHTML = `
      <span class="pl-dur">${track.duration}</span>
      <div class="pl-title">${track.title}</div>
      <div class="pl-artist">${track.artist}</div>
    `;
    li.addEventListener("click", () => {
      currentIndex = i;
      loadTrack(i);
      play();
    });
    playlistEl.appendChild(li);
  });
}

function highlightActive() {
  document.querySelectorAll(".playlist li").forEach((li, i) => {
    li.classList.toggle("active", i === currentIndex);
  });
  // Scroll active item into view
  const activeEl = playlistEl.querySelector(".active");
  if (activeEl) activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

/* ── Load Track ─────────────────────────────────────── */
function loadTrack(index) {
  const track = PLAYLIST[index];
  audio.src = track.src;
  songTitle.textContent  = track.title;
  songArtist.textContent = track.artist;
  songDuration.textContent = `0:00 / ${track.duration}`;
  vinylLabel.textContent = track.label;
  resetProgress();
  highlightActive();
}

function resetProgress() {
  progressFill.style.width = "0%";
  progressThumb.style.left = "0%";
  timeCurrent.textContent  = "0:00";
  timeTotal.textContent    = "0:00";
  songDuration.textContent = `0:00 / ${PLAYLIST[currentIndex].duration}`;
}

/* ── Play / Pause ───────────────────────────────────── */
function play() {
  audio.play().catch(() => {});
  isPlaying = true;
  iconPlay.classList.add("hidden");
  iconPause.classList.remove("hidden");
  albumArt.classList.add("spinning");
  eqBars.classList.add("active");
}

function pause() {
  audio.pause();
  isPlaying = false;
  iconPlay.classList.remove("hidden");
  iconPause.classList.add("hidden");
  albumArt.classList.remove("spinning");
  eqBars.classList.remove("active");
}

function togglePlay() {
  if (isPlaying) pause(); else play();
}

/* ── Navigation ─────────────────────────────────────── */
function prevTrack() {
  currentIndex = (currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
  loadTrack(currentIndex);
  if (isPlaying) play();
}

function nextTrack() {
  currentIndex = (currentIndex + 1) % PLAYLIST.length;
  loadTrack(currentIndex);
  if (isPlaying || autoplayToggle.checked) play();
}

/* ── Time Formatting ────────────────────────────────── */
function fmtTime(secs) {
  if (isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

/* ── Progress Update ────────────────────────────────── */
audio.addEventListener("timeupdate", () => {
  if (!audio.duration || isDragging) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width  = pct + "%";
  progressThumb.style.left  = pct + "%";
  timeCurrent.textContent   = fmtTime(audio.currentTime);
  timeTotal.textContent     = fmtTime(audio.duration);
  songDuration.textContent  = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
});

audio.addEventListener("ended", () => {
  if (autoplayToggle.checked) {
    nextTrack();
  } else {
    pause();
    resetProgress();
  }
});

audio.addEventListener("loadedmetadata", () => {
  timeTotal.textContent = fmtTime(audio.duration);
});

/* ── Progress Bar Seek ──────────────────────────────── */
function seek(e) {
  const rect = progressTrack.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  let pct = (clientX - rect.left) / rect.width;
  pct = Math.max(0, Math.min(1, pct));
  progressFill.style.width = (pct * 100) + "%";
  progressThumb.style.left = (pct * 100) + "%";
  if (audio.duration) {
    audio.currentTime = pct * audio.duration;
    timeCurrent.textContent = fmtTime(audio.currentTime);
    songDuration.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
  }
}

progressTrack.addEventListener("mousedown", (e) => {
  isDragging = true;
  seek(e);
  const onMove = (ev) => seek(ev);
  const onUp   = () => { isDragging = false; document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
});

progressTrack.addEventListener("touchstart", (e) => {
  isDragging = true;
  seek(e);
  const onMove = (ev) => seek(ev);
  const onEnd  = () => { isDragging = false; document.removeEventListener("touchmove", onMove); document.removeEventListener("touchend", onEnd); };
  document.addEventListener("touchmove", onMove);
  document.addEventListener("touchend", onEnd);
}, { passive: true });

/* ── Volume ─────────────────────────────────────────── */
volumeSlider.addEventListener("input", () => {
  const v = parseFloat(volumeSlider.value);
  audio.volume = v;
  volLabel.textContent = Math.round(v * 100) + "%";
});

/* ── Keyboard Shortcuts ─────────────────────────────── */
document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
  switch (e.code) {
    case "Space":     e.preventDefault(); togglePlay(); break;
    case "ArrowLeft": e.preventDefault(); prevTrack(); break;
    case "ArrowRight":e.preventDefault(); nextTrack(); break;
    case "ArrowUp":
      e.preventDefault();
      volumeSlider.value = Math.min(1, parseFloat(volumeSlider.value) + 0.05);
      audio.volume = parseFloat(volumeSlider.value);
      volLabel.textContent = Math.round(audio.volume * 100) + "%";
      break;
    case "ArrowDown":
      e.preventDefault();
      volumeSlider.value = Math.max(0, parseFloat(volumeSlider.value) - 0.05);
      audio.volume = parseFloat(volumeSlider.value);
      volLabel.textContent = Math.round(audio.volume * 100) + "%";
      break;
  }
});

/* ── Button Listeners ───────────────────────────────── */
btnPlay.addEventListener("click", togglePlay);
btnPrev.addEventListener("click", prevTrack);
btnNext.addEventListener("click", nextTrack);
