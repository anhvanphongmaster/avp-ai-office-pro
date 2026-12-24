const DB_NAME = 'avp-office-private-skills';
const STORE = 'skills';
const $ = (selector, root = document) => root.querySelector(selector);

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function dbRequest(mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}
const getAllSkills = () => dbRequest('readonly', store => store.getAll());
const saveSkill = skill => dbRequest('readwrite', store => store.put(skill));
const removeSkill = id => dbRequest('readwrite', store => store.delete(id));

function parseSkill(markdown, fallbackName) {
  const frontmatter = markdown.match(/^---\\s*\\n([\\s\\S]*?)\\n---/);
  const meta = frontmatter?.[1] || '';
  const name = meta.match(/^name:\\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, '') || fallbackName;
  const description = meta.match(/^description:\\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, '') ||
    markdown.split(/\\r?\\n/).find(line => line.trim() && !line.startsWith('#') && line !== '---')?.trim() || 'Chưa có mô tả';
  return { name, description };
}

const root = document.createElement('div');
root.id = 'avp-skill-root';
root.innerHTML = `
  <button class="avp-skill-launch" type="button" aria-haspopup="dialog" aria-controls="avp-skill-dialog">
    <span aria-hidden="true">✣</span> Skills
  </button>
  <section class="avp-skill-dialog" id="avp-skill-dialog" role="dialog" aria-modal="true" aria-labelledby="avp-skill-title" hidden>
    <header class="avp-skill-header">
      <div><p class="avp-eyebrow">AVP AI OFFICE · PRIVATE LIBRARY</p><h2 id="avp-skill-title">Skill Manager</h2><p class="avp-muted">Nạp và quản lý hướng dẫn kỹ năng riêng trên trình duyệt này.</p></div>
      <button class="avp-icon-button" type="button" data-close aria-label="Đóng">×</button>
    </header>
    <div class="avp-skill-toolbar">
      <label class="avp-upload-button">＋ Nạp Skill
        <input id="avp-skill-files" type="file" accept=".md,.txt" multiple hidden>
      </label>
      <label class="avp-upload-button avp-upload-secondary">Nạp thư mục
        <input id="avp-skill-folder" type="file" webkitdirectory directory multiple hidden>
      </label>
      <span class="avp-muted avp-local-note">Lưu cục bộ · Không tải lên máy chủ</span>
    </div>
    <div class="avp-skill-layout">
      <div class="avp-skill-list-wrap"><div class="avp-list-heading"><strong>Thư viện</strong><span id="avp-skill-count">0 Skills</span></div><div id="avp-skill-list" class="avp-skill-list"></div></div>
      <article class="avp-skill-detail" id="avp-skill-detail"><div class="avp-empty"><span>✣</span><strong>Chưa chọn Skill</strong><p>Nạp file SKILL.md hoặc một thư mục có chứa SKILL.md.</p></div></article>
    </div>
    <footer class="avp-skill-footer"><span id="avp-skill-status" role="status">Chưa kết nối AI. Thư viện này mới lưu Skill cục bộ.</span><button class="avp-text-button" type="button" data-close>Đóng</button></footer>
  </section>`;
document.body.append(root);

const dialog = $('.avp-skill-dialog', root);
const list = $('#avp-skill-list', root);
const detail = $('#avp-skill-detail', root);
const status = $('#avp-skill-status', root);
let selectedId = null;
let skills = [];

