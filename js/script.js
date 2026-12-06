(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const confettiPlayed = new Set();
  const COLORS = ["#F50076", "#FF8FBA", "#C2185B", "#641638", "#FFD6E5", "#E7B86A", "#FFF4F7"];

  const body = document.body;
  const envelopeScene = document.querySelector(".scene-envelope");
  const envelopeBtn = document.getElementById("envelope-btn");
  const envelope = document.getElementById("envelope");
  const cake = document.getElementById("cake");
  const wish = document.getElementById("wish");
  const player = document.getElementById("player");
  const playerBtn = document.getElementById("player-toggle");
  const playerHint = document.getElementById("player-hint");
  const audio = document.getElementById("birthday-audio");
  const confettiLayer = document.getElementById("confetti");

  let envelopeOpened = false;
  let wishCelebrated = false;
  let audioMissing = false;

  function showScene(name) {
    document.querySelectorAll(".scene").forEach((scene) => {
      scene.classList.toggle("is-active", scene.dataset.scene === name);
    });
    body.dataset.scene = name;

    const scene = document.querySelector(`.scene[data-scene="${name}"]`);
    if (!scene) return;

    scene.scrollTop = 0;
    restartMotion(scene);

    const heading = scene.querySelector("h1");
    if (heading && name !== "envelope") {
      window.setTimeout(() => heading.focus({ preventScroll: true }), reducedMotion ? 0 : 400);
    }

    if ((name === "letter" || name === "finale") && !confettiPlayed.has(name)) {
      confettiPlayed.add(name);
      window.setTimeout(() => burst(name === "finale" ? 58 : 40), reducedMotion ? 0 : 480);
    }
  }

  function restartMotion(scene) {
    scene.querySelectorAll(".reveal, .pop").forEach((el) => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    });
  }

  function burst(count) {
    if (reducedMotion || !confettiLayer) return;

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      const heart = Math.random() > 0.7;
      piece.className = heart ? "confetti-bit is-heart" : "confetti-bit";

      const roll = Math.random();
      let left = Math.random() * 100;
      if (roll < 0.4) left = Math.random() * 26;
      else if (roll < 0.8) left = 74 + Math.random() * 26;

      const color = COLORS[i % COLORS.length];
      piece.style.left = `${left}vw`;
      piece.style.background = color;
      piece.style.setProperty("--heart", color);
      piece.style.setProperty("--dx", `${Math.random() * 90 - 45}px`);
      piece.style.setProperty("--rot", `${Math.random() * 520}deg`);
      piece.style.setProperty("--dur", `${3.6 + Math.random() * 2.4}s`);
      piece.style.setProperty("--delay", `${Math.random() * 0.45}s`);
      piece.style.setProperty("--size", `${heart ? 12 + Math.random() * 10 : 6 + Math.random() * 7}px`);

      if (heart) piece.textContent = Math.random() > 0.5 ? "♥" : "✦";

      confettiLayer.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    envelopeScene.classList.add("is-opening");
    envelope.classList.add("is-open");
    envelopeBtn.setAttribute("aria-expanded", "true");
    envelopeBtn.disabled = true;
    window.setTimeout(() => showScene("letter"), reducedMotion ? 0 : 1150);
  }

  function blowCandle(candle) {
    if (candle.classList.contains("is-out")) return;
    candle.classList.add("is-out");
    candle.disabled = true;
    candle.setAttribute("aria-pressed", "true");
    candle.setAttribute("aria-label", `Свеча ${candle.dataset.index} потушена`);

    const remaining = cake.querySelectorAll(".candle:not(.is-out)").length;
    cake.dataset.lit = String(remaining);

    if (remaining === 0) celebrateWish();
  }

  function celebrateWish() {
    if (wishCelebrated) return;
    wishCelebrated = true;
    cake.classList.add("is-done");
    document.getElementById("blow-hint").classList.add("is-hidden");
    wish.classList.add("is-visible");
    if (!confettiPlayed.has("cake")) {
      confettiPlayed.add("cake");
      burst(52);
    }
  }

  function showAudioHint(message) {
    audioMissing = true;
    player.classList.add("has-hint");
    player.classList.remove("is-playing");
    playerHint.hidden = false;
    playerHint.textContent = message;
    playerBtn.setAttribute("aria-pressed", "false");
    playerBtn.setAttribute("aria-label", "Включить музыку");
  }

  function syncPlayer(playing) {
    player.classList.toggle("is-playing", playing);
    playerBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    playerBtn.setAttribute("aria-label", playing ? "Поставить на паузу" : "Включить музыку");
  }

  async function toggleMusic() {
    if (audioMissing || audio.error) {
        showAudioHint("Чтобы играла музыка, положи birthday-song.mp3 в папку assets/audio");
      return;
    }

    if (!audio.paused) {
      audio.pause();
      syncPlayer(false);
      return;
    }

    try {
      await audio.play();
      syncPlayer(true);
    } catch (error) {
      if (audio.error) {
        showAudioHint("Чтобы играла музыка, положи birthday-song.mp3 в папку assets/audio");
      } else {
        showAudioHint("Не удалось воспроизвести. Проверь, что MP3 лежит в assets/audio.");
      }
    }
  }

  envelopeBtn.addEventListener("click", openEnvelope);

  document.querySelectorAll("[data-goto]").forEach((button) => {
    button.addEventListener("click", () => showScene(button.dataset.goto));
  });

  cake.querySelectorAll(".candle").forEach((candle) => {
    candle.addEventListener("click", () => blowCandle(candle));
  });

  playerBtn.addEventListener("click", toggleMusic);
  audio.addEventListener("error", () => {
    showAudioHint("Чтобы играла музыка, положи birthday-song.mp3 в папку assets/audio");
  });
  audio.addEventListener("ended", () => syncPlayer(false));
  audio.addEventListener("pause", () => {
    if (!audio.ended) syncPlayer(false);
  });
  audio.addEventListener("play", () => syncPlayer(true));
})();
