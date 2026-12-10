// حالة التذكرة في الباك <-> الاسم اللي بيتعرض في الشاشة
const STATUS_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected"
};
const STATUS_VALUES = Object.fromEntries(
  Object.entries(STATUS_LABELS).map(([value, label]) => [label, value])
);

function statusLabel(s){ return STATUS_LABELS[s] || s; }
function statusClass(label){ return label.toLowerCase().replaceAll(" ", "-"); }

// الداتا جاية من الطلبة، فلازم نهرّب الـ HTML قبل ما نحطها في innerHTML
function esc(v){
  return String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));
}

function formatDate(d){
  return new Date(d).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
}

// yyyy-mm-dd بتوقيت الجهاز (للفلتر بالتاريخ)
function isoDate(d){
  const x = new Date(d);
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}

// "Needs Clarification" مش status في الباك، ده flag على التذكرة
function matchesStatus(t, value){
  if (!value) return true;
  if (value === "Needs Clarification") return t.needsClarification;
  return statusLabel(t.status) === value;
}

function ticketRow(t, compact){
  const name = t.student?.name ?? "-";
  const code = t.student?.studentProfile?.studentCode ?? "";
  const initials = name.split(" ").filter(Boolean).map(p => p[0]).slice(0,2).join("");
  const link = "ticketDetails.html?id=" + t.id;
  const label = statusLabel(t.status);
  return `<tr>
    <td><a class="ticketLink" href="${link}">#${esc(t.trackingCode)}</a></td>
    <td><div class="studentCell">
      <span class="Avatar small">${esc(initials)}</span>
      <span><strong>${esc(name)}</strong><small>${esc(code)}</small></span>
    </div></td>
    <td>${esc(t.category.name)}</td>
    <td>${esc(t.title)}</td>
    <td class="muted">${formatDate(t.createdAt)}</td>
    <td><span class="badge ${statusClass(label)}">${label}</span>${t.needsClarification ? ' <span class="badge needs-clarification">Needs Clarification</span>' : ""}</td>
    ${compact ? "" : `<td class="muted">—</td>`}
    <td><a class="viewLink" href="${link}">View details</a></td>
  </tr>`;
}