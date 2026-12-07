document.getElementById("recentBody").innerHTML =
    tickets.slice(0, 5).map(t => ticketRow(t, true)).join("");

function initDashboard(){
    $("todayDate").textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
}