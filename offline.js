import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';

const MODEL = 'onnx-community/Qwen2.5-0.5B-Instruct';
let generator = null;
let loading = false;
let localMode = false;

env.allowLocalModels = false;
env.useBrowserCache = true;

const style = document.createElement('style');
style.textContent = `
  #nexusOfflinePanel{position:fixed;z-index:9999;right:16px;top:76px;width:min(360px,calc(100vw - 32px));padding:16px;background:#101827;border:1px solid #718bff55;border-radius:16px;box-shadow:0 18px 60px #0009;color:#eef4ff;display:none;font:13px 'DM Sans',sans-serif}
  #nexusOfflinePanel.open{display:block}
  #nexusOfflinePanel h3{margin:0 0 8px;font:600 16px 'Space Grotesk',sans-serif}
  #nexusOfflinePanel p{color:#9aa9c0;line-height:1.5;margin:7px 0 12px}
  #nexusOfflinePanel button{border:0;border-radius:9px;padding:10px 12px;font-weight:700;background:linear-gradient(135deg,#8da5ff,#53cbdc);color:#07101b}
  #nexusOfflinePanel button:disabled{opacity:.5}
  #nexusOfflineProgress{height:6px;border-radius:8px;background:#26344b;overflow:hidden;margin:12px 0}
  #nexusOfflineProgress>i{display:block;height:100%;width:0;background:#67dce7;transition:width .2s}
  #nexusOfflineStatus{font-size:11px;color:#aab8cf;white-space:pre-wrap}
  #nexusOfflineMode{display:flex;align-items:center;gap:8px;margin-top:12px;color:#dce6f8}
  #nexusOfflineMode input{accent-color:#7e99ff}
  #nexusOfflineClose{float:right;background:#202c40!important;color:#dce6f8!important;padding:5px 9px!important}
`;
document.head.append(style);

const toggle = document.createElement('button');
toggle.className = 'icon-btn';
toggle.type = 'button';
toggle.textContent = 'Offline AI';
toggle.title = 'Локальная языковая модель';
document.querySelector('.top-actions')?.append(toggle);

const panel = document.createElement('section');
panel.id = 'nexusOfflinePanel';
panel.innerHTML = `
  <button id="nexusOfflineClose" type="button" aria-label="Закрыть">✕</button>
  <h3>NEXUS Offline</h3>
  <p>Qwen 2.5 0.5B Instruct — экспериментальная локальная модель. Для первой загрузки нужен интернет; размер выбранных весов около 483 МБ. После загрузки браузер попробует сохранить файлы в кэше.</p>
  <button id="nexusOfflineLoad" type="button">Загрузить модель</button>
  <div id="nexusOfflineProgress"><i></i></div>
  <div id="nexusOfflineStatus" role="status">Модель ещё не загружена. Ничего не скачивается, пока ты не нажмёшь кнопку.</div>
  <label id="nexusOfflineMode"><input id="nexusOfflineEnabled" type="checkbox" disabled> Использовать локальную модель для ответов</label>
`;
document.body.append(panel);

const status = panel.querySelector('#nexusOfflineStatus');
const loadButton = panel.querySelector('#nexusOfflineLoad');
const progressBar = panel.querySelector('#nexusOfflineProgress i');
const modeCheckbox = panel.querySelector('#nexusOfflineEnabled');

toggle.addEventListener('click', () => panel.classList.toggle('open'));
panel.querySelector('#nexusOfflineClose').addEventListener('click', () => panel.classList.remove('open'));

function setProgress(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    progressBar.style.width = Math.max(0, Math.min(100, value)) + '%';
  }
}

function updateProgress(info) {
  if (!info || typeof info !== 'object') return;
  if (typeof info.progress === 'number') {
    setProgress(info.progress);
    status.textContent = 'Загрузка файлов модели: ' + Math.round(info.progress) + '%';
  } else if (info.status === 'ready') {
    setProgress(100);
    status.textContent = 'Файлы модели подготовлены. Инициализируем вычисления…';
  } else if (info.file) {
    status.textContent = 'Загрузка: ' + info.file;
  } else if (info.status) {
    status.textContent = String(info.status);
  }
}

