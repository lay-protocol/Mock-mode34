// ระบบการ์ดข้อมูลผู้เล่น (Player Card) + แอดเพื่อน + หน้าการตั้งค่าแบบ Facebook + วอลเปเปอร์พื้นหลังทุกหน้า
(function () {
  const PROFILE_KEY = "monk_mode_profile_v1";
  const FRIENDS_LIST_KEY = "monk_mode_friends_list_v1";
  const SENT_REQ_KEY = "monk_mode_sent_requests_v1";
  const WALLPAPER_KEY = "monk_mode_wallpaper_v1";

  const PRESET_TAGS = [
    "ตื่นเช้า",
    "ออกกำลังกาย",
    "โฟกัสงาน",
    "อ่านหนังสือ",
    "เขียนโค้ด",
    "คุมอาหาร",
    "ฝึกภาษา",
    "งดโซเชียล"
  ];

  function escHtml(str) {
    if (typeof window.escapeHtml === "function") {
      return window.escapeHtml(str);
    }
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let profile = loadProfile();
  let friendCodes = loadCodeArray(FRIENDS_LIST_KEY);
  let sentCodes = loadCodeArray(SENT_REQ_KEY);
  let wallpaperState = loadWallpaperState();

  let friendsCache = {};
  let incomingRequests = [];
  let outgoingProfiles = {};

  let friendUnsubs = [];
  let outgoingUnsubs = [];
  let incomingUnsub = null;

  let isOnline = false;
  let selectedAvatarKey = profile.avatar || "bolt";
  let draftPhotoDataUrl = profile.photo || "";
  let draftGender = profile.gender || "male";
  let draftShowcase = Array.isArray(profile.showcase) ? profile.showcase.slice(0, 3) : ["bolt", "dumbbell", "trophy"];
  let draftTags = Array.isArray(profile.tags) ? profile.tags.slice(0, 3) : [];
  let flameSvgUid = 0;
  let activeSubTab = "tasks";
  let wallpaperPanelOpen = true;

  let lastFlamePayload = {
    streak: 0,
    todayPassed: false,
    lastLitDateKey: "",
    passedTotal: 0,
    maxStreak: 0,
    winRate: 0,
    xpPoints: 0,
    level: 1,
    levelProgressPct: 0,
    disciplineScore: 80
  };

  function getUiIcon(name, size, color) {
    const s = size || 16;
    const c = color || "currentColor";
    const base = 'width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2.8px;flex-shrink:0;"';

    switch (name) {
      case "calendar":
        return '<svg ' + base + '><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><circle cx="12" cy="15.5" r="1.4" fill="' + c + '" stroke="none"/></svg>';
      case "bolt":
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2.8px;flex-shrink:0;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
      case "sparkle":
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2.2px;flex-shrink:0;"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/><path d="M19 3v3M17.5 4.5h3" stroke-width="1.8"/></svg>';
      case "star":
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2.5px;flex-shrink:0;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
      case "pencil":
        return '<svg ' + base + '><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/><path d="m15 5 3 3"/></svg>';
      case "copy":
        return '<svg ' + base + '><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
      case "doc":
        return '<svg ' + base + '><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
      case "folder":
        return '<svg ' + base + '><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>';
      case "save":
        return '<svg ' + base + '><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
      case "upload":
        return '<svg ' + base + '><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
      case "download":
        return '<svg ' + base + '><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
      case "image":
        return '<svg ' + base + '><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
      case "gear":
        return '<svg ' + base + '><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.15.17.03.35.05.53.05H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>';
      case "shield":
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" style="display:inline-block;vertical-align:-3px;flex-shrink:0;"><path d="M12 2.5L4.5 5.8v5.6c0 5.1 3.2 9.8 7.5 11.1 4.3-1.3 7.5-6 7.5-11.1V5.8L12 2.5Z" fill="#fde047" fill-opacity="0.22" stroke="#fde047" stroke-width="2" stroke-linejoin="round"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8" stroke="#ecfdf5" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case "chevronRight":
        return '<svg ' + base + '><path d="m9 6 6 6-6 6"/></svg>';
      case "chevronDown":
        return '<svg ' + base + '><path d="m6 9 6 6 6-6"/></svg>';
      case "users":
        return '<svg ' + base + '><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
      case "userPlus":
        return '<svg ' + base + '><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>';
      case "plus":
        return '<svg ' + base + '><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
      case "minus":
        return '<svg ' + base + '><line x1="5" y1="12" x2="19" y2="12"/></svg>';
      case "inbox":
        return '<svg ' + base + '><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
      case "clock":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
      case "check":
        return '<svg ' + base + ' stroke-width="2.6"><path d="M20 6 9 17l-5-5"/></svg>';
      case "checkCircle":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>';
      case "close":
        return '<svg ' + base + ' stroke-width="2.4"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
      case "closeCircle":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>';
      case "alert":
        return '<svg ' + base + '><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
      case "info":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
      case "bulb":
        return '<svg ' + base + '><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>';
      case "pin":
        return '<svg ' + base + '><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>';
      case "tag":
        return '<svg ' + base + '><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>';
      case "bell":
        return '<svg ' + base + '><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
      case "search":
        return '<svg ' + base + '><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
      case "link":
        return '<svg ' + base + '><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
      case "lock":
        return '<svg ' + base + '><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
      case "unlock":
        return '<svg ' + base + '><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>';
      case "camera":
        return '<svg ' + base + '><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3.5"/></svg>';
      case "trash":
        return '<svg ' + base + '><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>';
      case "refresh":
        return '<svg ' + base + '><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>';
      case "trophy":
        return '<svg ' + base + '><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';
      case "crown":
        return '<svg ' + base + '><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>';
      case "gem":
        return '<svg ' + base + '><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>';
      case "target":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="' + c + '" stroke="none"/></svg>';
      case "chart":
        return '<svg ' + base + '><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>';
      case "rocket":
        return '<svg ' + base + '><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';
      case "dumbbell":
        return '<svg ' + base + '><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>';
      case "book":
        return '<svg ' + base + '><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
      case "brain":
        return '<svg ' + base + '><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>';
      case "water":
        return '<svg ' + base + '><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>';
      case "leaf":
        return '<svg ' + base + '><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>';
      case "moon":
        return '<svg ' + base + '><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
      case "sun":
        return '<svg ' + base + '><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
      case "noPhone":
        return '<svg ' + base + '><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
      case "gamepad":
        return '<svg ' + base + '><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>';
      case "code":
        return '<svg ' + base + '><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
      case "globe":
        return '<svg ' + base + '><circle cx="12" cy="12" r="9"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
      case "music":
        return '<svg ' + base + '><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
      case "heart":
        return '<svg ' + base + '><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
      case "flameMini":
        return buildHeroFlameSvg(1, s, Math.round(s * 1.15));
      case "flameOff":
        return buildHeroFlameSvg(0, s, Math.round(s * 1.15));
      default:
        return "";
    }
  }

  function buildHeroFlameSvg(streak, width, height) {
    const s = Number(streak) || 0;
    const uid = "rpFlameGrad_" + (++flameSvgUid);
    const coreUid = "rpFlameCore_" + flameSvgUid;

    let c1 = "#94a3b8", c2 = "#64748b", c3 = "#334155", core = "#cbd5e1", glow = "none";
    if (s >= 30) {
      c1 = "#a5f3fc"; c2 = "#22d3ee"; c3 = "#2563eb"; core = "#ffffff";
      glow = "drop-shadow(0 0 8px rgba(34,211,238,0.85))";
    } else if (s >= 10) {
      c1 = "#f9a8d4"; c2 = "#ec4899"; c3 = "#9d174d"; core = "#fdf2f8";
      glow = "drop-shadow(0 0 8px rgba(236,72,153,0.85))";
    } else if (s >= 3) {
      c1 = "#fda4af"; c2 = "#f43f5e"; c3 = "#9f1239"; core = "#ffe4e6";
      glow = "drop-shadow(0 0 8px rgba(244,63,94,0.85))";
    } else if (s >= 1) {
      c1 = "#fde047"; c2 = "#fb923c"; c3 = "#ea580c"; core = "#fef9c3";
      glow = "drop-shadow(0 0 8px rgba(251,146,60,0.85))";
    }

    return (
      '<svg width="' + width + '" height="' + height + '" viewBox="0 0 24 28" style="display:inline-block;vertical-align:middle;flex-shrink:0;filter:' + glow + ';' + (s <= 0 ? 'opacity:0.45;' : '') + '">' +
        '<defs>' +
          '<linearGradient id="' + uid + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + c1 + '"/>' +
            '<stop offset="52%" stop-color="' + c2 + '"/>' +
            '<stop offset="100%" stop-color="' + c3 + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + coreUid + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + core + '" stop-opacity="0.95"/>' +
            '<stop offset="100%" stop-color="' + c2 + '" stop-opacity="0.22"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path fill="url(#' + uid + ')" d="M13.2 1.8C13.8 6.2 10.8 8.9 8.6 11.4C5.9 14.3 3.6 17.4 3.6 21.6C3.6 26.6 7.4 28 12 28C16.6 28 20.4 26.6 20.4 21.6C20.4 17 17.7 13.7 15.7 11.1C15.1 10.4 14.6 9.7 14.2 9C13.8 10.9 12.7 12.1 11.6 12.7C12.5 9.6 14 5.9 13.2 1.8Z"/>' +
        '<path fill="url(#' + coreUid + ')" d="M12.3 13.5C12.6 15.8 11.1 17.4 9.9 18.8C8.6 20.3 7.6 21.9 7.6 24.1C7.6 26.5 9.5 27.3 12 27.3C14.5 27.3 16.4 26.5 16.4 24.1C16.4 21.7 15.1 20 14 18.6C13.5 19.6 12.8 20.2 12.1 20.6C12.6 18.9 13.1 16.3 12.3 13.5Z"/>' +
      '</svg>'
    );
  }

  function upgradeCleanTaskStickers() {
    const cleanPalette = {
      bolt: { label: "พลังวินัย", icon: "bolt", color: "#38bdf8" },
      flame: { label: "ไฟต่อเนื่อง", icon: "flameMini", color: "#fb923c" },
      fire: { label: "ไฟต่อเนื่อง", icon: "flameMini", color: "#fb923c" },
      book: { label: "อ่านหนังสือ", icon: "book", color: "#60a5fa" },
      study: { label: "การเรียน", icon: "book", color: "#60a5fa" },
      dumbbell: { label: "ออกกำลังกาย", icon: "dumbbell", color: "#34d399" },
      workout: { label: "ฟิตเนส", icon: "dumbbell", color: "#34d399" },
      gym: { label: "ฟิตเนส", icon: "dumbbell", color: "#34d399" },
      trophy: { label: "ชัยชนะ", icon: "trophy", color: "#fbbf24" },
      target: { label: "เป้าหมาย", icon: "target", color: "#f43f5e" },
      focus: { label: "โฟกัส", icon: "target", color: "#f43f5e" },
      brain: { label: "สมาธิ", icon: "brain", color: "#c084fc" },
      meditate: { label: "ทำสมาธิ", icon: "brain", color: "#c084fc" },
      water: { label: "ดื่มน้ำ", icon: "water", color: "#38bdf8" },
      drop: { label: "ดื่มน้ำ", icon: "water", color: "#38bdf8" },
      leaf: { label: "สุขภาพ", icon: "leaf", color: "#4ade80" },
      food: { label: "คุมอาหาร", icon: "leaf", color: "#4ade80" },
      moon: { label: "นอนตรงเวลา", icon: "moon", color: "#818cf8" },
      sleep: { label: "พักผ่อน", icon: "moon", color: "#818cf8" },
      sun: { label: "ตื่นเช้า", icon: "sun", color: "#fde047" },
      morning: { label: "ยามเช้า", icon: "sun", color: "#fde047" },
      code: { label: "เขียนโค้ด", icon: "code", color: "#22d3ee" },
      work: { label: "ทำงาน", icon: "code", color: "#22d3ee" },
      shield: { label: "ป้องกัน", icon: "shield", color: "#fde047" },
      crown: { label: "ราชา", icon: "crown", color: "#fbbf24" },
      gem: { label: "เพชร", icon: "gem", color: "#22d3ee" },
      diamond: { label: "เพชร", icon: "gem", color: "#22d3ee" },
      clock: { label: "ตรงเวลา", icon: "clock", color: "#93c5fd" },
      timer: { label: "จับเวลา", icon: "clock", color: "#93c5fd" },
      nophone: { label: "งดมือถือ", icon: "noPhone", color: "#fb7185" },
      detox: { label: "ดีท็อกซ์", icon: "noPhone", color: "#fb7185" },
      globe: { label: "ฝึกภาษา", icon: "globe", color: "#38bdf8" },
      language: { label: "ภาษา", icon: "globe", color: "#38bdf8" },
      music: { label: "ดนตรี", icon: "music", color: "#f472b6" },
      heart: { label: "ใจสู้", icon: "heart", color: "#f43f5e" },
      star: { label: "ดาวเด่น", icon: "star", color: "#fde047" },
      rocket: { label: "พุ่งทะยาน", icon: "rocket", color: "#38bdf8" }
    };

    const defaultKeys = [
      "bolt", "target", "book", "dumbbell", "brain", "code",
      "sun", "moon", "water", "leaf", "nophone", "globe",
      "clock", "trophy", "crown", "gem", "shield", "rocket"
    ];

    function makeCleanSvg(key) {
      const k = String(key || "bolt").toLowerCase();
      const entry = cleanPalette[k] || { icon: "target", color: "#38bdf8" };
      return getUiIcon(entry.icon, 20, entry.color);
    }

    if (Array.isArray(window.TASK_STICKERS) && window.TASK_STICKERS.length > 0) {
      window.TASK_STICKERS = window.TASK_STICKERS.map(function (item) {
        return Object.assign({}, item, {
          svg: makeCleanSvg(item.key)
        });
      });
    } else {
      window.TASK_STICKERS = defaultKeys.map(function (k) {
        const entry = cleanPalette[k];
        return {
          key: k,
          label: entry.label,
          svg: makeCleanSvg(k)
        };
      });
    }

    window.getStickerObj = function (key) {
      const k = String(key || "bolt");
      const found = window.TASK_STICKERS.find(function (s) { return s.key === k; });
      if (found) return found;
      return {
        key: k,
        label: k,
        svg: makeCleanSvg(k)
      };
    };
  }

  const EMOJI_ICON_MAP = {
    "📅": function () { return getUiIcon("calendar", 15, "currentColor"); },
    "📆": function () { return getUiIcon("calendar", 15, "currentColor"); },
    "🗓️": function () { return getUiIcon("calendar", 15, "currentColor"); },
    "🗓": function () { return getUiIcon("calendar", 15, "currentColor"); },
    "⚡️": function () { return getUiIcon("bolt", 15, "currentColor"); },
    "⚡": function () { return getUiIcon("bolt", 15, "currentColor"); },
    "✨": function () { return getUiIcon("sparkle", 13, "currentColor"); },
    "🌟": function () { return getUiIcon("star", 14, "#fde047"); },
    "⭐": function () { return getUiIcon("star", 14, "#fde047"); },
    "✏️": function () { return getUiIcon("pencil", 14, "currentColor"); },
    "✏": function () { return getUiIcon("pencil", 14, "currentColor"); },
    "📝": function () { return getUiIcon("pencil", 14, "currentColor"); },
    "🖊️": function () { return getUiIcon("pencil", 14, "currentColor"); },
    "🖊": function () { return getUiIcon("pencil", 14, "currentColor"); },
    "📋": function () { return getUiIcon("copy", 14, "currentColor"); },
    "📄": function () { return getUiIcon("doc", 14, "currentColor"); },
    "📑": function () { return getUiIcon("doc", 14, "currentColor"); },
    "📁": function () { return getUiIcon("folder", 14, "currentColor"); },
    "📂": function () { return getUiIcon("folder", 14, "currentColor"); },
    "💾": function () { return getUiIcon("save", 15, "#38bdf8"); },
    "📤": function () { return getUiIcon("upload", 15, "#38bdf8"); },
    "📥": function () { return getUiIcon("download", 15, "#34d399"); },
    "⚙️": function () { return getUiIcon("gear", 16, "currentColor"); },
    "⚙": function () { return getUiIcon("gear", 16, "currentColor"); },
    "🛡️": function () { return getUiIcon("shield", 15, "currentColor"); },
    "🛡": function () { return getUiIcon("shield", 15, "currentColor"); },
    "🔥": function () { return getUiIcon("flameMini", 15, "#fb923c"); },
    "🌑": function () { return getUiIcon("flameOff", 14, "#94a3b8"); },
    "➕": function () { return getUiIcon("plus", 14, "currentColor"); },
    "➖": function () { return getUiIcon("minus", 14, "currentColor"); },
    "📷": function () { return getUiIcon("camera", 15, "#38bdf8"); },
    "📸": function () { return getUiIcon("camera", 15, "#38bdf8"); },
    "👥": function () { return getUiIcon("users", 16, "currentColor"); },
    "👤": function () { return getUiIcon("users", 16, "currentColor"); },
    "📩": function () { return getUiIcon("inbox", 15, "#38bdf8"); },
    "⏳": function () { return getUiIcon("clock", 14, "#fcd34d"); },
    "⌛": function () { return getUiIcon("clock", 14, "#fcd34d"); },
    "⏰": function () { return getUiIcon("clock", 14, "#38bdf8"); },
    "⏱️": function () { return getUiIcon("clock", 14, "#38bdf8"); },
    "⏱": function () { return getUiIcon("clock", 14, "#38bdf8"); },
    "🕒": function () { return getUiIcon("clock", 14, "currentColor"); },
    "🔄": function () { return getUiIcon("refresh", 14, "currentColor"); },
    "🔁": function () { return getUiIcon("refresh", 14, "currentColor"); },
    "🔃": function () { return getUiIcon("refresh", 14, "currentColor"); },
    "🏆": function () { return getUiIcon("trophy", 15, "#fde047"); },
    "🏅": function () { return getUiIcon("trophy", 15, "#fde047"); },
    "🥇": function () { return getUiIcon("trophy", 15, "#fde047"); },
    "👑": function () { return getUiIcon("crown", 15, "#fbbf24"); },
    "💎": function () { return getUiIcon("gem", 15, "#22d3ee"); },
    "🎯": function () { return getUiIcon("target", 15, "#38bdf8"); },
    "📊": function () { return getUiIcon("chart", 15, "#38bdf8"); },
    "📈": function () { return getUiIcon("chart", 15, "#34d399"); },
    "🚀": function () { return getUiIcon("rocket", 15, "#38bdf8"); },
    "🗑️": function () { return getUiIcon("trash", 14, "currentColor"); },
    "🗑": function () { return getUiIcon("trash", 14, "currentColor"); },
    "✅": function () { return getUiIcon("checkCircle", 15, "#34d399"); },
    "✔️": function () { return getUiIcon("check", 14, "#34d399"); },
    "✔": function () { return getUiIcon("check", 14, "#34d399"); },
    "☑️": function () { return getUiIcon("checkCircle", 15, "#34d399"); },
    "❌": function () { return getUiIcon("closeCircle", 15, "#f43f5e"); },
    "✖️": function () { return getUiIcon("close", 14, "#f43f5e"); },
    "✖": function () { return getUiIcon("close", 14, "#f43f5e"); },
    "⚠️": function () { return getUiIcon("alert", 15, "#fbbf24"); },
    "⚠": function () { return getUiIcon("alert", 15, "#fbbf24"); },
    "ℹ️": function () { return getUiIcon("info", 15, "#38bdf8"); },
    "ℹ": function () { return getUiIcon("info", 15, "#38bdf8"); },
    "💡": function () { return getUiIcon("bulb", 15, "#fde047"); },
    "📌": function () { return getUiIcon("pin", 14, "#38bdf8"); },
    "📍": function () { return getUiIcon("pin", 14, "#f43f5e"); },
    "🏷️": function () { return getUiIcon("tag", 14, "#38bdf8"); },
    "🏷": function () { return getUiIcon("tag", 14, "#38bdf8"); },
    "🔔": function () { return getUiIcon("bell", 15, "#fbbf24"); },
    "🔍": function () { return getUiIcon("search", 15, "currentColor"); },
    "🔎": function () { return getUiIcon("search", 15, "currentColor"); },
    "🔗": function () { return getUiIcon("link", 14, "#38bdf8"); },
    "🔒": function () { return getUiIcon("lock", 14, "#fbbf24"); },
    "🔓": function () { return getUiIcon("unlock", 14, "#34d399"); },
    "🎉": function () { return getUiIcon("sparkle", 15, "#fde047"); },
    "🎊": function () { return getUiIcon("sparkle", 15, "#38bdf8"); },
    "💪": function () { return getUiIcon("dumbbell", 15, "#34d399"); },
    "🏋️": function () { return getUiIcon("dumbbell", 15, "#34d399"); },
    "🏋": function () { return getUiIcon("dumbbell", 15, "#34d399"); },
    "📚": function () { return getUiIcon("book", 15, "#60a5fa"); },
    "📖": function () { return getUiIcon("book", 15, "#60a5fa"); },
    "📕": function () { return getUiIcon("book", 15, "#60a5fa"); },
    "🧘": function () { return getUiIcon("brain", 15, "#c084fc"); },
    "🧠": function () { return getUiIcon("brain", 15, "#c084fc"); },
    "💧": function () { return getUiIcon("water", 15, "#38bdf8"); },
    "🥗": function () { return getUiIcon("leaf", 15, "#4ade80"); },
    "😴": function () { return getUiIcon("moon", 15, "#818cf8"); },
    "🌙": function () { return getUiIcon("moon", 15, "#818cf8"); },
    "☀️": function () { return getUiIcon("sun", 15, "#fde047"); },
    "☀": function () { return getUiIcon("sun", 15, "#fde047"); },
    "📵": function () { return getUiIcon("noPhone", 15, "#fb7185"); },
    "🎮": function () { return getUiIcon("gamepad", 15, "#c084fc"); },
    "💻": function () { return getUiIcon("code", 15, "#22d3ee"); },
    "⌨️": function () { return getUiIcon("code", 15, "#22d3ee"); },
    "⌨": function () { return getUiIcon("code", 15, "#22d3ee"); },
    "🌐": function () { return getUiIcon("globe", 15, "#38bdf8"); },
    "🗣️": function () { return getUiIcon("globe", 15, "#38bdf8"); },
    "🗣": function () { return getUiIcon("globe", 15, "#38bdf8"); },
    "🎵": function () { return getUiIcon("music", 15, "#f472b6"); },
    "❤️": function () { return getUiIcon("heart", 15, "#f43f5e"); },
    "❤": function () { return getUiIcon("heart", 15, "#f43f5e"); }
  };

  const EMOJI_KEYS_SORTED = Object.keys(EMOJI_ICON_MAP).sort(function (a, b) {
    return b.length - a.length;
  });

  const EMOJI_SPLIT_REGEX = new RegExp(
    "(" + EMOJI_KEYS_SORTED.map(function (k) {
      return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("|") + ")",
    "g"
  );

  function replaceEmojisInElement(rootEl) {
    if (!rootEl || typeof document.createTreeWalker === "undefined") return;
    if (rootEl.nodeType === 3) {
      replaceEmojiTextNode(rootEl);
      return;
    }

    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
    const targets = [];
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentNode;
      if (!p) continue;
      const pTag = p.nodeName;
      if (pTag === "SCRIPT" || pTag === "STYLE" || pTag === "TEXTAREA" || pTag === "INPUT" || pTag === "OPTION") continue;
      if (p.closest && p.closest(".rp-inline-svg-ico")) continue;
      if (node.nodeValue && EMOJI_SPLIT_REGEX.test(node.nodeValue)) {
        targets.push(node);
      }
      EMOJI_SPLIT_REGEX.lastIndex = 0;
    }

    targets.forEach(replaceEmojiTextNode);
  }

  function replaceEmojiTextNode(txtNode) {
    if (!txtNode || !txtNode.parentNode || !txtNode.nodeValue) return;
    const parts = txtNode.nodeValue.split(EMOJI_SPLIT_REGEX);
    EMOJI_SPLIT_REGEX.lastIndex = 0;
    if (parts.length <= 1) return;

    const frag = document.createDocumentFragment();
    parts.forEach(function (part) {
      if (!part) return;
      if (EMOJI_ICON_MAP[part]) {
        const span = document.createElement("span");
        span.className = "rp-inline-svg-ico";
        span.innerHTML = EMOJI_ICON_MAP[part]();
        frag.appendChild(span);
      } else {
        const cleaned = part.replace(/\uFE0F/g, "");
        if (cleaned) frag.appendChild(document.createTextNode(cleaned));
      }
    });
    txtNode.parentNode.replaceChild(frag, txtNode);
  }

  function setupGlobalEmojiObserver() {
    if (typeof document === "undefined" || !document.body) return;
    replaceEmojisInElement(document.body);

    if (typeof MutationObserver === "undefined" || window.__monkGlobalIconObserver) return;
    const observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === "characterData" && m.target) {
          replaceEmojiTextNode(m.target);
        } else if (m.addedNodes && m.addedNodes.length > 0) {
          for (let i = 0; i < m.addedNodes.length; i++) {
            const added = m.addedNodes[i];
            if (added.nodeType === 1 && added.classList && added.classList.contains("rp-inline-svg-ico")) continue;
            replaceEmojisInElement(added);
          }
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
    window.__monkGlobalIconObserver = observer;
  }

  function injectPlayerCardStyles() {
    if (document.getElementById("monk-player-card-style")) return;
    const style = document.createElement("style");
    style.id = "monk-player-card-style";
    style.textContent =
      ".rp-hide-on-subtab { display: none !important; }" +
      ".rp-inline-svg-ico { display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; margin-right: 3px; line-height: 1; }" +
      "#myPlayerCardMount { width: 100%; }" +

      /* ปุ่มตั้งค่าข้อมูลผู้เล่นแยกไว้บนหัวหน้าโปรไฟล์ */
      ".rp-profile-header-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; padding: 2px 2px; }" +
      ".rp-profile-sec-title { font-size: 14.5px; font-weight: 800; color: #f8fafc; display: inline-flex; align-items: center; gap: 7px; }" +
      ".rp-profile-edit-chip { display: inline-flex; align-items: center; gap: 6px; background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.45); color: #bae6fd; font-size: 12.5px; font-weight: 800; padding: 7px 12px; border-radius: 10px; cursor: pointer; }" +
      ".rp-profile-edit-chip:active { transform: scale(0.98); }" +

      /* สไตล์หน้าการตั้งค่าแบบ Facebook */
      ".rp-fb-settings-wrap { padding: 4px 2px 24px; text-align: left; }" +
      ".rp-fb-cat-title { font-size: 16px; font-weight: 800; color: #f8fafc; margin: 10px 0 4px; padding: 0 4px; }" +
      ".rp-fb-cat-sub { font-size: 12.5px; color: #94a3b8; margin: 0 0 12px; padding: 0 4px; line-height: 1.4; }" +
      ".rp-fb-list { display: flex; flex-direction: column; gap: 2px; }" +
      ".rp-fb-row { width: 100%; background: transparent !important; border: none !important; box-shadow: none !important; border-radius: 12px; padding: 13px 6px; display: flex; align-items: center; justify-content: space-between; gap: 14px; color: #f1f5f9; text-align: left; cursor: pointer; transition: background 0.15s ease; }" +
      ".rp-fb-row:active { background: rgba(255, 255, 255, 0.08) !important; }" +
      ".rp-fb-row-left { display: flex; align-items: center; gap: 15px; min-width: 0; flex: 1; }" +
      ".rp-fb-ico { width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; color: #e2e8f0; flex-shrink: 0; }" +
      ".rp-fb-label { font-size: 15.5px; font-weight: 600; color: #f1f5f9; letter-spacing: 0.01em; }" +
      ".rp-fb-divider { height: 1px; background: rgba(148, 163, 184, 0.14); margin: 14px 4px; }" +

      /* สวิตช์เปิด-ปิดวอลเปเปอร์และแผงเลือกรูป */
      ".rp-wp-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; background: rgba(148, 163, 184, 0.28); border: 1px solid rgba(255, 255, 255, 0.16); transition: background 0.2s ease; flex-shrink: 0; cursor: pointer; padding: 0; }" +
      ".rp-wp-switch.on { background: #22d3ee; border-color: #67e8f9; }" +
      ".rp-wp-knob { position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.4); transition: transform 0.2s ease; }" +
      ".rp-wp-switch.on .rp-wp-knob { transform: translateX(20px); }" +
      ".rp-wp-drawer { padding: 8px 6px 14px 47px; display: flex; flex-direction: column; gap: 12px; }" +
      ".rp-wp-preview-row { display: flex; align-items: center; gap: 12px; }" +
      ".rp-wp-thumb { width: 54px; height: 84px; border-radius: 10px; background: rgba(15, 23, 42, 0.85); border: 1.5px solid rgba(148, 163, 184, 0.35); overflow: hidden; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #64748b; font-size: 11px; }" +
      ".rp-wp-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }" +
      ".rp-wp-controls { display: flex; flex-direction: column; gap: 8px; flex: 1; }" +
      ".rp-wp-btn-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }" +
      ".rp-wp-pick-btn { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #0284c7, #2563eb); border: 1px solid rgba(125, 211, 252, 0.55); color: #ffffff; font-size: 13px; font-weight: 700; padding: 8px 13px; border-radius: 9px; cursor: pointer; user-select: none; }" +
      ".rp-wp-del-btn { display: inline-flex; align-items: center; gap: 5px; background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.45); color: #fda4af; font-size: 12.5px; font-weight: 700; padding: 8px 10px; border-radius: 9px; cursor: pointer; }" +
      ".rp-wp-slider-row { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #cbd5e1; }" +
      ".rp-wp-slider-row input[type='range'] { flex: 1; accent-color: #22d3ee; }" +

      /* เลเยอร์พื้นหลังวอลเปเปอร์เต็มจอ + โหมดกระจกโปร่งแสง */
      "#monkWallpaperBgLayer { position: fixed; inset: 0; z-index: 0; pointer-events: none; background-position: center center; background-size: cover; background-repeat: no-repeat; display: none; }" +
      "#monkWallpaperDimLayer { position: fixed; inset: 0; z-index: 0; pointer-events: none; background: rgba(6, 10, 22, 0.48); display: none; }" +
      "body.has-monk-wallpaper { background: #060a16 !important; }" +
      "body.has-monk-wallpaper > *:not(#monkWallpaperBgLayer):not(#monkWallpaperDimLayer) { position: relative; z-index: 1; }" +
      "body.has-monk-wallpaper .card, body.has-monk-wallpaper .glass-card, body.has-monk-wallpaper .task-card, body.has-monk-wallpaper .friend-card, body.has-monk-wallpaper .rp-card, body.has-monk-wallpaper .empty-tasks-card, body.has-monk-wallpaper .req-card { background: rgba(13, 19, 36, 0.56) !important; backdrop-filter: blur(14px) saturate(135%); -webkit-backdrop-filter: blur(14px) saturate(135%); border-color: rgba(255, 255, 255, 0.2) !important; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38) !important; }" +
      "body.has-monk-wallpaper header, body.has-monk-wallpaper nav, body.has-monk-wallpaper .bottom-dock, body.has-monk-wallpaper .dock-bar { background: rgba(10, 15, 29, 0.62) !important; backdrop-filter: blur(16px) saturate(140%); -webkit-backdrop-filter: blur(16px) saturate(140%); border-color: rgba(255, 255, 255, 0.16) !important; }" +

      /* สไตล์การ์ดผู้เล่น */
      ".rp-card { background: linear-gradient(180deg, #1b2847 0%, #151e38 48%, #10162b 100%); border: 1.5px solid rgba(125, 162, 224, 0.35); border-radius: 18px; overflow: hidden; box-shadow: 0 18px 42px rgba(4, 7, 18, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.14); margin-bottom: 14px; color: #f1f5f9; }" +
      ".rp-topbar { display: flex; align-items: center; justify-content: space-between; padding: 11px 14px; background: linear-gradient(90deg, rgba(15, 23, 42, 0.85), rgba(30, 41, 75, 0.75)); border-bottom: 1px solid rgba(148, 163, 184, 0.16); }" +
      ".rp-top-title { font-size: 15px; font-weight: 800; color: #f8fafc; letter-spacing: 0.02em; display: flex; align-items: center; gap: 8px; }" +
      ".rp-hero-zone { padding: 14px 14px 10px; background: radial-gradient(circle at 85% 20%, rgba(56, 189, 248, 0.14), transparent 55%), linear-gradient(180deg, rgba(30, 48, 86, 0.55), rgba(20, 30, 56, 0.2)); }" +
      ".rp-identity-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }" +
      ".rp-avatar-col { display: flex; flex-direction: column; align-items: center; width: 74px; flex-shrink: 0; }" +
      ".rp-avatar-frame { position: relative; width: 74px; height: 74px; border-radius: 10px; background: #1e293b; border: 2px solid #94a3b8; box-shadow: 0 0 0 2px #0f172a, 0 6px 16px rgba(0,0,0,0.5); overflow: hidden; display: flex; align-items: center; justify-content: center; cursor: pointer; }" +
      ".rp-avatar-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }" +
      ".rp-lv-tag { position: absolute; bottom: 0; right: 0; background: rgba(9, 13, 26, 0.9); color: #fde047; font-size: 11px; font-weight: 800; padding: 1px 6px; border-top-left-radius: 6px; border-top: 1px solid rgba(250, 204, 21, 0.4); border-left: 1px solid rgba(250, 204, 21, 0.4); }" +
      ".rp-xp-bar { width: 100%; height: 4px; background: rgba(15, 23, 42, 0.9); border-radius: 99px; margin-top: 5px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); }" +
      ".rp-xp-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #818cf8); border-radius: 99px; }" +
      ".rp-name-col { flex: 1; min-width: 0; }" +
      ".rp-name-line { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }" +
      ".rp-gender-icon { font-size: 16px; font-weight: 900; line-height: 1; }" +
      ".rp-player-name { font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: 0.02em; word-break: break-word; }" +
      ".rp-code-sub { display: inline-flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 11px; color: #93c5fd; background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(147, 197, 253, 0.25); padding: 3px 8px; border-radius: 6px; cursor: pointer; }" +
      ".rp-big-flame-box { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 88px; padding: 8px 11px; border-radius: 14px; background: radial-gradient(circle at 50% 35%, rgba(251, 146, 60, 0.22), rgba(10, 15, 30, 0.88)); border: 1.5px solid rgba(251, 191, 36, 0.48); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.14); flex-shrink: 0; }" +
      ".rp-big-flame-top { display: flex; align-items: center; justify-content: center; gap: 5px; }" +
      ".rp-big-flame-num { font-size: 24px; font-weight: 900; line-height: 1; letter-spacing: -0.02em; }" +
      ".rp-big-flame-unit { font-size: 10.5px; font-weight: 800; color: #cbd5e1; margin-top: 4px; letter-spacing: 0.02em; }" +
      ".rp-gear-btn { width: 32px; height: 32px; border-radius: 9px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #cbd5e1; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }" +
      ".rp-ribbon-banner { margin-top: 12px; background: linear-gradient(90deg, rgba(16, 118, 86, 0.92), rgba(20, 148, 108, 0.85) 65%, rgba(16, 118, 86, 0.4)); border: 1px solid rgba(52, 211, 153, 0.55); border-radius: 8px; padding: 7px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; box-shadow: 0 4px 12px rgba(6, 78, 59, 0.4); cursor: pointer; }" +
      ".rp-ribbon-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #ecfdf5; }" +
      ".rp-ribbon-arrow { color: #fde047; display: inline-flex; align-items: center; }" +
      ".rp-signature-bar { margin-top: 8px; background: rgba(11, 17, 34, 0.72); border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 8px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; color: #cbd5e1; cursor: pointer; }" +
      ".rp-showcase-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-top: 1px solid rgba(148, 163, 184, 0.14); border-bottom: 1px solid rgba(148, 163, 184, 0.14); background: rgba(13, 19, 38, 0.45); }" +
      ".rp-showcase-label { font-size: 13px; font-weight: 700; color: #cbd5e1; }" +
      ".rp-showcase-slots { display: flex; align-items: center; gap: 10px; }" +
      ".rp-hero-slot { position: relative; width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle, rgba(56, 189, 248, 0.2), rgba(15, 23, 42, 0.92)); border: 2px solid #fbbf24; box-shadow: 0 0 12px rgba(251, 191, 36, 0.28); display: flex; align-items: center; justify-content: center; }" +
      ".rp-slot-crown { position: absolute; top: -5px; right: -4px; background: #10b981; color: #04130d; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 6px; border: 1px solid #ecfdf5; }" +
      ".rp-edit-pencil { background: rgba(255,255,255,0.06); border: 1px solid rgba(148, 163, 184, 0.22); border-radius: 8px; color: #cbd5e1; cursor: pointer; width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; }" +
      ".rp-stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 14px 10px 12px; text-align: center; position: relative; }" +
      ".rp-stat-col { display: flex; flex-direction: column; align-items: center; }" +
      ".rp-crest-box { width: 58px; height: 54px; display: flex; align-items: center; justify-content: center; margin-bottom: 4px; }" +
      ".rp-stat-kicker { font-size: 11.5px; font-weight: 700; color: #94a3b8; margin-bottom: 4px; }" +
      ".rp-stat-big { font-size: 18px; font-weight: 800; color: #f8fafc; line-height: 1.15; }" +
      ".rp-stat-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }" +
      ".rp-tags-bar { padding: 10px 14px; border-top: 1px solid rgba(148, 163, 184, 0.14); display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; background: rgba(11, 17, 34, 0.4); cursor: pointer; }" +
      ".rp-tag-pill { background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.4); color: #bae6fd; font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 999px; }" +
      ".rp-bottom-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px 14px 14px; background: rgba(10, 15, 29, 0.65); }" +
      ".rp-action-btn { background: linear-gradient(180deg, #3b5998 0%, #263c6e 100%); border: 1px solid rgba(147, 197, 253, 0.45); border-radius: 8px; padding: 9px 10px; color: #f8fafc; font-size: 13px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.2); }" +
      ".rp-action-btn.gold { background: linear-gradient(180deg, #4b6cb7 0%, #2b4480 100%); border-color: rgba(253, 224, 71, 0.5); }" +
      ".photo-upload-box { display: flex; align-items: center; gap: 14px; background: rgba(9, 8, 18, 0.72); border: 1px solid rgba(148, 163, 184, 0.22); border-radius: 12px; padding: 12px; margin-bottom: 12px; }" +
      ".photo-preview-square { width: 68px; height: 68px; border-radius: 10px; background: #1e293b; border: 2px solid #94a3b8; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }" +
      ".photo-preview-square img { width: 100%; height: 100%; object-fit: cover; display: block; }" +
      ".photo-upload-controls { display: flex; flex-direction: column; align-items: flex-start; gap: 7px; flex: 1; min-width: 0; }" +
      ".photo-btn-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }" +
      ".photo-pick-label { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #0284c7, #2563eb); border: 1px solid rgba(125, 211, 252, 0.5); color: #ffffff; font-size: 12.5px; font-weight: 800; padding: 7px 12px; border-radius: 9px; cursor: pointer; user-select: none; }" +
      ".photo-remove-btn { display: inline-flex; align-items: center; gap: 5px; background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.45); color: #fda4af; font-size: 12px; font-weight: 700; padding: 7px 10px; border-radius: 9px; cursor: pointer; }" +
      ".rp-extra-field { margin-top: 12px; }" +
      ".rp-extra-label { display: block; font-size: 12px; font-weight: 700; color: #cbd5e1; margin-bottom: 6px; }" +
      ".rp-extra-input { width: 100%; box-sizing: border-box; background: rgba(9, 8, 18, 0.72); border: 1px solid rgba(148, 163, 184, 0.24); border-radius: 10px; padding: 9px 12px; color: #f8fafc; font-size: 13.5px; }" +
      ".gender-btn-group { display: flex; gap: 6px; }" +
      ".gender-opt-btn { min-width: 46px; height: 38px; padding: 0 10px; border-radius: 10px; background: rgba(255,255,255,0.06); border: 1px solid rgba(148, 163, 184, 0.24); color: #94a3b8; font-size: 14px; font-weight: 800; cursor: pointer; }" +
      ".gender-opt-btn.selected { background: rgba(34, 211, 238, 0.2); border-color: #22d3ee; color: #ffffff; }" +
      ".friend-avatar { border-radius: 10px !important; overflow: hidden; }" +
      ".avatar-photo-img { width: 100%; height: 100%; object-fit: cover; display: block; }" +
      ".req-section-box { margin-bottom: 14px; }" +
      ".req-section-head { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; font-weight: 800; color: #a5f3fc; padding: 0 4px 8px; }" +
      ".req-card { background: linear-gradient(145deg, rgba(34, 211, 238, 0.13), rgba(139, 92, 246, 0.14)); border: 1.5px solid rgba(34, 211, 238, 0.5); border-radius: var(--radius-xl); padding: 13px 15px; margin-bottom: 9px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }" +
      ".req-card.outgoing { background: rgba(255, 255, 255, 0.04); border: 1px dashed rgba(255, 255, 255, 0.18); }" +
      ".req-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }" +
      ".req-accept-btn { background: linear-gradient(135deg, var(--emerald), var(--cyan)); border: none; color: #04130d; font-size: 12px; font-weight: 800; padding: 7px 12px; border-radius: 10px; cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; }" +
      ".req-decline-btn { background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.4); color: #fda4af; font-size: 12px; font-weight: 700; padding: 7px 10px; border-radius: 10px; cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; }" +
      ".req-cancel-btn { background: rgba(255, 255, 255, 0.07); border: 1px solid var(--hairline); color: var(--text-secondary); font-size: 11.5px; font-weight: 700; padding: 6px 10px; border-radius: 10px; cursor: pointer; white-space: nowrap; }";
    document.head.appendChild(style);
  }

  function loadWallpaperState() {
    try {
      const raw = localStorage.getItem(WALLPAPER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            enabled: !!parsed.enabled,
            image: typeof parsed.image === "string" ? parsed.image : "",
            dim: typeof parsed.dim === "number" ? Math.min(0.85, Math.max(0.15, parsed.dim)) : 0.48
          };
        }
      }
    } catch (e) {}
    return { enabled: false, image: "", dim: 0.48 };
  }

  function saveWallpaperState() {
    try {
      localStorage.setItem(WALLPAPER_KEY, JSON.stringify(wallpaperState));
      return true;
    } catch (e) {
      if (typeof showStreakToast === "function") {
        showStreakToast("พื้นที่จัดเก็บเต็ม ลองเลือกรูปที่ขนาดเล็กลงครับ", "#f43f5e");
      }
      return false;
    }
  }

  function applyWallpaperToDom() {
    injectPlayerCardStyles();
    if (!document.body) return;

    let bgLayer = document.getElementById("monkWallpaperBgLayer");
    if (!bgLayer) {
      bgLayer = document.createElement("div");
      bgLayer.id = "monkWallpaperBgLayer";
      document.body.prepend(bgLayer);
    }

    let dimLayer = document.getElementById("monkWallpaperDimLayer");
    if (!dimLayer) {
      dimLayer = document.createElement("div");
      dimLayer.id = "monkWallpaperDimLayer";
      bgLayer.insertAdjacentElement("afterend", dimLayer);
    }

    const hasValidImg = isValidPhotoDataUrl(wallpaperState.image);
    if (wallpaperState.enabled && hasValidImg) {
      bgLayer.style.backgroundImage = 'url("' + wallpaperState.image + '")';
      bgLayer.style.display = "block";
      dimLayer.style.background = "rgba(6, 10, 22, " + wallpaperState.dim + ")";
      dimLayer.style.display = "block";
      document.body.classList.add("has-monk-wallpaper");
    } else {
      bgLayer.style.display = "none";
      dimLayer.style.display = "none";
      document.body.classList.remove("has-monk-wallpaper");
    }
  }

  function toggleWallpaper(forceVal) {
    const nextState = typeof forceVal === "boolean" ? forceVal : !wallpaperState.enabled;
    if (nextState && !isValidPhotoDataUrl(wallpaperState.image)) {
      wallpaperPanelOpen = true;
      renderFacebookSettingsUI();
      if (typeof showStreakToast === "function") {
        showStreakToast("กรุณากดเลือกรูปภาพวอลเปเปอร์ก่อนครับ", "#38bdf8");
      }
      return;
    }
    wallpaperState.enabled = nextState;
    saveWallpaperState();
    applyWallpaperToDom();
    renderFacebookSettingsUI();
    if (typeof showStreakToast === "function") {
      showStreakToast(nextState ? "เปิดใช้งานวอลเปเปอร์ทุกหน้าแล้ว" : "ปิดวอลเปเปอร์แล้ว (กลับสู่ธีมมืด)", "#22d3ee");
    }
  }

  function updateWallpaperDim(val) {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      wallpaperState.dim = Math.min(0.85, Math.max(0.15, num));
      saveWallpaperState();
      applyWallpaperToDom();
    }
  }

  function handleWallpaperSelected(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    const file = inputEl.files[0];

    const isImgMime = file.type && file.type.indexOf("image/") === 0;
    const isImgExt = /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || "");
    if (!isImgMime && !isImgExt) {
      if (typeof showStreakToast === "function") showStreakToast("กรุณาเลือกไฟล์รูปภาพเท่านั้น", "#f59e0b");
      inputEl.value = "";
      return;
    }

    if (typeof showStreakToast === "function") showStreakToast("กำลังตั้งค่าวอลเปเปอร์...", "#22d3ee");

    function processWallpaperImg(img, revokeUrl) {
      try {
        const maxW = 960;
        const maxH = 1600;
        let w = img.width || 720;
        let h = img.height || 1280;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.76);
        wallpaperState.image = dataUrl;
        wallpaperState.enabled = true;
        wallpaperPanelOpen = true;

        if (saveWallpaperState()) {
          applyWallpaperToDom();
          renderFacebookSettingsUI();
          if (typeof showStreakToast === "function") showStreakToast("ตั้งวอลเปเปอร์พื้นหลังเรียบร้อย!", "#34d399");
        }
      } catch (err) {
        if (typeof showStreakToast === "function") showStreakToast("โหลดรูปไม่สำเร็จ ลองเลือกรูปอื่นครับ", "#f43f5e");
      } finally {
        if (revokeUrl) {
          try { URL.revokeObjectURL(revokeUrl); } catch (e) {}
        }
      }
    }

    if (typeof URL !== "undefined" && URL.createObjectURL) {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () { processWallpaperImg(img, objUrl); };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        readViaFileReader(file, processWallpaperImg);
      };
      img.src = objUrl;
    } else {
      readViaFileReader(file, processWallpaperImg);
    }
    inputEl.value = "";
  }

  function removeWallpaper() {
    wallpaperState.image = "";
    wallpaperState.enabled = false;
    saveWallpaperState();
    applyWallpaperToDom();
    renderFacebookSettingsUI();
    if (typeof showStreakToast === "function") showStreakToast("ลบรูปวอลเปเปอร์แล้ว", "#94a3b8");
  }

  function detectCurrentSubTab() {
    const dockFriends = document.getElementById("dockFriends");
    if (dockFriends && dockFriends.classList.contains("active")) return "profile";

    const dockData = document.getElementById("dockData");
    if (dockData && dockData.classList.contains("active")) return "settings";

    const dockTasks = document.getElementById("dockTasks");
    if (dockTasks && dockTasks.classList.contains("active")) return "tasks";

    const dockCalendar = document.getElementById("dockCalendar");
    if (dockCalendar && dockCalendar.classList.contains("active")) return "calendar";

    return activeSubTab;
  }

  function updateBottomDockLabels() {
    const dockFriends = document.getElementById("dockFriends");
    if (dockFriends) {
      const icon = getUiIcon("users", 16, "currentColor");
      dockFriends.innerHTML = incomingRequests.length > 0
        ? icon + ' <span>โปรไฟล์ (' + incomingRequests.length + ')</span>'
        : icon + ' <span>โปรไฟล์</span>';
    }

    const dockData = document.getElementById("dockData");
    if (dockData) {
      dockData.innerHTML = getUiIcon("gear", 16, "currentColor") + ' <span>การตั้งค่า</span>';
    }
  }

  function syncTopBrandHeader(subTab) {
    const allTopEls = document.querySelectorAll("header, .top-bar, .topbar, .brand-bar, div");
    for (let i = 0; i < allTopEls.length; i++) {
      const el = allTopEls[i];
      if (!el || el.offsetHeight === 0 || el.offsetHeight > 95) continue;
      const txt = el.textContent || "";
      if ((/MONK\s*MODE/i.test(txt) || el.dataset.monkBrandBar === "1") && (txt.indexOf("เลือกวัน") !== -1 || el.dataset.monkBrandBar === "1")) {
        el.dataset.monkBrandBar = "1";

        const badge = el.querySelector(".brand-pill, .logo-badge, span, div");
        if (badge && !badge.dataset.origHtml) {
          badge.dataset.origHtml = badge.innerHTML;
        }

        const rightBtns = el.querySelectorAll("button");
        if (subTab === "settings") {
          if (badge) {
            badge.innerHTML = '<span style="font-size:17px;font-weight:800;color:#f8fafc;letter-spacing:0.01em;">การตั้งค่า</span>';
          }
          rightBtns.forEach(function (b) { b.style.display = "none"; });
        } else {
          if (badge && badge.dataset.origHtml) {
            badge.innerHTML = badge.dataset.origHtml;
          }
          rightBtns.forEach(function (b) { b.style.display = ""; });
        }
        break;
      }
    }
  }

  function findDataTabContainer() {
    const byId = document.getElementById("dataView") || document.getElementById("tabData") || document.getElementById("dataSection");
    if (byId) return byId;

    const candidates = document.querySelectorAll("section, div");
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.id === "myPlayerCardMount" || el.closest("#myPlayerCardMount")) continue;
      if (el.id === "friendsListContainer" || el.closest("#friendsListContainer")) continue;
      const txt = el.textContent || "";
      if (
        (txt.indexOf("จัดการข้อมูลและสำรองไฟล์") !== -1 || txt.indexOf("แก้ไขรายการภารกิจทั้งหมด") !== -1) &&
        el.offsetHeight > 0 &&
        el.offsetHeight < 850
      ) {
        return el;
      }
    }
    return null;
  }

  function triggerOriginalDataAction(actionKey) {
    const dataBox = findDataTabContainer();
    if (dataBox) {
      const clickables = dataBox.querySelectorAll("button, [onclick], .setting-item, .data-card, a, label");
      for (let i = 0; i < clickables.length; i++) {
        const el = clickables[i];
        if (el.closest(".rp-fb-settings-wrap")) continue;
        const txt = el.textContent || "";
        if (actionKey === "manage" && txt.indexOf("แก้ไขรายการภารกิจทั้งหมด") !== -1) {
          el.click();
          return;
        }
        if (actionKey === "export" && txt.indexOf("ส่งออกไฟล์สำรองข้อมูล") !== -1) {
          el.click();
          return;
        }
        if (actionKey === "import" && txt.indexOf("นำเข้าไฟล์สำรองข้อมูล") !== -1) {
          el.click();
          return;
        }
      }
    }

    if (actionKey === "manage" && typeof window.openManageTasksModal === "function") {
      window.openManageTasksModal();
    } else if (actionKey === "export" && typeof window.exportBackupJson === "function") {
      window.exportBackupJson();
    } else if (actionKey === "import") {
      const fileInp = document.querySelector("input[type='file'][accept*='json']");
      if (fileInp) fileInp.click();
    }
  }

  function renderFacebookSettingsUI() {
    const dataBox = findDataTabContainer();
    if (!dataBox) return;

    Array.from(dataBox.children).forEach(function (child) {
      if (!child.classList.contains("rp-fb-settings-wrap")) {
        child.style.display = "none";
      }
    });

    let fbWrap = dataBox.querySelector(".rp-fb-settings-wrap");
    if (!fbWrap) {
      fbWrap = document.createElement("div");
      fbWrap.className = "rp-fb-settings-wrap";
      dataBox.appendChild(fbWrap);
    }

    const hasWpImg = isValidPhotoDataUrl(wallpaperState.image);
    const wpOn = !!(wallpaperState.enabled && hasWpImg);

    fbWrap.innerHTML =
      '<div class="rp-fb-cat-title">การปรับแต่งหน้าจอ</div>' +
      '<div class="rp-fb-cat-sub">ตั้งภาพพื้นหลังให้แสดงทุกหน้าเหมือนหน้าจอหลักของโทรศัพท์</div>' +
      '<div class="rp-fb-list">' +
        '<div class="rp-fb-row" onclick="MonkFriends.toggleWallpaperPanel()">' +
          '<div class="rp-fb-row-left">' +
            '<span class="rp-fb-ico">' + getUiIcon("image", 22, "#e2e8f0") + '</span>' +
            '<span class="rp-fb-label">วอลเปเปอร์พื้นหลัง</span>' +
          '</div>' +
          '<button type="button" class="rp-wp-switch' + (wpOn ? ' on' : '') + '" onclick="event.stopPropagation(); MonkFriends.toggleWallpaper()" title="เปิด/ปิดวอลเปเปอร์">' +
            '<span class="rp-wp-knob"></span>' +
          '</button>' +
        '</div>' +
        '<div class="rp-wp-drawer">' +
          '<div class="rp-wp-preview-row">' +
            '<div class="rp-wp-thumb">' +
              (hasWpImg ? '<img src="' + wallpaperState.image + '" alt="wallpaper" />' : '<span>ไม่มีรูป</span>') +
            '</div>' +
            '<div class="rp-wp-controls">' +
              '<div class="rp-wp-btn-group">' +
                '<label for="monkWallpaperFileInput" class="rp-wp-pick-btn">' +
                  getUiIcon("camera", 15, "#ffffff") +
                  '<span>' + (hasWpImg ? 'เปลี่ยนรูปภาพ' : 'เลือกรูปภาพ') + '</span>' +
                '</label>' +
                '<input type="file" id="monkWallpaperFileInput" accept="image/*" style="position:fixed;left:-9999px;top:-9999px;opacity:0;" onchange="MonkFriends.handleWallpaperSelected(this)" />' +
                (hasWpImg
                  ? '<button type="button" class="rp-wp-del-btn" onclick="MonkFriends.removeWallpaper()">' + getUiIcon("trash", 14, "#fda4af") + '<span>ลบรูป</span></button>'
                  : '') +
              '</div>' +
              (hasWpImg
                ? '<div class="rp-wp-slider-row">' +
                    '<span>ความเข้มพื้นหลัง</span>' +
                    '<input type="range" min="0.15" max="0.85" step="0.05" value="' + wallpaperState.dim + '" oninput="MonkFriends.updateWallpaperDim(this.value)" />' +
                  '</div>'
                : '<div style="font-size:11.5px;color:#94a3b8;">เลือกรูปจากมือถือเพื่อแสดงเป็นพื้นหลังทุกหน้า</div>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="rp-fb-divider"></div>' +

      '<div class="rp-fb-cat-title">เครื่องมือและแหล่งข้อมูล</div>' +
      '<div class="rp-fb-cat-sub">จัดการรายการภารกิจและสำรองข้อมูลของคุณ</div>' +
      '<div class="rp-fb-list">' +
        '<button type="button" class="rp-fb-row" onclick="MonkFriends.triggerOriginalDataAction(\'manage\')">' +
          '<div class="rp-fb-row-left">' +
            '<span class="rp-fb-ico">' + getUiIcon("pencil", 22, "#e2e8f0") + '</span>' +
            '<span class="rp-fb-label">แก้ไขรายการภารกิจทั้งหมด</span>' +
          '</div>' +
        '</button>' +

        '<button type="button" class="rp-fb-row" onclick="MonkFriends.triggerOriginalDataAction(\'export\')">' +
          '<div class="rp-fb-row-left">' +
            '<span class="rp-fb-ico">' + getUiIcon("upload", 22, "#e2e8f0") + '</span>' +
            '<span class="rp-fb-label">ส่งออกไฟล์สำรองข้อมูล (.json)</span>' +
          '</div>' +
        '</button>' +

        '<button type="button" class="rp-fb-row" onclick="MonkFriends.triggerOriginalDataAction(\'import\')">' +
          '<div class="rp-fb-row-left">' +
            '<span class="rp-fb-ico">' + getUiIcon("download", 22, "#e2e8f0") + '</span>' +
            '<span class="rp-fb-label">นำเข้าไฟล์สำรองข้อมูล (.json)</span>' +
          '</div>' +
        '</button>' +
      '</div>';
  }

  function clearHiddenDashboardSections() {
    document.querySelectorAll(".rp-hide-on-subtab").forEach(function (el) {
      el.classList.remove("rp-hide-on-subtab");
    });
  }

  function isProtectedHeaderOrDock(el) {
    if (!el || el.nodeType !== 1) return true;
    const tag = el.tagName;
    if (tag === "HEADER" || tag === "NAV" || tag === "SCRIPT" || tag === "STYLE") return true;
    if (el.id === "myPlayerCardMount" || el.id === "friendsListContainer" || el.id === "dockFriends" || el.id === "dockData") return true;
    if (el.querySelector("#myPlayerCardMount, #friendCodeInput, #friendsListContainer, #dockFriends, #dockData, .rp-fb-settings-wrap")) return true;
    if (el.dataset && el.dataset.monkBrandBar === "1") return true;

    const txt = el.textContent || "";
    if ((/MONK\s*MODE/i.test(txt) || txt.indexOf("การตั้งค่า") === 0) && txt.length < 60) return true;
    return false;
  }

  function isDashboardSummaryBlock(el) {
    if (!el || el.nodeType !== 1) return false;
    const txt = el.textContent || "";
    const idAndCls = ((el.id || "") + " " + (typeof el.className === "string" ? el.className : "")).toLowerCase();

    if (/today|เกณฑ์\s*80%|ผ่านเกณฑ์สะสม|สตรีคสูงสุด|สตรีคปัจจุบัน|รอเติมไฟ|30d\s*ฟ้าพลาสมา|10d\s*ชมพูนีออน|อัปเกรดเป็น/.test(txt)) {
      return true;
    }
    if (/(พฤ\.|ศ\.|ส\.|อา\.)/.test(txt) && /(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)/.test(txt)) {
      return true;
    }
    if (/hero|streak|flame|week|strip|date-bar|summary|stats/.test(idAndCls)) {
      return true;
    }
    return false;
  }

  function hideTopSummaryAboveTarget(targetEl) {
    if (!targetEl) return;
    const candidateParents = [];
    if (targetEl.parentElement) candidateParents.push(targetEl.parentElement);
    if (
      targetEl.parentElement &&
      targetEl.parentElement.parentElement &&
      targetEl.parentElement.parentElement !== document.body &&
      targetEl.parentElement.parentElement !== document.documentElement
    ) {
      candidateParents.push(targetEl.parentElement.parentElement);
    }

    candidateParents.forEach(function (parent) {
      const children = Array.from(parent.children);
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (child === targetEl || child.contains(targetEl)) {
          break;
        }
        if (isProtectedHeaderOrDock(child)) continue;

        if (isDashboardSummaryBlock(child)) {
          child.classList.add("rp-hide-on-subtab");
        } else {
          const compStyle = window.getComputedStyle(child);
          if (compStyle.display !== "none" && child.offsetHeight > 0 && child.offsetHeight < 520) {
            child.classList.add("rp-hide-on-subtab");
          }
        }
      }
    });
  }

  function setProfileBlocksVisibility(show) {
    const mount = document.getElementById("myPlayerCardMount");
    if (mount) {
      mount.style.display = show ? "block" : "none";
      mount.style.visibility = show ? "visible" : "hidden";
    }
    const friendsList = document.getElementById("friendsListContainer");
    if (friendsList) {
      friendsList.style.display = show ? "" : "none";
    }
    const friendInp = document.getElementById("friendCodeInput");
    if (friendInp) {
      const addCard = friendInp.closest(".card, .glass-card, .section-card, section, div");
      if (addCard && addCard.parentElement && !addCard.contains(mount)) {
        addCard.style.display = show ? "" : "none";
      }
    }
  }

  function setSettingsBlocksVisibility(show) {
    const dataBox = findDataTabContainer();
    if (dataBox) {
      dataBox.style.display = show ? "" : "none";
      const fbWrap = dataBox.querySelector(".rp-fb-settings-wrap");
      if (fbWrap) fbWrap.style.display = show ? "block" : "none";
    }
  }

  function syncSubTabLayout() {
    try {
      injectPlayerCardStyles();
      const subTab = detectCurrentSubTab();
      activeSubTab = subTab;
      syncTopBrandHeader(subTab);
      clearHiddenDashboardSections();

      if (subTab === "profile") {
        setSettingsBlocksVisibility(false);
        setProfileBlocksVisibility(true);
        const mount = ensurePlayerCardMount();
        hideTopSummaryAboveTarget(mount);
      } else if (subTab === "settings") {
        setProfileBlocksVisibility(false);
        setSettingsBlocksVisibility(true);
        const dataBox = findDataTabContainer();
        renderFacebookSettingsUI();
        hideTopSummaryAboveTarget(dataBox);
      } else {
        setProfileBlocksVisibility(false);
        setSettingsBlocksVisibility(false);
      }
    } catch (e) {
      console.warn("syncSubTabLayout warning:", e);
    }
  }

  function setupTabSwitchListeners() {
    if (window.__monkProfileLayoutBound) return;
    window.__monkProfileLayoutBound = true;

    document.addEventListener(
      "click",
      function (e) {
        const btn = e.target && e.target.closest ? e.target.closest("button, [role='button'], .dock-btn, .nav-btn") : null;
        if (!btn) return;

        const txt = btn.textContent || "";
        if (btn.id === "dockFriends" || txt.indexOf("โปรไฟล์") !== -1) {
          activeSubTab = "profile";
        } else if (btn.id === "dockData" || txt.indexOf("การตั้งค่า") !== -1 || txt.indexOf("ข้อมูล") !== -1) {
          activeSubTab = "settings";
        } else if (
          btn.id === "dockTasks" ||
          btn.id === "dockCalendar" ||
          /ภารกิจ|ปฏิทิน/.test(txt)
        ) {
          activeSubTab = "tasks";
        }

        syncSubTabLayout();
        setTimeout(syncSubTabLayout, 20);
        setTimeout(syncSubTabLayout, 100);
      },
      true
    );

    ["dockFriends", "dockData", "dockTasks", "dockCalendar"].forEach(function (dockId) {
      const el = document.getElementById(dockId);
      if (el && typeof MutationObserver !== "undefined") {
        const obs = new MutationObserver(function () {
          syncSubTabLayout();
        });
        obs.observe(el, { attributes: true, attributeFilter: ["class", "style"] });
      }
    });
  }

  function ensurePlayerCardMount() {
    let mount =
      document.getElementById("myPlayerCardMount") ||
      document.getElementById("myProfileCard") ||
      document.getElementById("profileCardMount");

    if (!mount) {
      const friendInp = document.getElementById("friendCodeInput");
      if (friendInp) {
        let addFriendCard = friendInp.closest(".card, .glass-card, .section-card, section, div");
        while (
          addFriendCard &&
          addFriendCard.parentElement &&
          addFriendCard.parentElement !== document.body &&
          !addFriendCard.parentElement.querySelector("#friendsListContainer")
        ) {
          addFriendCard = addFriendCard.parentElement;
        }
        if (addFriendCard && addFriendCard.parentElement) {
          mount = document.createElement("div");
          mount.id = "myPlayerCardMount";
          addFriendCard.parentElement.insertBefore(mount, addFriendCard);
        }
      }
    }

    return mount;
  }

  function ensureProfileModalFields() {
    const modal = document.getElementById("profileModal");
    if (!modal) return;

    const nickInp = document.getElementById("profileNicknameInput");
    const hostContainer = (nickInp && nickInp.parentElement && nickInp.parentElement.parentElement)
      ? nickInp.parentElement.parentElement
      : (modal.querySelector(".modal-body") || modal.querySelector(".modal-box") || modal);

    if (!document.getElementById("profilePhotoPreview")) {
      const uploadBox = document.createElement("div");
      uploadBox.className = "photo-upload-box";
      uploadBox.innerHTML =
        '<div id="profilePhotoPreview" class="photo-preview-square"></div>' +
        '<div class="photo-upload-controls">' +
          '<div style="font-size:12.5px;font-weight:800;color:#f8fafc;">รูปโปรไฟล์ผู้เล่น</div>' +
          '<div class="photo-btn-row">' +
            '<label for="profilePhotoFileInput" class="photo-pick-label">' +
              getUiIcon("camera", 15, "#ffffff") +
              '<span>เลือกรูปภาพ</span>' +
            '</label>' +
            '<input type="file" id="profilePhotoFileInput" accept="image/*" style="position:fixed;left:-9999px;top:-9999px;opacity:0;" onchange="MonkFriends.handlePhotoSelected(this)" />' +
            '<button type="button" id="removePhotoBtn" class="photo-remove-btn" style="display:none;" onclick="MonkFriends.clearDraftPhoto()">' +
              getUiIcon("trash", 14, "#fda4af") +
              '<span>ลบรูป</span>' +
            '</button>' +
          '</div>' +
          '<div style="font-size:11px;color:#94a3b8;">รองรับไฟล์รูปจากมือถือ (ย่อขนาดอัตโนมัติ)</div>' +
        '</div>';

      const anchor = nickInp && nickInp.parentElement ? nickInp.parentElement : hostContainer.firstChild;
      if (anchor && anchor.parentElement === hostContainer) {
        hostContainer.insertBefore(uploadBox, anchor);
      } else {
        hostContainer.prepend(uploadBox);
      }
    }

    const avatarPicker = document.getElementById("profileAvatarPicker");
    const insertAnchor = avatarPicker && avatarPicker.parentElement ? avatarPicker.parentElement : null;

    function appendExtraBlock(idCheck, htmlContent) {
      if (document.getElementById(idCheck)) return;
      const wrap = document.createElement("div");
      wrap.className = "rp-extra-field";
      wrap.innerHTML = htmlContent;
      if (insertAnchor && insertAnchor.parentElement === hostContainer) {
        hostContainer.insertBefore(wrap, insertAnchor);
      } else {
        hostContainer.appendChild(wrap);
      }
    }

    appendExtraBlock(
      "profileGenderGroup",
      '<label class="rp-extra-label">เพศ / สัญลักษณ์</label>' +
      '<div id="profileGenderGroup" class="gender-btn-group">' +
        '<button type="button" class="gender-opt-btn" data-gender="male" onclick="MonkFriends.selectGender(\'male\')">♂ ชาย</button>' +
        '<button type="button" class="gender-opt-btn" data-gender="female" onclick="MonkFriends.selectGender(\'female\')">♀ หญิง</button>' +
        '<button type="button" class="gender-opt-btn" data-gender="none" onclick="MonkFriends.selectGender(\'none\')">⚡ ไม่ระบุ</button>' +
      '</div>'
    );

    appendExtraBlock(
      "profileTitleInput",
      '<label class="rp-extra-label" for="profileTitleInput">ฉายาบนแถบเกียรติยศ (เว้นว่างเพื่อใช้ระดับไฟอัตโนมัติ)</label>' +
      '<input type="text" id="profileTitleInput" class="rp-extra-input" maxlength="28" placeholder="เช่น นักรบวินัยเหล็ก" />'
    );

    appendExtraBlock(
      "profileSignatureInput",
      '<label class="rp-extra-label" for="profileSignatureInput">ลายเซ็นประจำตัว</label>' +
      '<input type="text" id="profileSignatureInput" class="rp-extra-input" maxlength="45" placeholder="พิมพ์คติหรือเป้าหมายของคุณ..." />'
    );

    appendExtraBlock(
      "profileShowcasePicker",
      '<label class="rp-extra-label">เลือกเหรียญตราโชว์ (สูงสุด 3 อัน)</label>' +
      '<div id="profileShowcasePicker" class="sticker-picker-grid"></div>'
    );

    appendExtraBlock(
      "profileTagsPicker",
      '<label class="rp-extra-label">เลือกแท็กสายวินัย (สูงสุด 3 แท็ก)</label>' +
      '<div id="profileTagsPicker" class="cat-preset-row"></div>'
    );
  }

  function isValidPhotoDataUrl(str) {
    return typeof str === "string" && /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(str);
  }

  function buildAvatarInnerHtml(photoDataUrl, avatarKey) {
    if (isValidPhotoDataUrl(photoDataUrl)) {
      return '<img src="' + photoDataUrl + '" alt="avatar" class="avatar-photo-img" />';
    }
    if (typeof getStickerObj === "function") {
      return getStickerObj(avatarKey || "bolt").svg;
    }
    return buildHeroFlameSvg(1, 34, 40);
  }

  function buildRankCrestSvg(tierLevel, centerRoman) {
    const palettes = [
      { outer: "#64748b", inner: "#334155", gem: "#94a3b8", wing: "#475569" },
      { outer: "#fb923c", inner: "#9a3412", gem: "#fde047", wing: "#f97316" },
      { outer: "#fb7185", inner: "#9f1239", gem: "#fecdd3", wing: "#f43f5e" },
      { outer: "#f472b6", inner: "#831843", gem: "#fbcfe8", wing: "#ec4899" },
      { outer: "#22d3ee", inner: "#155e75", gem: "#a5f3fc", wing: "#06b6d4" },
      { outer: "#c084fc", inner: "#581c87", gem: "#fde047", wing: "#a855f7" },
      { outer: "#fde047", inner: "#b45309", gem: "#34d399", wing: "#f59e0b" }
    ];
    const p = palettes[Math.min(palettes.length - 1, Math.max(0, Number(tierLevel) || 0))];
    const labelText = centerRoman || "";
    return (
      '<svg width="54" height="50" viewBox="0 0 64 58">' +
        '<path d="M8 18 L2 10 L16 14 L22 8 L24 22 Z" fill="' + p.wing + '" opacity="0.9"/>' +
        '<path d="M56 18 L62 10 L48 14 L42 8 L40 22 Z" fill="' + p.wing + '" opacity="0.9"/>' +
        '<polygon points="32,4 50,14 46,38 32,52 18,38 14,14" fill="' + p.inner + '" stroke="' + p.outer + '" stroke-width="3"/>' +
        '<polygon points="32,10 44,18 41,35 32,45 23,35 20,18" fill="' + p.gem + '" fill-opacity="0.28" stroke="' + p.gem + '" stroke-width="1.5"/>' +
        (labelText
          ? '<text x="32" y="33" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="900" font-family="serif">' + escHtml(labelText) + '</text>'
          : '<circle cx="32" cy="27" r="5" fill="' + p.gem + '"/>') +
      '</svg>'
    );
  }

  function getGenderHtml(gender) {
    if (gender === "female") return '<span class="rp-gender-icon" style="color:#f472b6;">♀</span>';
    if (gender === "none") return '<span class="rp-gender-icon" style="color:#38bdf8;">' + getUiIcon("bolt", 15, "#38bdf8") + '</span>';
    return '<span class="rp-gender-icon" style="color:#38bdf8;">♂</span>';
  }

  function getFlameThemeColor(streak) {
    const s = Number(streak) || 0;
    if (s >= 30) return "#22d3ee";
    if (s >= 10) return "#ec4899";
    if (s >= 3) return "#f43f5e";
    if (s >= 1) return "#fb923c";
    return "#94a3b8";
  }

  function buildPlayerCardHtml(pData, isSelf) {
    const nickname = pData.nickname || pData.code || "นักรบ";
    const code = safeCodeAttr(pData.code || "");
    const level = Math.max(1, Number(pData.level) || 1);
    const xpPct = Math.min(100, Math.max(5, Number(pData.levelProgressPct) || 15));
    const streak = Number(pData.streak) || 0;
    const maxStreak = Math.max(streak, Number(pData.maxStreak) || 0);
    const passedTotal = Number(pData.passedTotal) || 0;
    const winRate = Number(pData.winRate) || 0;

    const curTier = typeof getTierForStreak === "function"
      ? getTierForStreak(streak)
      : { level: 0, name: "เริ่มต้น" };
    const maxTier = typeof getTierForStreak === "function"
      ? getTierForStreak(maxStreak)
      : { level: 0, name: "เริ่มต้น" };

    const winRateTierLv = winRate >= 95 ? 6 : winRate >= 85 ? 5 : winRate >= 70 ? 4 : winRate >= 50 ? 2 : 1;

    const isLit = streak > 0;
    const flameColor = getFlameThemeColor(streak);

    const ribbonText = (pData.titleBadge && pData.titleBadge.trim())
      ? pData.titleBadge.trim()
      : (curTier.name + (streak > 0 ? " (" + streak + " วัน)" : ""));

    const signatureText = (pData.signature && pData.signature.trim())
      ? pData.signature.trim()
      : (isSelf ? "ตั้งลายเซ็น" : "ยังไม่ได้ตั้งลายเซ็น");

    const showcaseList = Array.isArray(pData.showcase) && pData.showcase.length > 0
      ? pData.showcase.slice(0, 3)
      : ["bolt", "dumbbell", "trophy"];

    const tagsList = Array.isArray(pData.tags) ? pData.tags.slice(0, 3) : [];
    const romanTiers = ["I", "I", "II", "III", "IV", "V", "VI"];
    const maxEmblemRoman = romanTiers[Math.min(6, Math.max(1, maxTier.level || 1))];

    const showcaseHtml = showcaseList.map(function (sKey) {
      const stk = typeof getStickerObj === "function"
        ? getStickerObj(sKey)
        : { svg: buildHeroFlameSvg(1, 24, 28) };
      return '<div class="rp-hero-slot">' + stk.svg + '<span class="rp-slot-crown">★</span></div>';
    }).join("");

    const tagsHtml = tagsList.length > 0
      ? tagsList.map(function (t) { return '<span class="rp-tag-pill">#' + escHtml(t) + '</span>'; }).join("")
      : '<span style="font-size:12.5px;color:#94a3b8;">' + (isSelf ? "ยังไม่ได้เลือกแท็ก" : "ไม่ได้ระบุแท็ก") + '</span>';

    const topRightStatus = isSelf
      ? '<span style="font-size:11px;color:' + (isOnline ? '#34d399' : '#fcd34d') + ';">' + (isOnline ? '● ออนไลน์' : '● ออฟไลน์') + '</span>'
      : '';

    const topRightActionBtn = isSelf
      ? '<button type="button" class="rp-gear-btn" onclick="MonkFriends.openProfileModal()" title="ตั้งค่าข้อมูลส่วนตัว">' + getUiIcon("gear", 16, "#cbd5e1") + '</button>'
      : '<button type="button" class="rp-gear-btn" onclick="MonkFriends.closeFriendDetail()" title="ปิด">' + getUiIcon("close", 16, "#cbd5e1") + '</button>';

    const bigFlameBoxHtml =
      '<div class="rp-big-flame-box" style="border-color:' + flameColor + '88;background:radial-gradient(circle at 50% 35%, ' + flameColor + '33, rgba(10, 15, 30, 0.92));">' +
        '<div class="rp-big-flame-top">' +
          buildHeroFlameSvg(streak, 34, 40) +
          '<span class="rp-big-flame-num mono" style="color:' + flameColor + ';">' + streak + '</span>' +
        '</div>' +
        '<div class="rp-big-flame-unit">' + (isLit ? 'วันติด' : 'ยังไม่จุดไฟ') + '</div>' +
      '</div>';

    const bottomButtonsHtml = isSelf
      ? '<button type="button" class="rp-action-btn" onclick="MonkFriends.copyMyCode()">' + getUiIcon("copy", 15, "#bae6fd") + '<span>คัดลอกรหัส #' + escHtml(code) + '</span></button>' +
        '<button type="button" class="rp-action-btn gold" onclick="MonkFriends.openProfileModal()">' + getUiIcon("pencil", 15, "#fde047") + '<span>แก้ไขข้อมูลผู้เล่น</span></button>'
      : '<button type="button" class="rp-action-btn" onclick="MonkFriends.closeFriendDetail()">ปิดหน้าต่าง</button>' +
        '<button type="button" class="rp-action-btn gold" onclick="MonkFriends.copySpecificCode(\'' + code + '\')">' + getUiIcon("copy", 15, "#fde047") + '<span>คัดลอกรหัสเพื่อน</span></button>';

    const headerBarHtml = isSelf
      ? '<div class="rp-profile-header-bar">' +
          '<span class="rp-profile-sec-title">' + getUiIcon("users", 16, "#38bdf8") + '<span>โปรไฟล์และข้อมูลผู้เล่น</span></span>' +
          '<button type="button" class="rp-profile-edit-chip" onclick="MonkFriends.openProfileModal()">' +
            getUiIcon("gear", 14, "#bae6fd") +
            '<span>ตั้งค่าข้อมูลส่วนตัว</span>' +
          '</button>' +
        '</div>'
      : '';

    return (
      headerBarHtml +
      '<div class="rp-card">' +
        '<div class="rp-topbar">' +
          '<div class="rp-top-title"><span>ข้อมูลผู้เล่น</span>' + topRightStatus + '</div>' +
          topRightActionBtn +
        '</div>' +

        '<div class="rp-hero-zone">' +
          '<div class="rp-identity-row">' +
            '<div class="rp-avatar-col">' +
              '<div class="rp-avatar-frame"' + (isSelf ? ' onclick="MonkFriends.openProfileModal()"' : '') + '>' +
                buildAvatarInnerHtml(pData.photo, pData.avatar) +
                '<span class="rp-lv-tag mono">Lv.' + level + '</span>' +
              '</div>' +
              '<div class="rp-xp-bar"><div class="rp-xp-fill" style="width:' + xpPct + '%;"></div></div>' +
            '</div>' +

            '<div class="rp-name-col">' +
              '<div class="rp-name-line">' +
                getGenderHtml(pData.gender) +
                '<span class="rp-player-name">' + escHtml(nickname) + '</span>' +
              '</div>' +
              '<div class="rp-code-sub mono" onclick="' + (isSelf ? 'MonkFriends.copyMyCode()' : 'MonkFriends.copySpecificCode(\'' + code + '\')') + '">' +
                '<span>ID: #' + escHtml(code) + '</span>' +
                getUiIcon("copy", 12, "#93c5fd") +
              '</div>' +
            '</div>' +

            bigFlameBoxHtml +
          '</div>' +

          '<div class="rp-ribbon-banner"' + (isSelf ? ' onclick="MonkFriends.openProfileModal()"' : '') + '>' +
            '<div class="rp-ribbon-left">' + getUiIcon("shield", 18, "#fde047") + '<span>' + escHtml(ribbonText) + '</span></div>' +
            '<span class="rp-ribbon-arrow">' + getUiIcon("chevronRight", 16, "#fde047") + '</span>' +
          '</div>' +

          '<div class="rp-signature-bar"' + (isSelf ? ' onclick="MonkFriends.openProfileModal()"' : '') + '>' +
            '<span>' + escHtml(signatureText) + '</span>' +
            '<span style="color:#64748b;display:inline-flex;align-items:center;">' + getUiIcon("chevronRight", 15, "#64748b") + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="rp-showcase-row">' +
          '<span class="rp-showcase-label">แสดงเหรียญตรา</span>' +
          '<div class="rp-showcase-slots">' +
            showcaseHtml +
            (isSelf ? '<button type="button" class="rp-edit-pencil" onclick="MonkFriends.openProfileModal()" title="แก้ไขเหรียญตรา">' + getUiIcon("pencil", 14, "#cbd5e1") + '</button>' : '') +
          '</div>' +
        '</div>' +

        '<div class="rp-stats-grid">' +
          '<div class="rp-stat-col">' +
            '<div class="rp-crest-box">' + buildRankCrestSvg(curTier.level, "") + '</div>' +
            '<div class="rp-stat-kicker">ปัจจุบัน</div>' +
            '<div class="rp-stat-big mono">' + passedTotal + '</div>' +
            '<div class="rp-stat-sub">ผ่านเกณฑ์ทั้งหมด</div>' +
          '</div>' +

          '<div class="rp-stat-col">' +
            '<div class="rp-crest-box">' + buildRankCrestSvg(winRateTierLv, "") + '</div>' +
            '<div class="rp-stat-kicker">ความสม่ำเสมอ</div>' +
            '<div class="rp-stat-big mono">' + winRate + '%</div>' +
            '<div class="rp-stat-sub">อัตราสำเร็จ</div>' +
          '</div>' +

          '<div class="rp-stat-col">' +
            '<div class="rp-crest-box">' + buildRankCrestSvg(Math.max(1, maxTier.level), maxEmblemRoman) + '</div>' +
            '<div class="rp-stat-kicker">ประวัติสูงสุด</div>' +
            '<div class="rp-stat-big mono">' + maxStreak + ' วัน</div>' +
            '<div class="rp-stat-sub">สตรีคสูงสุด</div>' +
          '</div>' +
        '</div>' +

        '<div class="rp-tags-bar"' + (isSelf ? ' onclick="MonkFriends.openProfileModal()"' : '') + '>' +
          tagsHtml +
          (isSelf ? '<span style="color:#94a3b8;display:inline-flex;align-items:center;">' + getUiIcon("pencil", 13, "#94a3b8") + '</span>' : '') +
        '</div>' +

        '<div class="rp-bottom-btns">' +
          bottomButtonsHtml +
        '</div>' +
      '</div>'
    );
  }

  function generateFriendCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "MK-";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.code) {
          if (typeof parsed.photo !== "string") parsed.photo = "";
          if (typeof parsed.gender !== "string") parsed.gender = "male";
          if (typeof parsed.signature !== "string") parsed.signature = "";
          if (typeof parsed.titleBadge !== "string") parsed.titleBadge = "";
          if (!Array.isArray(parsed.showcase)) parsed.showcase = ["bolt", "dumbbell", "trophy"];
          if (!Array.isArray(parsed.tags)) parsed.tags = [];
          return parsed;
        }
      }
    } catch (e) {}
    const code = generateFriendCode();
    const fresh = {
      code: code,
      nickname: "นักรบ " + code.replace("MK-", "#"),
      avatar: "bolt",
      photo: "",
      gender: "male",
      titleBadge: "",
      signature: "",
      showcase: ["bolt", "dumbbell", "trophy"],
      tags: []
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn("Save profile storage warning:", e);
    }
  }

  function loadCodeArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function saveCodeArray(key, arr) {
    localStorage.setItem(key, JSON.stringify(arr));
  }

  function normalizeCode(raw) {
    if (!raw) return "";
    let clean = String(raw).trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!clean) return "";
    if (!clean.startsWith("MK-") && clean.length === 4) {
      clean = "MK-" + clean;
    }
    return clean;
  }

  function safeCodeAttr(code) {
    return String(code || "").replace(/[^A-Z0-9-]/g, "");
  }

  function renderMyProfileUI() {
    try {
      injectPlayerCardStyles();
      updateBottomDockLabels();
      const mount = ensurePlayerCardMount();
      if (!mount) return;

      const mergedSelf = Object.assign({}, profile, lastFlamePayload);
      mount.innerHTML = buildPlayerCardHtml(mergedSelf, true);
      if (mount.parentElement) {
        replaceEmojisInElement(mount.parentElement);
      }
      setProfileBlocksVisibility(detectCurrentSubTab() === "profile");
    } catch (err) {
      console.error("Render player card error:", err);
    }
  }

  function syncMyFlame(payload) {
    if (payload) {
      lastFlamePayload = Object.assign({}, lastFlamePayload, payload);
    }
    renderMyProfileUI();

    if (!window.db) {
      isOnline = false;
      renderMyProfileUI();
      return;
    }

    const docPayload = {
      code: profile.code,
      nickname: profile.nickname,
      avatar: profile.avatar,
      photo: isValidPhotoDataUrl(profile.photo) ? profile.photo : "",
      gender: profile.gender || "male",
      titleBadge: profile.titleBadge || "",
      signature: profile.signature || "",
      showcase: Array.isArray(profile.showcase) ? profile.showcase.slice(0, 3) : ["bolt", "dumbbell", "trophy"],
      tags: Array.isArray(profile.tags) ? profile.tags.slice(0, 3) : [],
      streak: lastFlamePayload.streak || 0,
      todayPassed: !!lastFlamePayload.todayPassed,
      lastLitDateKey: lastFlamePayload.lastLitDateKey || "",
      passedTotal: Number(lastFlamePayload.passedTotal) || 0,
      maxStreak: Number(lastFlamePayload.maxStreak) || 0,
      winRate: Number(lastFlamePayload.winRate) || 0,
      xpPoints: Number(lastFlamePayload.xpPoints) || 0,
      level: Math.max(1, Number(lastFlamePayload.level) || 1),
      levelProgressPct: Number(lastFlamePayload.levelProgressPct) || 0,
      disciplineScore: Number(lastFlamePayload.disciplineScore) || 80,
      updatedAt: Date.now()
    };

    window.db.collection("users").doc(profile.code).set(docPayload, { merge: true }).then(function () {
      if (!isOnline) {
        isOnline = true;
        renderMyProfileUI();
      }
    }).catch(function (err) {
      console.warn("Sync flame error:", err);
      isOnline = false;
      renderMyProfileUI();
    });
  }

  function evaluateFriendLiveStatus(data) {
    if (typeof getTodayDate !== "function" || typeof toDateKey !== "function" || typeof addDays !== "function") {
      return { streak: data.streak || 0, status: data.todayPassed ? "lit" : "unlit" };
    }
    const today = getTodayDate();
    const todayKey = toDateKey(today);
    const yesterdayKey = toDateKey(addDays(today, -1));
    const litKey = data.lastLitDateKey || "";
    const rawStreak = Number(data.streak) || 0;

    if (litKey === todayKey && rawStreak > 0) {
      return { streak: rawStreak, status: "lit" };
    }
    if (litKey === yesterdayKey && rawStreak > 0) {
      return { streak: rawStreak, status: "pending" };
    }
    return { streak: 0, status: "unlit" };
  }

  function renderFriendsList() {
    injectPlayerCardStyles();
    updateBottomDockLabels();

    const container = document.getElementById("friendsListContainer");
    const countPill = document.getElementById("friendsCountPill");
    if (!container) return;

    if (countPill) {
      countPill.textContent = friendCodes.length + " คน" + (incomingRequests.length > 0 ? " • +" + incomingRequests.length + " คำขอ" : "");
    }

    container.innerHTML = "";

    if (incomingRequests.length > 0) {
      const reqWrap = document.createElement("div");
      reqWrap.className = "req-section-box";
      reqWrap.innerHTML =
        '<div class="req-section-head">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;">' + getUiIcon("inbox", 15, "#38bdf8") + '<span>คำขอเป็นเพื่อนใหม่ (' + incomingRequests.length + ')</span></span>' +
          '<span>กดรับเพื่อแชร์โปรไฟล์</span>' +
        '</div>';

      incomingRequests.forEach(function (req) {
        const sCode = safeCodeAttr(req.fromCode);
        const avatarHtml = buildAvatarInnerHtml(req.fromPhoto, req.fromAvatar || "bolt");

        const card = document.createElement("div");
        card.className = "req-card";
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar">' + avatarHtml + '</div>' +
            '<div class="friend-info">' +
              '<div class="friend-name">' + escHtml(req.fromNickname || sCode) + '</div>' +
              '<div class="friend-meta">' +
                '<span class="mono" style="font-size:11px;color:var(--cyan-bright);">#' + escHtml(sCode) + '</span>' +
                '<span class="friend-status-tag pending">ขอเป็นเพื่อนกับคุณ</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="req-actions">' +
            '<button type="button" class="req-accept-btn" onclick="MonkFriends.acceptRequest(\'' + sCode + '\')">' + getUiIcon("check", 13, "#04130d") + '<span>รับแอด</span></button>' +
            '<button type="button" class="req-decline-btn" onclick="MonkFriends.declineRequest(\'' + sCode + '\')">' + getUiIcon("close", 13, "#fda4af") + '</button>' +
          '</div>';
        reqWrap.appendChild(card);
      });

      container.appendChild(reqWrap);
    }

    if (sentCodes.length > 0) {
      const outWrap = document.createElement("div");
      outWrap.className = "req-section-box";
      outWrap.innerHTML =
        '<div class="req-section-head" style="color:var(--text-secondary);">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;">' + getUiIcon("clock", 15, "#94a3b8") + '<span>คำขอที่ส่งไป (' + sentCodes.length + ')</span></span>' +
          '<span>รอเพื่อนกดรับแอด</span>' +
        '</div>';

      sentCodes.forEach(function (code) {
        const sCode = safeCodeAttr(code);
        const info = outgoingProfiles[sCode] || {};
        const avatarHtml = buildAvatarInnerHtml(info.photo, info.avatar || "bolt");

        const card = document.createElement("div");
        card.className = "req-card outgoing";
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar">' + avatarHtml + '</div>' +
            '<div class="friend-info">' +
              '<div class="friend-name">' + escHtml(info.nickname || ("#" + sCode)) + '</div>' +
              '<div class="friend-meta">' +
                '<span class="mono" style="font-size:11px;color:var(--text-secondary);">#' + escHtml(sCode) + '</span>' +
                '<span class="friend-status-tag">รออีกฝ่ายยืนยัน...</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="req-actions">' +
            '<button type="button" class="req-cancel-btn" onclick="MonkFriends.cancelOutgoingRequest(\'' + sCode + '\')">ยกเลิก</button>' +
          '</div>';
        outWrap.appendChild(card);
      });

      container.appendChild(outWrap);
    }

    if (friendCodes.length === 0) {
      if (incomingRequests.length === 0 && sentCodes.length === 0) {
        container.innerHTML =
          '<div class="empty-tasks-card">' +
            '<div class="empty-title">ยังไม่มีรายชื่อเพื่อน</div>' +
            '<div class="empty-sub">คัดลอกรหัสของคุณส่งให้เพื่อน หรือกรอกรหัสเพื่อนด้านบนเพื่อส่งคำขอเป็นเพื่อน</div>' +
          '</div>';
      }
      return;
    }

    const sorted = friendCodes.slice().sort(function (a, b) {
      const sa = friendsCache[a] ? evaluateFriendLiveStatus(friendsCache[a]).streak : -1;
      const sb = friendsCache[b] ? evaluateFriendLiveStatus(friendsCache[b]).streak : -1;
      return sb - sa;
    });

    sorted.forEach(function (code) {
      const sCode = safeCodeAttr(code);
      const data = friendsCache[sCode];
      const card = document.createElement("div");
      card.className = "friend-card";
      card.style.cursor = "pointer";

      if (!data) {
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar"><span class="mono" style="font-size:11px;color:var(--text-dim);">?</span></div>' +
            '<div class="friend-info">' +
              '<div class="friend-name mono">#' + escHtml(sCode) + '</div>' +
              '<div class="friend-meta"><span class="friend-status-tag">กำลังซิงก์ข้อมูล...</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="friend-right">' +
            '<button type="button" class="friend-del-btn" title="ลบเพื่อน" onclick="event.stopPropagation(); MonkFriends.removeFriend(\'' + sCode + '\')">' + getUiIcon("close", 13, "currentColor") + '</button>' +
          '</div>';
        container.appendChild(card);
        return;
      }

      const live = evaluateFriendLiveStatus(data);
      const tierColor = getFlameThemeColor(live.streak);
      const avatarHtml = buildAvatarInnerHtml(data.photo, data.avatar || "bolt");
      const lv = Math.max(1, Number(data.level) || 1);

      let statusHtml = '<span style="display:inline-flex;align-items:center;gap:4px;">' + getUiIcon("flameOff", 12, "#94a3b8") + '<span>ไฟดับ</span></span>';
      let statusCls = "";
      if (live.status === "lit") {
        statusHtml = '<span style="display:inline-flex;align-items:center;gap:4px;">' + buildHeroFlameSvg(live.streak, 12, 14) + '<span>จุดไฟวันนี้แล้ว</span></span>';
        statusCls = " lit";
      } else if (live.status === "pending") {
        statusHtml = '<span style="display:inline-flex;align-items:center;gap:4px;">' + getUiIcon("clock", 12, "#fcd34d") + '<span>รอเติมไฟวันนี้</span></span>';
        statusCls = " pending";
      }

      card.style.borderColor = live.status === "lit" ? tierColor + "55" : "var(--hairline)";
      card.onclick = function () { openFriendDetail(sCode); };
      card.innerHTML =
        '<div class="friend-left">' +
          '<div class="friend-avatar" style="border-color:' + tierColor + '77;">' + avatarHtml + '</div>' +
          '<div class="friend-info">' +
            '<div class="friend-name">' + escHtml(data.nickname || sCode) + ' <span class="mono" style="font-size:11px;color:#fde047;">Lv.' + lv + '</span></div>' +
            '<div class="friend-meta">' +
              '<span class="mono" style="font-size:11px;color:var(--text-secondary);">#' + escHtml(sCode) + '</span>' +
              '<span class="friend-status-tag' + statusCls + '">' + statusHtml + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="friend-right">' +
          '<div class="friend-flame-pill" style="border-color:' + tierColor + '66;">' +
            buildHeroFlameSvg(live.streak, 18, 21) +
            '<span class="friend-streak-num mono" style="color:' + (live.status !== "unlit" ? tierColor : "#9ca3af") + ';">' + live.streak + 'd</span>' +
          '</div>' +
          '<button type="button" class="friend-del-btn" title="ลบเพื่อน" onclick="event.stopPropagation(); MonkFriends.removeFriend(\'' + sCode + '\')">' + getUiIcon("close", 13, "currentColor") + '</button>' +
        '</div>';
      container.appendChild(card);
    });
  }

  function openFriendDetail(rawCode) {
    const code = safeCodeAttr(rawCode);
    const data = friendsCache[code];
    if (!data) return;

    const live = evaluateFriendLiveStatus(data);
    const mergedFriend = Object.assign({}, data, {
      code: code,
      streak: live.streak
    });

    const mount = document.getElementById("friendDetailCardMount");
    if (mount) {
      mount.innerHTML = buildPlayerCardHtml(mergedFriend, false);
    }
    document.getElementById("friendDetailModal").classList.add("open");
  }

  function closeFriendDetail() {
    document.getElementById("friendDetailModal").classList.remove("open");
  }

  function subscribeIncomingRequests() {
    if (incomingUnsub) {
      try { incomingUnsub(); } catch (e) {}
      incomingUnsub = null;
    }
    if (!window.db) return;

    incomingUnsub = window.db
      .collection("users")
      .doc(profile.code)
      .collection("requests")
      .onSnapshot(function (snap) {
        const list = [];
        snap.forEach(function (doc) {
          const d = doc.data() || {};
          const sender = safeCodeAttr(d.fromCode || doc.id);
          if (d.status === "pending" && sender && friendCodes.indexOf(sender) === -1) {
            list.push({
              fromCode: sender,
              fromNickname: d.fromNickname || sender,
              fromAvatar: d.fromAvatar || "bolt",
              fromPhoto: d.fromPhoto || "",
              createdAt: d.createdAt || 0
            });
          }
        });
        list.sort(function (a, b) { return b.createdAt - a.createdAt; });
        incomingRequests = list;
        renderFriendsList();
      }, function (err) {
        console.warn("Incoming requests listener error:", err);
      });
  }

  function subscribeOutgoingRequests() {
    outgoingUnsubs.forEach(function (u) { try { u(); } catch (e) {} });
    outgoingUnsubs = [];

    if (!window.db || sentCodes.length === 0) {
      renderFriendsList();
      return;
    }

    sentCodes.forEach(function (rawCode) {
      const targetCode = safeCodeAttr(rawCode);

      window.db.collection("users").doc(targetCode).get().then(function (uDoc) {
        if (uDoc.exists) {
          outgoingProfiles[targetCode] = uDoc.data();
          renderFriendsList();
        }
      }).catch(function () {});

      const reqRef = window.db
        .collection("users")
        .doc(targetCode)
        .collection("requests")
        .doc(profile.code);

      const unsub = reqRef.onSnapshot(function (doc) {
        if (!doc.exists) {
          if (sentCodes.indexOf(targetCode) !== -1) {
            sentCodes = sentCodes.filter(function (c) { return c !== targetCode; });
            saveCodeArray(SENT_REQ_KEY, sentCodes);
            renderFriendsList();
          }
          return;
        }

        const data = doc.data() || {};
        if (data.status === "accepted") {
          sentCodes = sentCodes.filter(function (c) { return c !== targetCode; });
          saveCodeArray(SENT_REQ_KEY, sentCodes);

          if (friendCodes.indexOf(targetCode) === -1) {
            friendCodes.push(targetCode);
            saveCodeArray(FRIENDS_LIST_KEY, friendCodes);
            if (typeof showStreakToast === "function") {
              showStreakToast("#" + targetCode + " รับแอดเป็นเพื่อนแล้ว!", "#34d399");
            }
          }

          reqRef.delete().catch(function () {});
          subscribeFriends();
          renderFriendsList();
        }
      }, function (err) {
        console.warn("Outgoing request listener error:", err);
      });

      outgoingUnsubs.push(unsub);
    });
  }

  function subscribeFriends() {
    friendUnsubs.forEach(function (unsub) { try { unsub(); } catch (e) {} });
    friendUnsubs = [];

    if (!window.db || friendCodes.length === 0) {
      renderFriendsList();
      return;
    }

    friendCodes.forEach(function (rawCode) {
      const code = safeCodeAttr(rawCode);
      const unsub = window.db.collection("users").doc(code).onSnapshot(function (doc) {
        if (doc.exists) {
          friendsCache[code] = doc.data();
        } else {
          delete friendsCache[code];
        }
        renderFriendsList();
      }, function (err) {
        console.warn("Friend listener error:", err);
      });
      friendUnsubs.push(unsub);
    });
  }

  function addFriendFromInput() {
    const inp = document.getElementById("friendCodeInput");
    if (!inp) return;
    const code = normalizeCode(inp.value);

    if (!code || code.length < 6) {
      if (typeof showStreakToast === "function") showStreakToast("กรุณากรอกรหัสเพื่อนให้ถูกต้อง (เช่น MK-4829)", "#f59e0b");
      inp.focus();
      return;
    }

    if (code === profile.code) {
      if (typeof showStreakToast === "function") showStreakToast("นี่คือรหัสของคุณเองครับ", "#22d3ee");
      return;
    }

    if (friendCodes.indexOf(code) !== -1) {
      if (typeof showStreakToast === "function") showStreakToast("เป็นเพื่อนกับ #" + code + " อยู่แล้ว", "#22d3ee");
      inp.value = "";
      return;
    }

    const alreadyIncoming = incomingRequests.some(function (r) { return r.fromCode === code; });
    if (alreadyIncoming) {
      inp.value = "";
      acceptRequest(code);
      return;
    }

    if (sentCodes.indexOf(code) !== -1) {
      if (typeof showStreakToast === "function") showStreakToast("ส่งคำขอไปที่ #" + code + " แล้ว รอเพื่อนกดรับแอด", "#fcd34d");
      inp.value = "";
      return;
    }

    if (!window.db) {
      if (typeof showStreakToast === "function") showStreakToast("ยังเชื่อมต่อออนไลน์ไม่ได้ กรุณาลองใหม่", "#f43f5e");
      return;
    }

    window.db.collection("users").doc(code).get().then(function (doc) {
      if (!doc.exists) {
        if (typeof showStreakToast === "function") {
          showStreakToast("ไม่พบรหัส #" + code + " (ให้เพื่อนเปิดเว็บ 1 ครั้งก่อน)", "#f43f5e");
        }
        return;
      }

      outgoingProfiles[code] = doc.data();

      return window.db
        .collection("users")
        .doc(code)
        .collection("requests")
        .doc(profile.code)
        .set({
          fromCode: profile.code,
          fromNickname: profile.nickname,
          fromAvatar: profile.avatar,
          fromPhoto: isValidPhotoDataUrl(profile.photo) ? profile.photo : "",
          status: "pending",
          createdAt: Date.now()
        })
        .then(function () {
          if (sentCodes.indexOf(code) === -1) {
            sentCodes.push(code);
            saveCodeArray(SENT_REQ_KEY, sentCodes);
          }
          inp.value = "";
          subscribeOutgoingRequests();
          renderFriendsList();
          if (typeof showStreakToast === "function") {
            showStreakToast("ส่งคำขอไปที่ #" + code + " แล้ว รอเพื่อนกดรับ!", "#22d3ee");
          }
        });
    }).catch(function (err) {
      console.warn("Send friend request error:", err);
      if (typeof showStreakToast === "function") showStreakToast("ส่งคำขอไม่สำเร็จ ลองใหม่อีกครั้ง", "#f43f5e");
    });
  }

  function acceptRequest(rawFromCode) {
    const fromCode = safeCodeAttr(rawFromCode);
    if (!fromCode) return;

    if (friendCodes.indexOf(fromCode) === -1) {
      friendCodes.push(fromCode);
      saveCodeArray(FRIENDS_LIST_KEY, friendCodes);
    }

    sentCodes = sentCodes.filter(function (c) { return c !== fromCode; });
    saveCodeArray(SENT_REQ_KEY, sentCodes);
    incomingRequests = incomingRequests.filter(function (r) { return r.fromCode !== fromCode; });

    subscribeFriends();
    renderFriendsList();

    if (window.db) {
      window.db
        .collection("users")
        .doc(profile.code)
        .collection("requests")
        .doc(fromCode)
        .set({ status: "accepted", acceptedAt: Date.now() }, { merge: true })
        .catch(function (err) { console.warn("Accept error:", err); });
    }

    if (typeof showStreakToast === "function") {
      showStreakToast("รับแอด #" + fromCode + " เป็นเพื่อนแล้ว!", "#34d399");
    }
  }

  function declineRequest(rawFromCode) {
    const fromCode = safeCodeAttr(rawFromCode);
    if (!fromCode) return;

    incomingRequests = incomingRequests.filter(function (r) { return r.fromCode !== fromCode; });
    renderFriendsList();

    if (window.db) {
      window.db
        .collection("users")
        .doc(profile.code)
        .collection("requests")
        .doc(fromCode)
        .delete()
        .catch(function () {});
    }

    if (typeof showStreakToast === "function") {
      showStreakToast("ปฏิเสธคำขอจาก #" + fromCode + " แล้ว", "#9b96b8");
    }
  }

  function cancelOutgoingRequest(rawTargetCode) {
    const targetCode = safeCodeAttr(rawTargetCode);
    if (!targetCode) return;

    sentCodes = sentCodes.filter(function (c) { return c !== targetCode; });
    saveCodeArray(SENT_REQ_KEY, sentCodes);
    subscribeOutgoingRequests();
    renderFriendsList();

    if (window.db) {
      window.db
        .collection("users")
        .doc(targetCode)
        .collection("requests")
        .doc(profile.code)
        .delete()
        .catch(function () {});
    }

    if (typeof showStreakToast === "function") {
      showStreakToast("ยกเลิกคำขอที่ส่งไป #" + targetCode + " แล้ว", "#9b96b8");
    }
  }

  function removeFriend(rawCode) {
    const code = safeCodeAttr(rawCode);
    friendCodes = friendCodes.filter(function (c) { return c !== code; });
    delete friendsCache[code];
    saveCodeArray(FRIENDS_LIST_KEY, friendCodes);
    subscribeFriends();
    renderFriendsList();
  }

  function refreshFriends() {
    subscribeIncomingRequests();
    subscribeOutgoingRequests();
    subscribeFriends();
    if (typeof showStreakToast === "function") showStreakToast("อัปเดตข้อมูลผู้เล่นและเพื่อนแล้ว", "#22d3ee");
  }

  function copySpecificCode(codeStr) {
    const clean = safeCodeAttr(codeStr || profile.code);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).then(function () {
        if (typeof showStreakToast === "function") showStreakToast("คัดลอกรหัส " + clean + " แล้ว!", "#22d3ee");
      });
    } else {
      if (typeof showStreakToast === "function") showStreakToast("รหัสคือ " + clean, "#22d3ee");
    }
  }

  function copyMyCode() {
    copySpecificCode(profile.code);
  }

  function updateModalPhotoPreview() {
    const previewBox = document.getElementById("profilePhotoPreview");
    const removeBtn = document.getElementById("removePhotoBtn");
    if (previewBox) {
      previewBox.innerHTML = buildAvatarInnerHtml(draftPhotoDataUrl, selectedAvatarKey);
    }
    if (removeBtn) {
      removeBtn.style.display = isValidPhotoDataUrl(draftPhotoDataUrl) ? "inline-flex" : "none";
    }
  }

  function readViaFileReader(file, cb) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () { cb(img, null); };
      img.onerror = function () {
        if (typeof showStreakToast === "function") showStreakToast("โหลดรูปภาพไม่สำเร็จ ลองเลือกรูปอื่นครับ", "#f43f5e");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handlePhotoSelected(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    const file = inputEl.files[0];

    const isImgMime = file.type && file.type.indexOf("image/") === 0;
    const isImgExt = /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || "");
    if (!isImgMime && !isImgExt) {
      if (typeof showStreakToast === "function") showStreakToast("กรุณาเลือกไฟล์รูปภาพเท่านั้น", "#f59e0b");
      inputEl.value = "";
      return;
    }

    if (typeof showStreakToast === "function") showStreakToast("กำลังโหลดและปรับขนาดรูป...", "#22d3ee");

    function processImageElement(img, revokeUrl) {
      try {
        const targetSize = 180;
        const canvas = document.createElement("canvas");
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext("2d");

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
        draftPhotoDataUrl = canvas.toDataURL("image/jpeg", 0.78);
        updateModalPhotoPreview();
        renderProfileAvatarPicker();
        if (typeof showStreakToast === "function") showStreakToast("เลือกรูปโปรไฟล์แล้ว กดบันทึกด้านล่างได้เลย", "#34d399");
      } catch (err) {
        if (typeof showStreakToast === "function") showStreakToast("ประมวลผลรูปไม่สำเร็จ ลองเลือกรูปอื่นครับ", "#f43f5e");
      } finally {
        if (revokeUrl) {
          try { URL.revokeObjectURL(revokeUrl); } catch (e) {}
        }
      }
    }

    if (typeof URL !== "undefined" && URL.createObjectURL) {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () { processImageElement(img, objUrl); };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        readViaFileReader(file, processImageElement);
      };
      img.src = objUrl;
    } else {
      readViaFileReader(file, processImageElement);
    }
    inputEl.value = "";
  }

  function clearDraftPhoto() {
    draftPhotoDataUrl = "";
    updateModalPhotoPreview();
    renderProfileAvatarPicker();
  }

  function selectGender(g) {
    draftGender = g;
    document.querySelectorAll("#profileGenderGroup .gender-opt-btn").forEach(function (btn) {
      btn.classList.toggle("selected", btn.dataset.gender === g);
    });
  }

  function renderShowcasePicker() {
    const box = document.getElementById("profileShowcasePicker");
    if (!box || typeof TASK_STICKERS === "undefined") return;
    box.innerHTML = "";
    TASK_STICKERS.forEach(function (st) {
      const isSel = draftShowcase.indexOf(st.key) !== -1;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-opt-btn" + (isSel ? " selected" : "");
      btn.innerHTML = st.svg;
      btn.onclick = function () {
        const idx = draftShowcase.indexOf(st.key);
        if (idx !== -1) {
          if (draftShowcase.length > 1) draftShowcase.splice(idx, 1);
        } else {
          if (draftShowcase.length >= 3) draftShowcase.shift();
          draftShowcase.push(st.key);
        }
        renderShowcasePicker();
      };
      box.appendChild(btn);
    });
  }

  function renderTagsPicker() {
    const box = document.getElementById("profileTagsPicker");
    if (!box) return;
    box.innerHTML = "";
    PRESET_TAGS.forEach(function (tag) {
      const isSel = draftTags.indexOf(tag) !== -1;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-preset-chip" + (isSel ? " selected" : "");
      btn.textContent = "#" + tag;
      btn.onclick = function () {
        const idx = draftTags.indexOf(tag);
        if (idx !== -1) {
          draftTags.splice(idx, 1);
        } else {
          if (draftTags.length >= 3) draftTags.shift();
          draftTags.push(tag);
        }
        renderTagsPicker();
      };
      box.appendChild(btn);
    });
  }

  function renderProfileAvatarPicker() {
    const box = document.getElementById("profileAvatarPicker");
    if (!box || typeof TASK_STICKERS === "undefined") return;
    box.innerHTML = "";
    TASK_STICKERS.forEach(function (st) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-opt-btn" + (!isValidPhotoDataUrl(draftPhotoDataUrl) && selectedAvatarKey === st.key ? " selected" : "");
      btn.innerHTML = st.svg;
      btn.onclick = function () {
        selectedAvatarKey = st.key;
        draftPhotoDataUrl = "";
        updateModalPhotoPreview();
        renderProfileAvatarPicker();
      };
      box.appendChild(btn);
    });
  }

  function openProfileModal() {
    injectPlayerCardStyles();
    ensureProfileModalFields();

    const inp = document.getElementById("profileNicknameInput");
    const titleInp = document.getElementById("profileTitleInput");
    const sigInp = document.getElementById("profileSignatureInput");
    if (inp) inp.value = profile.nickname || "";
    if (titleInp) titleInp.value = profile.titleBadge || "";
    if (sigInp) sigInp.value = profile.signature || "";

    selectedAvatarKey = profile.avatar || "bolt";
    draftPhotoDataUrl = profile.photo || "";
    draftGender = profile.gender || "male";
    draftShowcase = Array.isArray(profile.showcase) && profile.showcase.length > 0 ? profile.showcase.slice(0, 3) : ["bolt", "dumbbell", "trophy"];
    draftTags = Array.isArray(profile.tags) ? profile.tags.slice(0, 3) : [];

    selectGender(draftGender);
    updateModalPhotoPreview();
    renderShowcasePicker();
    renderTagsPicker();
    renderProfileAvatarPicker();

    const modalEl = document.getElementById("profileModal");
    if (modalEl) {
      replaceEmojisInElement(modalEl);
      modalEl.classList.add("open");
    }
  }

  function closeProfileModal() {
    const modalEl = document.getElementById("profileModal");
    if (modalEl) modalEl.classList.remove("open");
  }

  function saveProfileModal() {
    const inp = document.getElementById("profileNicknameInput");
    const titleInp = document.getElementById("profileTitleInput");
    const sigInp = document.getElementById("profileSignatureInput");

    const newName = inp ? inp.value.trim() : "";
    if (newName) profile.nickname = newName;
    profile.gender = draftGender;
    profile.titleBadge = titleInp ? titleInp.value.trim() : "";
    profile.signature = sigInp ? sigInp.value.trim() : "";
    profile.showcase = draftShowcase.slice(0, 3);
    profile.tags = draftTags.slice(0, 3);
    profile.avatar = selectedAvatarKey;
    profile.photo = isValidPhotoDataUrl(draftPhotoDataUrl) ? draftPhotoDataUrl : "";

    saveProfile();
    syncMyFlame(lastFlamePayload);
    closeProfileModal();
    if (typeof showStreakToast === "function") showStreakToast("บันทึกข้อมูลผู้เล่นเรียบร้อย", "#34d399");
  }

  function bootProfileModule() {
    applyWallpaperToDom();
    upgradeCleanTaskStickers();
    setupGlobalEmojiObserver();
    setupTabSwitchListeners();
    renderMyProfileUI();
    syncSubTabLayout();
    subscribeIncomingRequests();
    subscribeOutgoingRequests();
    subscribeFriends();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootProfileModule);
  } else {
    bootProfileModule();
  }

  window.MonkFriends = {
    syncMyFlame: syncMyFlame,
    addFriendFromInput: addFriendFromInput,
    acceptRequest: acceptRequest,
    declineRequest: declineRequest,
    cancelOutgoingRequest: cancelOutgoingRequest,
    removeFriend: removeFriend,
    refreshFriends: refreshFriends,
    copyMyCode: copyMyCode,
    copySpecificCode: copySpecificCode,
    selectGender: selectGender,
    handlePhotoSelected: handlePhotoSelected,
    clearDraftPhoto: clearDraftPhoto,
    openProfileModal: openProfileModal,
    closeProfileModal: closeProfileModal,
    saveProfileModal: saveProfileModal,
    openFriendDetail: openFriendDetail,
    closeFriendDetail: closeFriendDetail,
    toggleWallpaperPanel: function () {
      wallpaperPanelOpen = !wallpaperPanelOpen;
      renderFacebookSettingsUI();
    },
    toggleWallpaper: toggleWallpaper,
    updateWallpaperDim: updateWallpaperDim,
    handleWallpaperSelected: handleWallpaperSelected,
    removeWallpaper: removeWallpaper,
    triggerOriginalDataAction: triggerOriginalDataAction,
    onTabOpened: function () {
      activeSubTab = "profile";
      renderMyProfileUI();
      syncSubTabLayout();
      subscribeIncomingRequests();
      subscribeOutgoingRequests();
      subscribeFriends();
    }
  };
})();
