const caseSelect   = document.getElementById("caseSelect");
const verifyBtn    = document.getElementById("verifyBtn");
const confirmBtn   = document.getElementById("confirmBtn");
const rejectBtn    = document.getElementById("rejectBtn");
const resultBox    = document.getElementById("resultBox");
const ticketBadge  = document.getElementById("ticketBadge");
const rejectModal  = document.getElementById("rejectModal");
const rejectReason = document.getElementById("rejectReason");
const toast        = document.getElementById("toast");

const outcomes = {
    "valid":     { ok: true,  title: "Transaction verified successfully.",         text: "The transaction exists and has not been used." },
    "not-found": { ok: false, title: "Transaction ID not found.",                  text: "No matching record exists in the financial database." },
    "used":      { ok: false, title: "This transaction ID has already been used.", text: "Previously applied to student ID 2020-08741." }
};

let verified = false;
let toastTimer;

function showToast(message, type){
    toast.className = "toast " + type;
    toast.innerHTML = "<strong>" + (type === "success" ? "Update successful" : "Action completed") + "</strong><span>" + message + "</span>";
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3600);
}

function renderResult(){
    const o = outcomes[caseSelect.value];
    const isOk = verified || o.ok;
    const title = verified ? "Payment confirmed" : o.title;
    const text  = verified ? "Student balance and ticket status are now updated." : o.text;
    const icon  = o.ok ? "fa-circle-check" : "fa-circle-exclamation";

    resultBox.innerHTML =
        '<div class="result ' + (isOk ? "resultOk" : "resultBad") + '">' +
        '<i class="fa-regular ' + icon + '"></i>' +
        '<div><strong>' + title + '</strong><p>' + text + '</p></div></div>';

    confirmBtn.hidden = verified || !o.ok;
    rejectBtn.hidden  = o.ok;

    ticketBadge.textContent = verified ? "Resolved" : "In Progress";
    ticketBadge.className = "badge " + (verified ? "resolved" : "in-progress");
}

function verify(){
    verified = false;
    verifyBtn.disabled = true;
    verifyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Checking transaction...';
    resultBox.innerHTML = "";
    confirmBtn.hidden = true;
    rejectBtn.hidden = true;

    setTimeout(() => {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Verify transaction';
        renderResult();
    }, 1200);
}

caseSelect.addEventListener("change", () => { verified = false; renderResult(); });
verifyBtn.addEventListener("click", verify);

confirmBtn.addEventListener("click", () => {
    verified = true;
    renderResult();
    showToast("Payment confirmed and ticket updated successfully.", "success");
});

rejectBtn.addEventListener("click", () => {
    rejectReason.value = outcomes[caseSelect.value].title;
    rejectModal.hidden = false;
});
document.getElementById("cancelReject").addEventListener("click", () => { rejectModal.hidden = true; });
rejectModal.addEventListener("click", e => { if (e.target === rejectModal) rejectModal.hidden = true; });
document.getElementById("okReject").addEventListener("click", () => {
    rejectModal.hidden = true;
    showToast("Ticket rejected. The student has been notified.", "error");
});

renderResult();