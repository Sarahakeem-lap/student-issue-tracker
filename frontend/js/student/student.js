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
    /*assistant: initAssistant,
    create: initCreate,*/
    myTickets: initMyTickets,
    details: initDetails,
    //track: initTrack,
    notifications: initNotifications,
    profile: initProfile
};
const run = pages[document.body.dataset.page];
if (run) run();

/* ========== Language (EN / AR) ========== */
const ar = {
    // sidebar + header
    "Student Portal":"بوابة الطالب", "STUDENT PORTAL":"بوابة الطالب", "Student portal":"بوابة الطالب",
    "Affairs staff portal":"بوابة الطالب", "ai student portal":"بوابة الطالب الذكية", "ai staff portal":"بوابة الطالب الذكية",
    "Home":"الرئيسية", "AI Assistant":"المساعد الذكي", "Create a Ticket":"إنشاء تذكرة", "My Tickets":"تذاكري",
    "Track a Ticket":"تتبع تذكرة", "Notifications":"الإشعارات", "Help and Support":"المساعدة والدعم",
    "Need more help?":"تحتاج مساعدة أكثر؟", "Contact our support team for assistance with any issues or inquiries.":"تواصل مع فريق الدعم لأي مشكلة أو استفسار.",
    "Contact Support >":"تواصل مع الدعم", "Dashboard":"الرئيسية", "My Profile":"ملفي الشخصي", "Ticket Details":"تفاصيل التذكرة",
    "Contact Support":"تواصل مع الدعم", "Ahmed Khalid":"أحمد خالد",
    "Search tickets or students...":"ابحث في التذاكر...", "Search my tickets...":"ابحث في تذاكري...",

    // dashboard
    "Welcome back, Ahmed!":"أهلًا بعودتك يا أحمد!", "How can we help you today?":"إزاي نقدر نساعدك النهاردة؟",
    "Current term":"الفصل الحالي", "Spring 2025":"ربيع 2025", "POWERED BY UNIVERSITY KNOWLEDGE":"مدعوم بمعرفة الجامعة",
    "Ask Student Affairs AI":"اسأل مساعد شؤون الطلاب",
    "Get instant, trusted answers about university regulations, registration, and student services.":"احصل على إجابات فورية وموثوقة عن لوائح الجامعة والتسجيل وخدمات الطلاب.",
    "Start a Conversation":"ابدأ محادثة", "Quick actions":"إجراءات سريعة", "What would you like to do?":"عايز تعمل إيه؟",
    "Create New Ticket":"إنشاء تذكرة جديدة", "Submit a request or complaint":"قدّم طلب أو شكوى",
    "Track My Ticket":"تتبع تذكرتي", "Check status with a reference code":"اعرف الحالة برقم المرجع",
    "View My Tickets":"عرض تذاكري", "Review all your submitted requests":"راجع كل طلباتك المقدمة",
    "Ticket overview":"نظرة عامة على التذاكر", "A snapshot of your support activity":"ملخص نشاطك في الدعم",
    "View all tickets ›":"عرض كل التذاكر ›", "View all ›":"عرض الكل ›", "View all":"عرض الكل",
    "Total Tickets":"إجمالي التذاكر", "All submitted requests":"كل الطلبات المقدمة", "Open Tickets":"التذاكر المفتوحة",
    "Awaiting review":"في انتظار المراجعة", "Being handled now":"قيد المعالجة الآن", "Resolved Tickets":"التذاكر المحلولة",
    "Successfully completed":"تم إنجازها بنجاح", "Recent tickets":"أحدث التذاكر", "Your latest requests and updates":"آخر طلباتك وتحديثاتها",
    "Latest updates":"آخر التحديثات", "Recent activity":"النشاط الأخير", "New staff response":"رد جديد من الموظفين",
    "A response was added to":"تمت إضافة رد على", "18 minutes ago":"منذ 18 دقيقة", "Ticket resolved":"تم حل التذكرة",
    "Your tuition inquiry has been resolved.":"تم حل استفسارك عن المصروفات.", "2 days ago":"منذ يومين",
    "Ticket submitted":"تم تقديم التذكرة", "Technical request received successfully.":"تم استلام الطلب الفني بنجاح.",

    // table + status + data
    "Ticket":"التذكرة", "Subject":"الموضوع", "Category":"الفئة", "Submitted":"تاريخ التقديم", "Status":"الحالة",
    "Subject & Category":"الموضوع والفئة", "Last Updated":"آخر تحديث",
    "Open":"مفتوحة", "In Progress":"قيد المعالجة", "Resolved":"تم الحل", "Rejected":"مرفوضة",
    "Course Registration Issue":"مشكلة تسجيل مقرر", "Tuition Payment Inquiry":"استفسار عن سداد المصروفات",
    "Technical Support Request":"طلب دعم فني", "Student ID Replacement":"استبدال بطاقة الطالب",
    "Academic Registration":"التسجيل الأكاديمي", "Financial":"مالية", "Technical Support":"دعم فني", "General Inquiry":"استفسار عام",
    "2 hours ago":"منذ ساعتين",

    // assistant
    "Student Affairs AI Assistant":"مساعد شؤون الطلاب الذكي",
    "Ask me anything about university regulations and student services.":"اسألني عن أي حاجة تخص لوائح الجامعة وخدمات الطلاب.",
    "University verified":"موثّق من الجامعة", "Student Affairs AI":"مساعد شؤون الطلاب", "You":"أنت",
    "Hello! I'm your Student Affairs AI Assistant. How can I help you today?":"أهلًا! أنا مساعد شؤون الطلاب الذكي. أقدر أساعدك إزاي النهاردة؟",
    "POPULAR QUESTIONS":"أسئلة شائعة",
    "What are the summer training requirements?":"إيه متطلبات التدريب الصيفي؟",
    "How do I register for courses?":"أسجل المقررات إزاي؟",
    "What are the university attendance rules?":"إيه قواعد الحضور في الجامعة؟",
    "How can I submit a financial complaint?":"أقدّم شكوى مالية إزاي؟",
    "How do I track my ticket?":"أتتبع تذكرتي إزاي؟",
    "Tip: Ask about “parking” to preview an unsupported-answer state.":"نصيحة: اسأل عن “parking” لمعاينة حالة عدم وجود إجابة.",
    "Searching university knowledge…":"جاري البحث في معرفة الجامعة…",
    "I don't have this information. Please contact student affairs directly.":"معنديش المعلومة دي. من فضلك تواصل مع شؤون الطلاب مباشرة.",
    "Contact Student Affairs":"تواصل مع شؤون الطلاب", "SOURCE":"المصدر",
    "Please type a question before sending.":"اكتب سؤالك قبل الإرسال.",
    "Answers are based on official university sources. Verify important decisions with Student Affairs.":"الإجابات مبنية على مصادر الجامعة الرسمية. اتأكد من القرارات المهمة مع شؤون الطلاب.",

    // create ticket
    "New request":"طلب جديد", "Create a New Ticket":"إنشاء تذكرة جديدة",
    "Tell us about your issue and the student affairs team will help you.":"احكيلنا مشكلتك وفريق شؤون الطلاب هيساعدك.",
    "Tell us about your request":"احكيلنا عن طلبك", "Provide clear details so we can route your ticket correctly.":"اكتب تفاصيل واضحة عشان نوجّه تذكرتك صح.",
    "Ticket Subject":"موضوع التذكرة", "Select a category":"اختر الفئة", "Problem Description":"وصف المشكلة",
    "Enter a short subject for your ticket.":"اكتب موضوع قصير لتذكرتك.",
    "Select the category that best matches your issue.":"اختر الفئة الأنسب لمشكلتك.",
    "Tell us more about the problem.":"احكيلنا أكتر عن المشكلة.", "Student ID":"رقم الطالب",
    "This helps us verify your student record when needed.":"ده بيساعدنا نتحقق من سجلك عند الحاجة.",
    "Add supporting files":"أضف ملفات داعمة", "Optional — attach screenshots or documents that help explain the issue.":"اختياري — أرفق لقطات شاشة أو مستندات توضّح المشكلة.",
    "Drag and drop a file here, or":"اسحب الملف هنا، أو", "browse files":"اختر ملف",
    "JPG, PNG or PDF • Maximum file size 5MB":"JPG أو PNG أو PDF • الحد الأقصى 5MB",
    "1.2 MB • Upload complete":"1.2 MB • اكتمل الرفع", "Cancel":"إلغاء", "Submit Ticket":"إرسال التذكرة",
    "Not sure what to submit?":"مش متأكد تقدّم إيه؟", "Our AI assistant can help clarify your issue before you create a ticket.":"المساعد الذكي يقدر يوضّح مشكلتك قبل ما تنشئ التذكرة.",
    "Ask the AI Assistant ›":"اسأل المساعد الذكي ›", "Tips for a faster response":"نصائح لرد أسرع",
    "Use a clear, specific subject":"استخدم موضوع واضح ومحدد", "Include relevant dates or course codes":"اذكر التواريخ أو أكواد المقررات",
    "Attach screenshots when useful":"أرفق لقطات شاشة لو مفيدة", "Submit one issue per ticket":"مشكلة واحدة لكل تذكرة",
    "REQUEST RECEIVED":"تم استلام الطلب", "Your ticket has been submitted successfully.":"تم إرسال تذكرتك بنجاح.",
    "We ’ve sent a confirmation to your university email. You’ll be notified when the student affairs team responds.":"أرسلنا تأكيد على إيميلك الجامعي. هيتم إشعارك لما فريق شؤون الطلاب يرد.",
    "We’ve sent a confirmation to your university email. You’ll be notified when the student affairs team responds.":"أرسلنا تأكيد على إيميلك الجامعي. هيتم إشعارك لما فريق شؤون الطلاب يرد.",
    "Your ticket reference":"رقم مرجع تذكرتك", "Keep this number for future tracking":"احتفظ بالرقم ده للمتابعة",
    "View My Tickets ":"عرض تذاكري", "Back to Dashboard":"العودة للرئيسية",

    // my tickets
    "Ticket Management":"إدارة التذاكر", "View and manage all your submitted requests.":"اعرض وأدر كل طلباتك المقدمة.",
    "Create New Ticket ":"إنشاء تذكرة جديدة", "Total":"الإجمالي", "In Progress ":"قيد المعالجة",
    "Search by ticket ID or subject…":"ابحث برقم التذكرة أو الموضوع…", "All statuses":"كل الحالات", "All categories":"كل الفئات",
    "Clear":"مسح", "tickets found":"تذكرة", "Last updated a few seconds ago":"آخر تحديث منذ ثوانٍ",
    "View Details":"عرض التفاصيل", "No tickets match your search":"مفيش تذاكر مطابقة لبحثك",
    "Try adjusting your search or filters to find what you’re looking for.":"جرّب تغيّر البحث أو الفلاتر.", "Clear Filters":"مسح الفلاتر",

    // ticket details + track
    "Back to My Tickets":"العودة لتذاكري", "Track Ticket":"تتبع التذكرة", "Request details":"تفاصيل الطلب", "Information you provided":"المعلومات اللي قدمتها",
    "Submitted by":"قدّمها", "Preferred contact":"وسيلة التواصل المفضلة", "University email":"الإيميل الجامعي",
    "PROBLEM DESCRIPTION":"وصف المشكلة", "View file":"عرض الملف", "Staff response":"رد الموظفين",
    "Response from the Student Affairs team":"رد فريق شؤون الطلاب", "Student Affairs Team":"فريق شؤون الطلاب",
    "Verified staff":"موظف موثّق", "No response yet":"لا يوجد رد حتى الآن",
    "Your ticket is in the queue. We’ll notify you as soon as a team member responds.":"تذكرتك في قائمة الانتظار. هنبلغك أول ما حد من الفريق يرد.",
    "Ticket progress":"تقدّم التذكرة", "Follow your request journey":"تابع رحلة طلبك", "Ticket Submitted":"تم تقديم التذكرة",
    "Under Review":"قيد المراجعة", "Pending":"قيد الانتظار", "Current status":"الحالة الحالية",
    "Need help with this ticket?":"محتاج مساعدة في التذكرة دي؟",
    "This ticket has been resolved":"تم حل هذه التذكرة", "Your request is being handled":"طلبك قيد المعالجة",
    "This request could not be processed":"تعذّر تنفيذ هذا الطلب",
    "Track Your Ticket":"تتبع تذكرتك", "Enter your ticket reference number to check its current status and latest updates.":"اكتب رقم مرجع التذكرة لمعرفة حالتها وآخر التحديثات.",
    "Ticket reference number":"رقم مرجع التذكرة", "Searching…":"جاري البحث…", "Try":"جرّب", "to preview a valid result.":"لمعاينة نتيجة صحيحة.",
    "Invalid tracking code.":"كود التتبع غير صحيح.", "Check the reference number and try again.":"راجع رقم المرجع وحاول تاني.",
    "TICKET FOUND":"تم العثور على التذكرة", "Latest update":"آخر تحديث", "Assigned team":"الفريق المسؤول",
    "Registration Services":"خدمات التسجيل", "LATEST UPDATE":"آخر تحديث", "View Full Ticket Details":"عرض تفاصيل التذكرة كاملة",
    "Your ticket information is private and securely protected.":"معلومات تذكرتك خاصة ومحمية.",

    // notifications
    "Activity":"النشاط", "Stay up to date with your requests and student services.":"تابع طلباتك وخدمات الطلاب أول بأول.",
    "Mark All as Read":"تحديد الكل كمقروء", "All notifications":"كل الإشعارات", "Unread":"غير مقروءة", "NEW":"جديد",
    "View ticket ›":"عرض التذكرة ›", "Mark as read":"تحديد كمقروء", "You’re all caught up":"مفيش جديد",
    "No new notifications. We’ll let you know when there’s an update.":"مفيش إشعارات جديدة. هنبلغك لما يحصل تحديث.",
    "New response to your ticket":"رد جديد على تذكرتك",
    "Student Affairs added a response to your Course Registration Issue.":"أضافت شؤون الطلاب ردًا على مشكلة تسجيل المقرر.",
    "Ticket status changed":"تغيّرت حالة التذكرة",
    "TKT-1024 is now In Progress and has been assigned to Registration Services.":"التذكرة TKT-1024 أصبحت قيد المعالجة وتم إسنادها لخدمات التسجيل.",
    "Ticket resolved successfully":"تم حل التذكرة بنجاح",
    "Your Tuition Payment Inquiry has been resolved. View the resolution details.":"تم حل استفسارك عن المصروفات. اعرض تفاصيل الحل.",
    "Ticket submitted successfully":"تم تقديم التذكرة بنجاح",
    "Your Technical Support Request was received. Reference: TKT-1026.":"تم استلام طلب الدعم الفني. المرجع: TKT-1026.",
    "Student services update":"تحديث خدمات الطلاب",
    "Summer registration support hours are now available in the Help Center.":"مواعيد دعم التسجيل الصيفي متاحة الآن في مركز المساعدة.",

    // help + contact + profile
    "Support":"الدعم", "Help And Support":"المساعدة والدعم", "Find answers or contact the Student Affairs team.":"اعثر على إجابات أو تواصل مع فريق شؤون الطلاب.",
    "Ask the AI Assistant":"اسأل المساعد الذكي", "Get quick answers from official university policies and regulations.":"احصل على إجابات سريعة من سياسات ولوائح الجامعة الرسمية.",
    "Start a conversation ›":"ابدأ محادثة ›", "Submit a support ticket":"قدّم تذكرة دعم",
    "Send a detailed request to the Student Affairs team for personal help.":"أرسل طلب مفصّل لفريق شؤون الطلاب لمساعدة شخصية.",
    "Create a ticket ›":"أنشئ تذكرة ›", "Contact information":"بيانات التواصل", "Typical response: 1–2 business days":"مدة الرد المعتادة: 1–2 يوم عمل",
    "Frequently asked questions":"الأسئلة الشائعة", "How long does a ticket response take?":"الرد على التذكرة بياخد قد إيه؟",
    "Where can I find my ticket reference number?":"ألاقي رقم مرجع تذكرتي فين؟", "What files can I attach to a request?":"إيه الملفات اللي أقدر أرفقها؟",
    "Most requests receive an initial response within one to two business days. Complex cases may require additional review.":"معظم الطلبات بتاخد رد أولي خلال يوم إلى يومين عمل. الحالات المعقدة ممكن تحتاج مراجعة إضافية.",
    "The reference number (like TKT-1024) is shown after you submit a ticket, in your confirmation email, and in My Tickets.":"رقم المرجع (زي TKT-1024) بيظهر بعد إرسال التذكرة، وفي إيميل التأكيد، وفي صفحة تذاكري.",
    "You can attach JPG, PNG or PDF files up to 5MB.":"تقدر ترفق ملفات JPG أو PNG أو PDF حتى 5MB.",
    "Reach the Student Affairs team directly.":"تواصل مع فريق شؤون الطلاب مباشرة.", "Email":"البريد الإلكتروني", "Office hours":"مواعيد العمل",
    "Response time":"وقت الرد", "Typically 1–2 business days":"عادةً 1–2 يوم عمل", "Ask the AI Assistant ":"اسأل المساعد الذكي",
    "Account":"الحساب", "View your student information and manage notification preferences.":"اعرض بياناتك وأدر تفضيلات الإشعارات.",
    "Computer Science Student":"طالب علوم حاسب", "Verified student account":"حساب طالب موثّق", "Student information":"بيانات الطالب",
    "Official details provided by the university":"بيانات رسمية من الجامعة", "READ ONLY":"للقراءة فقط", "Full name":"الاسم بالكامل",
    "Faculty":"الكلية", "Faculty of Computing":"كلية الحاسبات", "Department":"القسم", "Computer Science":"علوم الحاسب",
    "Notification preferences":"تفضيلات الإشعارات", "Choose how you receive ticket updates":"اختر طريقة استلام تحديثات التذاكر",
    "Email notifications":"إشعارات البريد", "Receive important ticket updates by email":"استلم تحديثات التذاكر المهمة على الإيميل",
    "Status and response updates":"تحديثات الحالة والردود", "Get notified when staff updates your ticket":"اتبلغ لما الموظف يحدّث تذكرتك",
    "Essential service messages related to your account cannot be turned off.":"رسائل الخدمة الأساسية الخاصة بحسابك لا يمكن إيقافها."
};

