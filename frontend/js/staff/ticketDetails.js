// اسم محلي بدل $ عشان lang.js معرّف $ برضه، ولو الاتنين اتحملوا في نفس الصفحة بيحصل تعارض
const byId = id => document.getElementById(id);

const ticketId = Number(new URLSearchParams(location.search).get("id"));

// بيانات لسه تجريبية (الـ AI مش مربوط بالباك)
const ai = {
    "Financial":             { intent:"Payment not reflected", action:"Verify transaction" },
    "Academic Registration": { intent:"Registration issue",    action:"Review course eligibility" },
    "Technical Support":     { intent:"Access problem",        action:"Reset portal access" }
};

let ticket = null;
let toastTimer;

function showToast(message, type){
    const t = byId("toast");
    t.className = "toast " + type;
    t.innerHTML = "<strong>" + (type === "success" ? "Update successful" : "Something went wrong") + "</strong><span>" + esc(message) + "</span>";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
}

function setStatus(status){
    const label = statusLabel(status);
    const el = byId("tStatus");
    el.textContent = label;
    el.className = "badge " + statusClass(label);
}

function renderAI(){
    const aiInfo = ai[ticket.category.name] || { intent:"General question", action:"Reply to student" };
    byId("aiBody").innerHTML =
        '<div class="classification">' +
        '<div><span>Suggested category</span><strong><i class="fa-solid fa-sack-dollar"></i> ' + esc(ticket.category.name) + '</strong></div>' +
        '<div><span>Detected intent</span><strong>' + aiInfo.intent + '</strong></div>' +
        '<div><span>Recommended action</span><strong>' + aiInfo.action + '</strong></div>' +
        '</div>';
}

function fillPage(){
    const s = ticket.student ?? {};
    document.title = "Student Affairs - " + ticket.trackingCode;
    byId("tNumber").textContent = "#" + ticket.trackingCode;
    setStatus(ticket.status);
    byId("tPriority").hidden = true; // مفيش priority في الداتا بيز
    byId("tSubject").textContent = ticket.title;
    byId("tDate").textContent = "Submitted on " + formatDate(ticket.createdAt) + " at " +
        new Date(ticket.createdAt).toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" });
    byId("sName").textContent = s.name ?? "-";
    byId("sId").textContent = s.studentProfile?.studentCode ?? "-";
    byId("sEmail").textContent = s.email ?? "-";
    byId("sDept").textContent = "-"; // مفيش department للطالب في الداتا بيز
    byId("cChip").textContent = ticket.category.name;
    byId("cMessage").textContent = "“" + ticket.description + "”";
    byId("statusSelect").value = statusLabel(ticket.status);
    renderAI();

    if (ticket.category.name === "Financial") {
        byId("verifyLink").hidden = false;
        byId("verifyLink").addEventListener("click", () => {
            location.href = "FinancialVerification.html?id=" + ticket.id;
        });
    }
}

async function init(){
    if (!ticketId) { byId("tSubject").textContent = "No ticket selected"; return; }
    try {
        ticket = await getTicket(ticketId);
        fillPage();
    } catch (e) {
        byId("tSubject").textContent = e.message;
    }
}

byId("statusSelect").addEventListener("change", e => {
    byId("commentLabel").textContent = e.target.value === "Resolved" ? "Resolution comment *" : "Internal comment";
    byId("commentBox").placeholder = e.target.value === "Resolved" ? "Enter resolution details..." : "Add a note for your team...";
});

byId("saveBtn").addEventListener("click", async function(){
    if (!ticket) return;
    const label = byId("statusSelect").value;
    const status = STATUS_VALUES[label];
    const comment = byId("commentBox").value.trim();

    if (!status) { showToast("This status can't be set manually.", "error"); return; }
    if (status === "RESOLVED" && !comment) {
        byId("commentError").hidden = false;
        byId("commentBox").classList.add("fieldError");
        return;
    }
    byId("commentError").hidden = true;
    byId("commentBox").classList.remove("fieldError");

    this.disabled = true;
    try {
        const updated = await updateStatus(ticket.id, status, comment || undefined);
        ticket.status = updated.status;
        setStatus(updated.status);
        byId("commentBox").value = "";
        showToast("Ticket #" + ticket.trackingCode + " status updated successfully.", "success");
    } catch (e) {
        byId("statusSelect").value = statusLabel(ticket.status);
        showToast(e.message, "error");
    } finally {
        this.disabled = false;
    }
});

byId("clarifyBtn").addEventListener("click", async function () {
    if (!ticket) return;
    const message = byId("commentBox").value.trim();
    if (!message) { showToast("Write the clarification question in the comment box first.", "error"); return; }
    this.disabled = true;
    try {
        await requestClarification(ticket.id, message);
        byId("commentBox").value = "";
        showToast("Clarification request sent to the student.", "success");
    } catch (e) {
        showToast(e.message, "error");
    } finally {
        this.disabled = false;
    }
});

byId("rerunBtn").addEventListener("click", function(){
    if (!ticket) return;
    this.disabled = true;
    byId("aiBody").innerHTML =
        '<div class="processing"><i class="fa-solid fa-spinner fa-spin"></i>' +
        '<span><strong>Analyzing student message...</strong><small>Checking intent, category, and urgency</small></span></div>';
    setTimeout(() => {
        this.disabled = false;
        renderAI();
        showToast("AI classification completed.", "success");
    }, 1200);
});

init();