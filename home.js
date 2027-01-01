const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
function toggle(open) {
  $("#nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
  $("#menu").textContent = open ? "×" : "☰";
}
document.addEventListener("click", (e) =>
  toggle(e.target === $("#menu") && !$("#nav").classList.contains("open")),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
function select(s, n) {
  all(s).forEach((b, i) => b.setAttribute("aria-pressed", i === n));
}
const narrow = $("#explain").textContent;
all(".tabs button").forEach(
  (b, i) =>
    (b.onclick = () => {
      select(".tabs button", i);
      $("#air").src = "img/airway-" + (i ? "narrow" : "open") + "-v4.webp";
      $("#air").alt = b.textContent;
      $("#explain").textContent = i
        ? narrow
        : "With more space behind your tongue and soft palate, air can move through your throat more easily.";
    }),
);
const cues = [
  "Close your lips and relax your jaw. Breathe through your nose.",
  "Press your whole tongue against the roof of your mouth.",
  "Release the pressure and let your tongue rest.",
];
let timer;
function pose(i) {
  select(".steps button", i);
  $("#press").classList.toggle("lift", i === 1);
  $("#cue").textContent = cues[i];
}
function stop() {
  clearTimeout(timer);
  timer = null;
  $("#play").textContent = "▶ Play demonstration";
}
function run(i) {
  if (i === 3) return stop();
  pose(i);
  $("#play").textContent = "■ Stop demonstration";
  timer = setTimeout(() => run(i + 1), [2600, 5000, 2000][i]);
}
$("#play").onclick = () => {
  if (timer) {
    stop();
    pose(0);
  } else run(0);
};
all(".steps button").forEach(
  (b, i) =>
    (b.onclick = () => {
      stop();
      pose(i);
    }),
);
pose(0);
const slides = [
  [
    "app3-morning",
    "How was last night?",
    "Review your snore score over breakfast. Connect a compatible watch or ring to see your sleep data too.",
  ],
  [
    "app3-airway",
    "Your 13-minute routine",
    "Follow the exercises on screen. The timer tells you when to press, hold and relax.",
  ],
  [
    "watch-apple-device",
    "Leave your phone on the bench",
    "A compatible watch can guide you through each hold and buzz when it’s time to rest.",
  ],
  [
    "app3-train",
    "Make time to move",
    "Choose a strength or cardio session that suits your fitness level and the time you have.",
  ],
  [
    "app3-bedcheck",
    "Settle in for the night",
    "Wind down, check in and start your recording before you go to sleep.",
  ],
  [
    "app3-progress",
    "Look back at your progress",
    "Compare your recent nights with where you started. Look for patterns over time.",
  ],
];
let n = 0,
  start;
function slide(i) {
  n = (i + 6) % 6;
  const [src, title, desc] = slides[n];
  $("#shot").src = "img/" + src + ".webp";
  $("#shot").alt = $("#title").textContent = title;
  $("#desc").textContent = desc;
  $("#dots").innerHTML = slides
    .map((_, j) => (j === n ? '<i class="on"></i>' : "<i></i>"))
    .join("");
  $("#dots").ariaLabel = "Screen " + (n + 1) + " of 6";
}
slide(0);
all(".controls button").forEach(
  (b, i) => (b.onclick = () => slide(n + (i ? 1 : -1))),
);
$("#day").ontouchstart = (e) => (start = e.touches[0]);
$("#day").ontouchend = (e) => {
  const t = e.changedTouches[0],
    dx = start.clientX - t.clientX;
  if (Math.abs(dx) > Math.max(42, Math.abs(start.clientY - t.clientY)))
    slide(n + Math.sign(dx));
};
let missed = false,
  first = $("#line").textContent;
$("#react").onclick = () => {
  missed = !missed;
  $(".cliff img").src = "img/cliff-" + (missed ? "back" : "hello") + ".webp";
  $(".cliff img").alt = missed
    ? "Cliff welcoming you back with open arms"
    : "Cliff waving";
  $("#line").textContent = missed ? "“Good to see you back.”" : first;
  $("#react").textContent = missed ? "Back to the start →" : "Missed a day? →";
};
$("#stages").innerHTML = ["Awaken", "Build", "Reclaim", "Thrive"]
  .map(
    (name, i) =>
      '<details name="stage"><summary><img alt="" src="img/' +
      (i ? "journey-" + i : "stage0") +
      '.webp"><span><aside>Weeks ' +
      (1 + 13 * i) +
      "–" +
      (13 + 13 * i) +
      "</aside>" +
      name +
      "</span></summary>" +
      [
        "Learn the airway exercises and make them a daily habit.",
        "Strengthen your breathing, and your body if you choose. Work towards quieter nights.",
        "Aim for better sleep and more energy for the things you’ve been skipping.",
        "Keep the habits going for a more active life.",
      ][i] +
      "</details>",
  )
  .join("");
function expandTarget() {
  if (["#levels", "#membership"].includes(location.hash))
    $(location.hash).open = true;
}
addEventListener("hashchange", expandTarget);
expandTarget();
