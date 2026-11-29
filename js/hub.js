const root = document.querySelector("#events");

function makeCard(event) {
  const link = document.createElement("a");
  link.className = "event-card";
  link.href = `./events/${encodeURIComponent(event.id)}/`;
  const kicker = document.createElement("span");
  kicker.className = "event-kicker";
  kicker.textContent = "TECH EVENT";
  const title = document.createElement("h3");
  title.textContent = event.name;
  const description = document.createElement("p");
  description.textContent = event.description || event.subtitle || "イベントのスケジュールを見る";
  const bottom = document.createElement("div");
  bottom.className = "event-bottom";
  const label = document.createElement("span");
  label.textContent = "スケジュールを見る";
  const arrow = document.createElement("span");
  arrow.className = "arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  bottom.append(label, arrow);
  link.append(kicker, title, description, bottom);
  return link;
}

async function initialize() {
  try {
    const response = await fetch(new URL("../events.json", import.meta.url));
    if (!response.ok) throw new Error("イベント一覧を読み込めませんでした");
    const registry = await response.json();
    if (!Array.isArray(registry.events) || registry.events.length === 0) {
      root.innerHTML = '<p class="empty">イベントはまだ登録されていません。</p>';
      return;
    }
    root.replaceChildren(...registry.events.map(makeCard));
  } catch (error) {
    root.textContent = error.message;
  }
}
initialize();