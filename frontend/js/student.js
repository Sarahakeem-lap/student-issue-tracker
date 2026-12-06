/* ========== shared ========== */
const tickets = [
    {id:"TKT-1024", subject:"Course Registration Issue", category:"Academic Registration", submitted:"May 18, 2025", updated:"2 hours ago", status:"In Progress",
     description:"I am unable to register for CS 341 even though I have completed all prerequisites. The registration portal shows an eligibility error."},
    {id:"TKT-1025", subject:"Tuition Payment Inquiry", category:"Financial", submitted:"May 15, 2025", updated:"May 17, 2025", status:"Resolved",
     description:"My scholarship credit was not reflected in the current tuition statement. I would like the account balance to be reviewed."},
    {id:"TKT-1026", subject:"Technical Support Request", category:"Technical Support", submitted:"May 12, 2025", updated:"May 13, 2025", status:"Open",
     description:"I cannot access the learning management system using my university account."},
    {id:"TKT-1019", subject:"Student ID Replacement", category:"General Inquiry", submitted:"May 4, 2025", updated:"May 9, 2025", status:"Rejected",
     description:"I need guidance on replacing my lost student identification card."}
];

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const statusClass = s => s.toLowerCase().replaceAll(" ", "-");
const statusBadge = s => '<b class="status ' + statusClass(s) + '"><i></i>' + s + '</b>';
const ticketLink = id => "ticketDetails.html?id=" + id;

/* active nav item + global search */
(function(){
    const file = location.pathname.split("/").pop();
    const key = file === "ticketDetails.html" ? "myTicket.html" : file;
    document.querySelectorAll(".Student-portal button").forEach(b => {
        if ((b.getAttribute("onclick") || "").includes("'" + key + "'")) b.classList.add("active");
    });
    const s = $("search-input");
    if (s) s.addEventListener("keydown", e => {
        if (e.key === "Enter" && s.value.trim()) location.href = "myTicket.html?q=" + encodeURIComponent(s.value.trim());
    });
})();

/* ========== Dashboard ========== */
function initDashboard(){
    $("todayDate").textContent = new Date().toLocaleDateString("en-US", {weekday:"long", month:"long", day:"numeric"});
    $("recentBody").innerHTML = tickets.slice(0, 3).map(t =>
        '<tr>' +
        '<td><a class="ticketId" href="' + ticketLink(t.id) + '">' + t.id + '</a></td>' +
        '<td><strong>' + t.subject + '</strong></td>' +
        '<td>' + t.category + '</td>' +
        '<td>' + t.submitted + '</td>' +
        '<td>' + statusBadge(t.status) + '</td>' +
        '<td><a class="arrowBtn" href="' + ticketLink(t.id) + '" aria-label="View ' + t.id + '"><i class="fa-solid fa-chevron-right"></i></a></td>' +
        '</tr>').join("");
}

/* ========== AI Assistant ========== */
function initAssistant(){
    const box = $("conversation"), form = $("chatForm"), input = $("chatInput"), err = $("chatError");
    const questions = [
        "What are the summer training requirements?",
        "How do I register for courses?",
        "What are the university attendance rules?",
        "How can I submit a financial complaint?",
        "How do I track my ticket?"
    ];
    const source = '<div class="sourceCard"><i class="fa-solid fa-book"></i><div><small>SOURCE</small>' +
        '<strong>Undergraduate Academic Regulations — Section 4.2: Course Registration</strong></div></div>';
    const contactBtn = '<button class="outlineBtn smallBtn" onclick="location.href=\'contactSupport.html\'">Contact Student Affairs</button>';
    let busy = false;

    function addMsg(role, text, extra){
        const row = document.createElement("div");
        row.className = "msgRow " + role;
        row.innerHTML = (role === "ai" ? '<span class="msgAvatar"><i class="fa-solid fa-wand-magic-sparkles"></i></span>' : "") +
            '<div class="msgStack"><span class="msgName">' + (role === "ai" ? "Student Affairs AI" : "You") + '</span>' +
            '<div class="bubble"><p>' + esc(text) + '</p>' + (extra || "") + '</div></div>';
        box.appendChild(row);
        box.scrollTop = box.scrollHeight;
        return row;
    }

    addMsg("ai", "Hello! I'm your Student Affairs AI Assistant. How can I help you today?");

    const sug = document.createElement("div");
    sug.className = "suggestions";
    sug.innerHTML = "<span>POPULAR QUESTIONS</span><div>" +
        questions.map(q => '<button type="button">' + q + '</button>').join("") +
        "</div><small>Tip: Ask about “parking” to preview an unsupported-answer state.</small>";
    box.appendChild(sug);
    sug.querySelectorAll("button").forEach(b => b.addEventListener("click", () => ask(b.textContent)));

    function ask(q){
        err.hidden = true;
        if (!q.trim()) { err.hidden = false; return; }
        if (busy) return;
        busy = true;
        sug.remove();
        addMsg("user", q);
        input.value = "";
        const typing = addMsg("ai", "Searching university knowledge…");
        typing.querySelector(".bubble").classList.add("typing");
        setTimeout(() => {
            typing.remove();
            if (q.toLowerCase().includes("parking")) {
                addMsg("ai", "I don't have this information. Please contact student affairs directly.", contactBtn);
            } else {
                addMsg("ai", "Students may register for courses during their assigned registration window through the Student Information System. Before registration, confirm that prerequisites are complete and that there are no account holds. If a required course is full, contact your academic advisor for guidance.", source);
            }
            busy = false;
        }, 900);
    }

    form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });
    input.addEventListener("input", () => { err.hidden = true; });
}