async function loadModel() {
  if (generator || loading) return;
  if (!('gpu' in navigator)) {
    status.textContent = 'WebGPU не обнаружен. На этом устройстве браузерный запуск пока не подтверждён.';
    return;
  }
  loading = true;
  loadButton.disabled = true;
  loadButton.textContent = 'Загружаем…';
  status.textContent = 'Подключаем движок и проверяем WebGPU. Загрузка может занять время.';
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) throw new Error('Графический адаптер недоступен.');
    generator = await pipeline('text-generation', MODEL, {
      device: 'webgpu',
      dtype: 'q4f16',
      progress_callback: updateProgress
    });
    status.textContent = 'Модель загружена и готова. Отметь переключатель, чтобы использовать её в чате.';
    modeCheckbox.disabled = false;
    loadButton.textContent = 'Модель загружена';
  } catch (error) {
    generator = null;
    status.textContent = 'Не удалось запустить модель: ' + (error?.message || String(error)) +
      '\\nМожно попробовать позже. Возможно, браузеру не хватает памяти или нужной поддержки WebGPU.';
    loadButton.disabled = false;
    loadButton.textContent = 'Повторить загрузку';
  } finally {
    loading = false;
  }
}
loadButton.addEventListener('click', loadModel);

modeCheckbox.addEventListener('change', () => {
  localMode = modeCheckbox.checked && Boolean(generator);
  const network = document.getElementById('networkStatus');
  if (network) network.textContent = localMode ? 'Offline AI · локальная модель' : (navigator.onLine ? 'Cloud AI · требуется доступ' : 'Offline · история доступна');
});

function addLocalAssistantMessage(text) {
  const messages = document.getElementById('messages');
  const row = document.createElement('div');
  row.className = 'message assistant';
  const avatar = document.createElement('div');
  avatar.className = 'mini-avatar';
  avatar.textContent = 'N';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  row.append(avatar, bubble);
  messages.append(row);
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  try {
    const saved = JSON.parse(localStorage.getItem('nexus-ai-conversation-v1') || '[]');
    saved.push({ role: 'assistant', content: text });
    localStorage.setItem('nexus-ai-conversation-v1', JSON.stringify(saved.slice(-60)));
  } catch {}
}

async function answerLocally(userText) {
  const send = document.getElementById('send');
  const input = document.getElementById('prompt');
  const messagesEl = document.getElementById('messages');
  const welcome = document.getElementById('welcome');
  const suggestions = document.getElementById('suggestions');
  if (!generator || send.disabled) return;
  welcome.style.display = 'none';
  suggestions.style.display = 'none';
  const userRow = document.createElement('div');
  userRow.className = 'message user';
  const userAvatar = document.createElement('div');
  userAvatar.className = 'mini-avatar';
  userAvatar.textContent = 'Я';
  const userBubble = document.createElement('div');
  userBubble.className = 'bubble';
  userBubble.textContent = userText;
  userRow.append(userAvatar, userBubble);
  messagesEl.append(userRow);
  try {
    const saved = JSON.parse(localStorage.getItem('nexus-ai-conversation-v1') || '[]');
    saved.push({ role: 'user', content: userText });
    localStorage.setItem('nexus-ai-conversation-v1', JSON.stringify(saved.slice(-60)));
  } catch {}
  input.value = '';
  input.style.height = 'auto';
  const pending = document.createElement('div');
  pending.className = 'message assistant';
  pending.innerHTML = '<div class="mini-avatar">N</div><div class="bubble">NEXUS Offline думает…</div>';
  messagesEl.append(pending);
  send.disabled = true;
  try {
    const saved = JSON.parse(localStorage.getItem('nexus-ai-conversation-v1') || '[]');
    const history = saved.slice(-9).map(item => ({ role: item.role, content: item.content }));
    const result = await generator(history, {
      max_new_tokens: 160,
      do_sample: true,
      temperature: 0.7,
      repetition_penalty: 1.08
    });
    const output = result?.[0]?.generated_text;
    let answer = '';
    if (Array.isArray(output)) answer = output.filter(x => x.role === 'assistant').at(-1)?.content || '';
    else if (typeof output === 'string') answer = output;
    if (!answer.trim()) throw new Error('Модель вернула пустой ответ.');
    pending.querySelector('.bubble').textContent = answer.trim();
    try {
      const current = JSON.parse(localStorage.getItem('nexus-ai-conversation-v1') || '[]');
      current.push({ role: 'assistant', content: answer.trim() });
      localStorage.setItem('nexus-ai-conversation-v1', JSON.stringify(current.slice(-60)));
    } catch {}
  } catch (error) {
    pending.querySelector('.bubble').textContent = 'Локальная генерация не удалась: ' + (error?.message || String(error));
  } finally {
    send.disabled = false;
    pending.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

const form = document.getElementById('chatForm');
form?.addEventListener('submit', event => {
  if (!localMode) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const text = document.getElementById('prompt')?.value?.trim();
  if (text) answerLocally(text);
}, true);

