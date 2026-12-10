const ticketSearch   = document.getElementById("ticketSearch");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter   = document.getElementById("statusFilter");
const dateFilter     = document.getElementById("dateFilter");
const ticketsBody    = document.getElementById("ticketsBody");
const shownCount     = document.getElementById("shownCount");
const tableBox       = document.getElementById("tableBox");
const emptyState     = document.getElementById("emptyState");

let allTickets = [];

async function loadTickets(){
    try {
        const data = await getTickets(categoryFilter.value);
        allTickets = data.tickets;
        renderTickets();
    } catch (e) {
        shownCount.textContent = 0;
        emptyState.hidden = true;
        tableBox.hidden = false;
        ticketsBody.innerHTML = '<tr><td colspan="8" class="muted">' + esc(e.message) + '</td></tr>';
    }
}

function renderTickets(){
    const q = ticketSearch.value.trim().toLowerCase();
    const list = allTickets.filter(t =>
        (!q || t.trackingCode.toLowerCase().includes(q) || (t.student?.name ?? "").toLowerCase().includes(q)) &&
        matchesStatus(t, statusFilter.value) &&
        (!dateFilter.value || isoDate(t.createdAt) === dateFilter.value)
    );
    ticketsBody.innerHTML = list.map(t => ticketRow(t, false)).join("");
    shownCount.textContent = list.length;
    tableBox.hidden = list.length === 0;
    emptyState.hidden = list.length !== 0;
}

function clearFilters(){
    ticketSearch.value = "";
    categoryFilter.value = "";
    statusFilter.value = "";
    dateFilter.value = "";
    loadTickets();
}

categoryFilter.addEventListener("change", loadTickets);
[ticketSearch, statusFilter, dateFilter].forEach(el => {
    el.addEventListener("input", renderTickets);
});
document.getElementById("clearBtn").addEventListener("click", clearFilters);
document.getElementById("resetBtn").addEventListener("click", clearFilters);
document.getElementById("refreshBtn").addEventListener("click", function(){
    const icon = this.querySelector("i");
    icon.classList.add("fa-spin");
    loadTickets().finally(() => icon.classList.remove("fa-spin"));
});

loadTickets();