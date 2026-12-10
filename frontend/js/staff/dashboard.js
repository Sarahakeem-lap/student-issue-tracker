function setText(id, text){ document.getElementById(id).textContent = text; }

function renderStats(list){
    const total = list.length;
    const count = s => list.filter(t => t.status === s).length;
    const pct = n => (total ? (n / total * 100).toFixed(1) : "0.0") + "% of total";
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const open = count("OPEN");
    const resolved = count("RESOLVED");

    setText("statTotal", total);
    setText("statTotalNote", "+" + list.filter(t => new Date(t.createdAt).getTime() >= weekAgo).length + " this week");
    setText("statOpen", open);
    setText("statOpenNote", pct(open));
    setText("statProgress", count("IN_PROGRESS"));
    setText("statProgressNote", "Currently being handled");
    setText("statResolved", resolved);
    setText("statResolvedNote", pct(resolved));
    setText("statClarify", list.filter(t => t.needsClarification).length);
}

async function loadDashboard(){
    const body = document.getElementById("recentBody");
    try {
        const data = await getTickets();
        renderStats(data.tickets);
        body.innerHTML = data.tickets.slice(0, 5).map(t => ticketRow(t, true)).join("");
    } catch (e) {
        body.innerHTML = '<tr><td colspan="7" class="muted">' + esc(e.message) + '</td></tr>';
    }
}
loadDashboard();

function initDashboard(){
    $("todayDate").textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
}