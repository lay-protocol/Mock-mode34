const LEGACY_START_DATE = new Date(2026, 11, 3);
const STORAGE_KEY = "monk_mode_infinite_v1";
const LEGACY_STORAGE_KEYS = ["monk_mode_118_purple_v4", "monk_mode_118_purple_v3"];

const TASK_STICKERS = [
  {
    key: "target",
    label: "เป้าหมาย",
    color: "#22d3ee",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="#22d3ee"/></svg>'
  },
  {
    key: "sunrise",
    label: "ตื่นเช้า",
    color: "#fbbf24",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m4.93 10.93 2.83 2.83"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-2.83 2.83"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0" fill="#fbbf24" fill-opacity="0.25"/></svg>'
  },
  {
    key: "dumbbell",
    label: "ออกกำลังกาย",
    color: "#34d399",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>'
  },
  {
    key: "book",
    label: "เรียน/อ่าน",
    color: "#a855f7",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
  },
  {
    key: "code",
    label: "โค้ด/งาน",
    color: "#38bdf8",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
  },
  {
    key: "bolt",
    label: "โฟกัส",
    color: "#facc15",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#facc15" fill-opacity="0.2" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
  },
  {
    key: "drop",
    label: "ดื่มน้ำ",
    color: "#60a5fa",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#60a5fa" fill-opacity="0.25" stroke="#60a5fa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>'
  },
  {
    key: "shield",
    label: "งดสิ่งรบกวน",
    color: "#f43f5e",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#f43f5e" fill-opacity="0.2" stroke="#fb7185" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
  },
  {
    key: "brain",
    label: "สมาธิ",
    color: "#f472b6",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'
  },
  {
    key: "moon",
    label: "พักผ่อน",
    color: "#818cf8",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#818cf8" fill-opacity="0.22" stroke="#a5b4fc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'
  },
  {
    key: "trophy",
    label: "ความสำเร็จ",
    color: "#fb923c",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#fb923c" fill-opacity="0.2" stroke="#fb923c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
  },
  {
    key: "star",
    label: "พิเศษ",
    color: "#fde047",
    svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#fde047" fill-opacity="0.25" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  }
];

function getStickerObj(key, catFallback) {
  if (key) {
    const found = TASK_STICKERS.find(function (s) { return s.key === key; });
    if (found) return found;
  }
  if (catFallback) {
    if (catFallback.indexOf("เช้า") !== -1) return TASK_STICKERS[1];
    if (catFallback.indexOf("สุขภาพ") !== -1 || catFallback.indexOf("ออกกำลัง") !== -1) return TASK_STICKERS[2];
    if (catFallback.indexOf("ค่ำ") !== -1 || catFallback.indexOf("พักผ่อน") !== -1) return TASK_STICKERS[9];
  }
  return TASK_STICKERS[0];
}

const FLAME_TIERS = [
  { level: 0, minDays: 0, shortLabel: "ดับ", name: "ไฟดับ • ทำครบเกณฑ์ 80% เพื่อจุดไฟ", gradId: "flameGray", color: "#9ca3af", glow: "rgba(156, 163, 175, 0.15)", border: "rgba(255, 255, 255, 0.08)", barBg: "linear-gradient(90deg, #6b7280, #9ca3af)" },
  { level: 1, minDays: 1, shortLabel: "1d ส้มทอง", name: "ระดับ 1 • ไฟเริ่มต้น (ส้มทอง)", gradId: "flameOrange", color: "#fb923c", glow: "rgba(249, 115, 22, 0.4)", border: "rgba(249, 115, 22, 0.5)", barBg: "linear-gradient(90deg, #ea580c, #facc15)" },
  { level: 2, minDays: 3, shortLabel: "3d แดงเพลิง", name: "ระดับ 2 • ไฟแดงเพลิง TikTok", gradId: "flameTikTok", color: "#ff3b6b", glow: "rgba(255, 42, 95, 0.46)", border: "rgba(255, 42, 95, 0.56)", barBg: "linear-gradient(90deg, #dc2626, #ff2a5f, #fb923c)" },
  { level: 3, minDays: 10, shortLabel: "10d ชมพูนีออน", name: "ระดับ 3 • ไฟชมพูนีออน", gradId: "flamePink", color: "#f472b6", glow: "rgba(236, 72, 153, 0.46)", border: "rgba(236, 72, 153, 0.56)", barBg: "linear-gradient(90deg, #be185d, #ec4899, #f9a8d4)" },
  { level: 4, minDays: 30, shortLabel: "30d ฟ้าพลาสมา", name: "ระดับ 4 • ไฟฟ้าพลาสมา", gradId: "flameBlue", color: "#22d3ee", glow: "rgba(6, 182, 212, 0.48)", border: "rgba(34, 211, 238, 0.58)", barBg: "linear-gradient(90deg, #1d4ed8, #06b6d4, #67e8f9)" },
  { level: 5, minDays: 60, shortLabel: "60d ม่วงอัลตรา", name: "ระดับ 5 • ไฟม่วงอัลตรา", gradId: "flameViolet", color: "#c084fc", glow: "rgba(168, 85, 247, 0.5)", border: "rgba(168, 85, 247, 0.6)", barBg: "linear-gradient(90deg, #7c3aed, #d946ef, #fde047)" },
  { level: 6, minDays: 90, shortLabel: "90d+ ออโรร่า", name: "ระดับ 6 • ไฟออโรร่าทองคำขาว", gradId: "flameMythic", color: "#fde047", glow: "rgba(250, 204, 21, 0.52)", border: "rgba(52, 211, 153, 0.65)", barBg: "linear-gradient(90deg, #f59e0b, #10b981, #22d3ee, #e879f9)" }
];

const THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const SHORT_DAYS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const SHORT_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

function getTodayDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function toDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function parseDateKey(keyStr) {
  const parts = keyStr.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDays(dateObj, delta) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  d.setDate(d.getDate() + delta);
  return d;
}

function isSameDate(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}

function getDayDiffFromToday(targetDate) {
  const today = getTodayDate();
  const cleanTarget = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  return Math.round((cleanTarget - today) / 86400000);
}

let state = loadState();
let selectedDate = getTodayDate();
let calendarViewYear = selectedDate.getFullYear();
let calendarViewMonth = selectedDate.getMonth();
let previewTierLevel = null;
let previewTimeout = null;
let toastTimeout = null;
let newTaskMode = "daily";
let selectedAddSticker = "target";

function getTasksForDate(dateObj) {
  const key = toDateKey(dateObj);
  return state.tasks.filter(function (t) {
    if (!t.repeat || t.repeat === "daily") return true;
    return t.repeat === "once" && t.dateKey === key;
  });
}

function switchTab(tabName) {
  document.querySelectorAll(".view-section").forEach(function (el) { el.classList.remove("active"); });
  document.querySelectorAll(".dock-btn").forEach(function (el) { el.classList.remove("active"); });
  document.getElementById("view" + tabName).classList.add("active");
  document.getElementById("dock" + tabName).classList.add("active");

  if (tabName === "Matrix") {
    calendarViewYear = selectedDate.getFullYear();
    calendarViewMonth = selectedDate.getMonth();
    renderCalendar();
  } else if (tabName === "Friends" && window.MonkFriends) {
    window.MonkFriends.onTabOpened();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function playIgniteSound(isLevelUp) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    const notes = isLevelUp ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 783.99];
    notes.forEach(function (freq, idx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.38);
    });
  } catch (e) {}
}

