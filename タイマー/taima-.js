
const timeDisplay = document.getElementById("time");
const phaseDisplay = document.getElementById("phase");
const roundDisplay = document.getElementById("round");
const progressDisplay = document.getElementById("progress");
const message = document.getElementById("message");

const workInput = document.getElementById("work");
const restInput = document.getElementById("rest");
const setsInput = document.getElementById("sets");

const startButton = document.getElementById("start");
const resetButton = document.getElementById("reset");
const skipButton = document.getElementById("skip");

let phase = "work";
let currentSet = 0;
let remaining = 30;
let totalTime = 30;
let running = false;
let timer = null;
let audioContext = null;

function settings() {
  return {
    work: Number(workInput.value),
    rest: Number(restInput.value),
    sets: Number(setsInput.value)
  };
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return String(minutes).padStart(2, "0") + ":" +
         String(secs).padStart(2, "0");
}

function sound(frequency = 800) {
  try {
    audioContext = audioContext ||
      new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.value = 0.12;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
  } catch (error) {
    console.log("音声を再生できませんでした");
  }
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(remaining);

  phaseDisplay.textContent =
    phase === "work" ? "TRAINING" : "REST";

  roundDisplay.textContent =
    `SET ${currentSet} / ${settings().sets}`;

  progressDisplay.style.width =
    `${totalTime > 0 ? (totalTime - remaining) / totalTime * 100 : 0}%`;

  startButton.textContent =
    running ? "PAUSE" : "START";
}

function finish() {
  clearInterval(timer);
  running = false;
  remaining = 0;

  phaseDisplay.textContent = "FINISH!";
  timeDisplay.textContent = "00:00";
  message.textContent = "お疲れさま！練習終了！";

  sound(1000);
  updateDisplay();
}

function nextPhase() {
  const config = settings();

  if (phase === "work") {
    if (config.rest > 0) {
      phase = "rest";
      remaining = config.rest;
      totalTime = config.rest;
    } else {
      currentSet++;
      if (currentSet >= config.sets) {
        finish();
        return;
      }

      phase = "work";
      remaining = config.work;
      totalTime = config.work;
    }
  } else {
    currentSet++;

    if (currentSet >= config.sets) {
      finish();
      return;
    }

    phase = "work";
    remaining = config.work;
    totalTime = config.work;
  }

  sound(phase === "work" ? 900 : 600);
  updateDisplay();
}

function startTimer() {
  if (running) {
    clearInterval(timer);
    running = false;
    message.textContent = "一時停止中";
    updateDisplay();
    return;
  }

  const config = settings();

  if (
    !Number.isInteger(config.work) ||
    !Number.isInteger(config.rest) ||
    !Number.isInteger(config.sets) ||
    config.work < 1 ||
    config.rest < 0 ||
    config.sets < 1 ||
    config.work > 3600 ||
    config.rest > 3600 ||
    config.sets > 100
  ) {
    message.textContent = "設定を正しく入力してください";
    return;
  }

  if (currentSet === 0) {
    currentSet = 1;
    phase = "work";
    remaining = config.work;
    totalTime = config.work;
  }

  running = true;
  message.textContent = "トレーニング中！";
  updateDisplay();

  let previous = Date.now();
  timer = setInterval(() => {
    const now = Date.now();
    const elapsed = Math.floor((now - previous) / 1000);

    if (elapsed <= 0) return;

    previous += elapsed * 1000;
    remaining -= elapsed;

    if (remaining <= 0) {
      nextPhase();
      if (!running && remaining === 0) return;
    }

    if (remaining <= 5 && remaining > 0) {
      sound(500);
    }

    updateDisplay();
  }, 100);
}

function resetTimer() {
  clearInterval(timer);
  running = false;
  currentSet = 0;
  phase = "work";

  remaining = settings().work;
  totalTime = remaining;

  message.textContent = "準備完了！";
  updateDisplay();
}

function skipPhase() {
  if (currentSet === 0) {
    currentSet = 1;
  }

  if (phase === "work") {
    phase = "rest";
    remaining = settings().rest;
  } else {
    currentSet++;
    phase = "work";
    remaining = settings().work;
  }

  if (currentSet > settings().sets) {
    finish();
    return;
  }

  totalTime = remaining;

  if (remaining === 0 && phase === "rest") {
    nextPhase();
  }

  sound();
  updateDisplay();
}

startButton.addEventListener("click", startTimer);
resetButton.addEventListener("click", resetTimer);
skipButton.addEventListener("click", skipPhase);

[workInput, restInput, setsInput].forEach(input => {
  input.addEventListener("change", () => {
    if (!running && currentSet === 0) {
      resetTimer();
    }
  });
});

resetTimer();
