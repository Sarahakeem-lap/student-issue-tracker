(function () {
    // --- API layer (self-contained, no dependency on js/api.js) ---------------
  const API_URL = 'http://localhost:3000/api';
  const TOKEN_KEY = 'accessToken';         // must match the key login saves the token under
  const LOGIN_PAGE = '../login.html'; // relative to the pages inside /student

  const getToken = () => localStorage.getItem(TOKEN_KEY);
  const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('currentUser');
};

  function requireLogin() {
    if (!getToken()) window.location.href = LOGIN_PAGE;
  }

  async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) headers.Authorization = `Bearer ${getToken()}`;

    let res;
    try {
      res = await fetch(API_URL + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      const err = new Error('Cannot reach the server. Is the backend running?');
      err.status = 0;
      throw err;
    }

    if (res.status === 401 && auth) {
      clearToken();
      window.location.href = LOGIN_PAGE;
      throw new Error('unauthorized');
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
      const err = new Error(msg || res.statusText);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  // Logout button (same id on every page)
  document.addEventListener('click', (e) => {
    if (e.target.closest('#logoutBtn')) {
      clearToken();
      window.location.href = LOGIN_PAGE;
    }
  }, true);

  // --- helpers --------------------------------------------------------------
  // Capture on document so we run BEFORE the old demo handlers in student.js.
  function onSubmit(formId, handler) {
    document.addEventListener('submit', (e) => {
      if (e.target.id !== formId) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      handler(e.target);
    }, true);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Safe renderer: turns **bold** into <strong> without innerHTML.
  function renderText(target, text) {
    text.split('**').forEach((part, i) => {
      if (i % 2) target.appendChild(el('strong', '', part));
      else target.appendChild(document.createTextNode(part));
    });
  }

  const STATUS = {
    OPEN: 'Open',
    IN_PROGRESS: 'In progress',
    RESOLVED: 'Resolved',
    REJECTED: 'Rejected',
  };
  const fmt = (iso) => new Date(iso).toLocaleString();

  // --- US-01: AI assistant ----------------------------------------------------
  function initAssistant() {
    requireLogin();

    const conversation = document.getElementById('conversation');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const errBox = document.getElementById('chatError');

    let conversationId = null;
    let busy = false;
    let lastQuestion = '';

    function addBubble(role, text) {
      const isBot = role === 'bot';
      const row = el('div', `msgRow ${isBot ? 'ai' : 'user'}`);

      if (isBot) {
        const avatar = el('span', 'msgAvatar');
        avatar.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i>';
        row.appendChild(avatar);
      }

      const stack = el('div', 'msgStack');
      stack.appendChild(el('span', 'msgName', isBot ? 'Student Affairs AI' : 'You'));

      const bubble = el('div', 'bubble');
      const p = el('p');
      p.dir = 'auto';
      if (isBot) renderText(p, text);
      else p.textContent = text;

      bubble.appendChild(p);
      stack.appendChild(bubble);
      row.appendChild(stack);

      conversation.appendChild(row);
      conversation.scrollTop = conversation.scrollHeight;
      return bubble;
    }

    // الرسالة الترحيبية + زراير الاقتراحات مربوطة بالباك إند
    addBubble('bot', "Hello! I'm your Student Affairs AI Assistant. How can I help you today?");

    const questions = [
      'What are the summer training requirements?',
      'How do I register for courses?',
      'What are the university attendance rules?',
      'How can I submit a financial complaint?',
      'How do I track my ticket?',
    ];

    const sug = el('div', 'suggestions');
    sug.innerHTML = '<span>POPULAR QUESTIONS</span><div>' +
      questions.map((q) => `<button type="button">${q}</button>`).join('') +
      '</div>';
    conversation.appendChild(sug);

    sug.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        sug.remove();
        input.value = btn.textContent;
        document.getElementById('chatForm').requestSubmit();
      });
    });

    function renderReply(reply) {
      const b = addBubble('bot', reply.answer);

      const parts = [];
      if (reply.sources.length) parts.push(`University regulations, page ${reply.sources.join(', ')}`);
      reply.articles.forEach((a) => parts.push(`Rule: ${a.title}`));
      if (parts.length) {
        const s = el('small', 'sources', `Source: ${parts.join(' | ')}`);
        s.dir = 'auto';
        b.appendChild(el('br'));
        b.appendChild(s);
      }

      if (reply.needsStaff) {
        const btn = el('button', 'outlineBtn smallBtn', 'Open a ticket');
        btn.type = 'button';
        btn.addEventListener('click', () => {
          sessionStorage.setItem('ticketPrefill', JSON.stringify({
            description: lastQuestion,
            nationalId: reply.extracted && reply.extracted.nationalId,
          }));
          window.location.href = 'createTicket.html';
        });
        b.appendChild(el('br'));
        b.appendChild(btn);
      }
    }

    input.addEventListener('input', () => { errBox.hidden = true; });

    onSubmit('chatForm', async () => {
      const text = input.value.trim();
      if (!text) { errBox.hidden = false; return; }
      if (busy) return;

      if (sug.isConnected) sug.remove();
      errBox.hidden = true;
      busy = true;
      sendBtn.disabled = true;
      lastQuestion = text;
      input.value = '';
      addBubble('user', text);
      const loading = addBubble('bot', 'Searching the regulations...');

      try {
        if (!conversationId) {
          conversationId = (await apiFetch('/chat/start', { method: 'POST', body: {} })).conversationId;
        }
        const reply = await apiFetch('/chat/message', {
          method: 'POST',
          body: { conversationId, message: text },
        });
        loading.closest('.msgRow').remove();
        renderReply(reply);
      } catch (e) {
        loading.closest('.msgRow').remove();
        if (e.message === 'unauthorized') return;
        addBubble('bot', e.status === 503
          ? 'The assistant is unavailable right now. Please try again shortly.'
          : 'Something went wrong. Please try again.');
      } finally {
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      }
    });
  }

  // --- US-02: create ticket ---------------------------------------------------
  function initCreate() {
    requireLogin();

    const CATEGORY_REQUIRED = false; // set to false once the form offers "let the AI decide"

    const subject = document.getElementById('subject');
    const category = document.getElementById('category');
    const description = document.getElementById('description');
    const formWrap = document.getElementById('formWrap');
    const successBox = document.getElementById('successBox');

    // Coming from the chat: pre-fill the description (and keep the ID the AI extracted)
    let nationalId = null;
    try {
      const natInput = document.getElementById('nationalIdInput');
      const prefill = JSON.parse(sessionStorage.getItem('ticketPrefill') || 'null');
      sessionStorage.removeItem('ticketPrefill');
      if (prefill) {
        if (prefill.description) {
          description.value = prefill.description.slice(0, 1000);
          description.dispatchEvent(new Event('input')); // updates the character counter
        }
        if (prefill.title) {
          subject.value = prefill.title.slice(0, 60);
        }
        if (/^[23]\d{13}$/.test(prefill.nationalId || '')) {
          nationalId = prefill.nationalId;
          if (natInput) natInput.value = nationalId;
        }
      }
    } catch { /* ignore a broken prefill */ }

    function show(id, visible) { document.getElementById(id).hidden = !visible; }

    function formError(message) {
      let box = document.getElementById('submitError');
      if (!box) {
        box = el('small', 'errText');
        box.id = 'submitError';
        document.querySelector('#ticketForm .formActions').before(box);
      }
      box.textContent = message;
      box.hidden = !message;
    }

    onSubmit('ticketForm', async (form) => {
      const title = subject.value.trim();
      const desc = description.value.trim();
      const cat = category.value;

      const okTitle = title.length >= 3 && title.length <= 150;
      const okDesc = desc.length >= 10;
      const okCat = !CATEGORY_REQUIRED || cat !== '';
      show('subjectErr', !okTitle);
      show('descErr', !okDesc);
      show('categoryErr', !okCat);
      formError('');
      if (!okTitle || !okDesc || !okCat) return;

      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        const body = { title, description: desc };
        if (cat) body.category = cat;
        if (nationalId) body.nationalId = nationalId;

        const ticket = await apiFetch('/tickets', { method: 'POST', body });
        if (chosenFile) {
    const natInput = document.getElementById('nationalIdInput');
    const natVal = (natInput ? natInput.value.trim() : '') || nationalId || '';
    const natErr = document.getElementById('natIdErr');
    if (!/^[23]\d{13}$/.test(natVal)) {
      if (natErr) {
        natErr.textContent = 'Please enter a valid 14-digit National ID starting with 2 or 3.';
        natErr.style.display = 'block';
      }
      if (natInput) natInput.focus();
      return;
    }
    if (natErr) natErr.style.display = 'none';
    nationalId = natVal;
        const fd = new FormData();
        fd.append('file', chosenFile);
        const tx = document.getElementById('transactionId').value.trim();
        if (tx) fd.append('transactionId', tx);
        try {
            const res = await fetch(`${API_URL}/tickets/${ticket.id}/attachments`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${getToken()}` }, // no Content-Type: the browser sets the boundary
            body: fd,
            });
            if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Upload failed');
        } catch (e) {
            // the ticket exists already, so report the file problem without losing it
            successBox.querySelector('p').textContent =
            `Your ticket was created, but the attachment was not uploaded: ${e.message}`;
        }
        }

        successBox.querySelector('.generatedId strong').textContent = ticket.trackingCode;
        formWrap.hidden = true;
        successBox.hidden = false;
      } catch (e) {
        if (e.message !== 'unauthorized') formError(e.message);
      } finally {
        submit.disabled = false;
      }
    });
      // --- US-03: upload files ---------------------------------------------------


    let chosenFile = null;
    const MAX = 5 * 1024 * 1024;
    const picker = Object.assign(document.createElement('input'), {
    type: 'file',
    accept: 'image/jpeg,image/png,application/pdf',
    });

    document.getElementById('uploadZone').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    picker.click();
    }, true);

    picker.addEventListener('change', () => {
    const f = picker.files[0];
    if (!f) return;
    if (f.size > MAX) { formError('File is too large (max 5MB).'); picker.value = ''; return; }
    formError('');
    chosenFile = f;
    const row = document.getElementById('fileRow');
    row.querySelector('strong').textContent = f.name;
    row.querySelector('small').textContent = `${(f.size / 1048576).toFixed(1)} MB • Ready to upload`;
    row.hidden = false;
    });

    document.getElementById('removeFile').addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    chosenFile = null;
    picker.value = '';
    document.getElementById('fileRow').hidden = true;
    }, true);
    }

  // --- US-06: track a ticket --------------------------------------------------
  function initTrack() {
    const input = document.getElementById('trackInput');
    const btn = document.getElementById('trackBtn');
    const errBox = document.getElementById('trackError');
    const errSpan = errBox.querySelector('span');
    const result = document.getElementById('trackResult');
    const originalError = errSpan.innerHTML; // static markup written by the page itself

    const demoHint = document.getElementById('tryBtn');
    if (demoHint) demoHint.closest('small').remove(); // remove the "Try TKT-1024" demo

    function renderTicket(t) {
      result.replaceChildren();

      const head = el('div', 'trackHead');
      head.appendChild(el('strong', '', t.trackingCode));
      head.appendChild(el('span', `status status-${t.status.toLowerCase()}`, STATUS[t.status] || t.status));
      result.appendChild(head);

      const title = el('h3', '', t.title);
      title.dir = 'auto';
      result.appendChild(title);

      const meta = el('p', '', `${t.category.name} | Opened ${fmt(t.createdAt)} | Updated ${fmt(t.updatedAt)}`);
      result.appendChild(meta);

      result.appendChild(el('h4', '', 'Status history'));
      const list = el('ul', 'timeline');
      t.history.forEach((h) => {
        const text = h.oldStatus === h.newStatus
          ? `${STATUS[h.newStatus]} (ticket created)`
          : `${STATUS[h.oldStatus]} → ${STATUS[h.newStatus]}`;
        list.appendChild(el('li', '', `${fmt(h.changedAt)}: ${text}`));
      });
      result.appendChild(list);

      if (t.comments.length) {
        result.appendChild(el('h4', '', 'Response from Student Affairs'));
        t.comments.forEach((c) => {
          const p = el('p', '', c.content);
          p.dir = 'auto';
          result.appendChild(p);
        });
      }
      result.hidden = false;
    }

    onSubmit('trackForm', async () => {
      errBox.hidden = true;
      result.hidden = true;

      // The page already shows "TKT-" in front of the box, but accept a full code too.
      const digits = input.value.trim().toUpperCase().replace(/^TKT-?/, '');
      if (!/^\d{4,10}$/.test(digits)) {
        errSpan.innerHTML = originalError;
        errBox.hidden = false;
        return;
      }

      btn.disabled = true;
      try {
        const ticket = await apiFetch(`/tickets/track/TKT-${digits}`, { auth: false });
        renderTicket(ticket);
      } catch (e) {
        if (e.status === 404) {
          errSpan.innerHTML = originalError;
        } else {
          errSpan.textContent = e.message;
        }
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
      }
    });
    const preCode = new URLSearchParams(window.location.search).get('code');
    if (preCode) {
      input.value = preCode.replace(/^TKT-?/i, '');
      document.getElementById('trackForm').requestSubmit();
    }
  }
  // --- My Tickets page ------------------------------------------------------
  async function initMyTickets() {
    requireLogin();

    const tbody = document.getElementById('tBody');
    const tableCard = document.getElementById('tTable');
    const emptyCard = document.getElementById('tEmpty');
    const countEl = document.getElementById('tCount');
    const stats = document.querySelectorAll('.statsStrip strong');

    // استنساخ عناصر الفلتر عشان نلغي الـ listeners القديمة بتاعة student.js
    function resetNode(id) {
      const oldNode = document.getElementById(id);
      const clone = oldNode.cloneNode(true);
      oldNode.replaceWith(clone);
      return clone;
    }
    const searchInput = resetNode('tSearch');
    const preQ = new URLSearchParams(window.location.search).get('q');
    if (preQ) searchInput.value = preQ;
    const statusSel = resetNode('tStatus');
    const catSel = resetNode('tCategory');
    const clearBtn = resetNode('tClear');
    const resetBtn = resetNode('tReset');

    let tickets = [];
    try {
      tickets = await apiFetch('/tickets/my');
    } catch (e) {
      if (e.message !== 'unauthorized') {
        tbody.innerHTML = `<tr><td colspan="6">${e.message}</td></tr>`;
      }
      return;
    }

    // تحديث الإحصائيات اللي فوق (Total, Open, In Progress, Resolved)
    if (stats.length >= 4) {
      stats[0].textContent = tickets.length;
      stats[1].textContent = tickets.filter((t) => t.status === 'OPEN').length;
      stats[2].textContent = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
      stats[3].textContent = tickets.filter((t) => t.status === 'RESOLVED').length;
    }

    const shortDate = (iso) =>
      new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    function render() {
      const q = searchInput.value.trim().toLowerCase();
      const st = statusSel.value;
      const cat = catSel.value;

      const filtered = tickets.filter((t) => {
        const labelStatus = STATUS[t.status] || t.status;
        const matchQ = !q || t.trackingCode.toLowerCase().includes(q) || t.title.toLowerCase().includes(q);
        const matchS = !st || labelStatus.toLowerCase() === st.toLowerCase();
        const matchC = !cat || (t.category && t.category.name === cat);
        return matchQ && matchS && matchC;
      });

      countEl.textContent = filtered.length;
      tbody.replaceChildren();

      if (!filtered.length) {
        tableCard.hidden = true;
        emptyCard.hidden = false;
        return;
      }

      tableCard.hidden = false;
      emptyCard.hidden = true;

      filtered.forEach((t) => {
        const tr = document.createElement('tr');

        const tdCode = el('td');
        tdCode.appendChild(el('strong', '', t.trackingCode));

        const tdSub = el('td');
        const titleEl = el('strong', '', t.title);
        titleEl.dir = 'auto';
        tdSub.appendChild(titleEl);
        tdSub.appendChild(document.createElement('br'));
        tdSub.appendChild(el('small', '', t.category ? t.category.name : ''));

        const tdCreated = el('td', '', shortDate(t.createdAt));
        const tdUpdated = el('td', '', shortDate(t.updatedAt || t.createdAt));

        const tdStatus = el('td');
        const badgeClass =
          t.status === 'OPEN' ? 'open' :
          t.status === 'IN_PROGRESS' ? 'progress' :
          t.status === 'RESOLVED' ? 'resolved' : 'rejected';
        tdStatus.appendChild(el('span', `badge ${badgeClass}`, STATUS[t.status] || t.status));

        const tdAct = el('td');
        const btn = el('button', 'outlineBtn smallBtn', 'View Details');
        btn.type = 'button';
        btn.addEventListener('click', () => {
          window.location.href = `trackTicket.html?code=${encodeURIComponent(t.trackingCode)}`;
        });
        tdAct.appendChild(btn);

        tr.append(tdCode, tdSub, tdCreated, tdUpdated, tdStatus, tdAct);
        tbody.appendChild(tr);
      });
    }

    searchInput.addEventListener('input', render);
    statusSel.addEventListener('change', render);
    catSel.addEventListener('change', render);
    const clearAll = () => { searchInput.value = ''; statusSel.value = ''; catSel.value = ''; render(); };
    clearBtn.addEventListener('click', clearAll);
    resetBtn.addEventListener('click', clearAll);

    // تشغيل العرض بعد ما student.js يخلص تحميل عشان نضمن إن صفوفنا هي اللي تفضل
    setTimeout(render, 0);
  }

  // --- Dashboard page -------------------------------------------------------
  async function initDashboard() {
    requireLogin();

    // 1. ضبط التاريخ الحالي والترم الصحيح
    const todayEl = document.getElementById('todayDate');
    if (todayEl) {
      todayEl.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric',
      });
    }
    const termEl = document.querySelector('.termPill strong');
    if (termEl) termEl.textContent = 'Fall 2026';

    // 2. تصحيح زرار Start a Conversation عشان ما يوديش لصفحة غلط من student.js
    const startChatBtn = document.querySelector('.aiHero .tealBtn');
    if (startChatBtn) {
      startChatBtn.addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        window.location.href = 'aiAssistant.html';
      }, true);
    }

    // 3. عرض اسم الطالب الحقيقي لو متسجل في localStorage
    try {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      if (user && user.name) {
        const welcomeH1 = document.querySelector('.headers h1');
        if (welcomeH1) welcomeH1.textContent = `Welcome back, ${user.name.split(' ')[0]}!`;
        const topName = document.querySelector('.account .staff-name strong');
        if (topName) topName.textContent = user.name;
      }
    } catch { /* ignore */ }

    // 4. جلب التذاكر الحقيقية من الباك إند
    let tickets = [];
    try {
      tickets = await apiFetch('/tickets/my');
    } catch (e) {
      if (e.message !== 'unauthorized') console.error(e);
      return;
    }

    const shortDate = (iso) =>
      new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    function renderDashboard() {
      // تحديث كروت الإحصائيات (Total, Open, In Progress, Resolved)
      const cards = document.querySelectorAll('.summaryGrid .summaryCard strong');
      if (cards.length >= 4) {
        cards[0].textContent = tickets.length;
        cards[1].textContent = tickets.filter((t) => t.status === 'OPEN').length;
        cards[2].textContent = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
        cards[3].textContent = tickets.filter((t) => t.status === 'RESOLVED').length;
      }

      // تحديث جدول Recent tickets (آخر 5 تذاكر)
      const tbody = document.getElementById('recentBody');
      if (tbody) {
        tbody.replaceChildren();
        const recent = tickets.slice(0, 5);
        if (!recent.length) {
          const tr = document.createElement('tr');
          const td = el('td', '', 'No tickets submitted yet.');
          td.colSpan = 6;
          tr.appendChild(td);
          tbody.appendChild(tr);
        } else {
          recent.forEach((t) => {
            const tr = document.createElement('tr');

            const tdCode = el('td');
            tdCode.appendChild(el('strong', '', t.trackingCode));

            const tdSub = el('td');
            const titleEl = el('strong', '', t.title);
            titleEl.dir = 'auto';
            tdSub.appendChild(titleEl);

            const tdCat = el('td', '', t.category ? t.category.name : '');
            const tdDate = el('td', '', shortDate(t.createdAt));

            const tdStatus = el('td');
            const badgeClass =
              t.status === 'OPEN' ? 'open' :
              t.status === 'IN_PROGRESS' ? 'progress' :
              t.status === 'RESOLVED' ? 'resolved' : 'rejected';
            tdStatus.appendChild(el('span', `badge ${badgeClass}`, STATUS[t.status] || t.status));

            const tdAct = el('td');
            const btn = el('button', 'outlineBtn smallBtn', 'View');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              window.location.href = `trackTicket.html?code=${encodeURIComponent(t.trackingCode)}`;
            });
            tdAct.appendChild(btn);

            tr.append(tdCode, tdSub, tdCat, tdDate, tdStatus, tdAct);
            tbody.appendChild(tr);
          });
        }
      }

      // تحديث قائمة Latest updates من آخر 3 تذاكر حقيقية
      const updateList = document.querySelector('.updateList');
      if (updateList) {
        updateList.replaceChildren();
        const latest = [...tickets]
          .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
          .slice(0, 3);

        if (!latest.length) {
          updateList.appendChild(el('p', '', 'No recent updates yet.'));
        } else {
          latest.forEach((t) => {
            const item = el('div', 'updateItem');
            item.style.cursor = 'pointer';
            item.addEventListener('click', () => {
              window.location.href = `trackTicket.html?code=${encodeURIComponent(t.trackingCode)}`;
            });

            const isResolved = t.status === 'RESOLVED';
            const isProgress = t.status === 'IN_PROGRESS';
            const iconClass = isResolved ? 'green' : isProgress ? 'teal' : 'navy';
            const iconFa = isResolved ? 'fa-solid fa-check' : isProgress ? 'fa-regular fa-clock' : 'fa-solid fa-ticket';
            const heading = isResolved ? 'Ticket resolved' : isProgress ? 'Ticket in progress' : 'Ticket submitted';

            const iconSpan = el('span', `updateIcon ${iconClass}`);
            iconSpan.innerHTML = `<i class="${iconFa}"></i>`;

            const bodyDiv = document.createElement('div');
            bodyDiv.appendChild(el('strong', '', heading));

            const p = document.createElement('p');
            p.appendChild(document.createTextNode(`${t.title} (`));
            const link = el('a', 'ticketId', t.trackingCode);
            link.href = `trackTicket.html?code=${encodeURIComponent(t.trackingCode)}`;
            p.appendChild(link);
            p.appendChild(document.createTextNode(')'));

            bodyDiv.appendChild(p);
            bodyDiv.appendChild(el('small', '', fmt(t.updatedAt || t.createdAt)));

            item.append(iconSpan, bodyDiv);
            updateList.appendChild(item);
          });
        }
      }
    }

    // تشغيل العرض بعد ما student.js يخلص عشان نمسح البيانات الوهمية ونثبت الحقيقية
    setTimeout(renderDashboard, 0);
  }

  // --- Notifications page ---------------------------------------------------
  async function initNotifications() {
    requireLogin();

    const listEl = document.getElementById('notifList');
    const READ_KEY = 'readNotifKeys';
    const getReadSet = () => {
      try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); }
      catch { return new Set(); }
    };
    const saveReadSet = (set) => localStorage.setItem(READ_KEY, JSON.stringify([...set]));

    let tickets = [];
    try {
      tickets = await apiFetch('/tickets/my');
    } catch (e) {
      if (e.message !== 'unauthorized') listEl.innerHTML = `<p style="padding:16px">${e.message}</p>`;
      return;
    }

    const items = [...tickets]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .map((t) => {
        const key = `${t.id}:${t.status}:${t.updatedAt || t.createdAt}`;
        const isResolved = t.status === 'RESOLVED';
        const isRejected = t.status === 'REJECTED';
        const isProgress = t.status === 'IN_PROGRESS';

        return {
          key,
          code: t.trackingCode,
          time: fmt(t.updatedAt || t.createdAt),
          color: isResolved ? 'green' : isProgress ? 'teal' : 'navy',
          icon: isResolved ? 'fa-solid fa-check'
              : isRejected ? 'fa-solid fa-xmark'
              : isProgress ? 'fa-regular fa-clock'
              : 'fa-solid fa-ticket',
          title: isResolved ? 'Ticket resolved successfully'
               : isRejected ? 'Ticket update'
               : isProgress ? 'Ticket status changed'
               : 'Ticket submitted successfully',
          desc: isResolved ? `Your request "${t.title}" (${t.trackingCode}) has been resolved.`
              : isRejected ? `Your request "${t.title}" (${t.trackingCode}) was closed.`
              : isProgress ? `${t.trackingCode} ("${t.title}") is now In Progress.`
              : `Your request "${t.title}" was received. Reference: ${t.trackingCode}.`,
        };
      });

    let filter = 'all';

    function setup() {
      // استنساخ الأزرار بعد تحميل الصفحة عشان نلغي listeners بتاعة student.js نهائياً
      const cloneReplace = (id) => {
        const oldEl = document.getElementById(id);
        const fresh = oldEl.cloneNode(true);
        oldEl.replaceWith(fresh);
        return fresh;
      };

      const markAllBtn = cloneReplace('markAll');
      const tabAllBtn = cloneReplace('tabAll');
      const tabUnreadBtn = cloneReplace('tabUnread');

      function render() {
        const readSet = getReadSet();
        const unreadTotal = items.filter((n) => !readSet.has(n.key)).length;

        document.getElementById('allCount').textContent = items.length;
        document.getElementById('unreadCount').textContent = unreadTotal;

        const visible = filter === 'unread' ? items.filter((n) => !readSet.has(n.key)) : items;
        listEl.replaceChildren();

        if (!visible.length) {
          const empty = el('p', '', filter === 'unread' ? 'No unread notifications.' : 'No notifications yet.');
          empty.style.padding = '20px';
          listEl.appendChild(empty);
          return;
        }

        visible.forEach((n) => {
          const isUnread = !readSet.has(n.key);
          const row = el('div', `updateItem${isUnread ? ' unread' : ''}`);
          row.style.cursor = 'pointer';
          if (isUnread) row.style.borderLeft = '3px solid #0f766e';

          const iconWrap = el('span', `updateIcon ${n.color}`);
          iconWrap.innerHTML = `<i class="${n.icon}"></i>`;

          const body = document.createElement('div');
          const head = document.createElement('strong');
          head.textContent = n.title + ' ';
          if (isUnread) {
            const badge = el('span', 'badge open', 'NEW');
            badge.style.marginLeft = '6px';
            head.appendChild(badge);
          }

          const p = el('p', '', n.desc);
          p.dir = 'auto';

          body.append(head, p, el('small', '', n.time));
          row.append(iconWrap, body);

          row.addEventListener('click', () => {
            const updated = getReadSet();
            updated.add(n.key);
            saveReadSet(updated);
            window.location.href = `trackTicket.html?code=${encodeURIComponent(n.code)}`;
          });

          listEl.appendChild(row);
        });
      }

      tabAllBtn.addEventListener('click', () => {
        filter = 'all';
        tabAllBtn.classList.add('active');
        tabUnreadBtn.classList.remove('active');
        render();
      });

      tabUnreadBtn.addEventListener('click', () => {
        filter = 'unread';
        tabUnreadBtn.classList.add('active');
        tabAllBtn.classList.remove('active');
        render();
      });

      markAllBtn.addEventListener('click', () => {
        const updated = getReadSet();
        items.forEach((n) => updated.add(n.key));
        saveReadSet(updated);
        render();
      });

      render();
    }

    setTimeout(setup, 0);
  }

  // --- Top Header Search Bar ------------------------------------------------
  const topSearch = document.getElementById('search-input');
  if (topSearch) {
    topSearch.placeholder = 'Search your tickets by code or title...';
    topSearch.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const q = topSearch.value.trim();
      if (!q) return;

      // لو كتب كود تذكرة (زي TKT-150149 أو أرقام) يوديه للتتبع مباشرة
      if (/^(TKT-?)?\d{4,10}$/i.test(q)) {
        const code = q.toUpperCase().startsWith('TKT-') ? q.toUpperCase() : `TKT-${q}`;
        window.location.href = `trackTicket.html?code=${encodeURIComponent(code)}`;
      } else {
        // لو كتب كلمة يوديه لصفحة تذاكره ويفلتر بيها
        window.location.href = `myTicket.html?q=${encodeURIComponent(q)}`;
      }
    });
  }
  // --- Top Header Profile & Logout (All Student Pages) ----------------------
  try {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
      const fullName = user.name || user.email?.split('@')[0] || 'Student';
      const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');

      const avatarEl = document.querySelector('.account .Avatar');
      if (avatarEl && initials) avatarEl.textContent = initials;

      const nameEl = document.querySelector('.account .staff-name strong');
      if (nameEl) nameEl.textContent = fullName;

      const idEl = document.querySelector('.account .staff-name small');
      if (idEl && (user.studentId || user.id)) {
        idEl.textContent = `ID ${user.studentId || user.id}`;
      }
    }
  } catch { /* ignore */ }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.stopImmediatePropagation();
      localStorage.removeItem('token');
      localStorage.removeItem('access_token');
      localStorage.removeItem('currentUser');
      window.location.href = '../login.html'; // عدّلي المسار لو صفحة اللوجين في فولدر تاني
    }, true);
  }
  // جعل خانة البروفايل في الهيدر قابلة للضغط وتفتح profile.html
document.querySelectorAll('.account').forEach((accountBox) => {
  accountBox.style.cursor = 'pointer';
  accountBox.title = 'Open Profile';

  accountBox.addEventListener('click', (e) => {
    // عشان لو المستخدم ضغط على زرار الخروج ما يروحش للبروفايل
    if (e.target.closest('#logoutBtn')) return;

    window.location.href = 'profile.html';
  });
});

// تحديث صفحة البروفايل ببيانات الطالب المسجل دخول
if (document.body.dataset.page === 'profile' || window.location.pathname.includes('profile.html')) {
  const user = JSON.parse(localStorage.getItem('currentUser') || 'null');

  if (user) {
    const fullName = user.name || 'Student';
    const initials = fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    const studentId = user.studentProfile?.studentCode || user.studentCode || user.id || '—';
    const email = user.email || '—';
    const faculty = user.studentProfile?.faculty || user.faculty || 'Faculty of Computing';
    const department = user.studentProfile?.department || user.department || 'Computer Science';

    // 1. تحديث الكارت العلوي (الأفاتار + الاسم)
    const bigAvatar = document.querySelector('.description .Avatar, .profileAvatar, .profileCard .Avatar');
    if (bigAvatar) bigAvatar.textContent = initials;

    const profileHeading = document.querySelector('.description h2, .profileCard h2, .profileCard strong');
    if (profileHeading && profileHeading.textContent.includes('Ahmed')) {
      profileHeading.textContent = fullName;
    }

    // 2. تحديث خانات Student information حسب العنوان
    const fieldMap = {
      'FULL NAME': fullName,
      'STUDENT ID': studentId,
      'UNIVERSITY EMAIL': email,
      'FACULTY': faculty,
      'DEPARTMENT': department,
    };

    document.querySelectorAll('.description span, .description small, .description label').forEach((labelEl) => {
      const key = labelEl.textContent.trim().toUpperCase();
      if (fieldMap[key]) {
        const valueEl = labelEl.nextElementSibling;
        if (valueEl) valueEl.textContent = fieldMap[key];
      }
    });
  }
}

// --- Profile page ---------------------------------------------------------
  async function initProfile() {
    requireLogin();
    try {
      const data = await apiFetch('/tickets/student-profile');
      const profile = data.studentProfile || {};

      const fullName = data.name || 'Student';
      const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() || '')
        .join('');

      const studentCode = profile.studentCode || data.id || '—';
      const email = data.email || '—';
      const faculty = profile.faculty || 'Faculty of Computers and Information';
      const department = profile.department || 'Computer Science';

      const largeAvatar = document.querySelector('.profileHero .largeAvatar');
      const heroName = document.querySelector('.profileHero h2');
      const heroDept = document.querySelector('.profileHero p');

      if (largeAvatar) largeAvatar.textContent = initials;
      if (heroName) heroName.textContent = fullName;
      if (heroDept) heroDept.textContent = `${department} Student`;

      const infoValues = document.querySelectorAll('.profileInfo > div strong');
      const values = [fullName, studentCode, email, faculty, department];
      infoValues.forEach((el, idx) => {
        if (values[idx]) el.textContent = values[idx];
      });
    } catch (err) {
      console.error('Failed to load student profile:', err);
    }
  }

  if (document.body.dataset.page === 'profile') {
    initProfile();
  }
  const page = document.body.dataset.page;
  if (page === 'dashboard') initDashboard();
  if (page === 'assistant') initAssistant();
  if (page === 'create') initCreate();
  if (page === 'track') initTrack();
  if (page === 'myTickets') initMyTickets();
  if (page === 'notifications') initNotifications();
})();