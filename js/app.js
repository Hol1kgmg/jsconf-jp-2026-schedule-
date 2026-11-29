import { loadEvent, loadEventRegistry } from "./event-manager.js";
import { renderSchedule } from "./schedule.js";

const elements = {
  title: document.querySelector("#eventTitle"),
  subtitle: document.querySelector("#eventSubtitle"),
  selector: document.querySelector("#eventSelector"),
  schedule: document.querySelector("#schedule"),
  note: document.querySelector("#scheduleNote"),
  footer: document.querySelector("#eventFooter"),
  shareButton: document.querySelector("#shareButton"),
  shareStatus: document.querySelector("#shareStatus")
};

let events = [];
let activeEvent = null;
let activeSchedule = null;
let selected = new Map();

function readSelection(schedule) {
  selected.clear();
  const params = new URLSearchParams(location.search);
  for (const value of params.getAll("s")) {
    const match = value.match(/^(\d+)-(\d+)$/);
    if (!match) continue;
    const slotIndex = Number(match[1]);
    const trackIndex = Number(match[2]);
    if (schedule.slots[slotIndex]?.events?.[trackIndex]) selected.set(slotIndex, trackIndex);
  }
}

function writeUrl() {
  const url = new URL(location.href);
  url.searchParams.set("event", activeEvent.id);
  url.searchParams.delete("s");
  for (const [slotIndex, trackIndex] of selected) {
    url.searchParams.append("s", `${slotIndex}-${trackIndex}`);
  }
  history.replaceState(null, "", url);
}

function updateStatus(message) {
  if (message) {
    elements.shareStatus.textContent = message;
    return;
  }
  const count = selected.size;
  elements.shareStatus.textContent = count
    ? `${count}件のセッションを選択中`
    : "セッションをクリックして選択（各時間帯1つまで）";
}

function render() {
  renderSchedule(elements.schedule, activeSchedule, selected, toggleSelection);
}

function toggleSelection(slotIndex, trackIndex) {
  if (selected.get(slotIndex) === trackIndex) selected.delete(slotIndex);
  else selected.set(slotIndex, trackIndex);
  writeUrl();
  render();
  updateStatus();
}

async function selectEvent(eventId, { updateHistory = true } = {}) {
  const event = events.find((item) => item.id === eventId) ?? events[0];
  if (!event) throw new Error("events.json にイベントが登録されていません");

  const switchingEvent = activeEvent !== null && activeEvent.id !== event.id;
  elements.schedule.innerHTML = '<p class="note">スケジュールを読み込んでいます…</p>';
  activeEvent = event;
  activeSchedule = await loadEvent(event);
  elements.title.textContent = "Tech Event Schedule Manager";
  elements.subtitle.textContent = event.subtitle ? `${activeSchedule.name || event.name} · ${event.subtitle}` : (activeSchedule.name || event.name);
  elements.selector.value = event.id;
  elements.footer.replaceChildren();
  if (event.officialScheduleUrl) {
    const link = document.createElement("a");
    link.href = event.officialScheduleUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = event.officialScheduleLabel || "公式スケジュール";
    elements.footer.append("出典：", link, " · 内容・時刻は公式ページの更新により変更される場合があります。");
  }
  document.title = `Tech Event Schedule Manager | ${activeSchedule.name || event.name}`;

  if (switchingEvent) selected.clear();
  else readSelection(activeSchedule);
  if (updateHistory) writeUrl();
  render();
  updateStatus();
}

async function initialize() {
  events = await loadEventRegistry();
  elements.selector.replaceChildren(...events.map((event) => {
    const option = document.createElement("option");
    option.value = event.id;
    option.textContent = event.name;
    return option;
  }));

  const pathParts = location.pathname.split("/").filter(Boolean);
  const pathEvent = pathParts[pathParts.length - 2] === "events" ? pathParts[pathParts.length - 1] : null;
  const requestedEvent = new URLSearchParams(location.search).get("event") || (pathEvent ? decodeURIComponent(pathEvent) : null);
  await selectEvent(requestedEvent, { updateHistory: !requestedEvent || events.some((event) => event.id === requestedEvent) });
}

elements.selector.addEventListener("change", async (event) => {
  try {
    await selectEvent(event.target.value);
  } catch (error) {
    elements.schedule.textContent = error.message;
  }
});

elements.shareButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    updateStatus("共有URLをコピーしました！");
  } catch {
    updateStatus("URLをアドレスバーからコピーしてください");
    window.prompt("共有URL", location.href);
  }
});

initialize().catch((error) => {
  elements.schedule.textContent = error.message;
});
