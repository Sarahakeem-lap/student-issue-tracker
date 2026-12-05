const tickets = [
  {id:"TKT-1024", student:"Ahmed Mohamed", studentId:"2021-10482", category:"Financial", subject:"Payment completed, registration locked", date:"May 24, 2025", iso:"2025-05-24", status:"In Progress", priority:"High"},
  {id:"TKT-1023", student:"Mariam Hassan", studentId:"2022-11837", category:"Academic Registration", subject:"Unable to register required course", date:"May 24, 2025", iso:"2025-05-24", status:"Needs Clarification", priority:"Medium"},
  {id:"TKT-1022", student:"Youssef Ali", studentId:"2020-09352", category:"Technical Support", subject:"Portal sign-in access issue", date:"May 23, 2025", iso:"2025-05-23", status:"Open", priority:"High"},
  {id:"TKT-1021", student:"Nour Khaled", studentId:"2023-12641", category:"Academic Registration", subject:"Elective course approval request", date:"May 23, 2025", iso:"2025-05-23", status:"Resolved", priority:"Low"},
  {id:"TKT-1020", student:"Omar Tarek", studentId:"2021-10774", category:"Financial", subject:"Duplicate semester fee charge", date:"May 22, 2025", iso:"2025-05-22", status:"Rejected", priority:"Medium"},
  {id:"TKT-1019", student:"Salma Adel", studentId:"2022-11320", category:"Financial", subject:"Receipt not reflected in balance", date:"May 22, 2025", iso:"2025-05-22", status:"In Progress", priority:"Medium"}
];

function statusClass(s){ return s.toLowerCase().replaceAll(" ", "-"); }

function ticketRow(t, compact){
  const initials = t.student.split(" ").map(p => p[0]).slice(0,2).join("");
  const link = "ticketDetails.html?id=" + t.id;
  return `<tr>
    <td><a class="ticketLink" href="${link}">#${t.id}</a></td>
    <td><div class="studentCell">
      <span class="Avatar small">${initials}</span>
      <span><strong>${t.student}</strong><small>${t.studentId}</small></span>
    </div></td>
    <td>${t.category}</td>
    <td>${t.subject}</td>
    <td class="muted">${t.date}</td>
    <td><span class="badge ${statusClass(t.status)}">${t.status}</span></td>
    ${compact ? "" : `<td><span class="priority ${t.priority.toLowerCase()}">${t.priority}</span></td>`}
    <td><a class="viewLink" href="${link}">View details</a></td>
  </tr>`;
}