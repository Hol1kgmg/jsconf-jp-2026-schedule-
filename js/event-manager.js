export async function loadEventRegistry() {
  const response = await fetch(new URL("../events.json", import.meta.url));
  if (!response.ok) throw new Error("イベント一覧を読み込めませんでした");
  const registry = await response.json();
  if (!Array.isArray(registry.events)) throw new Error("events.json の形式が正しくありません");
  return registry.events;
}

export async function loadEvent(event) {
  const response = await fetch(new URL(`../${event.schedule.replace(/^\.\//, "")}`, import.meta.url));
  if (!response.ok) throw new Error(`${event.name} のスケジュールを読み込めませんでした`);
  const data = await response.json();
  if (!Array.isArray(data.tracks) || !Array.isArray(data.slots)) {
    throw new Error(`${event.name} のスケジュールデータの形式が正しくありません`);
  }
  return data;
}
