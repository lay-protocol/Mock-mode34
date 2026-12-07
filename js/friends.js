// ระบบโปรไฟล์และแอดเพื่อนแบบส่งคำขอ-รอรับแอด (ซิงก์เฉพาะข้อมูลสตรีคและสีไฟ)
(function () {
  const PROFILE_KEY = "monk_mode_profile_v1";
  const FRIENDS_LIST_KEY = "monk_mode_friends_list_v1";
  const SENT_REQ_KEY = "monk_mode_sent_requests_v1";

  let profile = loadProfile();
  let friendCodes = loadCodeArray(FRIENDS_LIST_KEY);
  let sentCodes = loadCodeArray(SENT_REQ_KEY);

  let friendsCache = {};
  let incomingRequests = []; // [{ fromCode, fromNickname, fromAvatar, createdAt }]
  let outgoingProfiles = {}; // { [targetCode]: { nickname, avatar } }

  let friendUnsubs = [];
  let outgoingUnsubs = [];
  let incomingUnsub = null;

  let selectedAvatarKey = profile.avatar || "bolt";
  let lastFlamePayload = { streak: 0, todayPassed: false, lastLitDateKey: "" };

  function injectRequestStyles() {
    if (document.getElementById("monk-friends-req-style")) return;
    const style = document.createElement("style");
    style.id = "monk-friends-req-style";
    style.textContent =
      ".req-section-box { margin-bottom: 14px; }" +
      ".req-section-head { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; font-weight: 800; color: #a5f3fc; padding: 0 4px 8px; }" +
      ".req-card { background: linear-gradient(145deg, rgba(34, 211, 238, 0.13), rgba(139, 92, 246, 0.14)); border: 1.5px solid rgba(34, 211, 238, 0.5); border-radius: var(--radius-xl); padding: 13px 15px; margin-bottom: 9px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 8px 24px rgba(6, 182, 212, 0.15); }" +
      ".req-card.outgoing { background: rgba(255, 255, 255, 0.04); border: 1px dashed rgba(255, 255, 255, 0.18); box-shadow: none; }" +
      ".req-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }" +
      ".req-accept-btn { background: linear-gradient(135deg, var(--emerald), var(--cyan)); border: none; color: #04130d; font-size: 12px; font-weight: 800; padding: 7px 12px; border-radius: 10px; cursor: pointer; white-space: nowrap; }" +
      ".req-decline-btn { background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.4); color: #fda4af; font-size: 12px; font-weight: 700; padding: 7px 10px; border-radius: 10px; cursor: pointer; white-space: nowrap; }" +
      ".req-cancel-btn { background: rgba(255, 255, 255, 0.07); border: 1px solid var(--hairline); color: var(--text-secondary); font-size: 11.5px; font-weight: 700; padding: 6px 10px; border-radius: 10px; cursor: pointer; white-space: nowrap; }";
    document.head.appendChild(style);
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

  function updateDockBadge() {
    const dockBtn = document.getElementById("dockFriends");
    if (!dockBtn) return;
    if (incomingRequests.length > 0) {
      dockBtn.textContent = "👥 เพื่อน (" + incomingRequests.length + ")";
    } else {
      dockBtn.textContent = "👥 เพื่อน";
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
    injectRequestStyles();
    updateDockBadge();

    const container = document.getElementById("friendsListContainer");
    const countPill = document.getElementById("friendsCountPill");
    if (!container) return;

    if (countPill) {
      countPill.textContent = friendCodes.length + " คน" + (incomingRequests.length > 0 ? " • +" + incomingRequests.length + " คำขอ" : "");
    }

    container.innerHTML = "";

    // 1. กล่องคำขอเป็นเพื่อนที่ส่งเข้ามา (รอเรากดรับแอด)
    if (incomingRequests.length > 0) {
      const reqWrap = document.createElement("div");
      reqWrap.className = "req-section-box";
      reqWrap.innerHTML = '<div class="req-section-head"><span>📩 คำขอเป็นเพื่อนใหม่ (' + incomingRequests.length + ')</span><span>กดรับเพื่อแชร์สตรีค</span></div>';

      incomingRequests.forEach(function (req) {
        const sCode = safeCodeAttr(req.fromCode);
        const stk = typeof getStickerObj === "function"
          ? getStickerObj(req.fromAvatar || "bolt")
          : { svg: "🔥", color: "#22d3ee" };

        const card = document.createElement("div");
        card.className = "req-card";
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar" style="border-color:' + stk.color + '77;">' + stk.svg + '</div>' +
            '<div class="friend-info">' +
              '<div class="friend-name">' + escapeHtml(req.fromNickname || sCode) + '</div>' +
              '<div class="friend-meta">' +
                '<span class="mono" style="font-size:11px;color:var(--cyan-bright);">#' + escapeHtml(sCode) + '</span>' +
                '<span class="friend-status-tag pending">ขอเป็นเพื่อนกับคุณ</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="req-actions">' +
            '<button type="button" class="req-accept-btn" onclick="MonkFriends.acceptRequest(\'' + sCode + '\')">✓ รับแอด</button>' +
            '<button type="button" class="req-decline-btn" onclick="MonkFriends.declineRequest(\'' + sCode + '\')">✕</button>' +
          '</div>';
        reqWrap.appendChild(card);
      });

      container.appendChild(reqWrap);
    }

    // 2. กล่องคำขอที่เราส่งออกไป (รอเพื่อนกดรับ)
    if (sentCodes.length > 0) {
      const outWrap = document.createElement("div");
      outWrap.className = "req-section-box";
      outWrap.innerHTML = '<div class="req-section-head" style="color:var(--text-secondary);"><span>⏳ คำขอที่ส่งไป (' + sentCodes.length + ')</span><span>รอเพื่อนกดรับแอด</span></div>';

      sentCodes.forEach(function (code) {
        const sCode = safeCodeAttr(code);
        const info = outgoingProfiles[sCode] || {};
        const stk = typeof getStickerObj === "function"
          ? getStickerObj(info.avatar || "bolt")
          : { svg: "⏳", color: "#9b96b8" };

        const card = document.createElement("div");
        card.className = "req-card outgoing";
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar">' + stk.svg + '</div>' +
            '<div class="friend-info">' +
              '<div class="friend-name">' + escapeHtml(info.nickname || ("#" + sCode)) + '</div>' +
              '<div class="friend-meta">' +
                '<span class="mono" style="font-size:11px;color:var(--text-secondary);">#' + escapeHtml(sCode) + '</span>' +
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

    // 3. รายชื่อเพื่อนที่ยืนยันแล้ว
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

      if (!data) {
        card.innerHTML =
          '<div class="friend-left">' +
            '<div class="friend-avatar"><span class="mono" style="font-size:11px;color:var(--text-dim);">?</span></div>' +
            '<div class="friend-info">' +
              '<div class="friend-name mono">#' + escapeHtml(sCode) + '</div>' +
              '<div class="friend-meta"><span class="friend-status-tag">กำลังซิงก์ข้อมูล...</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="friend-right">' +
            '<button type="button" class="friend-del-btn" title="ลบเพื่อน" onclick="MonkFriends.removeFriend(\'' + sCode + '\')">✕</button>' +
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
            '<div class="friend-name">' + escapeHtml(data.nickname || sCode) + '</div>' +
            '<div class="friend-meta">' +
              '<span class="mono" style="font-size:11px;color:var(--text-secondary);">#' + escapeHtml(sCode) + '</span>' +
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
          '<button type="button" class="friend-del-btn" title="ลบเพื่อน" onclick="MonkFriends.removeFriend(\'' + sCode + '\')">✕</button>' +
        '</div>';
      container.appendChild(card);
    });
  }

  // ติดตามคำขอเป็นเพื่อนที่ส่งเข้ามาหาเราแบบ Real-time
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

  // ติดตามสถานะคำขอที่เราส่งออกไปหาเพื่อน (ถ้าเพื่อนกดรับแอด จะย้ายเข้าเพื่อนอัตโนมัติ)
  function subscribeOutgoingRequests() {
    outgoingUnsubs.forEach(function (u) { try { u(); } catch (e) {} });
    outgoingUnsubs = [];

    if (!window.db || sentCodes.length === 0) {
      renderFriendsList();
      return;
    }

    sentCodes.forEach(function (rawCode) {
      const targetCode = safeCodeAttr(rawCode);

      // ดึงชื่อเล่นของเพื่อนมาโชว์ระหว่างรอรับแอด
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
          // เพื่อนกดปฏิเสธ หรือคำขอถูกลบแล้ว
          if (sentCodes.indexOf(targetCode) !== -1) {
            sentCodes = sentCodes.filter(function (c) { return c !== targetCode; });
            saveCodeArray(SENT_REQ_KEY, sentCodes);
            renderFriendsList();
          }
          return;
        }

        const data = doc.data() || {};
        if (data.status === "accepted") {
          // เพื่อนกดรับแอดแล้ว! ย้ายเข้าเพื่อนทันทีและลบใบคำขอที่ใช้งานเสร็จแล้ว
          sentCodes = sentCodes.filter(function (c) { return c !== targetCode; });
          saveCodeArray(SENT_REQ_KEY, sentCodes);

          if (friendCodes.indexOf(targetCode) === -1) {
            friendCodes.push(targetCode);
            saveCodeArray(FRIENDS_LIST_KEY, friendCodes);
            if (typeof showStreakToast === "function") {
              showStreakToast("🎉 #" + targetCode + " รับแอดเป็นเพื่อนแล้ว!", "#34d399");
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
      if (typeof showStreakToast === "function") showStreakToast("⚠️ กรุณากรอกรหัสเพื่อนให้ถูกต้อง (เช่น MK-4829)", "#f59e0b");
      inp.focus();
      return;
    }

    if (code === profile.code) {
      if (typeof showStreakToast === "function") showStreakToast("😅 นี่คือรหัสของคุณเองครับ", "#22d3ee");
      return;
    }

    if (friendCodes.indexOf(code) !== -1) {
      if (typeof showStreakToast === "function") showStreakToast("✓ เป็นเพื่อนกับ #" + code + " อยู่แล้ว", "#22d3ee");
      inp.value = "";
      return;
    }

    // ถ้าเพื่อนคนนี้ส่งคำขอมาหาเราอยู่แล้ว ให้กดรับแอดอัตโนมัติเลย
    const alreadyIncoming = incomingRequests.some(function (r) { return r.fromCode === code; });
    if (alreadyIncoming) {
      inp.value = "";
      acceptRequest(code);
      return;
    }

    if (sentCodes.indexOf(code) !== -1) {
      if (typeof showStreakToast === "function") showStreakToast("⏳ ส่งคำขอไปที่ #" + code + " แล้ว รอเพื่อนกดรับแอด", "#fcd34d");
      inp.value = "";
      return;
    }

    if (!window.db) {
      if (typeof showStreakToast === "function") showStreakToast("⚠️ ยังเชื่อมต่อออนไลน์ไม่ได้ กรุณาลองใหม่", "#f43f5e");
      return;
    }

    // ตรวจสอบว่ามีรหัสเพื่อนคนนี้อยู่จริงในระบบก่อนส่งคำขอ
    window.db.collection("users").doc(code).get().then(function (doc) {
      if (!doc.exists) {
        if (typeof showStreakToast === "function") {
          showStreakToast("❌ ไม่พบรหัส #" + code + " (ให้เพื่อนเปิดเว็บ 1 ครั้งก่อน)", "#f43f5e");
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
            showStreakToast("📨 ส่งคำขอไปที่ #" + code + " แล้ว รอเพื่อนกดรับ!", "#22d3ee");
          }
        });
    }).catch(function (err) {
      console.warn("Send friend request error:", err);
      if (typeof showStreakToast === "function") showStreakToast("❌ ส่งคำขอไม่สำเร็จ ลองใหม่อีกครั้ง", "#f43f5e");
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
      showStreakToast("🤝 รับแอด #" + fromCode + " เป็นเพื่อนแล้ว!", "#34d399");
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
    if (typeof showStreakToast === "function") showStreakToast("🔄 อัปเดตคำขอและไฟสตรีคเพื่อนแล้ว", "#22d3ee");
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
    acceptRequest: acceptRequest,
    declineRequest: declineRequest,
    cancelOutgoingRequest: cancelOutgoingRequest,
    removeFriend: removeFriend,
    refreshFriends: refreshFriends,
    copyMyCode: copyMyCode,
    openProfileModal: openProfileModal,
    closeProfileModal: closeProfileModal,
    saveProfileModal: saveProfileModal,
    onTabOpened: function () {
      renderMyProfileUI();
      subscribeIncomingRequests();
      subscribeOutgoingRequests();
      subscribeFriends();
    }
  };

  renderMyProfileUI();
  subscribeIncomingRequests();
  subscribeOutgoingRequests();
  subscribeFriends();
})();
