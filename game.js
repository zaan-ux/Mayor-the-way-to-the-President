const SAVE_KEY = "mayor_save_v1";

let state = {
  week: 1,
  budget: 100,
  rating: 60,
  roads: 50,
  education: 50,
  medicine: 50,
  safety: 50,
  lastEventIndex: -1
};

// ---------- Сохранение ----------
function save()   { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
function load() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) { try { state = JSON.parse(raw); } catch (e) {} }
}
function resetGame() {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}

// ---------- Отрисовка ----------
function clamp(v, min = 0, max = 100) { return Math.max(min, Math.min(max, v)); }

function renderStats() {
  const box = document.getElementById("stats");
  box.innerHTML = "";
  for (const key in INDICATORS) {
    const def = INDICATORS[key];
    const value = state[key];
    const cell = document.createElement("div");
    cell.className = "stat";
    if (def.isMoney) {
      cell.innerHTML = `<div class="label">${def.name}</div><div class="money">${value} млн ₽</div>`;
    } else {
      const width = Math.round(value);
      cell.innerHTML = `
        <div class="label">${def.name}: ${width}</div>
        <div class="bar"><div style="width:${width}%; background:${def.color}"></div></div>`;
    }
    box.appendChild(cell);
  }
  document.getElementById("week").textContent = `Неделя ${state.week}`;
}

function renderEvent() {
  // выбираем случайное событие, не то же самое, что в прошлый раз
  let index;
  do { index = Math.floor(Math.random() * EVENTS.length); } while (index === state.lastEventIndex);
  state.lastEventIndex = index;

  const ev = EVENTS[index];
  document.getElementById("event-title").textContent = ev.title;
  document.getElementById("event-text").textContent = ev.text;

  const box = document.getElementById("event-options");
  box.innerHTML = "";
  ev.options.forEach(opt => {
    const btn = document.createElement("button");
    const effects = Object.entries(opt.effects)
      .map(([k, v]) => `${INDICATORS[k].name} ${v > 0 ? "+" : ""}${v}`)
      .join(", ");
    btn.textContent = `${opt.text}  (${effects})`;
    btn.onclick = () => chooseOption(opt.effects);
    box.appendChild(btn);
  });
}

function log(message) {
  const logBox = document.getElementById("log");
  const line = document.createElement("div");
  line.textContent = `Неделя ${state.week}: ${message}`;
  logBox.appendChild(line);
  while (logBox.children.length > 10) logBox.removeChild(logBox.firstChild);
}

// ---------- Игровой цикл ----------
function chooseOption(effects) {
  for (const key in effects) {
    state[key] = clamp(state[key] + effects[key]);
  }
  log("Решение принято.");
  save();

  // небольшой дрейф рейтинга: среднее по городским показателям
  const avg = (state.roads + state.education + state.medicine + state.safety) / 4;
  state.rating = clamp(state.rating + (avg - 50) * 0.05);

  state.week += 1;
  save();

  if (state.week % ELECTION_EVERY === 0) { checkElection(); }
  else { nextTurn(); }
}

function checkElection() {
  const won = state.rating >= ELECTION_THRESHOLD;
  showOverlay(
    won
      ? `Выборы пройдены! Рейтинг ${Math.round(state.rating)}%. Народ вам доверяет. Следующий срок — новые вызовы.`
      : `Вы проиграли выборы. Рейтинг ${Math.round(state.rating)}% — этого мало. Народ выбрал другого.`,
    won
  );
}

function nextTurn() {
  renderStats();
  renderEvent();
  window.scrollTo(0, 0);
}

// ---------- Оверлей (итоги выборов) ----------
function showOverlay(text, isWin) {
  const overlay = document.createElement("div");
  overlay.id = "overlay";
  overlay.classList.add("show");
  overlay.innerHTML = `
    <div class="box">
      <h2>${isWin ? "Переизбран!" : "Поражение"}</h2>
      <p style="margin-top:8px; color:#bcc4d0">${text}</p>
      <button id="overlay-btn">${isWin ? "Продолжить" : "Начать заново"}</button>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById("overlay-btn").onclick = () => {
    overlay.remove();
    isWin ? nextTurn() : resetGame();
  };
}

// ---------- Старт ----------
load();
if (state.week === 1) log("Вы избраны мэром Зеленогорска. Удачи!");
nextTurn();