const origText = new WeakMap(), origAttr = new WeakMap();
let lang = localStorage.getItem("lang") || "en";

function translateTree(root){
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE)$/.test(p.tagName) || p.id === "langBtn") continue;
        if (lang === "ar") {
            const src = origText.has(n) ? origText.get(n) : n.nodeValue;
            const key = src.trim();
            if (ar[key]) {
                origText.set(n, src);
                n.nodeValue = src.replace(key, ar[key]);
            }
        } else if (origText.has(n)) {
            n.nodeValue = origText.get(n);
            origText.delete(n);
        }
    }
    (root.querySelectorAll ? root.querySelectorAll("[placeholder]") : []).forEach(el => {
        const src = origAttr.has(el) ? origAttr.get(el) : el.placeholder;
        if (lang === "ar" && ar[src]) { origAttr.set(el, src); el.placeholder = ar[src]; }
        else if (lang !== "ar" && origAttr.has(el)) { el.placeholder = origAttr.get(el); origAttr.delete(el); }
    });
}

function applyLang(){
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    translateTree(document.body);
    const btn = $("langBtn");
    if (btn) btn.textContent = lang === "ar" ? "English" : "العربية";
    const d = $("todayDate");
    if (d) d.textContent = new Date().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {weekday:"long", month:"long", day:"numeric"});
}

/* أي عنصر بيتضاف بعد كده (جداول، رسائل الشات...) بيتترجم لوحده */
new MutationObserver(muts => {
    if (lang !== "ar") return;
    muts.forEach(m => m.addedNodes.forEach(node => {
        if (node.nodeType === 1) translateTree(node);
        else if (node.nodeType === 3 && node.parentElement) translateTree(node.parentElement);
    }));
}).observe(document.body, {childList:true, subtree:true});

if ($("langBtn")) $("langBtn").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("lang", lang);
    applyLang();
});
applyLang();