function showStreakToast(text, borderColor) {
  const toast = document.getElementById("streakToast");
  toast.textContent = text;
  toast.style.borderColor = borderColor || "rgba(251, 146, 60, 0.7)";
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(function () { toast.classList.remove("show"); }, 3200);
}

function migrateLegacyData(legacyParsed) {
  const newRecords = {};
  const newNotes = {};

  if (legacyParsed.records) {
    Object.keys(legacyParsed.records).forEach(function (k) {
      if (k.indexOf("-") !== -1) {
        newRecords[k] = legacyParsed.records[k];
      } else {
        const dayIdx = parseInt(k, 10);
        if (!isNaN(dayIdx) && dayIdx >= 1) {
          const dateKey = toDateKey(addDays(LEGACY_START_DATE, dayIdx - 1));
          newRecords[dateKey] = legacyParsed.records[k];
        }
      }
    });
  }

  if (legacyParsed.notes) {
    Object.keys(legacyParsed.notes).forEach(function (k) {
      if (k.indexOf("-") !== -1) {
        newNotes[k] = legacyParsed.notes[k];
      } else {
        const dayIdx = parseInt(k, 10);
        if (!isNaN(dayIdx) && dayIdx >= 1) {
          const dateKey = toDateKey(addDays(LEGACY_START_DATE, dayIdx - 1));
          newNotes[dateKey] = legacyParsed.notes[k];
        }
      }
    });
  }

  const normalizedTasks = Array.isArray(legacyParsed.tasks)
    ? legacyParsed.tasks.map(function (t) {
        return {
          id: t.id,
          cat: t.cat || "เป้าหมายประจำวัน",
          label: t.label,
          sub: t.sub || "",
          sticker: t.sticker || "",
          repeat: t.repeat || "daily",
          dateKey: t.dateKey || null
        };
      })
    : [];

  return { tasks: normalizedTasks, records: newRecords, notes: newNotes };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const normalizedTasks = Array.isArray(parsed.tasks)
        ? parsed.tasks.map(function (t) {
            return {
              id: t.id,
              cat: t.cat || "เป้าหมายประจำวัน",
              label: t.label,
              sub: t.sub || "",
              sticker: t.sticker || "",
              repeat: t.repeat || "daily",
              dateKey: t.dateKey || null
            };
          })
        : [];
      return { tasks: normalizedTasks, records: parsed.records || {}, notes: parsed.notes || {} };
    }

    for (let i = 0; i < LEGACY_STORAGE_KEYS.length; i++) {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEYS[i]);
      if (legacyRaw) {
        const migrated = migrateLegacyData(JSON.parse(legacyRaw));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch (e) {}
  return { tasks: [], records: {}, notes: {} };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCategoryClass(catName) {
  if (catName.indexOf("เช้า") !== -1) return "cat-morning";
  if (catName.indexOf("เป้าหมาย") !== -1) return "cat-goal";
  if (catName.indexOf("สุขภาพ") !== -1 || catName.indexOf("ออกกำลัง") !== -1) return "cat-health";
  if (catName.indexOf("ค่ำ") !== -1 || catName.indexOf("พักผ่อน") !== -1) return "cat-night";
  return "cat-default";
}

function isDatePassed(dateObj) {
  const key = toDateKey(dateObj);
  const rec = state.records[key] || {};
  const dayTasks = getTasksForDate(dateObj);
  const total = dayTasks.length;
  if (total === 0) return false;
  const done = dayTasks.filter(function (t) { return !!rec[t.id]; }).length;
  return (done / total) >= 0.8;
}

function isDatePartial(dateObj) {
  const key = toDateKey(dateObj);
  const rec = state.records[key] || {};
  const dayTasks = getTasksForDate(dateObj);
  const done = dayTasks.filter(function (t) { return !!rec[t.id]; }).length;
  return done > 0 && !isDatePassed(dateObj);
}

function getTierForStreak(streakDays) {
  let matched = FLAME_TIERS[0];
  for (let i = 0; i < FLAME_TIERS.length; i++) {
    if (streakDays >= FLAME_TIERS[i].minDays) matched = FLAME_TIERS[i];
  }
  return matched;
}

function getNextTier(currentLevel) {
  return FLAME_TIERS.find(function (t) { return t.level === currentLevel + 1; }) || null;
}

function getStreakInfoForDate(targetDate) {
  const todayPassed = isDatePassed(targetDate);
  let streak = 0;
  let cursor = todayPassed ? new Date(targetDate) : addDays(targetDate, -1);

  let safety = 0;
  while (safety < 36500 && isDatePassed(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
    safety++;
  }

  let status = "unlit";
  if (todayPassed) status = "lit";
  else if (streak > 0) status = "pending";

  return { streak: streak, todayPassed: todayPassed, status: status };
}

function computeSummaryMetrics() {
  const keys = Object.keys(state.records).sort();
  let passedTotal = 0;
  let maxStreak = 0;
  let curRun = 0;
  let prevDateObj = null;
  let activeDaysCount = 0;
  let totalCheckedTasks = 0;

  keys.forEach(function (k) {
    const dObj = parseDateKey(k);
    const rec = state.records[k] || {};
    const dayTasks = getTasksForDate(dObj);
    const doneOnDay = dayTasks.filter(function (t) { return !!rec[t.id]; }).length;
    totalCheckedTasks += doneOnDay;

    if (dayTasks.length > 0 && (doneOnDay > 0 || isDatePassed(dObj))) {
      activeDaysCount++;
    }

    if (isDatePassed(dObj)) {
      passedTotal++;
      if (prevDateObj && Math.round((dObj - prevDateObj) / 86400000) === 1) {
        curRun++;
      } else {
        curRun = 1;
      }
      if (curRun > maxStreak) maxStreak = curRun;
      prevDateObj = dObj;
    }
  });

  const currentStreak = getStreakInfoForDate(getTodayDate()).streak;
  if (currentStreak > maxStreak) maxStreak = currentStreak;

  const winRate = activeDaysCount > 0 ? Math.round((passedTotal / activeDaysCount) * 1000) / 10 : 0;
  const xpPoints = totalCheckedTasks * 10 + passedTotal * 25;
  const level = Math.floor(xpPoints / 100) + 1;
  const levelProgressPct = xpPoints % 100;
  const disciplineScore = Math.min(100, 75 + Math.min(25, currentStreak * 5 + (isDatePassed(getTodayDate()) ? 10 : 0)));

  return {
    passedTotal: passedTotal,
    maxStreak: maxStreak,
    currentStreak: currentStreak,
    winRate: winRate,
    xpPoints: xpPoints,
    level: level,
    levelProgressPct: levelProgressPct,
    disciplineScore: disciplineScore
  };
}

function syncTodayFlameToCloud() {
  if (!window.MonkFriends) return;
  const today = getTodayDate();
  const info = getStreakInfoForDate(today);
  const metrics = computeSummaryMetrics();

  let lastLitDateKey = "";
  if (info.todayPassed) {
    lastLitDateKey = toDateKey(today);
  } else if (info.streak > 0) {
    lastLitDateKey = toDateKey(addDays(today, -1));
  }

  window.MonkFriends.syncMyFlame({
    streak: info.streak,
    todayPassed: info.todayPassed,
    lastLitDateKey: lastLitDateKey,
    passedTotal: metrics.passedTotal,
    maxStreak: metrics.maxStreak,
    winRate: metrics.winRate,
    xpPoints: metrics.xpPoints,
    level: metrics.level,
    levelProgressPct: metrics.levelProgressPct,
    disciplineScore: metrics.disciplineScore
  });
}

function previewFlameTier(level) {
  previewTierLevel = level;
  renderFlameCard(true);
  clearTimeout(previewTimeout);
  previewTimeout = setTimeout(function () {
    previewTierLevel = null;
    renderFlameCard(false);
  }, 2600);
}

function renderFlameCard(justIgnited) {
  const info = getStreakInfoForDate(selectedDate);
  const actualTier = getTierForStreak(info.streak);
  const isPreviewing = previewTierLevel !== null;
  const displayTier = isPreviewing
    ? (FLAME_TIERS.find(function (t) { return t.level === previewTierLevel; }) || actualTier)
    : actualTier;

  const effectiveStatus = isPreviewing ? "lit" : info.status;

  const card = document.getElementById("flameCard");
  const ambient = document.getElementById("flameAmbient");
  const visualBox = document.getElementById("flameVisualBox");
  const outerPath = document.getElementById("flameOuterPath");
  const numEl = document.getElementById("flameDaysNum");
  const unitEl = document.getElementById("flameDaysUnit");
  const pillEl = document.getElementById("flameStatePill");
  const tierNameEl = document.getElementById("flameTierName");
  const barFillEl = document.getElementById("flameNextBarFill");
  const nextHintEl = document.getElementById("flameNextHint");

  card.className = "flame-card " + effectiveStatus + (justIgnited ? " ignite-pop" : "");
  card.style.borderColor = effectiveStatus === "lit" ? displayTier.border : "rgba(255,255,255,0.08)";
  card.style.boxShadow = effectiveStatus === "lit" ? "0 14px 36px -10px " + displayTier.glow : "none";

  ambient.style.background = displayTier.color;
  visualBox.style.borderColor = effectiveStatus !== "unlit" ? displayTier.border : "rgba(255,255,255,0.1)";
  visualBox.style.boxShadow = effectiveStatus === "lit"
    ? "0 0 26px " + displayTier.glow + ", inset 0 1px 1px rgba(255,255,255,0.2)"
    : "inset 0 1px 1px rgba(255,255,255,0.1)";
  outerPath.setAttribute("fill", "url(#" + displayTier.gradId + ")");

  if (isPreviewing) {
    numEl.textContent = displayTier.minDays + "+";
    numEl.style.color = displayTier.color;
    unitEl.textContent = "วัน (ตัวอย่างสี)";
    pillEl.className = "flame-state-pill lit";
    pillEl.textContent = "👀 กำลังดูตัวอย่าง";
    tierNameEl.textContent = displayTier.name;
    tierNameEl.style.color = displayTier.color;
    barFillEl.style.width = "100%";
    barFillEl.style.background = displayTier.barBg;
    nextHintEl.textContent = "ทำสตรีคต่อเนื่องครบ " + displayTier.minDays + " วันเพื่อปลดล็อกสีไฟนี้";
  } else {
    numEl.textContent = info.streak;
    numEl.style.color = effectiveStatus !== "unlit" ? displayTier.color : "#9ca3af";
    unitEl.textContent = "วันติด";

    const dateKey = toDateKey(selectedDate);
    const dayChecked = state.records[dateKey] || {};
    const dayTasks = getTasksForDate(selectedDate);
    const total = dayTasks.length;
    const done = dayTasks.filter(function (t) { return !!dayChecked[t.id]; }).length;
    const requiredCount = Math.ceil(total * 0.8);
    const needed = Math.max(0, requiredCount - done);

    if (total === 0) {
      pillEl.className = "flame-state-pill";
      pillEl.textContent = "➕ เพิ่มภารกิจก่อน";
      tierNameEl.textContent = "ยังไม่มีภารกิจในวันนี้ • เพิ่มรายการด้านล่างเพื่อเริ่มจุดไฟ";
      tierNameEl.style.color = "var(--text-secondary)";
    } else if (info.status === "lit") {
      pillEl.className = "flame-state-pill lit";
      pillEl.textContent = "🔥 เติมไฟวันนี้แล้ว";
      tierNameEl.textContent = displayTier.name;
      tierNameEl.style.color = displayTier.color;
    } else if (info.status === "pending") {
      pillEl.className = "flame-state-pill pending";
      pillEl.textContent = "⏳ รอเติมไฟ (อีก " + needed + " ข้อ)";
      tierNameEl.textContent = displayTier.name + " • รอเติมไฟวันนี้";
      tierNameEl.style.color = "#fcd34d";
    } else {
      pillEl.className = "flame-state-pill";
      pillEl.textContent = "🌑 จุดไฟ (ทำ " + requiredCount + "/" + total + " ข้อ)";
      tierNameEl.textContent = "ไฟดับ • ทำครบ " + requiredCount + " จาก " + total + " ข้อ (≥80%) เพื่อจุดไฟ";
      tierNameEl.style.color = "var(--text-secondary)";
    }

    const nextTier = getNextTier(actualTier.level);
    if (total === 0) {
      barFillEl.style.width = "0%";
      barFillEl.style.background = FLAME_TIERS[0].barBg;
      nextHintEl.textContent = "สร้างภารกิจของคุณ แล้วทำครบเกณฑ์ ≥ 80% เพื่อจุดไฟวันแรก";
    } else if (nextTier) {
      const prevMin = actualTier.minDays;
      const span = Math.max(1, nextTier.minDays - prevMin);
      const progressPct = Math.min(100, Math.max(0, Math.round(((info.streak - prevMin) / span) * 100)));
      const remainDays = Math.max(1, nextTier.minDays - info.streak);
      barFillEl.style.width = (info.streak === 0 ? 0 : Math.max(8, progressPct)) + "%";
      barFillEl.style.background = nextTier.barBg;
      nextHintEl.textContent = "อีก " + remainDays + " วัน → อัปเกรดเป็น " + nextTier.name;
    } else {
      barFillEl.style.width = "100%";
      barFillEl.style.background = displayTier.barBg;
      nextHintEl.textContent = "🏆 ปลดล็อกสีไฟระดับสูงสุดแล้ว สะสมสถิติต่อเนื่องได้ไม่จำกัด!";
    }
  }

  const strip = document.getElementById("flameTiersStrip");
  strip.innerHTML = "";
  FLAME_TIERS.slice(1).forEach(function (t) {
    const chip = document.createElement("button");
    chip.type = "button";
    const unlocked = info.streak >= t.minDays;
    const isCurrent = displayTier.level === t.level;
    chip.className = "tier-chip" + (unlocked ? " unlocked" : "") + (isCurrent ? " current" : "");
    chip.innerHTML =
      '<svg width="13" height="15" viewBox="0 0 24 28" style="flex-shrink:0;"><path fill="url(#' + t.gradId + ')" d="M13.2 1.8C13.8 6.2 10.8 8.9 8.6 11.4C5.9 14.3 3.6 17.4 3.6 21.6C3.6 26.6 7.4 28 12 28C16.6 28 20.4 26.6 20.4 21.6C20.4 17 17.7 13.7 15.7 11.1C15.1 10.4 14.6 9.7 14.2 9C13.8 10.9 12.7 12.1 11.6 12.7C12.5 9.6 14 5.9 13.2 1.8Z"/></svg>' +
      '<span>' + t.shortLabel + '</span>';
    chip.onclick = function () { previewFlameTier(t.level); };
    strip.appendChild(chip);
  });
}

function renderRibbon() {
  const ribbon = document.getElementById("dayRibbon");
  ribbon.innerHTML = "";
  const today = getTodayDate();

  for (let offset = -14; offset <= 14; offset++) {
    const d = addDays(selectedDate, offset);
    const pill = document.createElement("div");
    let cls = "ribbon-pill";
    if (offset === 0) cls += " active";
    if (isSameDate(d, today)) cls += " is-today";

    const passed = isDatePassed(d);
    let dotStyle = "";
    if (passed) {
      cls += " passed";
      const dayStreak = getStreakInfoForDate(d).streak;
      const tier = getTierForStreak(dayStreak);
      dotStyle = "background:" + tier.color + "; box-shadow:0 0 7px " + tier.color + ";";
    } else if (isDatePartial(d)) {
      cls += " partial";
    }

    pill.className = cls;
    if (offset === 0) pill.id = "activeRibbonPill";
    pill.innerHTML =
      '<span class="r-dow">' + SHORT_DAYS[d.getDay()] + '</span>' +
      '<span class="r-day mono">' + d.getDate() + '</span>' +
      '<span class="r-date">' + SHORT_MONTHS[d.getMonth()] + '</span>' +
      '<span class="r-dot" style="' + dotStyle + '"></span>';
    pill.onclick = function () {
      previewTierLevel = null;
      selectedDate = d;
      render(false);
    };
    ribbon.appendChild(pill);
  }

  const activeEl = document.getElementById("activeRibbonPill");
  if (activeEl) {
    activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function getRelativeDayBadgeText(targetDate) {
  const diff = getDayDiffFromToday(targetDate);
  const thaiYear = targetDate.getFullYear() + 543;
  const thaiYearShort = String(thaiYear).slice(-2);
  if (diff === 0) return "TODAY • พ.ศ. " + thaiYear;
  if (diff === -1) return "YESTERDAY • พ.ศ. " + thaiYear;
  if (diff === 1) return "TOMORROW • พ.ศ. " + thaiYear;
  if (diff < 0) return Math.abs(diff) + " วันที่แล้ว • '" + thaiYearShort;
  return "อีก " + diff + " วันข้างหน้า • '" + thaiYearShort;
}

function render(justIgnited) {
  const thaiYear = selectedDate.getFullYear() + 543;
  const dateKey = toDateKey(selectedDate);

  document.getElementById("jumpDatePicker").value = dateKey;
  document.getElementById("dayTitle").textContent = getRelativeDayBadgeText(selectedDate);
  document.getElementById("dayDateText").textContent = "วัน" + THAI_DAYS[selectedDate.getDay()] + "ที่ " + selectedDate.getDate() + " " + THAI_MONTHS[selectedDate.getMonth()] + " " + thaiYear;

  const diff = getDayDiffFromToday(selectedDate);
  if (diff === 0) {
    document.getElementById("phaseTitle").textContent = "วันนี้ • โฟกัสวินัยปัจจุบันให้ครบตามเป้า";
  } else if (diff < 0) {
    document.getElementById("phaseTitle").textContent = "บันทึกย้อนหลัง • วันที่ " + selectedDate.getDate() + " " + THAI_MONTHS[selectedDate.getMonth()] + " " + thaiYear;
  } else {
    document.getElementById("phaseTitle").textContent = "วางแผนล่วงหน้า • วันที่ " + selectedDate.getDate() + " " + THAI_MONTHS[selectedDate.getMonth()] + " " + thaiYear;
  }

  const dayTasks = getTasksForDate(selectedDate);
  const totalTasks = dayTasks.length;
  document.getElementById("totalTasksPill").textContent = totalTasks + " ข้อ";
  document.getElementById("manageTasksBtn").style.display = totalTasks > 0 ? "inline-flex" : "none";

  const container = document.getElementById("checklistContainer");
  container.innerHTML = "";
  const dayChecked = state.records[dateKey] || {};

  if (totalTasks === 0) {
    container.innerHTML =
      '<div class="empty-tasks-card">' +
        '<div class="empty-icon">' + TASK_STICKERS[0].svg + '</div>' +
        '<div class="empty-title">ยังไม่มีภารกิจในวันนี้</div>' +
        '<div class="empty-sub">กดเพิ่มภารกิจเพื่อเลือกสติ๊กเกอร์ และเลือกว่าจะทำทุกวันหรือเฉพาะวันนี้ได้เลย</div>' +
        '<button class="f-btn primary lg" onclick="openAddModal()">+ เพิ่มภารกิจ</button>' +
      '</div>';
  } else {
    const categories = [];
    const catMap = {};
    dayTasks.forEach(function (t) {
      if (!catMap[t.cat]) {
        catMap[t.cat] = [];
        categories.push(t.cat);
      }
      catMap[t.cat].push(t);
    });

    categories.forEach(function (cat) {
      const tasksInCat = catMap[cat];
      const doneInCat = tasksInCat.filter(function (t) { return !!dayChecked[t.id]; }).length;

      const group = document.createElement("div");
      group.className = "cat-group " + getCategoryClass(cat);

      const head = document.createElement("div");
      head.className = "cat-head";
      head.innerHTML =
        '<div class="cat-name"><span class="cat-dot"></span>' + escapeHtml(cat) + '</div>' +
        '<span class="cat-pill mono">' + doneInCat + '/' + tasksInCat.length + '</span>';
      group.appendChild(head);

      tasksInCat.forEach(function (task) {
        const isChecked = !!dayChecked[task.id];
        const isOnce = task.repeat === "once";
        const stkObj = getStickerObj(task.sticker, task.cat);
        const item = document.createElement("label");
        item.className = "task-card" + (isChecked ? " checked" : "");
        item.innerHTML =
          '<input type="checkbox" ' + (isChecked ? "checked" : "") + ' onchange="toggleTask(\'' + task.id + '\', this.checked)" />' +
          '<span class="check-circle"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg></span>' +
          '<span class="task-sticker-badge" style="border-color:' + stkObj.color + '44;">' + stkObj.svg + '</span>' +
          '<div class="task-body">' +
            '<div class="task-title-row">' +
              '<span class="task-title">' + escapeHtml(task.label) + '</span>' +
              (isOnce ? '<span class="once-badge">📌 เฉพาะวันนี้</span>' : '') +
            '</div>' +
            (task.sub ? '<div class="task-desc">' + escapeHtml(task.sub) + '</div>' : '') +
          '</div>';
        group.appendChild(item);
      });

      container.appendChild(group);
    });
  }

  const doneCount = dayTasks.filter(function (t) { return !!dayChecked[t.id]; }).length;
  const pct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;
  const passed = totalTasks > 0 && pct >= 80;

  const ringEl = document.getElementById("dailyRingProgress");
  ringEl.style.strokeDashoffset = 226.2 * (1 - pct / 100);
  ringEl.setAttribute("class", "ring-progress" + (passed ? " passed" : ""));

  document.getElementById("dailyPctText").textContent = pct + "%";

  const statusBadge = document.getElementById("dailyStatusBadge");
  if (totalTasks === 0) {
    statusBadge.textContent = "ยังไม่มีภารกิจ";
    statusBadge.className = "status-pill";
  } else if (passed) {
    statusBadge.textContent = "PASSED ✓";
    statusBadge.className = "status-pill passed";
  } else {
    statusBadge.textContent = doneCount + " / " + totalTasks + " ข้อ";
    statusBadge.className = "status-pill";
  }

  const noteEl = document.getElementById("dayNote");
  noteEl.value = state.notes[dateKey] || "";
  noteEl.oninput = function (e) {
    const val = e.target.value;
    if (val.trim() === "") delete state.notes[dateKey];
    else state.notes[dateKey] = val;
    saveState();
  };

  renderFlameCard(justIgnited);
  renderStats();
  renderRibbon();
  syncTodayFlameToCloud();

  if (document.getElementById("viewMatrix").classList.contains("active")) {
    renderCalendar();
  }
}

function toggleTask(taskId, checked) {
  const dateKey = toDateKey(selectedDate);
  const wasPassedBefore = isDatePassed(selectedDate);
  const prevTier = getTierForStreak(getStreakInfoForDate(selectedDate).streak);

  if (!state.records[dateKey]) state.records[dateKey] = {};
  state.records[dateKey][taskId] = checked;
  saveState();

  const isPassedNow = isDatePassed(selectedDate);
  const justIgnited = !wasPassedBefore && isPassedNow;
  previewTierLevel = null;

  if (justIgnited) {
    const newInfo = getStreakInfoForDate(selectedDate);
    const newTier = getTierForStreak(newInfo.streak);
    const isLevelUp = newTier.level > prevTier.level && newTier.level > 1;
    playIgniteSound(isLevelUp);
    if (navigator.vibrate) navigator.vibrate([80, 40, 120]);
    if (isLevelUp) {
      showStreakToast("🎉 อัปเกรดสีไฟ! " + newTier.name + " (" + newInfo.streak + " วัน)", newTier.color);
    } else {
      showStreakToast("🔥 เติมไฟสำเร็จ! สตรีค " + newInfo.streak + " วันติด", newTier.color);
    }
  }
  render(justIgnited);
}

function changeDay(delta) {
  previewTierLevel = null;
  selectedDate = addDays(selectedDate, delta);
  render(false);
}

function jumpToToday() {
  previewTierLevel = null;
  selectedDate = getTodayDate();
  calendarViewYear = selectedDate.getFullYear();
  calendarViewMonth = selectedDate.getMonth();
  switchTab("Today");
  render(false);
}

function jumpToPickedDate(isoStr) {
  if (!isoStr) return;
  previewTierLevel = null;
  selectedDate = parseDateKey(isoStr);
  calendarViewYear = selectedDate.getFullYear();
  calendarViewMonth = selectedDate.getMonth();
  render(false);
}

function renderStats() {
  const metrics = computeSummaryMetrics();
  document.getElementById("statPassed").textContent = metrics.passedTotal + " วัน";
  document.getElementById("statStreak").textContent = "🔥 " + metrics.maxStreak + " วัน";
  document.getElementById("statCurrentStreak").textContent = "⚡ " + metrics.currentStreak + " วัน";
}

function changeCalendarMonth(delta) {
  const d = new Date(calendarViewYear, calendarViewMonth + delta, 1);
  calendarViewYear = d.getFullYear();
  calendarViewMonth = d.getMonth();
  renderCalendar();
}

function changeCalendarYear(delta) {
  calendarViewYear += delta;
  renderCalendar();
}

function jumpCalendarToCurrentMonth() {
  const today = getTodayDate();
  calendarViewYear = today.getFullYear();
  calendarViewMonth = today.getMonth();
  renderCalendar();
}

function renderCalendar() {
  const grid = document.getElementById("daysGrid");
  grid.innerHTML = "";
  const thaiYear = calendarViewYear + 543;
  document.getElementById("calMonthTitle").textContent = THAI_MONTHS[calendarViewMonth] + " " + thaiYear;

  const firstDayOfMonth = new Date(calendarViewYear, calendarViewMonth, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(calendarViewYear, calendarViewMonth + 1, 0).getDate();
  const today = getTodayDate();
  let passedInMonth = 0;

  for (let b = 0; b < startWeekday; b++) {
    const blank = document.createElement("div");
    blank.className = "m-cell empty";
    grid.appendChild(blank);
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const cellDate = new Date(calendarViewYear, calendarViewMonth, dayNum);
    const cell = document.createElement("div");
    let cls = "m-cell";
    if (isSameDate(cellDate, today)) cls += " today-mark";
    if (isSameDate(cellDate, selectedDate)) cls += " selected";

    let statusTag = "";
    if (isDatePassed(cellDate)) {
      passedInMonth++;
      cls += " passed";
      const dayStreak = getStreakInfoForDate(cellDate).streak;
      const tier = getTierForStreak(dayStreak);
      cell.style.borderColor = tier.color;
      cell.style.color = tier.color;
      statusTag = "🔥" + dayStreak;
    } else if (isDatePartial(cellDate)) {
      cls += " partial";
      statusTag = "•••";
    } else if (isSameDate(cellDate, today)) {
      statusTag = "วันนี้";
    }

    cell.className = cls;
    cell.innerHTML = '<div class="m-d mono">' + dayNum + '</div><div class="m-dt">' + statusTag + '</div>';
    cell.onclick = function () {
      previewTierLevel = null;
      selectedDate = cellDate;
      render(false);
      switchTab("Today");
    };
    grid.appendChild(cell);
  }

  document.getElementById("calMonthSummary").textContent = "ผ่านเกณฑ์เดือนนี้ " + passedInMonth + " / " + daysInMonth + " วัน";
}

function renderAddStickerPicker() {
  const container = document.getElementById("addStickerPicker");
  container.innerHTML = "";
  TASK_STICKERS.forEach(function (st) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sticker-opt-btn" + (selectedAddSticker === st.key ? " selected" : "");
    btn.title = st.label;
    btn.innerHTML = st.svg;
    btn.onclick = function () {
      selectedAddSticker = st.key;
      renderAddStickerPicker();
    };
    container.appendChild(btn);
  });
}

function selectTaskMode(mode) {
  newTaskMode = mode;
  document.getElementById("modeDailyBtn").classList.toggle("selected", mode === "daily");
  document.getElementById("modeOnceBtn").classList.toggle("selected", mode === "once");
}

function openAddModal() {
  document.getElementById("newTaskLabel").value = "";
  document.getElementById("newTaskSub").value = "";
  document.getElementById("newTaskCat").value = "เป้าหมายประจำวัน";
  selectedAddSticker = "target";
  renderAddStickerPicker();
  selectTaskMode("daily");

  const thaiLabel = selectedDate.getDate() + " " + SHORT_MONTHS[selectedDate.getMonth()] + " " + (selectedDate.getFullYear() + 543);
  document.getElementById("modeOnceBtn").textContent = "📌 เฉพาะ " + thaiLabel;
  document.getElementById("addModalSubtext").textContent = "กำลังเพิ่มภารกิจสำหรับวันที่ " + thaiLabel;

  document.querySelectorAll("#catPresetChips .cat-preset-chip").forEach(function (chip) {
    chip.classList.toggle("selected", chip.textContent.indexOf("เป้าหมายประจำวัน") !== -1);
  });

  document.getElementById("addModal").classList.add("open");
}

function closeAddModal() {
  document.getElementById("addModal").classList.remove("open");
}

function selectPresetCat(catName, btn) {
  document.getElementById("newTaskCat").value = catName;
  document.querySelectorAll("#catPresetChips .cat-preset-chip").forEach(function (c) { c.classList.remove("selected"); });
  btn.classList.add("selected");
}

function confirmAddTask() {
  const label = document.getElementById("newTaskLabel").value.trim();
  const cat = document.getElementById("newTaskCat").value.trim() || "เป้าหมายประจำวัน";
  const sub = document.getElementById("newTaskSub").value.trim();
  const targetKey = toDateKey(selectedDate);

  if (!label) {
    document.getElementById("newTaskLabel").focus();
    return;
  }

  state.tasks.push({
    id: "t_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    cat: cat,
    label: label,
    sub: sub,
    sticker: selectedAddSticker,
    repeat: newTaskMode,
    dateKey: newTaskMode === "once" ? targetKey : null
  });

  saveState();
  closeAddModal();
  render(false);
  showStreakToast(
    newTaskMode === "once"
      ? '📌 เพิ่มภารกิจเฉพาะวันนี้ "' + label + '" แล้ว'
      : '🔁 เพิ่มภารกิจทำทุกวัน "' + label + '" แล้ว',
    "#22d3ee"
  );
}

function openEditModal() {
  const list = document.getElementById("editTasksList");
  list.innerHTML = "";
  const dayTasks = getTasksForDate(selectedDate);
  dayTasks.forEach(function (t) {
    appendEditTaskRow(list, t);
  });
  document.getElementById("editModal").classList.add("open");
}

function cycleEditRowSticker(btnEl) {
  const card = btnEl.closest(".edit-task-card");
  const curKey = card.dataset.sticker || "target";
  const idx = TASK_STICKERS.findIndex(function (s) { return s.key === curKey; });
  const nextObj = TASK_STICKERS[(idx + 1) % TASK_STICKERS.length];
  card.dataset.sticker = nextObj.key;
  btnEl.innerHTML = nextObj.svg;
}

function appendEditTaskRow(container, taskObj) {
  const repeatMode = taskObj ? (taskObj.repeat || "daily") : "daily";
  const dateKey = taskObj && taskObj.dateKey ? taskObj.dateKey : toDateKey(selectedDate);
  const stkObj = getStickerObj(taskObj ? taskObj.sticker : "target", taskObj ? taskObj.cat : "");
  const row = document.createElement("div");
  row.className = "edit-task-card";
  row.dataset.id = taskObj ? taskObj.id : ("t_custom_" + Date.now() + "_" + Math.floor(Math.random() * 1000));
  row.dataset.repeat = repeatMode;
  row.dataset.dateKey = repeatMode === "once" ? dateKey : "";
  row.dataset.sticker = stkObj.key;
  row.innerHTML =
    '<div class="edit-task-top">' +
      '<button type="button" class="edit-sticker-cycle" title="แตะเพื่อเปลี่ยนสติ๊กเกอร์" onclick="cycleEditRowSticker(this)">' + stkObj.svg + '</button>' +
      '<input type="text" class="edit-label-inp" value="' + (taskObj ? escapeHtml(taskObj.label) : "") + '" placeholder="ชื่อภารกิจ / เป้าหมาย..." />' +
      '<button type="button" class="del-btn" onclick="this.closest(\'.edit-task-card\').remove()">ลบ</button>' +
    '</div>' +
    '<div class="edit-task-sub">' +
      '<input type="text" class="edit-cat-inp" value="' + (taskObj ? escapeHtml(taskObj.cat) : "เป้าหมายประจำวัน") + '" placeholder="หมวดหมู่" />' +
      '<input type="text" class="edit-sub-inp" value="' + (taskObj && taskObj.sub ? escapeHtml(taskObj.sub) : "") + '" placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)" />' +
      '<span class="edit-mode-tag">' + (repeatMode === "once" ? "📌 เฉพาะวัน" : "🔁 ทุกวัน") + '</span>' +
    '</div>';
  container.appendChild(row);
}

function addTaskRowInEdit() {
  const list = document.getElementById("editTasksList");
  appendEditTaskRow(list, null);
}

function closeEditModal() {
  document.getElementById("editModal").classList.remove("open");
}

function saveEditedTasks() {
  const cards = document.querySelectorAll("#editTasksList .edit-task-card");
  const activeIdsOnDay = {};
  getTasksForDate(selectedDate).forEach(function (t) { activeIdsOnDay[t.id] = true; });
  const keptOtherTasks = state.tasks.filter(function (t) { return !activeIdsOnDay[t.id]; });

  const editedDayTasks = [];
  cards.forEach(function (card) {
    const label = card.querySelector(".edit-label-inp").value.trim();
    const cat = card.querySelector(".edit-cat-inp").value.trim() || "เป้าหมายประจำวัน";
    const sub = card.querySelector(".edit-sub-inp").value.trim();
    const repeatMode = card.dataset.repeat || "daily";
    const dateKey = repeatMode === "once" ? (card.dataset.dateKey || toDateKey(selectedDate)) : null;
    const stickerKey = card.dataset.sticker || "target";

    if (label) {
      editedDayTasks.push({
        id: card.dataset.id,
        cat: cat,
        label: label,
        sub: sub,
        sticker: stickerKey,
        repeat: repeatMode,
        dateKey: dateKey
      });
    }
  });

  state.tasks = keptOtherTasks.concat(editedDayTasks);
  saveState();
  render(false);
  closeEditModal();
}

function exportBackup() {
  const dataStr = JSON.stringify(state);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "monk-mode-infinite-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importBackup() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed.tasks) && parsed.records) {
          state = migrateLegacyData(parsed);
          saveState();
          render(false);
          alert("กู้คืนข้อมูลสำเร็จ!");
        }
      } catch (err) {
        alert("ไฟล์ไม่ถูกต้อง");
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function (m) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
  });
}

render(false);
