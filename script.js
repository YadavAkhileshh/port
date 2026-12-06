const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const progress = document.querySelector("#progress");

function updateProgress() {
  const root = document.documentElement;
  const available = root.scrollHeight - root.clientHeight;
  const value = available > 0 ? root.scrollTop / available : 0;
  progress.style.width = `${Math.max(0, Math.min(1, value)) * 100}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

const revealItems = document.querySelectorAll("[data-reveal]");

if (reducedMotion) {
  revealItems.forEach(item => item.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.14,
    rootMargin: "0px 0px -8% 0px"
  });

  revealItems.forEach(item => revealObserver.observe(item));
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start"
    });
  });
});

const track = document.querySelector("#projectTrack");
let dragging = false;
let startX = 0;
let initialScroll = 0;
let moved = false;

track.addEventListener("pointerdown", event => {
  if (event.target.closest("a")) return;

  dragging = true;
  moved = false;
  startX = event.clientX;
  initialScroll = track.scrollLeft;
  track.setPointerCapture(event.pointerId);
  document.body.classList.add("dragging");
});

track.addEventListener("pointermove", event => {
  if (!dragging) return;

  const distance = event.clientX - startX;
  if (Math.abs(distance) > 5) moved = true;
  track.scrollLeft = initialScroll - distance;
});

function stopDragging(event) {
  if (!dragging) return;

  dragging = false;
  document.body.classList.remove("dragging");

  if (event.pointerId && track.hasPointerCapture(event.pointerId)) {
    track.releasePointerCapture(event.pointerId);
  }
}

track.addEventListener("pointerup", stopDragging);
track.addEventListener("pointercancel", stopDragging);
track.addEventListener("pointerleave", event => {
  if (dragging) stopDragging(event);
});

track.addEventListener("click", event => {
  if (moved) event.preventDefault();
});

track.addEventListener("wheel", event => {
  if (!event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  event.preventDefault();
  track.scrollLeft += event.deltaY;
}, { passive: false });

const hero = document.querySelector(".hero");
const parallaxItems = document.querySelectorAll("[data-parallax]");

if (finePointer && !reducedMotion) {
  hero.addEventListener("pointermove", event => {
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;

    parallaxItems.forEach(item => {
      const amount = Number(item.dataset.parallax);
      item.style.translate = `${x * amount}px ${y * amount}px`;
    });
  });

  hero.addEventListener("pointerleave", () => {
    parallaxItems.forEach(item => {
      item.style.translate = "0 0";
    });
  });
}

const cursorOrb = document.querySelector("#cursorOrb");

if (finePointer) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener("pointermove", event => {
    targetX = event.clientX;
    targetY = event.clientY;
    cursorOrb.classList.add("visible");
  });

  document.querySelectorAll("a, .project, .skill, .proof-cell").forEach(element => {
    element.addEventListener("pointerenter", () => cursorOrb.classList.add("hovering"));
    element.addEventListener("pointerleave", () => cursorOrb.classList.remove("hovering"));
  });

  function animateCursor() {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;

    cursorOrb.style.left = `${currentX}px`;
    cursorOrb.style.top = `${currentY}px`;

    requestAnimationFrame(animateCursor);
  }

  animateCursor();
}

const flip = document.querySelector("#flip");

if (flip) {
  const words = ["working", "reliable", "real", "shipped"];
  const colors = ["#d65b3f", "#577b93", "#c99a1e", "#171713"];
  let flipIndex = 0;

  if (!reducedMotion) {
    setInterval(() => {
      flipIndex = (flipIndex + 1) % words.length;
      flip.style.opacity = "0";

      setTimeout(() => {
        flip.textContent = words[flipIndex];
        flip.style.color = colors[flipIndex];
        flip.style.opacity = "1";
      }, 220);
    }, 2200);
  }
}

const counters = document.querySelectorAll("[data-count]");

function runCounter(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const duration = 1100;
  const start = performance.now();

  function step(now) {
    const progressValue = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progressValue, 3);
    el.textContent = Math.round(target * eased) + (progressValue === 1 ? suffix : "");
    if (progressValue < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

if (counters.length) {
  if (reducedMotion) {
    counters.forEach(el => {
      el.textContent = el.dataset.count + (el.dataset.suffix || "");
    });
  } else {
    const countObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(el => countObserver.observe(el));
  }
}

const canvas = document.querySelector("#field");
const context = canvas.getContext("2d");
let canvasWidth = 0;
let canvasHeight = 0;
let pixelRatio = 1;
let mouseX = -1000;
let mouseY = -1000;
let animationFrame = 0;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawField(time = 0) {
  context.clearRect(0, 0, canvasWidth, canvasHeight);

  const spacing = canvasWidth < 700 ? 34 : 42;
  const influence = canvasWidth < 700 ? 100 : 160;

  context.lineWidth = 0.7;
  context.strokeStyle = "rgba(23, 23, 19, 0.12)";

  for (let y = spacing; y < canvasHeight; y += spacing) {
    context.beginPath();

    for (let x = 0; x <= canvasWidth; x += 12) {
      const dx = x - mouseX;
      const dy = y - mouseY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const force = Math.max(0, 1 - distance / influence);
      const wave = Math.sin(x * 0.012 + time * 0.00035 + y * 0.005) * 2;
      const bend = force * 18 * Math.sin((distance / influence) * Math.PI);
      const pointY = y + wave + bend;

      if (x === 0) context.moveTo(x, pointY);
      else context.lineTo(x, pointY);
    }

    context.stroke();
  }

  if (!reducedMotion) {
    animationFrame = requestAnimationFrame(drawField);
  }
}

if (finePointer) {
  hero.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
  });

  hero.addEventListener("pointerleave", () => {
    mouseX = -1000;
    mouseY = -1000;
  });
}

window.addEventListener("resize", () => {
  resizeCanvas();
  if (reducedMotion) drawField(0);
});

resizeCanvas();

if (reducedMotion) {
  drawField(0);
} else {
  animationFrame = requestAnimationFrame(drawField);
}

window.addEventListener("pagehide", () => {
  cancelAnimationFrame(animationFrame);
});