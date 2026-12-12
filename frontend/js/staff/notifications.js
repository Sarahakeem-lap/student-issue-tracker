(function () {
  const list = document.getElementById("notifList");
  const summary = document.getElementById("notifSummary");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icons = { TICKET_ASSIGNED: "fa-ticket", CLARIFICATION_REPLIED: "fa-comment-dots" };

  function ago(d) {
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return m + " min ago";
    if (m < 1440) return Math.floor(m / 60) + " h ago";
    return new Date(d).toLocaleDateString();
  }

  async function load() {
    try {
      const { items, unread } = await getNotifications();
      summary.textContent = unread ? unread + " unread" : "You're all caught up";
      document.getElementById("markAllBtn").disabled = unread === 0;
      list.innerHTML = items.length
        ? items.map((n) => `
          <div class="notifRow ${n.isRead ? "" : "unread"}" data-id="${n.id}" data-ticket="${n.ticket?.id ?? ""}">
            <span class="notifIcon"><i class="fa-solid ${icons[n.type] || "fa-bell"}"></i></span>
            <div>
              <strong>${esc(n.message)}</strong>
              <small>${ago(n.createdAt)}</small>
            </div>
          </div>`).join("")
        : '<div class="notifRow"><span class="muted">No notifications yet.</span></div>';
    } catch (e) {
      summary.textContent = e.message;
    }
  }

  list.addEventListener("click", async (e) => {
    const row = e.target.closest(".notifRow[data-id]");
    if (!row) return;
    try { await markNotificationRead(row.dataset.id); } catch {}
    if (row.dataset.ticket) location.href = "ticketDetails.html?id=" + row.dataset.ticket;
    else { await load(); refreshNotifBadge(); }
  });

  document.getElementById("markAllBtn").addEventListener("click", async () => {
    await markAllNotificationsRead();
    await load();
    refreshNotifBadge();
  });

  load();
})();