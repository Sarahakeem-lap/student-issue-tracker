(function () {
  const $ = (id) => document.getElementById(id);
  const limit = 10;
  let page = 1;
  let totalPages = 1;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

  const statusClass = { OPEN: 'open', IN_PROGRESS: 'in-progress', RESOLVED: 'resolved', REJECTED: 'rejected' };
  const statusLabel = { OPEN: 'Open', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', REJECTED: 'Rejected' };

  async function loadStudents() {
    const q = $('studentSearch').value.trim();
    $('resultsText').textContent = 'Loading...';
    try {
      const data = await api(`/student-records?search=${encodeURIComponent(q)}&page=${page}`);
      totalPages = Math.max(Math.ceil(data.total / limit), 1);

      $('resultsText').innerHTML = `Showing <strong>${data.items.length}</strong> of <strong>${data.total}</strong> students`;
      $('pageInfo').textContent = `Page ${page} of ${totalPages}`;
      $('prevPage').disabled = page <= 1;
      $('nextPage').disabled = page >= totalPages;

      $('studentsBody').innerHTML = data.items.length
        ? data.items.map((s) => `
          <tr>
            <td>
              <div class="studentCell">
                <span class="Avatar small">${esc(initials(s.name))}</span>
                <span><strong>${esc(s.name)}</strong></span>
              </div>
            </td>
            <td>${esc(s.studentCode)}</td>
            <td class="muted">${esc(s.email)}</td>
            <td>${s.level ? 'Level ' + esc(s.level) : '—'}</td>
            <td>${s.ticketsCount}</td>
            <td><a href="#" class="viewLink" data-id="${s.id}">View</a></td>
          </tr>`).join('')
        : '<tr><td colspan="6" class="muted">No students found.</td></tr>';
    } catch (e) {
      $('studentsBody').innerHTML = '';
      $('resultsText').textContent = e.message;
    }
  }

  async function openStudent(id) {
    try {
      const s = await api('/student-records/' + id);
      $('mAvatar').textContent = initials(s.name);
      $('mName').textContent = s.name;
      $('mEmail').textContent = s.email;
      $('mCode').textContent = s.studentCode ?? '—';
      $('mLevel').textContent = s.level ? 'Level ' + s.level : '—';

      $('mTickets').innerHTML = s.tickets.length
        ? s.tickets.map((t) => `
          <tr>
            <td><a class="ticketLink" href="ticketDetails.html?id=${t.id}">${esc(t.trackingCode)}</a></td>
            <td>${esc(t.title)}</td>
            <td><span class="badge ${statusClass[t.status] || 'open'}">${statusLabel[t.status] || esc(t.status)}</span></td>
            <td class="muted">${new Date(t.createdAt).toLocaleDateString()}</td>
          </tr>`).join('')
        : '<tr><td colspan="4" class="muted">No tickets yet.</td></tr>';

      $('studentModal').hidden = false;
    } catch (e) {
      alert(e.message);
    }
  }

  let timer;
  $('studentSearch').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { page = 1; loadStudents(); }, 350);
  });
  $('prevPage').addEventListener('click', () => { if (page > 1) { page--; loadStudents(); } });
  $('nextPage').addEventListener('click', () => { if (page < totalPages) { page++; loadStudents(); } });
  $('studentsBody').addEventListener('click', (e) => {
    const link = e.target.closest('.viewLink');
    if (link) { e.preventDefault(); openStudent(link.dataset.id); }
  });
  $('closeModal').addEventListener('click', () => ($('studentModal').hidden = true));
  $('studentModal').addEventListener('click', (e) => {
    if (e.target.id === 'studentModal') $('studentModal').hidden = true;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('studentModal').hidden = true; });

  loadStudents();
})();