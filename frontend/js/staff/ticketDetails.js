const params = new URLSearchParams(location.search);
const ticket = tickets.find(t => t.id === params.get("id")) || tickets[0];

// بيانات إضافية لكل تذكرة (مش موجودة في tickets.js)
const extra = {
    "TKT-1024": { email:"ahmed.mohamed@students.uni.edu",  dept:"Computer Engineering",   msg:"I paid my university fees through Fawry, but my enrollment and registration are still showing as locked. I have attached the payment receipt for review." },
    "TKT-1023": { email:"mariam.hassan@students.uni.edu",  dept:"Business Administration", msg:"I tried to register a required course but the system keeps rejecting my request." },
    "TKT-1022": { email:"youssef.ali@students.uni.edu",    dept:"Architecture",            msg:"I cannot sign in to the student portal even after resetting my password." },
    "TKT-1021": { email:"nour.khaled@students.uni.edu",    dept:"Pharmacy",                msg:"I would like approval to enroll in an elective course outside my department." },
    "TKT-1020": { email:"omar.tarek@students.uni.edu",     dept:"Mechanical Engineering",  msg:"My semester fees were charged twice. Please review and refund the duplicate." },
    "TKT-1019": { email:"salma.adel@students.uni.edu",     dept:"Dentistry",               msg:"I uploaded my payment receipt but it is not reflected in my balance." }
};
const ai = {
    "Financial":             { intent:"Payment not reflected", action:"Verify transaction" },
    "Academic Registration": { intent:"Registration issue",    action:"Review course eligibility" },
    "Technical Support":     { intent:"Access problem",        action:"Reset portal access" }
};

const $ = id => document.getElementById(id);
const info = extra[ticket.id] || { email:"-", dept:"-", msg:"-" };
const aiInfo = ai[ticket.category] || { intent:"General question", action:"Reply to student" };
let toastTimer;

function showToast(message, type){
    const t = $("toast");
    t.className = "toast " + type;
    t.innerHTML = "<strong>Update successful</strong><span>" + message + "</span>";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
}

function setStatus(status){
    const el = $("tStatus");
    el.textContent = status;
    el.className = "badge " + status.toLowerCase().replaceAll(" ", "-");
}

function renderAI(){
    $("aiBody").innerHTML =
        '<div class="classification">' +
        '<div><span>Suggested category</span><strong><i class="fa-solid fa-sack-dollar"></i> ' + ticket.category + '</strong></div>' +
        '<div><span>Detected intent</span><strong>' + aiInfo.intent + '</strong></div>' +
        '<div><span>Recommended action</span><strong>' + aiInfo.action + '</strong></div>' +
        '</div>';
}

// fill page
document.title = "Student Effairs - " + ticket.id;
$("tNumber").textContent = "#" + ticket.id;
setStatus(ticket.status);
$("tPriority").textContent = ticket.priority;
$("tPriority").className = "priority " + ticket.priority.toLowerCase();
$("tSubject").textContent = ticket.subject;
$("tDate").textContent = "Submitted on " + ticket.date + " at 10:42 AM";
$("sName").textContent = ticket.student;
$("sId").textContent = ticket.studentId;
$("sEmail").textContent = info.email;
$("sDept").textContent = info.dept;
$("cChip").textContent = ticket.category;
$("cMessage").textContent = "“" + info.msg + "”";
$("statusSelect").value = ticket.status;
renderAI();

if (ticket.category === "Financial") {
    $("verifyLink").hidden = false;
    $("verifyLink").addEventListener("click", () => {
        location.href = "FinancialVerification.html?id=" + ticket.id;
    });
}

$("statusSelect").addEventListener("change", e => {
    $("commentLabel").textContent = e.target.value === "Resolved" ? "Resolution comment *" : "Internal comment";
    $("commentBox").placeholder = e.target.value === "Resolved" ? "Enter resolution details..." : "Add a note for your team...";
});

$("saveBtn").addEventListener("click", () => {
    const status = $("statusSelect").value;
    const comment = $("commentBox").value.trim();
    if (status === "Resolved" && !comment) {
        $("commentError").hidden = false;
        $("commentBox").classList.add("fieldError");
        return;
    }
    $("commentError").hidden = true;
    $("commentBox").classList.remove("fieldError");
    ticket.status = status;
    setStatus(status);
    showToast("Ticket #" + ticket.id + " status updated successfully.", "success");
});

$("clarifyBtn").addEventListener("click", () => {
    showToast("Clarification request sent to the student.", "success");
});

$("rerunBtn").addEventListener("click", function(){
    this.disabled = true;
    $("aiBody").innerHTML =
        '<div class="processing"><i class="fa-solid fa-spinner fa-spin"></i>' +
        '<span><strong>Analyzing student message...</strong><small>Checking intent, category, and urgency</small></span></div>';
    setTimeout(() => {
        this.disabled = false;
        renderAI();
        showToast("AI classification completed.", "success");
    }, 1200);
});