import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, Bell, BellOff, Check, X, Sparkles, ChevronRight } from "lucide-react";
import GarmentIcon from "./components/GarmentIcon.jsx";
import ColorWheelPicker from "./components/ColorWheelPicker.jsx";

const CATEGORIES = [
  { id: "tshirt", label: "T-Shirt", emoji: "👕" },
  { id: "shirt", label: "Shirt", emoji: "👔" },
  { id: "jeans", label: "Jeans", emoji: "👖" },
  { id: "formal_pant", label: "Formal Pant", emoji: "👖" },
  { id: "shorts", label: "Shorts", emoji: "🩳" },
  { id: "jacket", label: "Jacket / Coat", emoji: "🧥" },
  { id: "sweater", label: "Sweater / Hoodie", emoji: "🧶" },
  { id: "dress", label: "Dress", emoji: "👗" },
  { id: "ethnic", label: "Ethnic Wear", emoji: "🥻" },
  { id: "shoes", label: "Shoes", emoji: "👟" },
  { id: "accessory", label: "Accessory", emoji: "🧢" },
  { id: "other", label: "Other", emoji: "👚" },
];

const SWATCHES = [
  { name: "Black", hex: "#1c1a19" },
  { name: "White", hex: "#f6f3ee" },
  { name: "Grey", hex: "#8a847c" },
  { name: "Navy", hex: "#233a52" },
  { name: "Denim Blue", hex: "#3f5b76" },
  { name: "Red", hex: "#a63b30" },
  { name: "Olive", hex: "#5b6b45" },
  { name: "Mustard", hex: "#d69a3c" },
  { name: "Brown", hex: "#6f4e37" },
  { name: "Beige", hex: "#d8c3a5" },
  { name: "Pink", hex: "#c98ba0" },
  { name: "Purple", hex: "#6f5686" },
];

const INK = "#262220";
const PAPER = "#F6F1E7";
const PANEL = "#EFE7D8";
const DENIM = "#3F5B76";
const CLAY = "#B85C4A";
const SAGE = "#6B8F71";
const LINE = "#DED2B8";

