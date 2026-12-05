document.getElementById("recentBody").innerHTML =
    tickets.slice(0, 5).map(t => ticketRow(t, true)).join("");