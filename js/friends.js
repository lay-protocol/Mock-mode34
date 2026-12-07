// ระบบโปรไฟล์และแอดเพื่อน (ซิงก์เฉพาะข้อมูลสตรีคและสีไฟ ไม่ส่งข้อมูลภารกิจส่วนตัว)
(function () {
  const PROFILE_KEY = "monk_mode_profile_v1";
  const FRIENDS_LIST_KEY = "monk_mode_friends_list_v1";

  let profile = loadProfile();
  let friendCodes = loadFriendCodes();
  let friendsCache = {};
  let unsubscribers = [];
  let selectedAvatarKey = profile.avatar || "bolt";
  let lastFlamePayload = { streak: 0, todayPassed: false, lastLitDateKey: "" };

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
        if (parsed && parsed.code) return parsed;
      }
    } catch (e) {}
    const code = generateFriendCode();
    const fresh = {
      code: code,
      nickname: "นักรบ " + code.replace("MK-", "#"),
      avatar: "bolt"
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveProfile() {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  function loadFriendCodes() {
    try {
      const raw = localStorage.getItem(FRIENDS_LIST_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function saveFriendCodes() {
    localStorage.setItem(FRIENDS_LIST_KEY, JSON.stringify(friendCodes));
  }

  function normalizeCode(raw) {
    if (!raw) return "";
    let clean = String(raw).trim().toUpperCase().replace(/[#\s]/g, "");
    if (!clean) return "";
    if (!clean.startsWith("MK-") && clean.length === 4) {
      clean = "MK-" + clean;
    }
    return clean;
  }

  function setSyncBadge(online) {
    const el = document.getElementById("cloudSyncStatus");
    if (!el) return;
    if (online) {
      el.textContent = "● ออนไลน์";
      el.style.color = "var(--emerald-bright)";
    } else {
      el.textContent = "● ออฟไลน์";
      el.style.color = "#fcd34d";
    }
  }

  function renderMyProfileUI() {
    const nameEl = document.getElementById("myProfileName");
    const codeEl = document.getElementById("myFriendCode");
    const avatarEl = document.getElementById("myProfileAvatar");
    if (nameEl) nameEl.textContent = profile.nickname;
    if (codeEl) codeEl.textContent = "#" + profile.code;
    if (avatarEl && typeof getStickerObj === "function") {
      const stk = getStickerObj(profile.avatar);
      avatarEl.innerHTML = stk.svg;
      avatarEl.style.borderColor = stk.color + "77";
    }
  }

  function syncMyFlame(payload) {
    if (payload) lastFlamePayload = payload;
    renderMyProfileUI();

    if (!window.db) {
      setSyncBadge(false);
      return;
    }

    // ส่งเฉพาะข้อมูลสาธารณะขึ้น Firestore (ไม่ส่งรายการภารกิจหรือบันทึก)
    window.db.collection("users").doc(profile.code).set({
      code: profile.code,
      nickname: profile.nickname,
      avatar: profile.avatar,
      streak: lastFlamePayload.streak || 0,
      todayPassed: !!lastFlamePayload.todayPassed,
      lastLitDateKey: lastFlamePayload.lastLitDateKey || "",
      updatedAt: Date.now()
    }, { merge: true }).then(function () {
      setSyncBadge(true);
    }).catch(function (err) {
      console.warn("Sync flame error:", err);
      setSyncBadge(false);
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
    const container = document.getElementById("friendsListContainer");
    const countPill = document.getElementById("friendsCountPill");
    if (!container) return;

    if (countPill) countPill.textContent = friendCodes.length + " คน";

    if (friendCodes.length === 0) {
      container.innerHTML =
        '<div class="empty-tasks-card">' +
          '<div class="empty-title">ยังไม่มีรายชื่อเพื่อน</div>' +
          '<div class="empty-sub">คัดลอกรหัสของคุณส่งให้เพื่อน หรือกรอกรหัสเพื่อนด้านบนเพื่อดูสีไฟสตรีคของกันและกัน</div>' +
        '</div>';
      return;
    }

    // เรียงลำดับเพื่อนตามจำนวนวันสตรีคจากมากไปน้อย
    const sorted = friendCodes.slice().sort(function (a, b) {
      const sa = friendsCache[a] ? evaluateFriendLiveStatus(friendsCache[a]).streak : -1;
      const sb = friendsCache[b] ? evaluateFriendLiveStatus(friendsCache[b]).streak : -1;
      return sb - sa;
    });

    container.innerHTML = "";
    sorted.forEach(function (code) {
      const data = friendsCache[code];
      const card = document.createElement("div");
      card.className = "friend-card";

      if (!data) {
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar"><span class="mono" style="font-size:11px;color:var(--text-dim);">?</span></div>' +
            '<div class="friend-info">' +
              '<div class="friend-name mono">#' + escapeHtml(code) + '</div>' +
              '<div class="friend-meta"><span class="friend-status-tag">กำลังโหลดข้อมูลหรือยังไม่พบผู้ใช้...</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="friend-right">' +
            '<button class="friend-del-btn" title="ลบเพื่อน" onclick="MonkFriends.removeFriend(\'' + code + '\')">✕</button>' +
          '</div>';
        container.appendChild(card);
        return;
      }

      const live = evaluateFriendLiveStatus(data);
      const tier = typeof getTierForStreak === "function"
        ? getTierForStreak(live.streak)
        : { gradId: "flameGray", color: "#9ca3af" };
      const stk = typeof getStickerObj === "function"
        ? getStickerObj(data.avatar || "bolt")
        : { svg: "🔥", color: "#22d3ee" };

      let statusText = "🌑 ไฟดับ";
      let statusCls = "";
      if (live.status === "lit") {
        statusText = "🔥 จุดไฟวันนี้แล้ว";
        statusCls = " lit";
      } else if (live.status === "pending") {
        statusText = "⏳ รอเติมไฟวันนี้";
        statusCls = " pending";
      }

      card.style.borderColor = live.status === "lit" ? tier.color + "55" : "var(--hairline)";
      card.innerHTML =
        '<div class="friend-left">' +
          '<div class="friend-avatar" style="border-color:' + stk.color + '55;">' + stk.svg + '</div>' +
          '<div class="friend-info">' +
            '<div class="friend-name">' + escapeHtml(data.nickname || code) + '</div>' +
            '<div class="friend-meta">' +
              '<span class="mono" style="font-size:11px;color:var(--text-secondary);">#' + escapeHtml(code) + '</span>' +
              '<span class="friend-status-tag' + statusCls + '">' + statusText + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="friend-right">' +
          '<div class="friend-flame-pill" style="border-color:' + tier.color + '66;">' +
            '<svg width="18" height="21" viewBox="0 0 24 28" style="' + (live.status === "unlit" ? "opacity:0.45;filter:grayscale(0.8);" : "") + '">' +
              '<path fill="url(#' + tier.gradId + ')" d="M13.2 1.8C13.8 6.2 10.8 8.9 8.6 11.4C5.9 14.3 3.6 17.4 3.6 21.6C3.6 26.6 7.4 28 12 28C16.6 28 20.4 26.6 20.4 21.6C20.4 17 17.7 13.7 15.7 11.1C15.1 10.4 14.6 9.7 14.2 9C13.8 10.9 12.7 12.1 11.6 12.7C12.5 9.6 14 5.9 13.2 1.8Z"/>' +
            '</svg>' +
            '<span class="friend-streak-num mono" style="color:' + (live.status !== "unlit" ? tier.color : "#9ca3af") + ';">' + live.streak + 'd</span>' +
          '</div>' +
          '<button class="friend-del-btn" title="ลบเพื่อน" onclick="MonkFriends.removeFriend(\'' + code + '\')">✕</button>' +
        '</div>';
      container.appendChild(card);
    });
  }

  function subscribeFriends() {
    unsubscribers.forEach(function (unsub) { try { unsub(); } catch (e) {} });
    unsubscribers = [];

    if (!window.db || friendCodes.length === 0) {
      renderFriendsList();
      return;
    }

    friendCodes.forEach(function (code) {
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
      unsubscribers.push(unsub);
    });
  }

  function addFriendFromInput() {
    const inp = document.getElementById("friendCodeInput");
    if (!inp) return;
    const code = normalizeCode(inp.value);

    if (!code || code.length < 6) {
      if (typeof showStreakToast === "function") showStreakToast("⚠️ กรุณากรอกรหัสเพื่อนให้ถูกต้อง (เช่น MK-4829)", "#f59e0b");
      inp.focus();
      return;
    }

    if (code === profile.code) {
      if (typeof showStreakToast === "function") showStreakToast("😅 นี่คือรหัสของคุณเองครับ", "#22d3ee");
      return;
    }

    if (friendCodes.indexOf(code) !== -1) {
      if (typeof showStreakToast === "function") showStreakToast("✓ มีเพื่อนคนนี้อยู่ในรายการแล้ว", "#22d3ee");
      inp.value = "";
      return;
    }

    friendCodes.push(code);
    saveFriendCodes();
    inp.value = "";
    subscribeFriends();
    renderFriendsList();
    if (typeof showStreakToast === "function") showStreakToast("🤝 เพิ่มเพื่อน #" + code + " แล้ว!", "#34d399");
  }

  function removeFriend(code) {
    friendCodes = friendCodes.filter(function (c) { return c !== code; });
    delete friendsCache[code];
    saveFriendCodes();
    subscribeFriends();
    renderFriendsList();
  }

  function refreshFriends() {
    subscribeFriends();
    if (typeof showStreakToast === "function") showStreakToast("🔄 อัปเดตไฟสตรีคเพื่อนแล้ว", "#22d3ee");
  }

  function copyMyCode() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(profile.code).then(function () {
        if (typeof showStreakToast === "function") showStreakToast("📋 คัดลอกรหัส " + profile.code + " แล้ว!", "#22d3ee");
      });
    } else {
      if (typeof showStreakToast === "function") showStreakToast("รหัสของคุณคือ " + profile.code, "#22d3ee");
    }
  }

  function renderProfileAvatarPicker() {
    const box = document.getElementById("profileAvatarPicker");
    if (!box || typeof TASK_STICKERS === "undefined") return;
    box.innerHTML = "";
    TASK_STICKERS.forEach(function (st) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-opt-btn" + (selectedAvatarKey === st.key ? " selected" : "");
      btn.innerHTML = st.svg;
      btn.onclick = function () {
        selectedAvatarKey = st.key;
        renderProfileAvatarPicker();
      };
      box.appendChild(btn);
    });
  }

  function openProfileModal() {
    const inp = document.getElementById("profileNicknameInput");
    if (inp) inp.value = profile.nickname;
    selectedAvatarKey = profile.avatar || "bolt";
    renderProfileAvatarPicker();
    document.getElementById("profileModal").classList.add("open");
  }

  function closeProfileModal() {
    document.getElementById("profileModal").classList.remove("open");
  }

  function saveProfileModal() {
    const inp = document.getElementById("profileNicknameInput");
    const newName = inp ? inp.value.trim() : "";
    if (newName) profile.nickname = newName;
    profile.avatar = selectedAvatarKey;
    saveProfile();
    syncMyFlame(lastFlamePayload);
    closeProfileModal();
    if (typeof showStreakToast === "function") showStreakToast("✓ บันทึกโปรไฟล์เรียบร้อย", "#34d399");
  }

  window.MonkFriends = {
    syncMyFlame: syncMyFlame,
    addFriendFromInput: addFriendFromInput,
    removeFriend: removeFriend,
    refreshFriends: refreshFriends,
    copyMyCode: copyMyCode,
    openProfileModal: openProfileModal,
    closeProfileModal: closeProfileModal,
    saveProfileModal: saveProfileModal,
    onTabOpened: function () {
      renderMyProfileUI();
      subscribeFriends();
    }
  };

  renderMyProfileUI();
  subscribeFriends();
})();