function dateKey(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function relativeLabel(i) {
  if (i === 0) return "Today";
  if (i === 1) return "Yesterday";
  return `${i} days ago`;
}

function prettyDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function Hanger({ color = INK, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="4.5" r="1.6" stroke={color} strokeWidth="1.4" />
      <path
        d="M12 6.2v2.1M4 18.5 11 11a1.4 1.4 0 0 1 2 0l7 7.5M2.5 18.5h19"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Hanger color={DENIM} />
      <h2 style={{ fontFamily: "'Fraunces', serif", color: INK }} className="text-lg font-semibold">
        {children}
      </h2>
    </div>
  );
}

const API_URL = import.meta.env.VITE_API_URL;

async function api(path, options) {
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }

  return res.json();
}
export default function App() {
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState({});
  const [settings, setSettings] = useState({ reminderEnabled: false, reminderTime: "08:00" });
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [tab, setTab] = useState("today");
  const [showAdd, setShowAdd] = useState(false);
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const notifiedTodayRef = useRef(false);

  const todayKey = dateKey(new Date());

  useEffect(() => {
    (async () => {
      try {
        const [itemsRes, logsRes, settingsRes] = await Promise.all([
          api("/items"),
          api("/logs"),
          api("/settings"),
        ]);
        setItems(itemsRes);
        setLogs(logsRes);
        setSettings(settingsRes);
      } catch (e) {
        console.error(e);
        setLoadError(
          "Couldn't reach the server. Make sure the backend is running (npm start in the server folder) and MongoDB is connected."
        );
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!settings.reminderEnabled) return;
      const now = new Date();
      const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const alreadyLogged = !!logs[todayKey]?.length;
      if (current === settings.reminderTime && !alreadyLogged && !notifiedTodayRef.current) {
        notifiedTodayRef.current = true;
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("Wardrobe Log", { body: "What are you wearing today? Tap to log your outfit." });
        }
      }
      if (current !== settings.reminderTime) notifiedTodayRef.current = false;
    }, 20000);
    return () => clearInterval(interval);
  }, [settings, logs, todayKey]);

  const enableReminder = async (checked) => {
    if (checked && typeof Notification !== "undefined" && Notification.permission === "default") {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
    }
    const next = { ...settings, reminderEnabled: checked };
    setSettings(next);
    await api("/settings", { method: "PUT", body: JSON.stringify(next) });
  };

  const updateReminderTime = async (time) => {
    const next = { ...settings, reminderTime: time };
    setSettings(next);
    await api("/settings", { method: "PUT", body: JSON.stringify(next) });
  };

  const toggleTodayItem = async (id) => {
    const current = logs[todayKey] || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setLogs({ ...logs, [todayKey]: next });
    await api(`/logs/${todayKey}`, { method: "PUT", body: JSON.stringify({ itemIds: next }) });
  };

  const deleteItem = async (id) => {
    setItems(items.filter((it) => it._id !== id));
    await api(`/items/${id}`, { method: "DELETE" });
  };

  const addItem = async (item) => {
    const created = await api("/items", { method: "POST", body: JSON.stringify(item) });
    setItems((prev) => [...prev, created]);
    setShowAdd(false);
  };

  const lastWornMap = useMemo(() => {
    const map = {};
    const sortedKeys = Object.keys(logs).sort().reverse();
    for (const it of items) {
      let found = null;
      for (const k of sortedKeys) {
        if (logs[k]?.includes(it._id)) {
          found = k;
          break;
        }
      }
      map[it._id] = found;
    }
    return map;
  }, [items, logs]);

  const daysSince = (key) => {
    if (!key) return Infinity;
    const [y, m, d] = key.split("-").map(Number);
    const then = new Date(y, m - 1, d);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    then.setHours(0, 0, 0, 0);
    return Math.round((now - then) / 86400000);
  };

  const unusedItems = items
    .filter((it) => daysSince(lastWornMap[it._id]) >= 7)
    .sort((a, b) => daysSince(lastWornMap[b._id]) - daysSince(lastWornMap[a._id]));

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return dateKey(d);
  });

  const todaySelected = logs[todayKey] || [];
  const notLoggedToday = todaySelected.length === 0;

  if (!loaded) {
    return (
      <div style={{ background: PAPER, color: INK, fontFamily: "'Inter', sans-serif" }} className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2 opacity-70">
          <Hanger />
          <span>Opening your closet…</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ background: PAPER, color: INK, fontFamily: "'Inter', sans-serif" }} className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl p-5 text-center" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
          <div className="text-2xl mb-2">🔌</div>
          <div className="font-semibold mb-1">Can't connect</div>
          <div className="text-sm opacity-70">{loadError}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: PAPER, minHeight: "100vh", fontFamily: "'Inter', sans-serif", color: INK }}>
      <style>{`
        * { box-sizing: border-box; }
        .chip { transition: transform .12s ease; }
        .chip:active { transform: scale(0.97); }
      `}</style>

      <div className="px-5 pt-6 pb-4 sticky top-0 z-10" style={{ background: PAPER, borderBottom: `1px solid ${LINE}` }}>
        <div className="flex items-center gap-2">
          <Hanger color={DENIM} size={22} />
          <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 700 }} className="text-2xl">
            Wardrobe Log
          </h1>
        </div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", color: DENIM, opacity: 0.85 }} className="text-xs mt-1">
          {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </div>

        <div className="flex gap-1 mt-4">
          {[
            ["today", "Today"],
            ["history", "History"],
            ["wardrobe", "Wardrobe"],
            ["settings", "Settings"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="px-3 py-1.5 rounded-full text-sm font-medium"
              style={{
                background: tab === id ? INK : "transparent",
                color: tab === id ? PAPER : INK,
                border: `1px solid ${tab === id ? INK : LINE}`,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-5 max-w-2xl mx-auto">
        {tab === "today" && (
          <>
            {notLoggedToday && (
              <div className="rounded-2xl p-4 mb-5 flex items-start gap-3" style={{ background: "#F0E4DB", border: `1px solid ${CLAY}33` }}>
                <Sparkles size={18} color={CLAY} className="mt-0.5" />
                <div className="text-sm">
                  <div className="font-semibold" style={{ color: CLAY }}>You haven't logged today's outfit yet</div>
                  <div className="opacity-75 mt-0.5">Tap the pieces you're wearing below, then save.</div>
                </div>
              </div>
            )}

            <SectionLabel>What are you wearing today?</SectionLabel>

            {items.length === 0 ? (
              <EmptyWardrobe onAdd={() => setShowAdd(true)} />
            ) : (
              <div className="space-y-4">
                {CATEGORIES.map((cat) => {
                  const catItems = items.filter((it) => it.category === cat.id);
                  if (catItems.length === 0) return null;
                  return (
                    <div key={cat.id}>
                      <div className="text-xs uppercase tracking-wide opacity-60 mb-1.5" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {cat.emoji} {cat.label}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {catItems.map((it) => {
                          const selected = todaySelected.includes(it._id);
                          return (
                            <button
                              key={it._id}
                              onClick={() => toggleTodayItem(it._id)}
                              className="chip flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm"
                              style={{
                                background: selected ? DENIM : PANEL,
                                color: selected ? PAPER : INK,
                                border: `1px solid ${selected ? DENIM : LINE}`,
                              }}
                            >
                              <GarmentIcon category={it.category} color={it.color} size={18} />
                              {it.name}
                              {selected && <Check size={13} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => setShowAdd(true)}
                  className="flex items-center gap-1.5 text-sm mt-2 px-3 py-1.5 rounded-xl"
                  style={{ border: `1px dashed ${LINE}`, color: DENIM }}
                >
                  <Plus size={15} /> Add clothing
                </button>

                <div className="text-sm opacity-70 pt-2">
                  {todaySelected.length} piece{todaySelected.length === 1 ? "" : "s"} selected today
                </div>
              </div>
            )}
          </>
        )}

        {tab === "history" && (
          <>
            <SectionLabel>Last 7 days</SectionLabel>
            <div className="space-y-3 mb-8">
              {last7.map((key, i) => {
                const ids = logs[key] || [];
                const worn = items.filter((it) => ids.includes(it._id));
                return (
                  <div key={key} className="rounded-2xl p-3.5" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-semibold">{relativeLabel(i)}</span>
                      <span className="text-xs opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{prettyDate(key)}</span>
                    </div>
                    {worn.length === 0 ? (
                      <div className="text-sm opacity-50 italic">No outfit logged</div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {worn.map((it) => (
                          <span key={it._id} className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                            <GarmentIcon category={it.category} color={it.color} size={15} />
                            {it.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <SectionLabel>Time to rotate these in</SectionLabel>
            {unusedItems.length === 0 ? (
              <div className="text-sm opacity-60">Everything's been worn in the last week. Nice rotation.</div>
            ) : (
              <div className="space-y-2">
                {unusedItems.map((it) => {
                  const days = daysSince(lastWornMap[it._id]);
                  return (
                    <div key={it._id} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl" style={{ background: "#F0E4DB", border: `1px solid ${CLAY}33` }}>
                      <div className="flex items-center gap-2 text-sm">
                        <GarmentIcon category={it.category} color={it.color} size={17} />
                        {it.name}
                      </div>
                      <span className="text-xs font-medium" style={{ color: CLAY }}>
                        {days === Infinity ? "Never worn" : `${days} days ago`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === "wardrobe" && (
          <>
            <div className="flex items-center justify-between mb-3">
              <SectionLabel>My wardrobe ({items.length})</SectionLabel>
              <button onClick={() => setShowAdd(true)} className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-xl -mt-3" style={{ background: INK, color: PAPER }}>
                <Plus size={15} /> Add
              </button>
            </div>
            {items.length === 0 ? (
              <EmptyWardrobe onAdd={() => setShowAdd(true)} />
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {items.map((it) => {
                  const days = daysSince(lastWornMap[it._id]);
                  return (
                    <div key={it._id} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
                      <div className="flex items-center gap-2.5">
                        <GarmentIcon category={it.category} color={it.color} size={22} />
                        <div>
                          <div className="text-sm font-medium">{it.name}</div>
                          <div className="text-xs opacity-55">
                            {days === Infinity ? "Never worn" : days === 0 ? "Worn today" : `Worn ${days}d ago`}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => deleteItem(it._id)} className="p-1.5 rounded-lg" style={{ color: CLAY }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === "settings" && (
          <>
            <SectionLabel>Daily reminder</SectionLabel>
            <div className="rounded-2xl p-4 mb-4" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  {settings.reminderEnabled ? <Bell size={16} color={DENIM} /> : <BellOff size={16} className="opacity-50" />}
                  Remind me to log my outfit
                </div>
                <button onClick={() => enableReminder(!settings.reminderEnabled)} className="w-11 h-6 rounded-full relative" style={{ background: settings.reminderEnabled ? SAGE : "#c9c0ac" }}>
                  <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all" style={{ left: settings.reminderEnabled ? "22px" : "2px" }} />
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="opacity-70">Time</span>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => updateReminderTime(e.target.value)}
                  className="px-2 py-1 rounded-lg text-sm"
                  style={{ background: PAPER, border: `1px solid ${LINE}` }}
                />
              </div>
              {notifStatus === "denied" && (
                <div className="text-xs mt-2" style={{ color: CLAY }}>
                  Notifications are blocked for this site in your browser settings — turn them on there to receive alerts.
                </div>
              )}
              <div className="text-xs opacity-60 mt-3 leading-relaxed">
                This reminder fires from within Chrome while this tab is open — closing the tab or browser stops it, since
                it's a local web app, not an installed mobile app.
              </div>
            </div>
          </>
        )}
      </div>

      {showAdd && <AddItemModal onClose={() => setShowAdd(false)} onSave={addItem} />}
    </div>
  );
}

function EmptyWardrobe({ onAdd }) {
  return (
    <div className="rounded-2xl p-6 text-center" style={{ background: PANEL, border: `1px dashed ${LINE}` }}>
      <div className="text-3xl mb-2">🧺</div>
      <div className="font-medium mb-1">Your closet is empty</div>
      <div className="text-sm opacity-60 mb-4">Add a few pieces to start logging outfits.</div>
      <button onClick={onAdd} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ background: INK, color: PAPER }}>
        <Plus size={14} className="inline -mt-0.5 mr-1" /> Add clothing
      </button>
    </div>
  );
}

function AddItemModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [color, setColor] = useState(SWATCHES[0].hex);
  const canSave = name.trim().length > 0;

  return (
    <div className="fixed inset-0 z-20 flex items-end sm:items-center justify-center" style={{ background: "rgba(38,34,32,0.45)" }}>
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] overflow-y-auto" style={{ background: PAPER }}>
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontFamily: "'Fraunces', serif" }} className="text-lg font-semibold">Add clothing</h3>
          <button onClick={onClose} className="p-1"><X size={18} /></button>
        </div>

        <label className="text-xs uppercase tracking-wide opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Name</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Blue striped tee"
          className="w-full mt-1 mb-4 px-3 py-2.5 rounded-xl text-sm"
          style={{ background: PANEL, border: `1px solid ${LINE}` }}
        />

        <label className="text-xs uppercase tracking-wide opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Category</label>
        <div className="grid grid-cols-3 gap-2 mt-1.5 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className="flex flex-col items-center gap-1 py-2 rounded-xl text-xs"
              style={{
                background: category === cat.id ? DENIM : PANEL,
                color: category === cat.id ? PAPER : INK,
                border: `1px solid ${category === cat.id ? DENIM : LINE}`,
              }}
            >
              <GarmentIcon category={cat.id} color={color} size={20} />
              {cat.label}
            </button>
          ))}
        </div>

        <label className="text-xs uppercase tracking-wide opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Quick picks</label>
        <div className="flex flex-wrap gap-2 mt-1.5 mb-4">
          {SWATCHES.map((s) => (
            <button
              key={s.hex}
              onClick={() => setColor(s.hex)}
              title={s.name}
              className="w-7 h-7 rounded-full"
              style={{
                background: s.hex,
                border: color.toLowerCase() === s.hex ? `2px solid ${DENIM}` : "1px solid rgba(0,0,0,0.15)",
                boxShadow: color.toLowerCase() === s.hex ? "0 0 0 2px " + PAPER + " inset" : "none",
              }}
            />
          ))}
        </div>

        <label className="text-xs uppercase tracking-wide opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Or pick any shade</label>
        <div className="mt-2 mb-5">
          <ColorWheelPicker value={color} onChange={setColor} />
        </div>

        <button
          disabled={!canSave}
          onClick={() => onSave({ name: name.trim(), category, color })}
          className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5"
          style={{ background: canSave ? INK : "#c9c0ac", color: PAPER }}
        >
          <ChevronRight size={16} /> Save to wardrobe
        </button>
      </div>
    </div>
  );
}
