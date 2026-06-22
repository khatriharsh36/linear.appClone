const issues = [
  { id: 'LIN-101', title: 'Implement drag and drop for board view', status: 'todo', priority: 'high', assignee: 'JD', label: 'Feature' },
  { id: 'LIN-102', title: 'Fix sidebar collapse animation', status: 'inprogress', priority: 'medium', assignee: 'JD', label: 'Bug' },
  { id: 'LIN-103', title: 'Update onboarding flow design', status: 'done', priority: 'low', assignee: 'AS', label: 'Design' },
  { id: 'LIN-104', title: 'Add keyboard shortcuts panel', status: 'todo', priority: 'high', assignee: 'AS', label: 'Feature' },
  { id: 'LIN-105', title: 'Refactor issue detail modal', status: 'inprogress', priority: 'medium', assignee: 'MK', label: 'Improvement' },
  { id: 'LIN-106', title: 'Setup CI/CD pipeline', status: 'done', priority: 'high', assignee: 'JD', label: 'DevOps' },
  { id: 'LIN-107', title: 'Add dark mode toggle in settings', status: 'todo', priority: 'medium', assignee: 'RK', label: 'Feature' },
  { id: 'LIN-108', title: 'Optimize search performance', status: 'todo', priority: 'low', assignee: 'MK', label: 'Improvement' },
  { id: 'LIN-109', title: 'Add export to CSV functionality', status: 'inprogress', priority: 'high', assignee: 'AS', label: 'Feature' },
  { id: 'LIN-110', title: 'Write API documentation', status: 'done', priority: 'medium', assignee: 'RK', label: 'Documentation' },
];

let issueCounter = 111;

const priorityClass = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low', urgent: 'priority-urgent' };
const statusClass = { todo: 'status-todo', inprogress: 'status-inprogress', done: 'status-done' };

function buildBoardCard(issue) {
  return `<div class="issue-row" style="background:#111;border:1px solid #1e1e1e;border-radius:8px;flex-direction:column;align-items:flex-start;gap:8px;padding:12px;">
    <div style="display:flex;align-items:center;gap:8px;width:100%;">
      <span class="issue-status ${statusClass[issue.status]}"></span>
      <span class="issue-key">${issue.id}</span>
      <span class="ms-auto priority-badge ${priorityClass[issue.priority]}">${issue.priority.charAt(0).toUpperCase()+issue.priority.slice(1)}</span>
    </div>
    <span style="font-size:0.85rem;color:#ccc;">${issue.title}</span>
    <div style="display:flex;align-items:center;gap:6px;">
      <span class="label-badge">${issue.label}</span>
      <div class="assignee-avatar">${issue.assignee}</div>
    </div>
  </div>`;
}

function renderBoard() {
  ['todo', 'inprogress', 'done'].forEach(status => {
    const col = document.getElementById(`board-${status}`);
    if (!col) return;
    col.innerHTML = issues.filter(i => i.status === status).map(buildBoardCard).join('');
  });
}

function addIssueRow(issue) {
  const groupMap = { todo: 0, inprogress: 1, done: 2 };
  const groups = document.querySelectorAll('#list-view .issue-group-header');
  const targetGroup = groups[groupMap[issue.status]];
  const row = document.createElement('div');
  row.className = 'issue-row';
  row.innerHTML = `
    <span class="issue-status ${statusClass[issue.status]}"></span>
    <span class="issue-key">${issue.id}</span>
    <span class="issue-name">${issue.title}</span>
    <span class="label-badge">${issue.label || 'Task'}</span>
    <span class="priority-badge ${priorityClass[issue.priority]}">${issue.priority.charAt(0).toUpperCase()+issue.priority.slice(1)}</span>
    <div class="assignee-avatar">ME</div>`;

  let next = targetGroup.nextElementSibling;
  while (next && next.classList.contains('issue-row')) next = next.nextElementSibling;
  targetGroup.parentNode.insertBefore(row, next);

  const countSpan = targetGroup.querySelector('.text-muted');
  if (countSpan) countSpan.textContent = parseInt(countSpan.textContent) + 1;
}

document.addEventListener('DOMContentLoaded', () => {
  renderBoard();

  const listView = document.getElementById('list-view');
  const boardView = document.getElementById('board-view');
  const btnList = document.getElementById('btn-list-view');
  const btnBoard = document.getElementById('btn-board-view');

  btnList?.addEventListener('click', () => {
    listView.classList.remove('d-none');
    boardView.classList.add('d-none');
    btnList.classList.add('active');
    btnBoard.classList.remove('active');
  });

  btnBoard?.addEventListener('click', () => {
    boardView.classList.remove('d-none');
    listView.classList.add('d-none');
    btnBoard.classList.add('active');
    btnList.classList.remove('active');
    renderBoard();
  });

  document.querySelectorAll('.sidebar-link[data-view]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const titles = { issues: 'All Issues', cycles: 'Cycles', roadmap: 'Roadmap', 'my-issues': 'My Issues' };
      const titleEl = document.getElementById('view-title');
      if (titleEl) titleEl.textContent = titles[link.dataset.view] || 'Issues';
    });
  });

  document.getElementById('create-issue-btn')?.addEventListener('click', () => {
    const title = document.getElementById('issue-title-input').value.trim();
    if (!title) return;
    const status = document.getElementById('issue-status-input').value;
    const priority = document.getElementById('issue-priority-input').value;
    const issue = { id: `LIN-${issueCounter++}`, title, status, priority, label: 'Task', assignee: 'ME' };
    issues.push(issue);
    addIssueRow(issue);
    if (!boardView.classList.contains('d-none')) renderBoard();
    document.getElementById('issue-title-input').value = '';
    document.getElementById('issue-desc-input').value = '';
    bootstrap.Modal.getInstance(document.getElementById('newIssueModal')).hide();
  });
});

const billingToggle = document.getElementById('billing-toggle');
if (billingToggle) {
  let yearly = false;
  billingToggle.addEventListener('click', () => {
    yearly = !yearly;
    billingToggle.classList.toggle('on', yearly);
    document.getElementById('label-monthly').classList.toggle('active', !yearly);
    document.getElementById('label-yearly').classList.toggle('active', yearly);
    document.querySelectorAll('.price-amount').forEach(el => {
      const val = yearly ? el.dataset.yearly : el.dataset.monthly;
      el.textContent = val === '0' ? '$0' : `$${val}`;
    });
  });
}

function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const isOpen = answer.classList.contains('open');
  document.querySelectorAll('.faq-answer.open').forEach(a => {
    a.classList.remove('open');
    a.previousElementSibling.classList.remove('open');
  });
  if (!isOpen) {
    answer.classList.add('open');
    btn.classList.add('open');
  }
}

// Smooth scroll for navbar links
document.querySelectorAll('.nav-link-custom[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = link.getAttribute('href');
    if (target !== '#') {
      e.preventDefault();
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