function setStatus(message) { status.textContent = message; }
function renderList() {
  list.replaceChildren();
  $('#avp-skill-count', root).textContent = `${skills.length} Skills`;
  if (!skills.length) {
    const empty = document.createElement('p'); empty.className = 'avp-muted avp-list-empty'; empty.textContent = 'Chưa có Skill nào. Hãy nạp file SKILL.md.'; list.append(empty); return;
  }
  skills.sort((a,b) => a.name.localeCompare(b.name, 'vi'));
  for (const skill of skills) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'avp-skill-item' + (skill.id === selectedId ? ' is-selected' : '');
    const name = document.createElement('strong'); name.textContent = skill.name;
    const desc = document.createElement('span'); desc.textContent = skill.description;
    const state = document.createElement('small'); state.textContent = skill.enabled ? 'ĐANG BẬT' : 'ĐANG TẮT';
    button.append(name, desc, state); button.addEventListener('click', () => selectSkill(skill.id)); list.append(button);
  }
}
function selectSkill(id) {
  selectedId = id;
  const skill = skills.find(item => item.id === id);
  renderList(); detail.replaceChildren();
  if (!skill) return;
  const head = document.createElement('div'); head.className = 'avp-detail-head';
  const title = document.createElement('h3'); title.textContent = skill.name;
  const desc = document.createElement('p'); desc.className = 'avp-muted'; desc.textContent = skill.description;
  const actions = document.createElement('div'); actions.className = 'avp-detail-actions';
  const toggle = document.createElement('button'); toggle.className = 'avp-action-button'; toggle.type = 'button'; toggle.textContent = skill.enabled ? 'Tắt Skill' : 'Bật Skill';
  toggle.addEventListener('click', async () => { skill.enabled = !skill.enabled; await saveSkill(skill); await refresh(); selectSkill(id); setStatus(skill.enabled ? 'Đã bật Skill trong thư viện cục bộ.' : 'Đã tắt Skill.'); });
  const remove = document.createElement('button'); remove.className = 'avp-action-button is-danger'; remove.type = 'button'; remove.textContent = 'Xóa Skill';
  remove.addEventListener('click', async () => { if (!confirm(`Xóa Skill "${skill.name}" khỏi trình duyệt này?`)) return; await removeSkill(id); selectedId = null; await refresh(); setStatus('Đã xóa Skill khỏi thư viện cục bộ.'); });
  actions.append(toggle, remove); head.append(title, desc, actions);
  const meta = document.createElement('div'); meta.className = 'avp-skill-meta'; meta.textContent = `Nguồn: ${skill.source} · ${skill.assets?.length || 0} tài nguyên đính kèm · ${new Date(skill.updatedAt).toLocaleString('vi-VN')}`;
  const previewTitle = document.createElement('h4'); previewTitle.textContent = 'Nội dung SKILL.md';
  const preview = document.createElement('pre'); preview.className = 'avp-skill-preview'; preview.textContent = skill.content;
  detail.append(head, meta, previewTitle, preview);
}
async function refresh() {
  skills = await getAllSkills();
  if (selectedId && !skills.some(skill => skill.id === selectedId)) selectedId = null;
  renderList();
  if (selectedId) selectSkill(selectedId);
}
async function importFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  const groups = new Map();
  for (const file of files) {
    const path = file.webkitRelativePath || file.name;
    const parts = path.split('/');
    const key = file.webkitRelativePath ? parts.slice(0, -1).join('/') || 'root' : 'single';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ file, path });
  }
  let imported = 0;
  for (const [groupName, entries] of groups) {
    const skillEntry = entries.find(entry => entry.file.name.toLowerCase() === 'skill.md') ||
      (entries.length === 1 && /\\.(md|txt)$/i.test(entries[0].file.name) ? entries[0] : null);
    if (!skillEntry) continue;
    const content = await skillEntry.file.text();
    const fallback = groupName === 'single' ? skillEntry.file.name.replace(/\\.(md|txt)$/i, '') : groupName.split('/').pop();
    const meta = parseSkill(content, fallback);
    const assets = [];
    for (const entry of entries) {
      if (entry === skillEntry) continue;
      assets.push({ path: entry.path, type: entry.file.type || 'application/octet-stream', blob: entry.file });
    }
    const skill = { id: crypto.randomUUID(), name: meta.name, description: meta.description, content, assets, enabled: true, source: skillEntry.file.webkitRelativePath ? groupName : skillEntry.file.name, updatedAt: Date.now() };
    await saveSkill(skill); imported++;
  }
  await refresh();
  setStatus(imported ? `Đã nạp ${imported} Skill vào bộ nhớ cục bộ của trình duyệt.` : 'Không tìm thấy SKILL.md hoặc file Markdown hợp lệ trong lựa chọn.');
}
$('.avp-skill-launch', root).addEventListener('click', () => { dialog.hidden = false; refresh().catch(error => setStatus(error.message)); });
root.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => { dialog.hidden = true; }));
$('#avp-skill-files', root).addEventListener('change', event => importFiles(event.target.files).catch(error => setStatus('Lỗi nạp Skill: ' + error.message)).finally(() => { event.target.value = ''; }));
$('#avp-skill-folder', root).addEventListener('change', event => importFiles(event.target.files).catch(error => setStatus('Lỗi nạp thư mục: ' + error.message)).finally(() => { event.target.value = ''; }));
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !dialog.hidden) dialog.hidden = true; });
