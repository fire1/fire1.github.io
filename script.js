const root = document.documentElement;
const printButtons = document.querySelectorAll("#print-page, #print-contact");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = themeToggle?.querySelector(".theme-icon");
const menuToggle = document.getElementById("menu-toggle");
const mobileNav = document.getElementById("mobile-nav");
const copyEmailBtn = document.getElementById("copy-email");
const yearEl = document.getElementById("year");
const siteHeader = document.querySelector(".site-header");
const navLinks = document.querySelector(".nav-links");
const navIndicator = document.querySelector(".nav-indicator");
const sectionIds = ["about", "experience", "projects", "contact"];
const sectionLinks = sectionIds.flatMap((id) =>
  Array.from(document.querySelectorAll(`a[href="#${id}"]`))
);

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

function updateHeader() {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 8);
}

function currentSectionId() {
  const marker = window.scrollY + (siteHeader?.offsetHeight || 64) + 24;
  let current = "";
  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (section && section.offsetTop <= marker) current = id;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = "contact";
  }
  return current;
}

function moveIndicator(link) {
  if (!navLinks || !navIndicator) return;
  if (!link || window.getComputedStyle(navLinks).display === "none") {
    navIndicator.classList.remove("is-visible");
    return;
  }
  const navBox = navLinks.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();
  navIndicator.style.width = `${linkBox.width}px`;
  navIndicator.style.transform = `translateX(${linkBox.left - navBox.left}px)`;
  navIndicator.classList.add("is-visible");
}