/* ========== Create Ticket ========== */
function initCreate(){
    const fields = [["subject","subjectErr"], ["category","categoryErr"], ["description","descErr"]];

    $("description").addEventListener("input", e => {
        $("charCount").textContent = e.target.value.length + "/1000 characters";
    });
    $("uploadZone").addEventListener("click", () => {
        $("uploadZone").hidden = true;
        $("fileRow").hidden = false;
    });
    $("removeFile").addEventListener("click", () => {
        $("fileRow").hidden = true;
        $("uploadZone").hidden = false;
    });

    $("ticketForm").addEventListener("submit", e => {
        e.preventDefault();
        let valid = true;
        fields.forEach(([id, errId]) => {
            const el = $(id);
            const bad = !el.value.trim();
            el.classList.toggle("invalid", bad);
            $(errId).hidden = !bad;
            if (bad) valid = false;
        });
        if (!valid) return;
        $("formWrap").hidden = true;
        $("successBox").hidden = false;
        scrollTo({top: 0, behavior: "smooth"});
    });
}

/* ========== My Tickets ========== */
function initMyTickets(){
    const search = $("tSearch"), status = $("tStatus"), category = $("tCategory");
    search.value = new URLSearchParams(location.search).get("q") || "";

    function render(){
        const q = search.value.trim().toLowerCase();
        const list = tickets.filter(t =>
            (!q || (t.id + " " + t.subject).toLowerCase().includes(q)) &&
            (!status.value || t.status === status.value) &&
            (!category.value || t.category === category.value)
        );
        $("tBody").innerHTML = list.map(t =>
            '<tr>' +
            '<td><a class="ticketId" href="' + ticketLink(t.id) + '">' + t.id + '</a></td>' +
            '<td><strong>' + t.subject + '</strong><small class="subText">' + t.category + '</small></td>' +
            '<td>' + t.submitted + '</td>' +
            '<td>' + t.updated + '</td>' +
            '<td>' + statusBadge(t.status) + '</td>' +
            '<td><a class="outlineBtn smallBtn" href="' + ticketLink(t.id) + '">View Details</a></td>' +
            '</tr>').join("");
        $("tCount").textContent = list.length;
        $("tTable").hidden = list.length === 0;
        $("tEmpty").hidden = list.length !== 0;
    }
    function clear(){
        search.value = "";
        status.value = "";
        category.value = "";
        render();
    }

    [search, status, category].forEach(el => el.addEventListener("input", render));
    $("tClear").addEventListener("click", clear);
    $("tReset").addEventListener("click", clear);
    render();
}

