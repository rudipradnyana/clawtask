// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import webpush from "web-push";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = parseInt(process.env.PORT || "3000", 10);
app.use(express.json());
var VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || "BGdZgo1WLZnUKVMgXbMEnpcpvMifj9JYhJ9wcqmInEJF4KsyR2KkHM6tZx1eKNZhByAafDZliZc2E_xLy1RTYKw";
var VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || "2saTpbFfSDJKF99D7k5FMahmpyW_yi8UuQFC9uA2H38";
webpush.setVapidDetails("mailto:clawtask@app.local", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
var DATA_DIR = path.join(__dirname, "data");
var DATA_FILE = path.join(DATA_DIR, "todos.json");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
var defaultInitialTodos = [
  {
    id: "claw-1",
    title: "Siapkan integrasi Siri Shortcut di iPhone",
    completed: false,
    priority: "high",
    category: "Setup",
    dueDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    dueTime: "09:00",
    notes: "Buka menu Panduan Siri di aplikasi ini untuk pasang shortcut 1-tap",
    source: "web",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "claw-2",
    title: "Hubungkan AI Agent OpenClaw via Webhook API",
    completed: false,
    priority: "urgent",
    category: "AI Agent",
    dueDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    dueTime: "11:00",
    notes: "Kirim POST request ke /api/todos dari OpenClaw atau bot automasi",
    source: "openclaw",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "claw-3",
    title: "Aktifkan notifikasi widget di Lock Screen",
    completed: false,
    priority: "medium",
    category: "Mobile iOS",
    dueDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    dueTime: "14:30",
    notes: "Notifikasi akan muncul beruntun di layar kunci iOS",
    source: "siri",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "claw-4",
    title: "Review belanja mingguan & checklist rumah",
    completed: true,
    priority: "low",
    category: "Personal",
    notes: "Selesai diinput via suara Siri",
    source: "siri",
    createdAt: new Date(Date.now() - 36e5).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    completedAt: (/* @__PURE__ */ new Date()).toISOString()
  }
];
function loadTodos() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.error("Error reading todos file:", err);
  }
  saveTodos(defaultInitialTodos);
  return defaultInitialTodos;
}
function saveTodos(todos) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving todos file:", err);
  }
}
var API_KEY_FILE = path.join(DATA_DIR, "apikey.txt");
var currentApiKey = "claw-secret-" + Math.random().toString(36).substring(2, 10);
if (fs.existsSync(API_KEY_FILE)) {
  try {
    currentApiKey = fs.readFileSync(API_KEY_FILE, "utf-8").trim();
  } catch {
  }
} else {
  fs.writeFileSync(API_KEY_FILE, currentApiKey, "utf-8");
}
var SUBS_FILE = path.join(DATA_DIR, "subscriptions.json");
function loadSubscriptions() {
  try {
    if (fs.existsSync(SUBS_FILE)) {
      return JSON.parse(fs.readFileSync(SUBS_FILE, "utf-8"));
    }
  } catch {
  }
  return [];
}
function saveSubscriptions(subs) {
  fs.writeFileSync(SUBS_FILE, JSON.stringify(subs, null, 2), "utf-8");
}
async function sendPushToAll(payload) {
  const subs = loadSubscriptions();
  const failed = [];
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: sub.keys },
        JSON.stringify(payload)
      );
    } catch (err) {
      if (err.statusCode === 410 || err.statusCode === 404) {
        failed.push(sub.endpoint);
      }
    }
  }
  if (failed.length > 0) {
    const cleaned = subs.filter((s) => !failed.includes(s.endpoint));
    saveSubscriptions(cleaned);
  }
}
var notifiedIds = /* @__PURE__ */ new Set();
setInterval(async () => {
  const todos = loadTodos().filter((t) => !t.completed && t.dueDate);
  const now = /* @__PURE__ */ new Date();
  for (const todo of todos) {
    if (notifiedIds.has(todo.id)) continue;
    const dueDateTime = /* @__PURE__ */ new Date(`${todo.dueDate}T${todo.dueTime || "09:00"}:00`);
    const diffMs = dueDateTime.getTime() - now.getTime();
    const diffMinutes = diffMs / 6e4;
    if (diffMinutes <= 10 && diffMinutes > -1) {
      notifiedIds.add(todo.id);
      const label = diffMinutes <= 1 ? "sekarang!" : `dalam ${Math.round(diffMinutes)} menit`;
      await sendPushToAll({
        title: `\u23F0 Reminder: ${todo.title}`,
        body: `Tugas ini jatuh tempo ${label} \u2014 Prioritas: ${todo.priority.toUpperCase()}`,
        tag: `due-${todo.id}`,
        todoId: todo.id,
        requireInteraction: todo.priority === "urgent" || todo.priority === "high",
        url: "/"
      });
    }
  }
}, 6e4);
app.get("/api/todos", (req, res) => {
  const todos = loadTodos();
  const { completed, category, source, search } = req.query;
  let filtered = todos;
  if (completed !== void 0) {
    const isCompleted = completed === "true";
    filtered = filtered.filter((t) => t.completed === isCompleted);
  }
  if (category && typeof category === "string") {
    filtered = filtered.filter((t) => t.category.toLowerCase() === category.toLowerCase());
  }
  if (source && typeof source === "string") {
    filtered = filtered.filter((t) => t.source === source);
  }
  if (search && typeof search === "string") {
    const q = search.toLowerCase();
    filtered = filtered.filter((t) => t.title.toLowerCase().includes(q) || t.notes && t.notes.toLowerCase().includes(q));
  }
  res.json({
    success: true,
    count: filtered.length,
    total: todos.length,
    todos: filtered
  });
});
app.post("/api/todos", (req, res) => {
  const { title, priority, category, dueDate, dueTime, notes, source } = req.body;
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Field "title" is required.'
    });
  }
  const validPriorities = ["low", "medium", "high", "urgent"];
  const assignedPriority = validPriorities.includes(priority) ? priority : "medium";
  const newTodo = {
    id: "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).substr(2, 4),
    title: title.trim(),
    completed: false,
    priority: assignedPriority,
    category: category && typeof category === "string" ? category.trim() : "General",
    dueDate: dueDate || void 0,
    dueTime: dueTime || void 0,
    notes: notes || void 0,
    source: ["web", "siri", "openclaw", "api"].includes(source) ? source : "api",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const todos = loadTodos();
  todos.unshift(newTodo);
  saveTodos(todos);
  return res.status(201).json({
    success: true,
    message: "Tugas berhasil ditambahkan.",
    todo: newTodo
  });
});
app.patch("/api/todos/:id", (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const todos = loadTodos();
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Todo not found" });
  }
  const existing = todos[index];
  const completedChanged = updates.completed !== void 0 && updates.completed !== existing.completed;
  todos[index] = {
    ...existing,
    ...updates,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    completedAt: updates.completed ? existing.completedAt || (/* @__PURE__ */ new Date()).toISOString() : void 0
  };
  saveTodos(todos);
  return res.json({
    success: true,
    todo: todos[index]
  });
});
app.delete("/api/todos/:id", (req, res) => {
  const { id } = req.params;
  const todos = loadTodos();
  const filtered = todos.filter((t) => t.id !== id);
  if (filtered.length === todos.length) {
    return res.status(404).json({ success: false, error: "Todo not found" });
  }
  saveTodos(filtered);
  return res.json({ success: true, message: "Tugas berhasil dihapus" });
});
app.get("/api/push/vapid-key", (_req, res) => {
  res.json({ success: true, publicKey: VAPID_PUBLIC_KEY });
});
app.post("/api/push/subscribe", (req, res) => {
  const { endpoint, keys } = req.body;
  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    return res.status(400).json({ success: false, error: "Invalid subscription object" });
  }
  const subs = loadSubscriptions();
  const exists = subs.find((s) => s.endpoint === endpoint);
  if (!exists) {
    subs.push({ endpoint, keys, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
    saveSubscriptions(subs);
  }
  return res.json({ success: true, message: "Subscribed to push notifications" });
});
app.delete("/api/push/subscribe", (req, res) => {
  const { endpoint } = req.body;
  const subs = loadSubscriptions().filter((s) => s.endpoint !== endpoint);
  saveSubscriptions(subs);
  return res.json({ success: true, message: "Unsubscribed" });
});
app.post("/api/push/test", async (req, res) => {
  await sendPushToAll({
    title: "\u{1F9EA} ClawTask Test",
    body: "Push notification berhasil! Kamu akan dapat notif saat tugas hampir jatuh tempo.",
    tag: "test-notif",
    url: "/"
  });
  return res.json({ success: true, message: "Test notification sent" });
});
app.post("/api/agent/command", (req, res) => {
  const { command, source = "openclaw" } = req.body;
  if (!command || typeof command !== "string") {
    return res.status(400).json({
      success: false,
      error: 'Parameter "command" text string is required.'
    });
  }
  const raw = command.trim();
  const lower = raw.toLowerCase();
  if (lower.startsWith("lihat") || lower.startsWith("apa saja") || lower.startsWith("list") || lower.startsWith("daftar")) {
    const todos2 = loadTodos().filter((t) => !t.completed);
    const summary = todos2.length === 0 ? "Tidak ada tugas yang tertunda! Semuanya beres." : `Ada ${todos2.length} tugas aktif: ` + todos2.slice(0, 5).map((t, idx) => `${idx + 1}. ${t.title}`).join(", ");
    return res.json({
      success: true,
      action: "list",
      speech: summary,
      todos: todos2
    });
  }
  let priority = "medium";
  if (lower.includes("urgent") || lower.includes("mendesak") || lower.includes("darurat")) {
    priority = "urgent";
  } else if (lower.includes("penting") || lower.includes("prioritas tinggi") || lower.includes("high")) {
    priority = "high";
  } else if (lower.includes("santai") || lower.includes("low") || lower.includes("nanti saja")) {
    priority = "low";
  }
  let category = "General";
  if (lower.includes("kantor") || lower.includes("kerja") || lower.includes("proyek") || lower.includes("meeting")) {
    category = "Work";
  } else if (lower.includes("beli") || lower.includes("belanja") || lower.includes("supermarket") || lower.includes("pasar")) {
    category = "Shopping";
  } else if (lower.includes("rumah") || lower.includes("pribadi") || lower.includes("keluarga")) {
    category = "Personal";
  } else if (lower.includes("ide") || lower.includes("catatan")) {
    category = "Ideas";
  }
  let dueDate = void 0;
  let dueTime = void 0;
  const now = /* @__PURE__ */ new Date();
  const engTimeMatch = lower.match(/(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  const indoTimeMatch = lower.match(/(?:jam|pukul)?\s*(\d{1,2})(?::(\d{2}))?\s*(pagi|siang|sore|malam)?/i);
  if (engTimeMatch) {
    let hours = parseInt(engTimeMatch[1], 10);
    const minutes = engTimeMatch[2] ? parseInt(engTimeMatch[2], 10) : 0;
    const period = engTimeMatch[3].toLowerCase();
    if (period === "pm" && hours < 12) hours += 12;
    if (period === "am" && hours === 12) hours = 0;
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      dueTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }
  } else if (indoTimeMatch && (indoTimeMatch[0].includes("jam") || indoTimeMatch[0].includes("pukul") || indoTimeMatch[2])) {
    let hours = parseInt(indoTimeMatch[1], 10);
    const minutes = indoTimeMatch[2] ? parseInt(indoTimeMatch[2], 10) : 0;
    const period = indoTimeMatch[3];
    if (period === "sore" || period === "malam") {
      if (hours < 12) hours += 12;
    } else if (period === "siang") {
      if (hours < 12 && hours >= 1 && hours <= 3) hours += 12;
    } else if (period === "pagi") {
      if (hours === 12) hours = 0;
    }
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      dueTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }
  }
  if (lower.includes("besok") || lower.includes("tomorrow")) {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    dueDate = tomorrow.toISOString().split("T")[0];
  } else if (lower.includes("lusa")) {
    const dayAfter = new Date(now);
    dayAfter.setDate(now.getDate() + 2);
    dueDate = dayAfter.toISOString().split("T")[0];
  } else if (lower.includes("hari ini") || lower.includes("today")) {
    dueDate = now.toISOString().split("T")[0];
  } else if (dueTime && !dueDate) {
    dueDate = now.toISOString().split("T")[0];
  }
  let title = raw;
  title = title.replace(/^(ingatkan saya untuk|ingatkan saya|tolong ingatkan|tambahkan tugas|tambah tugas|catat tugas|buat reminder|ingat untuk|catat to do|tambah to do|remind me to|remind me|add a task to|add task|create a task to|create task|make a task to|make a|set a reminder to)\s+/i, "").trim();
  title = title.replace(/\s*(prioritas|priority)?\s*(tinggi|high|urgent|mendesak|darurat|santai|low|nanti saja|medium)\s*$/i, "").trim();
  title = title.charAt(0).toUpperCase() + title.slice(1);
  const newTodo = {
    id: "cmd-" + Date.now().toString(36),
    title,
    completed: false,
    priority,
    category,
    dueDate,
    dueTime,
    source: ["siri", "openclaw"].includes(source) ? source : "openclaw",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const todos = loadTodos();
  todos.unshift(newTodo);
  saveTodos(todos);
  let dateInfo = "";
  if (dueDate) {
    dateInfo += ` tanggal ${dueDate}`;
  }
  if (dueTime) {
    dateInfo += ` jam ${dueTime}`;
  }
  const speech = `Siap! Tugas "${title}" berhasil dicatat ke ClawTask${dateInfo} dengan prioritas ${priority}.`;
  return res.json({
    success: true,
    action: "created",
    speech,
    message: speech,
    todo: newTodo
  });
});
app.get("/api/siri/summary", (req, res) => {
  const todos = loadTodos().filter((t) => !t.completed);
  if (todos.length === 0) {
    return res.send("Semua tugas kamu sudah selesai!");
  }
  const lines = todos.map((t, i) => `${i + 1}. [${t.priority.toUpperCase()}] ${t.title}`);
  return res.send(`Kamu punya ${todos.length} tugas aktif:
${lines.join("\n")}`);
});
app.get("/api/system/info", (req, res) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.get("host") || "localhost:3000";
  const baseUrl = `${protocol}://${host}`;
  res.json({
    success: true,
    appUrl: baseUrl,
    apiKey: currentApiKey,
    endpoints: {
      getTodos: `${baseUrl}/api/todos`,
      createTodo: `${baseUrl}/api/todos`,
      agentCommand: `${baseUrl}/api/agent/command`,
      siriSummary: `${baseUrl}/api/siri/summary`,
      calendarIcs: `${baseUrl}/api/calendar.ics`
    },
    siriShortcutGuide: {
      url: `${baseUrl}/api/agent/command`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": currentApiKey
      },
      bodyTemplate: {
        command: "Shortcut Input atau Dikte Siri",
        source: "siri"
      }
    },
    openclawGuide: {
      toolName: "clawtask_manage",
      description: "Tambah, periksa, atau selesaikan todo list pengguna di ClawTask",
      apiUrl: `${baseUrl}/api/todos`,
      apiKey: currentApiKey
    }
  });
});
app.get("/api/calendar.ics", (req, res) => {
  const todos = loadTodos().filter((t) => !t.completed);
  const now = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  let ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClawTask//iOS ToDo Feed//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:ClawTask To-Dos",
    "X-WR-TIMEZONE:Asia/Jakarta"
  ];
  todos.forEach((t) => {
    const dt = new Date(t.createdAt).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    ics.push(
      "BEGIN:VTODO",
      `UID:${t.id}@clawtask.app`,
      `DTSTAMP:${now}`,
      `CREATED:${dt}`,
      `SUMMARY:${t.title}`,
      `STATUS:NEEDS-ACTION`,
      `PRIORITY:${t.priority === "urgent" ? "1" : t.priority === "high" ? "2" : t.priority === "medium" ? "5" : "9"}`,
      `DESCRIPTION:${t.notes || "Dibuat via " + t.source}`,
      "END:VTODO"
    );
  });
  ics.push("END:VCALENDAR");
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="clawtask.ics"');
  res.send(ics.join("\r\n"));
});
async function startServer() {
  const isDev = process.env.NODE_ENV !== "production";
  if (isDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ClawTask full-stack server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
