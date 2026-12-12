// بيشتغل على كل صفحات الموظف: حماية الصفحة + بيانات الحساب + زرار الخروج
(function () {
  const LOGIN_PAGE = "../login.html";
  const ROLE_LABELS = { STAFF: "Affairs Officer", ADMIN: "Administrator" };
  const AVATAR_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

  // بيرسم الصورة لو موجودة، وإلا الحروف الأولى (settings.js بيستخدمها كمان)
  window.paintAvatar = function (el, avatarUrl, initials) {
    if (!el) return;
    if (avatarUrl && AVATAR_RE.test(avatarUrl)) {
      el.textContent = "";
      el.style.backgroundImage = 'url("' + avatarUrl + '")';
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    } else {
      el.textContent = initials;
      el.style.backgroundImage = "";
    }
  };

  function readUser() {
    try { return JSON.parse(localStorage.getItem("currentUser")); } catch { return null; }
  }
  function clearSession() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
  }

  // مفيش تسجيل دخول (أو الـ role مش موظف): ارجعي لصفحة الدخول
  const user = readUser();
  if (!localStorage.getItem("accessToken") || !user || !ROLE_LABELS[user.role]) {
    clearSession();
    location.replace(LOGIN_PAGE);
    return;
  }

  function showAccount() {
    const u = readUser() || user;
    const name = u.name || u.email;
    const initials = name.split(" ").filter(Boolean).map(p => p[0]).slice(0, 2).join("").toUpperCase();
    window.paintAvatar(document.querySelector(".account .Avatar"), u.avatarUrl, initials);
    const nameEl = document.querySelector(".account .staff-name strong");
    const roleEl = document.querySelector(".account .staff-name small");
    if (nameEl) nameEl.textContent = name;
    if (roleEl) roleEl.textContent = ROLE_LABELS[u.role];

    // تحية الداشبورد (لو الصفحة فيها greetName)
    const greet = document.getElementById("greetName");
    if (greet) greet.textContent = name.split(" ")[0];
  }
  window.refreshAccount = showAccount; // settings.js بينادي عليها بعد الحفظ

  // الضغط على الاسم أو الصورة يفتح البروفايل
  function linkProfile() {
    document.querySelectorAll(".account .Avatar, .account .staff-name").forEach(el => {
      el.style.cursor = "pointer";
      el.addEventListener("click", () => { location.href = "settings.html"; });
    });
  }

  function setupLogout() {
    const btn = document.getElementById("logoutBtn");
    if (!btn) return;

    const modal = document.createElement("div");
    modal.className = "modalBackdrop";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="dialog">' +
      '<span class="dialogIcon"><i class="fa-solid fa-right-from-bracket"></i></span>' +
      "<h2>Log out?</h2>" +
      "<p>Are you sure you want to log out of the staff portal?</p>" +
      '<div class="dialogActions">' +
      '<button class="secBtn" data-act="cancel">Cancel</button>' +
      '<button class="dangerBtn" data-act="confirm">Log out</button>' +
      "</div></div>";
    document.body.appendChild(modal);

    const close = () => { modal.hidden = true; };
    btn.addEventListener("click", () => { modal.hidden = false; });
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    modal.querySelector('[data-act="cancel"]').addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    modal.querySelector('[data-act="confirm"]').addEventListener("click", () => {
      clearSession();
      location.replace(LOGIN_PAGE); // replace: زرار الرجوع مايرجّعش للصفحة
    });
  }

  showAccount();
  linkProfile();
  setupLogout();

  // الـ login مابيرجّعش الصورة: أول مرة نجيبها من الباك ونحفظها (api.js بيتحمل قبل DOMContentLoaded)
  window.addEventListener("DOMContentLoaded", async () => {
    const u = readUser();
    if (!u || u.avatarUrl !== undefined || typeof getAccount !== "function") return;
    try {
      const a = await getAccount();
      localStorage.setItem("currentUser", JSON.stringify({ ...u, name: a.name, avatarUrl: a.avatarUrl ?? null }));
      showAccount();
    } catch { /* الهيدر يفضل بالحروف */ }
  });
    // ===== Badge الإشعارات =====
  function paintBadge(count) {
    document.querySelectorAll("#notifications, .notifNavBtn").forEach(btn => {
      let b = btn.querySelector(".notifBadge");
      if (!count) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement("span"); b.className = "notifBadge"; btn.appendChild(b); }
      b.textContent = count > 99 ? "99+" : count;
    });
  }
  window.refreshNotifBadge = async function () {
    try { paintBadge((await getUnreadCount()).count); } catch { /* تجاهل */ }
  };
  window.addEventListener("DOMContentLoaded", () => {
    // زرار Notifications في السايدبار
    const sideBtn = document.querySelector('.other button[onclick*="notifications.html"]');
    if (sideBtn) sideBtn.classList.add("notifNavBtn");
    refreshNotifBadge();
    setInterval(refreshNotifBadge, 60000); // تحديث كل دقيقة
  });
})();