function updateActiveSection() {
  const current = currentSectionId();
  siteHeader?.classList.toggle("show-logo-photo", current !== "");
  sectionLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${current}`;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  const desktopLink = navLinks?.querySelector(`a[href="#${current}"]`);
  moveIndicator(desktopLink || null);
}

function updateNav() {
  updateHeader();
  updateActiveSection();
}

updateNav();
window.addEventListener("scroll", updateNav, { passive: true });
window.addEventListener("resize", updateActiveSection);

const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");

function systemTheme() {
  return themeQuery.matches ? "dark" : "light";
}

function savedThemeMode() {
  const saved = localStorage.getItem("portfolio-theme-mode");
  return saved === "light" || saved === "dark" ? saved : null;
}

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeIcon) {
    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute("content", theme === "dark" ? "#241a10" : "#ead9ae");
  }
}

applyTheme(savedThemeMode() || systemTheme());

themeQuery.addEventListener("change", () => {
  if (!savedThemeMode()) applyTheme(systemTheme());
});

printButtons.forEach((button) => {
  button.addEventListener("click", () => {
    window.print();
  });
});

themeToggle?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  localStorage.setItem("portfolio-theme-mode", next);
  applyTheme(next);
});

menuToggle?.addEventListener("click", () => {
  if (!mobileNav) return;
  const isHidden = mobileNav.hasAttribute("hidden");
  if (isHidden) {
    mobileNav.removeAttribute("hidden");
    menuToggle.setAttribute("aria-expanded", "true");
    siteHeader?.classList.add("menu-open");
  } else {
    mobileNav.setAttribute("hidden", "");
    menuToggle.setAttribute("aria-expanded", "false");
    siteHeader?.classList.remove("menu-open");
  }
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.setAttribute("hidden", "");
    menuToggle?.setAttribute("aria-expanded", "false");
    siteHeader?.classList.remove("menu-open");
  });
});

const flipCards = document.querySelectorAll(".flip-card");

function syncFlipHeight(card) {
  const inner = card.querySelector(".flip-card-inner");
  const front = card.querySelector(".flip-card-front");
  const back = card.querySelector(".flip-card-back");
  const face = card.classList.contains("is-flipped") ? back : front;
  if (!inner || !front || !back || !face) return;
  const start = inner.offsetHeight;
  front.style.minHeight = "0px";
  back.style.minHeight = "0px";
  inner.style.height = "auto";
  const frontHeight = front.offsetHeight;
  const next = card.classList.contains("project-card")
    ? Math.max(frontHeight, face.offsetHeight)
    : face.offsetHeight;
  front.style.minHeight = "";
  back.style.minHeight = "";
  inner.style.height = `${start}px`;
  inner.offsetHeight;
  inner.style.height = `${next}px`;
}

function setFlipCard(card, flipped) {
  if (flipped) {
    flipCards.forEach((other) => {
      if (other !== card && other.classList.contains("is-flipped")) {
        setFlipCard(other, false);
      }
    });
  }
  card.classList.toggle("is-flipped", flipped);
  card.setAttribute("aria-expanded", flipped ? "true" : "false");
  syncFlipHeight(card);
}

function syncAllFlipHeights() {
  flipCards.forEach((card) => syncFlipHeight(card));
}

let clickAudioCtx = null;

function playMechanicalClick() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!clickAudioCtx) {
    clickAudioCtx = new AudioCtx();
  }
  if (clickAudioCtx.state === "suspended") {
    clickAudioCtx.resume();
  }

  const now = clickAudioCtx.currentTime;

  // Tactile snap (short filtered noise burst)
  const bufferSize = Math.floor(clickAudioCtx.sampleRate * 0.015);
  const noiseBuffer = clickAudioCtx.createBuffer(1, bufferSize, clickAudioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = clickAudioCtx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = clickAudioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(1.4, now);

  const noiseGain = clickAudioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.28, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(clickAudioCtx.destination);
  noise.start(now);

  // Switch housing thud
  const osc = clickAudioCtx.createOscillator();
  const oscGain = clickAudioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(65, now + 0.025);

  oscGain.gain.setValueAtTime(0.18, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

  osc.connect(oscGain);
  oscGain.connect(clickAudioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.025);
}

function playPaperRustle() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!clickAudioCtx) {
    clickAudioCtx = new AudioCtx();
  }
  if (clickAudioCtx.state === "suspended") {
    clickAudioCtx.resume();
  }

  const now = clickAudioCtx.currentTime;
  const duration = 0.55;
  const bufferSize = Math.floor(clickAudioCtx.sampleRate * duration);
  const noiseBuffer = clickAudioCtx.createBuffer(1, bufferSize, clickAudioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    const env = Math.sin(Math.PI * t) * (1 - t * 0.25);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = clickAudioCtx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = clickAudioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(750, now);
  filter.frequency.exponentialRampToValueAtTime(1350, now + duration);
  filter.Q.setValueAtTime(0.65, now);

  const gain = clickAudioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(clickAudioCtx.destination);
  noise.start(now);
}

// Smooth scroll with deceleration (ease-out) for navigation anchor links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;

    playPaperRustle();
    event.preventDefault();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.scrollIntoView();
      return;
    }

    const startY = window.scrollY;
    const header = document.querySelector(".site-header");
    const offset = header ? header.offsetHeight : 0;
    const targetY = Math.max(0, target.getBoundingClientRect().top + startY - offset);
    const distance = targetY - startY;
    const duration = 850;
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease-out quart: brisk start, smooth deceleration near target
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + distance * eased, behavior: "instant" });
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        history.replaceState(null, "", id);
      }
    }

    requestAnimationFrame(step);
  });
});

flipCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    playMechanicalClick();
    setFlipCard(card, !card.classList.contains("is-flipped"));
  });
  card.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    playMechanicalClick();
    setFlipCard(card, !card.classList.contains("is-flipped"));
  });
});

syncAllFlipHeights();
window.addEventListener("load", syncAllFlipHeights);
window.addEventListener("resize", syncAllFlipHeights);

window.addEventListener("beforeprint", () => {
  function playPaperRustle() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!clickAudioCtx) {
    clickAudioCtx = new AudioCtx();
  }
  if (clickAudioCtx.state === "suspended") {
    clickAudioCtx.resume();
  }

  const now = clickAudioCtx.currentTime;
  const duration = 0.55;
  const bufferSize = Math.floor(clickAudioCtx.sampleRate * duration);
  const noiseBuffer = clickAudioCtx.createBuffer(1, bufferSize, clickAudioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    const env = Math.sin(Math.PI * t) * (1 - t * 0.25);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = clickAudioCtx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = clickAudioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(750, now);
  filter.frequency.exponentialRampToValueAtTime(1350, now + duration);
  filter.Q.setValueAtTime(0.65, now);

  const gain = clickAudioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(clickAudioCtx.destination);
  noise.start(now);
}

// Smooth scroll with deceleration (ease-out) for navigation anchor links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;

    playPaperRustle();
    event.preventDefault();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.scrollIntoView();
      return;
    }

    const startY = window.scrollY;
    const header = document.querySelector(".site-header");
    const offset = header ? header.offsetHeight : 0;
    const targetY = Math.max(0, target.getBoundingClientRect().top + startY - offset);
    const distance = targetY - startY;
    const duration = 850;
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease-out quart: brisk start, smooth deceleration near target
      const eased = 1 - Math.pow(1 - t, 4);
      window.scrollTo({ top: startY + distance * eased, behavior: "instant" });
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        history.replaceState(null, "", id);
      }
    }

    requestAnimationFrame(step);
  });
});

flipCards.forEach((card) => {
    setFlipCard(card, false);
    const inner = card.querySelector(".flip-card-inner");
    if (inner) inner.style.height = "";
  });
});

window.addEventListener("afterprint", syncAllFlipHeights);

copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.getAttribute("data-email") || "";
  if (!email) return;
  try {
    await navigator.clipboard.writeText(email);
    const original = copyEmailBtn.textContent;
    copyEmailBtn.textContent = "Copied!";
    setTimeout(() => {
      copyEmailBtn.textContent = original;
    }, 1800);
  } catch {
    copyEmailBtn.textContent = email;
  }
});