/* ========== Ticket Details ========== */
function initDetails(){
    const t = tickets.find(x => x.id === new URLSearchParams(location.search).get("id")) || tickets[0];
    const steps = ["Ticket Submitted", "Under Review", "In Progress", "Resolved"];
    const times = [t.submitted, "May 18, 2025 • 9:30 AM", "May 19, 2025 • 10:42 AM", "May 17, 2025 • 3:15 PM"];
    const done = {"Open":1, "Rejected":2, "In Progress":3, "Resolved":4}[t.status];

    const banners = {
        "Resolved":    {cls:"ok",   icon:"fa-check",              title:"This ticket has been resolved",           text:"Your request was completed by Student Financial Services on May 17, 2025."},
        "In Progress": {cls:"wait", icon:"fa-regular fa-clock",   title:"Your request is being handled",           text:"A student affairs specialist is reviewing your case. We’ll notify you when there is an update."},
        "Rejected":    {cls:"bad",  icon:"fa-circle-exclamation", title:"This request could not be processed",     text:"Please visit the campus security office in person to replace a lost student ID."}
    };
    const replies = {
        "Resolved":    "We reviewed your student account and confirmed that the scholarship credit has now been applied. Your updated balance is visible in the Student Information System.",
        "In Progress": "We have confirmed that you meet the prerequisites for CS 341. Your case has been forwarded to Registration Services to remove the eligibility hold. Please allow one business day for the update.",
        "Rejected":    "Student ID replacements require identity verification and cannot be completed through an online ticket. Please bring a government-issued ID to the Campus Security Office during service hours."
    };

    document.title = "AI Student Portal - " + t.id;
    $("dId").textContent = t.id;
    $("dStatus").innerHTML = statusBadge(t.status);
    $("dSubject").textContent = t.subject;
    $("dMeta").textContent = "Submitted on " + t.submitted + " • Last updated " + t.updated;
    $("dCategory").textContent = t.category;
    $("dDesc").textContent = t.description;

    const b = banners[t.status];
    $("banner").innerHTML = b
        ? '<div class="banner ' + b.cls + '"><span><i class="' + (b.icon.includes(" ") ? b.icon : "fa-solid " + b.icon) + '"></i></span>' +
          '<div><strong>' + b.title + '</strong><p>' + b.text + '</p></div></div>'
        : "";

    $("responseBox").innerHTML = replies[t.status]
        ? '<div class="staffResponse"><div class="staffHead"><span class="staffAvatar">SA</span>' +
          '<div><strong>Student Affairs Team</strong><small>Responded May 19, 2025 at 10:42 AM</small></div>' +
          '<small class="verified"><i class="fa-solid fa-shield-halved"></i> Verified staff</small></div>' +
          '<p>' + replies[t.status] + '</p></div>'
        : '<div class="emptyInline"><i class="fa-regular fa-message"></i><strong>No response yet</strong>' +
          '<p>Your ticket is in the queue. We’ll notify you as soon as a team member responds.</p></div>';

    $("timeline").innerHTML = steps.map((s, i) =>
        '<div class="tlStep ' + (i < done ? "complete " : "") + (i === done - 1 ? "current" : "") + '">' +
        '<span class="tlMarker">' + (i < done ? '<i class="fa-solid fa-check"></i>' : (i + 1)) + '</span>' +
        '<div><strong>' + s + '</strong><small>' + (i < done ? times[i] : "Pending") + '</small>' +
        (i === done - 1 && i < 3 ? '<em>Current status</em>' : "") + '</div></div>').join("");
}

/* ========== Track Ticket ========== */
function initTrack(){
    const input = $("trackInput"), box = $("trackBox"), err = $("trackError"), result = $("trackResult"), btn = $("trackBtn");
    const updates = {
        "In Progress": "Your request has been forwarded to Registration Services to remove the eligibility hold.",
        "Resolved":    "Your request has been completed. Open the ticket to read the resolution.",
        "Open":        "Your ticket is in the queue and will be reviewed soon.",
        "Rejected":    "Your request could not be processed. Open the ticket for details."
    };

    $("tryBtn").addEventListener("click", () => { input.value = "1024"; });
    input.addEventListener("input", () => { err.hidden = true; box.classList.remove("invalid"); result.hidden = true; });

    $("trackForm").addEventListener("submit", e => {
        e.preventDefault();
        const code = input.value.trim().replace(/^TKT-/i, "");
        result.hidden = true;
        err.hidden = true;
        box.classList.remove("invalid");
        btn.disabled = true;
        btn.textContent = "Searching…";
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = "Track Ticket";
            const t = tickets.find(x => x.id === "TKT-" + code);
            if (!t) { err.hidden = false; box.classList.add("invalid"); return; }
            result.innerHTML =
                '<div class="resultHead"><div><small>TICKET FOUND</small><h2>' + t.subject + '</h2><b class="ticketNo">' + t.id + '</b></div>' + statusBadge(t.status) + '</div>' +
                '<div class="resultInfo"><div><span>Submitted</span><strong>' + t.submitted + '</strong></div>' +
                '<div><span>Latest update</span><strong>' + t.updated + '</strong></div>' +
                '<div><span>Assigned team</span><strong>Registration Services</strong></div></div>' +
                '<div class="latestUpdate"><i class="fa-regular fa-message"></i><div><small>LATEST UPDATE</small><p>' + updates[t.status] + '</p></div></div>' +
                '<a class="primaryBtn fullBtn" href="' + ticketLink(t.id) + '">View Full Ticket Details</a>';
            result.hidden = false;
        }, 700);
    });
}

