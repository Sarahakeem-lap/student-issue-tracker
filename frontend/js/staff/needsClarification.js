const byId = id => document.getElementById(id);

const tableBox = byId("clarifyTable");
const tbody    = byId("clarifyBody");
const emptyBox = byId("clarifyEmpty");
const modal    = byId("clarifyModal");

let current = null;
let toastTimer;

function showToast(message, type){
    const t = byId("toast");
    t.className = "toast " + type;
    t.innerHTML = "<strong>" + (type === "success" ? "Update successful" : "Something went wrong") + "</strong><span>" + esc(message) + "</span>";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
}

function showEmpty(title, text){
    tableBox.hidden = true;
    emptyBox.hidden = false;
    byId("clarifyEmptyTitle").textContent = title;
    byId("clarifyEmptyText").textContent = text;
    byId("clarifyCount").textContent = 0;
}

function rowFor(t){
    const name = t.student?.name ?? "-";
    const code = t.student?.studentProfile?.studentCode ?? "";
    const initials = name.split(" ").filter(Boolean).map(p => p[0]).slice(0, 2).join("");
    const label = statusLabel(t.status);
    return `<tr>
        <td><a class="ticketLink" href="ticketDetails.html?id=${t.id}">#${esc(t.trackingCode)}</a></td>
        <td><div class="studentCell">
            <span class="Avatar small">${esc(initials)}</span>
            <span><strong>${esc(name)}</strong><small>${esc(code)}</small></span>
        </div></td>
        <td>${esc(t.category.name)}</td>
        <td>${esc(t.title)}</td>
        <td class="muted">${formatDate(t.createdAt)}</td>
        <td><span class="badge ${statusClass(label)}">${label}</span></td>
        <td class="actionsCell">
            <button class="secBtn" data-act="request" data-id="${t.id}">Request info</button>
            <button class="secBtn" data-act="clarified" data-id="${t.id}">Mark clarified</button>
        </td>
    </tr>`;
}

async function loadTickets(){
    try {
        const data = await getTickets();
        // التذاكر اللي اتقفلت (Resolved / Rejected) مش محتاجة توضيح
        const list = data.tickets.filter(t =>
            t.needsClarification && t.status !== "RESOLVED" && t.status !== "REJECTED"
        );
        byId("clarifyCount").textContent = list.length;
        if (list.length === 0) {
            showEmpty("No tickets need clarification", "Every ticket has the information it needs.");
            return;
        }
        tbody.innerHTML = list.map(rowFor).join("");
        tableBox.hidden = false;
        emptyBox.hidden = true;
    } catch (e) {
        showEmpty("Could not load tickets", e.message);
    }
}

async function openRequest(id){
    try {
        current = await getTicket(id);
    } catch (e) {
        showToast(e.message, "error");
        return;
    }
    byId("clarifyMeta").textContent = "#" + current.trackingCode + " · " + (current.student?.name ?? "-");
    byId("clarifyMessage").textContent = current.description;
    byId("clarifyText").value = "";
    byId("clarifyError").hidden = true;
    modal.hidden = false;
    byId("clarifyText").focus();
}

async function markDone(id, btn){
    btn.disabled = true;
    try {
        await markClarified(id);
        showToast("Ticket marked as clarified.", "success");
        await loadTickets();
    } catch (e) {
        btn.disabled = false;
        showToast(e.message, "error");
    }
}

tbody.addEventListener("click", e => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.act === "request") openRequest(id);
    else markDone(id, btn);
});

byId("sendClarify").addEventListener("click", async function(){
    const message = byId("clarifyText").value.trim();
    if (!message) { byId("clarifyError").hidden = false; return; }
    byId("clarifyError").hidden = true;

    this.disabled = true;
    try {
        await requestClarification(current.id, message);
        modal.hidden = true;
        showToast("Clarification request sent to " + (current.student?.name ?? "the student") + ".", "success");
    } catch (e) {
        showToast(e.message, "error");
    } finally {
        this.disabled = false;
    }
});

const closeModal = () => { modal.hidden = true; };
byId("cancelClarify").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
byId("refreshBtn").addEventListener("click", loadTickets);

loadTickets();