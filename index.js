// ── State ──────────────────────────────────────────────
let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all'; // 'all' | 'active' | 'done'

// ── DOM refs ───────────────────────────────────────────
const input     = document.getElementById('todo-input');
const addBtn    = document.getElementById('add-btn');
const list      = document.getElementById('todo-list');
const emptyEl   = document.getElementById('empty-state');
const clearBtn  = document.getElementById('clear-done');
const filterBtns = document.querySelectorAll('.filter-btn');
const statTotal  = document.querySelector('#stat-total .stat-val');
const statDone   = document.querySelector('#stat-done .stat-val');
const statLeft   = document.querySelector('#stat-left .stat-val');

// ── Helpers ────────────────────────────────────────────
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Render ─────────────────────────────────────────────
function render() {
  list.innerHTML = '';

  const visible = todos.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'done')   return  t.done;
    return true;
  });

  emptyEl.classList.toggle('show', visible.length === 0);

  visible.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');
    li.dataset.id = todo.id;

    li.innerHTML = `
      <label class="check-wrap">
        <input type="checkbox" ${todo.done ? 'checked' : ''} aria-label="Bajarildi">
        <span class="check-box">
          <svg width="12" height="9" viewBox="0 0 12 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 4L4.5 7.5L11 1" stroke="#0e0e10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </label>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="del-btn" title="O'chirish" aria-label="O'chirish">×</button>
    `;

    // Toggle done
    li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
      toggleDone(todo.id);
    });

    // Delete
    li.querySelector('.del-btn').addEventListener('click', () => {
      deleteTodo(todo.id);
    });

    list.appendChild(li);
  });

  updateStats();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateStats() {
  const total = todos.length;
  const done  = todos.filter(t => t.done).length;
  statTotal.textContent = total;
  statDone.textContent  = done;
  statLeft.textContent  = total - done;
}

// ── Actions ────────────────────────────────────────────
function addTodo() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    input.style.borderColor = '#ff6b6b';
    setTimeout(() => { input.style.borderColor = ''; }, 600);
    return;
  }
  todos.unshift({ id: uid(), text, done: false });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggleDone(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; save(); render(); }
}

function deleteTodo(id) {
  const li = list.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.style.transition = 'opacity .2s, transform .2s';
    li.style.opacity = '0';
    li.style.transform = 'translateX(20px)';
    setTimeout(() => {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }, 200);
  }
}

function clearDone() {
  todos = todos.filter(t => !t.done);
  save();
  render();
}

// ── Events ─────────────────────────────────────────────
addBtn.addEventListener('click', addTodo);

input.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

clearBtn.addEventListener('click', clearDone);

// ── Init ───────────────────────────────────────────────
render();