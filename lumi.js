const companion = document.querySelector("#companion");
const title = document.querySelector("#status-title");
const copy = document.querySelector("#status-copy");
const pill = document.querySelector("#state-pill");
const buttons = [...document.querySelectorAll(".action")];

const messages = {
  idle: ["Here with you.", "LUMI is quietly paying attention.", "IDLE"],
  curious: ["Oh, interesting.", "Something caught LUMI's attention.", "CURIOUS"],
  sleep: ["Taking a little rest.", "LUMI is recharging. Tap Wake up when you're ready.", "SLEEP"],
  wake: ["Good to see you.", "LUMI is awake and ready.", "AWAKE"]
};

let currentState = "idle";
let autoMode = true;
let idleTimer;

function setState(state, fromAuto = false) {
  currentState = state;
  if (!fromAuto && state !== "idle") autoMode = false;
  companion.classList.remove("sleeping", "curious");
  if (state === "sleep") companion.classList.add("sleeping");
  if (state === "curious") companion.classList.add("curious");

  const [heading, description, label] = messages[state];
  title.textContent = heading;
  copy.textContent = description;
  pill.innerHTML = `<span></span> ${label}`;
  buttons.forEach(button => {
    const active = button.dataset.state === (state === "wake" ? "wake" : state);
    button.classList.toggle("active", active);
  });
  if (state === "wake") {
    window.setTimeout(() => setState("idle", true), 1800);
  }
}

function blink() {
  if (currentState === "sleep") return;
  companion.classList.remove("blink");
  void companion.offsetWidth;
  companion.classList.add("blink");
  window.setTimeout(() => companion.classList.remove("blink"), 220);
}

function scheduleIdle() {
  window.clearTimeout(idleTimer);
  if (!autoMode) return;
  idleTimer = window.setTimeout(() => {
    if (currentState === "idle") setState("curious", true);
    else if (currentState === "curious") setState("idle", true);
    scheduleIdle();
  }, 6500 + Math.random() * 5000);
}

buttons.forEach(button => {
  button.addEventListener("click", () => {
    const state = button.dataset.state;
    if (state === "idle") autoMode = true;
    setState(state);
    scheduleIdle();
  });
});

companion.addEventListener("click", () => {
  if (currentState === "sleep") {
    setState("wake");
    autoMode = true;
  } else {
    setState("curious");
    blink();
  }
  scheduleIdle();
});

document.addEventListener("pointermove", event => {
  if (currentState === "sleep") return;
  const eyes = document.querySelectorAll(".iris");
  const x = (event.clientX / window.innerWidth - 0.5) * 9;
  const y = (event.clientY / window.innerHeight - 0.5) * 7;
  eyes.forEach(eye => { eye.style.transform = `translate(${x}px, ${y}px)`; });
});

function randomBlink() {
  if (currentState !== "sleep" && document.visibilityState === "visible") blink();
  window.setTimeout(randomBlink, 2600 + Math.random() * 3900);
}

setState("idle");
scheduleIdle();
randomBlink();
