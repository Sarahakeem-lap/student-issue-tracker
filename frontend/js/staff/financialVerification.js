const ticketId = Number(new URLSearchParams(location.search).get("id"));

const verifyBtn    = document.getElementById("verifyBtn");
const rejectBtn    = document.getElementById("rejectBtn");
const resultBox    = document.getElementById("resultBox");
const ticketBadge  = document.getElementById("ticketBadge");
const rejectModal  = document.getElementById("rejectModal");
const rejectReason = document.getElementById("rejectReason");
const toast        = document.getElementById("toast");

const OUTCOMES = {
    VERIFIED:     { ok: true,  title: "Transaction verified successfully.",         text: "The transaction exists and has not been used." },
    NOT_FOUND:    { ok: false, title: "Transaction ID not found.",                  text: "No matching record exists in the financial database." },
    ALREADY_USED: { ok: false, title: "This transaction ID has already been used.", text: "It was already applied to another receipt." }
};

let ticket = null;
let receipt = null;
let lastResult = null;
let toastTimer;

function setText(id, text){ document.getElementById(id).textContent = text; }

function formatSize(b){
    return b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
}

function showToast(message, type, title){
    toast.className = "toast " + type;
    toast.innerHTML = "<strong>" + (title || (type === "success" ? "Update successful" : "Action completed")) + "</strong><span>" + esc(message) + "</span>";
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3600);
}

function setBadge(status){
    const label = statusLabel(status);
    ticketBadge.textContent = label;
    ticketBadge.className = "badge " + statusClass(label);
}

function showResult(result){
    lastResult = result;
    const o = OUTCOMES[result];
    resultBox.innerHTML =
        '<div class="result ' + (o.ok ? "resultOk" : "resultBad") + '">' +
        '<i class="fa-regular ' + (o.ok ? "fa-circle-check" : "fa-circle-exclamation") + '"></i>' +
        '<div><strong>' + o.title + '</strong><p>' + o.text + '</p></div></div>';
    rejectBtn.hidden = o.ok || ticket.status === "REJECTED";
}

function fillPage(){
    const s = ticket.student ?? {};
    const name = s.name ?? "-";
    const attachment = ticket.attachments.find(a => a.paymentReceipt);
    receipt = attachment?.paymentReceipt ?? null;

    setText("eyebrow", "Payment Verification · #" + ticket.trackingCode);
    setBadge(ticket.status);
    setText("studentInitials", name.split(" ").filter(Boolean).map(p => p[0]).slice(0, 2).join(""));
    setText("studentName", name);
    setText("studentMeta", s.studentProfile?.studentCode ?? "-");
    setText("complaintText", "“" + ticket.description + "”");

    if (!receipt) {
        verifyBtn.disabled = true;
        resultBox.innerHTML = '<div class="result resultBad"><i class="fa-regular fa-circle-exclamation"></i><div><strong>No payment receipt</strong><p>This ticket has no uploaded receipt to verify.</p></div></div>';
        return;
    }

    setText("txnId", receipt.transactionId);
    setText("receiptTxn", receipt.transactionId);
    setText("uploadedOn", formatDate(attachment.uploadedAt));
    setText("receiptName", attachment.fileName);
    setText("receiptMeta",
        attachment.fileType.split("/").pop().toUpperCase() + " · " +
        formatSize(attachment.fileSize) + " · Uploaded " + formatDate(attachment.uploadedAt));

    // لو الإيصال اتفحص قبل كده، اعرضي آخر نتيجة
    const last = receipt.verifications[0];
    if (last) showResult(last.verificationResult);
}

async function init(){
    if (!ticketId) {
        verifyBtn.disabled = true;
        setText("studentName", "No ticket selected");
        setText("complaintText", "Open this page from a ticket using the “Verify payment” button.");
        return;
    }
    try {
        ticket = await getTicket(ticketId);
    } catch (e) {
        verifyBtn.disabled = true;
        setText("studentName", e.message);
        return;
    }
    fillPage();
}

document.getElementById("backBtn").addEventListener("click", () => {
    location.href = ticketId ? "ticketDetails.html?id=" + ticketId : "allTickets.html";
});

verifyBtn.addEventListener("click", async () => {
    if (!receipt) return;
    verifyBtn.disabled = true;
    verifyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Checking transaction...';
    resultBox.innerHTML = "";
    rejectBtn.hidden = true;
    try {
        const res = await verifyPayment(receipt.id);
        showResult(res.result);
    } catch (e) {
        showToast(e.message, "error", "Something went wrong");
    } finally {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Verify transaction';
    }
});

rejectBtn.addEventListener("click", () => {
    rejectReason.value = OUTCOMES[lastResult].title;
    rejectModal.hidden = false;
});
document.getElementById("cancelReject").addEventListener("click", () => { rejectModal.hidden = true; });
rejectModal.addEventListener("click", e => { if (e.target === rejectModal) rejectModal.hidden = true; });

document.getElementById("okReject").addEventListener("click", async function(){
    this.disabled = true;
    try {
        const updated = await updateStatus(ticket.id, "REJECTED", rejectReason.value.trim() || undefined);
        ticket.status = updated.status;
        setBadge(updated.status);
        rejectBtn.hidden = true;
        showToast("Ticket " + ticket.trackingCode + " was rejected.", "error");
    } catch (e) {
        showToast(e.message, "error", "Something went wrong");
    } finally {
        rejectModal.hidden = true;
        this.disabled = false;
    }
});

init();