/* ========== Notifications ========== */
function initNotifications(){
    const items = [
        {title:"New response to your ticket", text:"Student Affairs added a response to your Course Registration Issue.", time:"18 minutes ago", icon:"fa-regular fa-message", unread:true, ticket:"TKT-1024"},
        {title:"Ticket status changed", text:"TKT-1024 is now In Progress and has been assigned to Registration Services.", time:"2 hours ago", icon:"fa-regular fa-clock", unread:true, ticket:"TKT-1024"},
        {title:"Ticket resolved successfully", text:"Your Tuition Payment Inquiry has been resolved. View the resolution details.", time:"May 17 at 3:15 PM", icon:"fa-solid fa-check", unread:true, ticket:"TKT-1025"},
        {title:"Ticket submitted successfully", text:"Your Technical Support Request was received. Reference: TKT-1026.", time:"May 12 at 11:08 AM", icon:"fa-solid fa-ticket", unread:false, ticket:"TKT-1026"},
        {title:"Student services update", text:"Summer registration support hours are now available in the Help Center.", time:"May 10 at 9:00 AM", icon:"fa-solid fa-book", unread:false}
    ];
    let filter = "all";

    function render(){
        const list = items.map((n, i) => ({n, i})).filter(x => filter === "all" || x.n.unread);
        $("allCount").textContent = items.length;
        $("unreadCount").textContent = items.filter(n => n.unread).length;
        $("notifList").innerHTML = list.length ? list.map(({n, i}) =>
            '<div class="notifRow ' + (n.unread ? "unread" : "") + '">' +
            '<span class="notifIcon"><i class="' + n.icon + '"></i></span>' +
            '<div><div class="notifTitle"><strong>' + n.title + '</strong>' + (n.unread ? '<em>NEW</em>' : "") + '</div>' +
            '<p>' + n.text + '</p><small>' + n.time + '</small></div>' +
            '<div class="notifActions">' +
            (n.ticket ? '<a href="' + ticketLink(n.ticket) + '">View ticket ›</a>' : "") +
            (n.unread ? '<button data-i="' + i + '">Mark as read</button>' : "") +
            '</div></div>').join("")
            : '<div class="emptyInline"><i class="fa-regular fa-bell"></i><strong>You’re all caught up</strong><p>No new notifications. We’ll let you know when there’s an update.</p></div>';

        $("tabAll").classList.toggle("active", filter === "all");
        $("tabUnread").classList.toggle("active", filter === "unread");
        $("notifList").querySelectorAll("button[data-i]").forEach(b => b.addEventListener("click", () => {
            items[b.dataset.i].unread = false;
            render();
        }));
    }

    $("tabAll").addEventListener("click", () => { filter = "all"; render(); });
    $("tabUnread").addEventListener("click", () => { filter = "unread"; render(); });
    $("markAll").addEventListener("click", () => { items.forEach(n => n.unread = false); render(); });
    render();
}

/* ========== Profile ========== */
function initProfile(){
    ["tgEmail", "tgUpdates"].forEach(id => {
        $(id).addEventListener("click", () => $(id).classList.toggle("on"));
    });
}

/* ========== Router ========== */
const pages = {
    dashboard: initDashboard,
    assistant: initAssistant,
    create: initCreate,
    myTickets: initMyTickets,
    details: initDetails,
    track: initTrack,
    notifications: initNotifications,
    profile: initProfile
};
const run = pages[document.body.dataset.page];
if (run) run();