// Fills in the status page from /status.json, which nginx reads from the monitoring server.
const DAY = 86400;
const JST = 9 * 3600;
const SEVERITY = ["up", "maintenance", "unknown", "degraded", "down"];
const page = document.querySelector(".status");
const text = page.dataset;
const locale = document.documentElement.lang;

const known = (state = "") => (SEVERITY.includes(state.toLowerCase()) ? state.toLowerCase() : "unknown");
const dayState = (day) =>
  day.countOfDown ? "down" : day.countOfDegraded ? "degraded" : day.countOfUp ? "up" : day.countOfMaintenance ? "maintenance" : "none";
const show = (element, state, label) => {
  element.className = `state ${state}`;
  element.textContent = label;
};

function fill(row, monitor) {
  const state = known(monitor?.currentStatus);
  show(row.querySelector(".state"), state, text[state]);
  const days = monitor?.uptimeData ?? [];
  const uptime = Number.parseFloat(monitor?.uptime);
  const recorded = days.some((day) => dayState(day) !== "none");
  // Rounded down, so that an outage never shows as 100%.
  row.querySelector(".uptime").textContent = recorded && Number.isFinite(uptime) ? `${text.uptime} ${Math.floor(uptime * 100) / 100}%` : "";
  row.querySelector(".days").replaceChildren(
    ...days.map((day) => {
      const bar = document.createElement("i");
      const date = new Date(day.ts * 1000).toLocaleDateString(locale, { month: "long", day: "numeric", timeZone: "Asia/Tokyo" });
      bar.className = dayState(day);
      bar.title = `${date} ${text[bar.className]}`;
      return bar;
    })
  );
  return state;
}

async function update() {
  const overall = page.querySelector(".overall .state");
  const time = page.querySelector(".checked");
  try {
    const end = (Math.floor((Date.now() / 1000 + JST) / DAY) + 1) * DAY - JST;
    const response = await fetch(`/status.json?end=${end}`, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(String(response.status));
    const { data } = await response.json();
    const states = [...page.querySelectorAll("[data-tag]")].map((row) => fill(row, data[row.dataset.tag]));
    const worst = SEVERITY[Math.max(...states.map((state) => SEVERITY.indexOf(state)))];
    show(overall, worst, text[`all${worst}`]);
    time.textContent = text.checked.replace("%", new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
  } catch {
    show(overall, "unknown", text.failed);
    time.textContent = "";
    for (const row of page.querySelectorAll("[data-tag]")) show(row.querySelector(".state"), "unknown", text.unknown);
  }
}

update();
setInterval(() => document.hidden || update(), 60000);
document.addEventListener("visibilitychange", () => document.hidden || update());
