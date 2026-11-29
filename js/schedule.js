const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export function renderSchedule(root, schedule, selected, onSelect) {
  const trackCount = schedule.tracks.length;
  root.style.setProperty("--track-count", trackCount);
  root.innerHTML = schedule.slots.map((slot, slotIndex) => {
    const shared = slot.shared ? `<div class="shared">${escapeHtml(slot.shared)}</div>` : "";
    const tracks = Array.isArray(slot.events)
      ? `<div class="tracks">${schedule.tracks.map((name, trackIndex) => {
          const session = slot.events[trackIndex];
          const isSelected = selected.get(slotIndex) === trackIndex;
          const card = session
            ? `<article class="event selectable${isSelected ? " selected" : ""}" role="button" tabindex="0" aria-pressed="${isSelected}" data-slot="${slotIndex}" data-track="${trackIndex}">
                <span class="tag">${escapeHtml(session[0])}</span>
                <h3>${escapeHtml(session[1])}</h3>
                <div class="meta">${escapeHtml(session[2])}${session[3] ? " · " + escapeHtml(session[3]) : ""}</div>
              </article>`
            : '<div class="empty">—</div>';
          return `<section class="track"><div class="track-name">${escapeHtml(name)}</div>${card}</section>`;
        }).join("")}</div>`
      : "";
    return `<section class="slot"><div class="slot-head"><span>${escapeHtml(slot.time)}</span></div>${shared}${tracks}</section>`;
  }).join("");

  root.onclick = (event) => {
    const card = event.target.closest(".event.selectable");
    if (card) onSelect(Number(card.dataset.slot), Number(card.dataset.track));
  };
  root.onkeydown = (event) => {
    const card = event.target.closest(".event.selectable");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onSelect(Number(card.dataset.slot), Number(card.dataset.track));
    }
  };
}
