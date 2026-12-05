const ticketSearch   = document.getElementById("ticketSearch");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter   = document.getElementById("statusFilter");
const dateFilter     = document.getElementById("dateFilter");
const ticketsBody    = document.getElementById("ticketsBody");
const shownCount     = document.getElementById("shownCount");
const tableBox       = document.getElementById("tableBox");
const emptyState     = document.getElementById("emptyState");

function renderTickets(){
    const q = ticketSearch.value.trim().toLowerCase();
    const list = tickets.filter(t =>
        (!q || t.id.toLowerCase().includes(q) || t.student.toLowerCase().includes(q)) &&
        (!categoryFilter.value || t.category === categoryFilter.value) &&
        (!statusFilter.value || t.status === statusFilter.value) &&
        (!dateFilter.value || t.iso === dateFilter.value)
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
    renderTickets();
}

[ticketSearch, categoryFilter, statusFilter, dateFilter].forEach(el => {
    el.addEventListener("input", renderTickets);
});
document.getElementById("clearBtn").addEventListener("click", clearFilters);
document.getElementById("resetBtn").addEventListener("click", clearFilters);
document.getElementById("refreshBtn").addEventListener("click", function(){
    const icon = this.querySelector("i");
    icon.classList.add("fa-spin");
    setTimeout(() => { icon.classList.remove("fa-spin"); renderTickets(); }, 800);
});

renderTickets();



