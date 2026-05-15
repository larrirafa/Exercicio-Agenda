const nomeInput  = document.getElementById('nome');
const telInput   = document.getElementById('telefone');
const btnAdd     = document.getElementById('btn-add');
const tbody      = document.getElementById('tbody');
const emptyRow   = document.getElementById('empty-row');
const countBadge = document.getElementById('count');
const btnClear   = document.getElementById('btn-clear');
const toast      = document.getElementById('toast');
const errNome    = document.getElementById('err-nome');
const errTel     = document.getElementById('err-tel');

let contacts = JSON.parse(localStorage.getItem('agenda-contatos') || '[]');
let toastTimer;

// ── Persistência ──────────────────────────────────────────
function save() {
  localStorage.setItem('agenda-contatos', JSON.stringify(contacts));
}

// ── Toast ─────────────────────────────────────────────────
function showToast(msg) {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ── Máscara de telefone ───────────────────────────────────
function formatPhone(val) {
  val = val.replace(/\D/g, '');
  if (val.length > 11) val = val.slice(0, 11);
  if (val.length <= 10)
    return val.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
  return val.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
}

telInput.addEventListener('input', () => {
  telInput.value = formatPhone(telInput.value);
});

// ── Renderização da tabela ────────────────────────────────
function renderAll() {
  [...tbody.querySelectorAll('tr:not(#empty-row)')].forEach(r => r.remove());

  if (contacts.length === 0) {
    emptyRow.style.display = '';
    countBadge.textContent = '0';
    countBadge.style.background = 'var(--ink)';
    return;
  }

  emptyRow.style.display = 'none';
  countBadge.textContent = contacts.length;
  countBadge.style.background = 'var(--accent)';

  contacts.forEach((c, i) => {
    tbody.appendChild(buildRow(c, i));
  });
}

function buildRow(contact, index) {
  const tr = document.createElement('tr');

  const tdNome = document.createElement('td');
  tdNome.textContent = contact.nome;

  const tdTel = document.createElement('td');
  tdTel.textContent = contact.telefone;

  const tdDel = document.createElement('td');
  tdDel.className = 'td-del';

  const btnDel = document.createElement('button');
  btnDel.className = 'btn-del';
  btnDel.textContent = '✕';
  btnDel.title = 'Remover contato';
  btnDel.addEventListener('click', () => removeContact(index));

  tdDel.appendChild(btnDel);
  tr.appendChild(tdNome);
  tr.appendChild(tdTel);
  tr.appendChild(tdDel);
  return tr;
}

// ── Adicionar contato ─────────────────────────────────────
function addContact() {
  const nome = nomeInput.value.trim();
  const tel  = telInput.value.trim();

  let valid = true;
  if (!nome) { errNome.classList.add('show'); valid = false; }
  else errNome.classList.remove('show');

  if (!tel) { errTel.classList.add('show'); valid = false; }
  else errTel.classList.remove('show');

  if (!valid) return;

  contacts.push({ nome, telefone: tel });
  save();
  renderAll();

  // Animar última linha
  const rows = tbody.querySelectorAll('tr:not(#empty-row)');
  if (rows.length) rows[rows.length - 1].classList.add('row-new');

  nomeInput.value = '';
  telInput.value  = '';
  nomeInput.focus();
  showToast(`✓ ${nome} cadastrado!`);
}

// ── Remover contato ───────────────────────────────────────
function removeContact(index) {
  const name = contacts[index].nome;
  contacts.splice(index, 1);
  save();
  renderAll();
  showToast(`${name} removido.`);
}

// ── Limpar tudo ───────────────────────────────────────────
btnClear.addEventListener('click', () => {
  if (contacts.length === 0) return;
  if (confirm('Deseja remover todos os contatos?')) {
    contacts = [];
    save();
    renderAll();
    showToast('Lista limpa.');
  }
});

// ── Eventos do formulário ─────────────────────────────────
btnAdd.addEventListener('click', addContact);
nomeInput.addEventListener('keydown', e => { if (e.key === 'Enter') telInput.focus(); });
telInput.addEventListener('keydown',  e => { if (e.key === 'Enter') addContact(); });

// ── Inicializar ───────────────────────────────────────────
renderAll();
