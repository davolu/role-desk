// A same-origin feed of agent calls. The bridge iframe and this page share it.
// Copyright 2026 David Oluyale

const KEY = "role-desk-incoming";
const CHANNEL = "role-desk-incoming";

/**
 * Remember one agent call on this origin and tell other tabs.
 *
 * :param entry: Tool name and arguments. Do not put a visitor's contact details here.
 */
export function recordIncoming(entry) {
  if (typeof window === "undefined") return;
  const item = { at: new Date().toISOString(), ...entry };
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    localStorage.setItem(KEY, JSON.stringify([item, ...list].slice(0, 20)));
  } catch { /* private mode */ }
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage(item);
    channel.close();
  } catch { /* unsupported */ }
}

/**
 * :return: The remembered calls, newest first.
 */
export function loadIncoming() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/**
 * :param onItem: Called with each new call.
 */
export function watchIncoming(onItem) {
  if (typeof window === "undefined") return;
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => onItem(event.data);
  } catch { /* unsupported */ }
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY || !event.newValue) return;
    try {
      const list = JSON.parse(event.newValue);
      if (list[0]) onItem(list[0]);
    } catch { /* ignore */ }
  });
}

if (typeof window !== "undefined" && document.getElementById("incoming-feed")) {
  const feed = document.getElementById("incoming-feed");
  const count = document.getElementById("incoming-count");
  const rows = loadIncoming().slice(0, 12);
  const draw = () => {
    if (count) count.textContent = String(rows.length);
    feed.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("li");
      empty.textContent = "No agent has called this board in this browser yet.";
      feed.append(empty);
      return;
    }
    for (const row of rows) {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = row.tool || "request";
      const when = document.createElement("span");
      when.textContent = ` ${row.at || ""}`;
      const detail = document.createElement("div");
      detail.textContent = JSON.stringify(row.args || {});
      item.append(title, when, detail);
      feed.append(item);
    }
  };
  draw();
  watchIncoming((item) => {
    if (!item) return;
    if (rows.some((row) => row.at === item.at && row.tool === item.tool)) return;
    rows.unshift(item);
    if (rows.length > 12) rows.pop();
    draw();
  });
}
