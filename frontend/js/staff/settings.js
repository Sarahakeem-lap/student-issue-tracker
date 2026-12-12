const byId = id => document.getElementById(id);

const ROLE_LABELS = { STAFF: "Affairs Officer", ADMIN: "Administrator" };
const PERMISSION_LABELS = {
    VIEW_TICKETS: "View tickets",
    FILTER_TICKETS: "Filter tickets",
    UPDATE_TICKET_STATUS: "Update ticket status",
    RESOLVE_TICKETS: "Resolve tickets",
    VERIFY_PAYMENTS: "Verify payments"
};
const MAX_SIDE = 256;

let toastTimer;
let account = null;
let pendingAvatar; // undefined = ما اتغيرتش | نص = صورة جديدة | null = حذف الصورة

function showToast(message, type){
    const t = byId("toast");
    t.className = "toast " + type;
    t.innerHTML = "<strong>" + (type === "success" ? "Update successful" : "Something went wrong") + "</strong><span>" + esc(message) + "</span>";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
}

function showError(id, message){
    const el = byId(id);
    el.textContent = message;
    el.hidden = !message;
}

function initialsOf(name){
    return name.split(" ").filter(Boolean).map(p => p[0]).slice(0, 2).join("").toUpperCase();
}

function paintPreview(avatarUrl){
    window.paintAvatar(byId("avatarPreview"), avatarUrl, initialsOf(account?.name ?? ""));
}

// بيقص الصورة مربع من النص ويصغّرها (عشان تفضل خفيفة) ويرجّعها data URL
function fileToAvatar(file){
    return new Promise((resolve, reject) => {
        if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
            return reject(new Error("Please choose a JPG, PNG or WebP image."));
        }
        if (file.size > 5 * 1024 * 1024) {
            return reject(new Error("The image must be smaller than 5 MB."));
        }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            const side = Math.min(img.width, img.height);
            const size = Math.min(MAX_SIDE, side);
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#FFFFFF"; // الصور الشفافة تبقى خلفيتها بيضا
            ctx.fillRect(0, 0, size, size);
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Could not read this image."));
        };
        img.src = url;
    });
}

function fillProfile(a){
    account = a;
    pendingAvatar = undefined;
    const initials = initialsOf(a.name);
    window.paintAvatar(byId("pAvatar"), a.avatarUrl, initials);
    window.paintAvatar(byId("avatarPreview"), a.avatarUrl, initials);
    byId("pName").textContent = a.name;
    byId("pRole").textContent = (ROLE_LABELS[a.role] || a.role) + " · " + a.email;
    byId("pDept").textContent = a.staffProfile?.department ?? "-";
    byId("pSince").textContent = formatDate(a.createdAt);

    const perms = a.staffProfile?.permissions ?? [];
    byId("pPerms").innerHTML =
        a.role === "ADMIN" ? '<span class="categoryChip">Full access</span>'
        : perms.length ? perms.map(p => '<span class="categoryChip">' + esc(PERMISSION_LABELS[p] || p) + '</span>').join("")
        : '<span class="muted">No specific permissions assigned</span>';

    byId("fName").value = a.name;
    byId("removePhoto").hidden = !a.avatarUrl;
}

async function init(){
    try {
        fillProfile(await getAccount());
    } catch (e) {
        byId("pName").textContent = e.message;
    }
}

byId("pickPhoto").addEventListener("click", () => byId("photoInput").click());

byId("photoInput").addEventListener("change", async e => {
    const file = e.target.files[0];
    e.target.value = ""; // عشان نفس الصورة تتختار تاني
    if (!file) return;
    try {
        pendingAvatar = await fileToAvatar(file);
        showError("profileError", "");
        paintPreview(pendingAvatar);
        byId("removePhoto").hidden = false;
    } catch (err) {
        showError("profileError", err.message);
    }
});

byId("removePhoto").addEventListener("click", () => {
    pendingAvatar = null;
    paintPreview(null);
    byId("removePhoto").hidden = true;
});

byId("saveProfile").addEventListener("click", async function(){
    const name = byId("fName").value.trim();
    if (!name) return showError("profileError", "Please enter your name.");
    showError("profileError", "");

    const body = { name };
    if (pendingAvatar !== undefined) body.avatarUrl = pendingAvatar;

    this.disabled = true;
    try {
        const updated = await updateAccount(body);
        // الهيدر بيقرا من localStorage، فنحدّثه وننادي على refreshAccount
        localStorage.setItem("currentUser", JSON.stringify({
            ...getCurrentUser(), name: updated.name, avatarUrl: updated.avatarUrl ?? null
        }));
        if (window.refreshAccount) window.refreshAccount();
        fillProfile(await getAccount());
        showToast("Your profile was updated.", "success");
    } catch (e) {
        showError("profileError", e.message);
    } finally {
        this.disabled = false;
    }
});

// نفس زرار EN/AR اللي في الهيدر
byId("switchLang").addEventListener("click", () => byId("langBtn").click());

init();