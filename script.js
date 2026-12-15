const DIFFICULTIES = {
  easy: {
    label: "Лёгкий",
    goal: 8,
    duration: 16,
    spawnMs: 1050,
    size: 56,
    rarityClass: "",
    prizes: [
      { badge: "☕ Уютный приз", title: "Купон на тёплый кофе с другом", perk: "Обычный приз • Лёгкий уровень" },
      { badge: "🌿 Спокойный темп", title: "Значок «Любитель прогулок»", perk: "Обычный приз • Лёгкий уровень" },
      { badge: "🍀 Первая удача", title: "Счастливый клевер на неделю", perk: "Обычный приз • Лёгкий уровень" }
    ]
  },
  medium: {
    label: "Средний",
    goal: 12,
    duration: 14,
    spawnMs: 780,
    size: 48,
    rarityClass: "rare",
    prizes: [
      { badge: "⚡ Редкий приз", title: "Билет «Душа компании»", perk: "Редкий приз • Средний уровень" },
      { badge: "🎬 Кино-бонус", title: "Значок «Главный по вечерам»", perk: "Редкий приз • Средний уровень" },
      { badge: "🧭 Навигатор встреч", title: "Компас лучших планов", perk: "Редкий приз • Средний уровень" }
    ]
  },
  hard: {
    label: "Сложный",
    goal: 16,
    duration: 12,
    spawnMs: 560,
    size: 40,
    rarityClass: "legendary",
    prizes: [
      { badge: "👑 Легендарный приз", title: "Корона Мастера Времени", perk: "Легендарный приз • Сложный уровень" },
      { badge: "💎 Алмазный трофей", title: "Кристалл Супер-Дружбы", perk: "Легендарный приз • Сложный уровень" },
      { badge: "🚀 Молния удачи", title: "Гипер-заряд вдохновения", perk: "Легендарный приз • Сложный уровень" }
    ]
  }
};

const WISHES_BY_DIFF = {
  easy: [
    "Пусть день пройдёт легко, спокойно и принесёт хотя бы один повод искренне улыбнуться!",
    "Желаю уютного вечера, вкусного чая и приятных новостей от тех, кто тебе дорог."
  ],
  medium: [
    "Пусть все задуманные встречи сложатся идеально, а каждый момент принесёт заряд энергии!",
    "Желаю крутых идей, ярких эмоций и людей рядом, с которыми хочется творить чудеса."
  ],
  hard: [
    "Невероятная реакция! Пусть удача идёт за тобой по пятам, а мечты сбываются быстрее планов!",
    "Легендарный результат! Желаю больших побед, верных друзей и по-настоящему счастливых дней!"
  ]
};

const ALL_WISHES = [...WISHES_BY_DIFF.easy, ...WISHES_BY_DIFF.medium, ...WISHES_BY_DIFF.hard];

let currentDiff = "easy";
const unlockedPrizes = [];
const plans = [];
const freeSlots = new Set();
let weekOffset = 0;

let score = 0;
let timeLeft = DIFFICULTIES.easy.duration;
let gameRunning = false;
let timerId = null;
let spawnId = null;

const arena = document.getElementById("gameArena");
const overlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayDesc = document.getElementById("overlayDesc");
const scoreVal = document.getElementById("scoreVal");
const goalVal = document.getElementById("goalVal");
const diffHudVal = document.getElementById("diffHudVal");
const timeVal = document.getElementById("timeVal");

function setDifficulty(diffKey) {
  if (gameRunning) return;
  currentDiff = diffKey;
  const cfg = DIFFICULTIES[diffKey];

  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.diff === diffKey);
  });

  document.getElementById("gameHeading").textContent = `Поймай ${cfg.goal} звёзд за ${cfg.duration} секунд`;
  document.getElementById("gameSub").textContent = `Режим «${cfg.label}»: нужно набрать ${cfg.goal} очков до конца таймера.`;
  goalVal.textContent = String(cfg.goal);
  diffHudVal.textContent = cfg.label;
  timeVal.textContent = String(cfg.duration);
  scoreVal.textContent = "0";
  overlayTitle.textContent = `Режим: ${cfg.label}`;
  overlayDesc.textContent = `Цель: ${cfg.goal} звёзд за ${cfg.duration} сек. Нажми «Играть», чтобы начать!`;
}

document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => setDifficulty(btn.dataset.diff));
});

function clearTargets() {
  arena.querySelectorAll(".spark-target").forEach((el) => el.remove());
}

function spawnTarget() {
  if (!gameRunning) return;
  clearTargets();

  const cfg = DIFFICULTIES[currentDiff];
  const target = document.createElement("button");
  target.type = "button";
  target.className = "spark-target";
  target.style.width = `${cfg.size}px`;
  target.style.height = `${cfg.size}px`;
  target.style.fontSize = `${Math.round(cfg.size * 0.44)}px`;
  target.textContent = ["⭐", "✨", "💫", "🌟"][Math.floor(Math.random() * 4)];

  const pad = 16;
  const topSafe = 48;
  const maxX = Math.max(pad + 10, arena.clientWidth - cfg.size - pad);
  const maxY = Math.max(topSafe + 10, arena.clientHeight - cfg.size - pad);

  target.style.left = `${Math.floor(Math.random() * (maxX - pad) + pad)}px`;
  target.style.top = `${Math.floor(Math.random() * (maxY - topSafe) + topSafe)}px`;

  target.addEventListener("click", () => {
    if (!gameRunning) return;
    score += 1;
    scoreVal.textContent = String(score);
    target.remove();

    if (score >= cfg.goal) {
      finishGame(true);
    } else {
      spawnTarget();
    }
  });

  arena.appendChild(target);
}

function startGame() {
  const cfg = DIFFICULTIES[currentDiff];
  clearInterval(timerId);
  clearInterval(spawnId);
  clearTargets();

  score = 0;
  timeLeft = cfg.duration;
  gameRunning = true;

  scoreVal.textContent = "0";
  goalVal.textContent = String(cfg.goal);
  timeVal.textContent = String(timeLeft);
  overlay.classList.add("hidden");

  spawnTarget();
  spawnId = setInterval(spawnTarget, cfg.spawnMs);

  timerId = setInterval(() => {
    timeLeft -= 1;
    timeVal.textContent = String(timeLeft);
    if (timeLeft <= 0) {
      finishGame(score >= cfg.goal);
    }
  }, 1000);
}

function finishGame(won) {
  const cfg = DIFFICULTIES[currentDiff];
  gameRunning = false;
  clearInterval(timerId);
  clearInterval(spawnId);
  clearTargets();
  overlay.classList.remove("hidden");

  if (won) {
    const pool = cfg.prizes;
    const prize = pool[Math.floor(Math.random() * pool.length)];
    const wishPool = WISHES_BY_DIFF[currentDiff];
    const wish = wishPool[Math.floor(Math.random() * wishPool.length)];

    const exists = unlockedPrizes.some((item) => item.title === prize.title);
    if (!exists) {
      unlockedPrizes.push({ ...prize, rarityClass: cfg.rarityClass });
      renderPrizes();
    }

    document.getElementById("rewardBadge").textContent = `🎉 Победа! ${prize.badge}`;
    document.getElementById("rewardTitle").textContent = prize.title;
    document.getElementById("rewardPerk").textContent = prize.perk;
    document.getElementById("rewardWish").textContent = `💌 Пожелание: ${wish}`;

    overlayTitle.textContent = `Победа на уровне «${cfg.label}»! 🏆`;
    overlayDesc.textContent = `Открыт приз «${prize.title}» — смотри карточку награды справа!`;
  } else {
    overlayTitle.textContent = `Собрано ${score} из ${cfg.goal}`;
    overlayDesc.textContent = `В режиме «${cfg.label}» нужно поймать ${cfg.goal} звёзд за ${cfg.duration} сек. Попробуй ещё!`;
  }
}

function renderPrizes() {
  document.getElementById("prizesCount").textContent = String(unlockedPrizes.length);
  document.getElementById("rankLabel").textContent =
    unlockedPrizes.length > 0 ? `Трофеев: ${unlockedPrizes.length} 🏆` : "Новичок встреч";

  const shelf = document.getElementById("prizesShelf");
  shelf.innerHTML = "";
  unlockedPrizes.forEach((item) => {
    const chip = document.createElement("span");
    chip.className = `prize-chip ${item.rarityClass || ""}`.trim();
    chip.textContent = `${item.badge} • ${item.title}`;
    shelf.appendChild(chip);
  });
}

document.getElementById("startGameBtn").addEventListener("click", startGame);
document.getElementById("overlayStartBtn").addEventListener("click", startGame);

function showRandomWish() {
  const wish = ALL_WISHES[Math.floor(Math.random() * ALL_WISHES.length)];
  document.getElementById("rewardBadge").textContent = "💌 Тёплое пожелание";
  document.getElementById("rewardTitle").textContent = "Для отличного настроения";
  document.getElementById("rewardPerk").textContent = "";
  document.getElementById("rewardWish").textContent = wish;
}

document.getElementById("newWishBtn").addEventListener("click", showRandomWish);
document.getElementById("greetBtn").addEventListener("click", () => {
  showRandomWish();
  document.getElementById("minigame").scrollIntoView({ behavior: "smooth" });
});

const plansContainer = document.getElementById("plansContainer");
const emptyPlans = document.getElementById("emptyPlans");
const plansCount = document.getElementById("plansCount");
const planModal = document.getElementById("planModal");
const planForm = document.getElementById("planForm");

function openPlanModal() {
  planForm.reset();
  planModal.showModal();
}

function renderPlans() {
  plansCount.textContent = String(plans.length);
  plansContainer.innerHTML = "";

  if (plans.length === 0) {
    plansContainer.appendChild(emptyPlans);
    return;
  }

  plans.forEach((plan, index) => {
    const card = document.createElement("div");
    card.className = "plan-card";
    card.innerHTML = `
      <div class="plan-top">
        <span class="prize-chip">${plan.category}</span>
        <button type="button" class="del-plan" title="Удалить">✕</button>
      </div>
      <div class="plan-card-title">${escapeHtml(plan.title)}</div>
      <div class="plan-card-meta">🕒 ${escapeHtml(plan.time)}</div>
      ${plan.friends ? `<div class="plan-card-meta">👥 ${escapeHtml(plan.friends)}</div>` : ""}
    `;
    card.querySelector(".del-plan").addEventListener("click", () => {
      plans.splice(index, 1);
      renderPlans();
    });
    plansContainer.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

document.getElementById("openPlanBtn").addEventListener("click", openPlanModal);
document.getElementById("addPlanTopBtn").addEventListener("click", openPlanModal);
document.getElementById("emptyCreateBtn").addEventListener("click", openPlanModal);
document.getElementById("cancelPlanBtn").addEventListener("click", () => planModal.close());

planForm.addEventListener("submit", (e) => {
  e.preventDefault();
  plans.unshift({
    title: document.getElementById("planTitle").value.trim(),
    category: document.getElementById("planCategory").value,
    time: document.getElementById("planTime").value.trim(),
    friends: document.getElementById("planFriends").value.trim()
  });
  renderPlans();
  planModal.close();
});

document.getElementById("scrollGameBtn").addEventListener("click", () => {
  document.getElementById("minigame").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("scrollScheduleBtn").addEventListener("click", () => {
  document.getElementById("availability").scrollIntoView({ behavior: "smooth" });
});

const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const slots = ["10:00", "13:00", "16:00", "19:00", "21:00"];
const scheduleTable = document.getElementById("scheduleTable");
const weekLabel = document.getElementById("weekLabel");

function renderSchedule() {
  weekLabel.textContent =
    weekOffset === 0 ? "Эта неделя" : weekOffset > 0 ? `Через ${weekOffset} нед.` : `${Math.abs(weekOffset)} нед. назад`;

  let html = "<thead><tr><th>Время</th>" + days.map((d) => `<th>${d}</th>`).join("") + "</tr></thead><tbody>";

  slots.forEach((time) => {
    html += `<tr><td class="slot-time">${time}</td>`;
    days.forEach((_, dayIdx) => {
      const key = `${weekOffset}:${dayIdx}:${time}`;
      const isFree = freeSlots.has(key);
      html += `<td><button type="button" class="slot-btn ${isFree ? "is-free" : ""}" data-key="${key}">${
        isFree ? "Свободен" : "Не отмечено"
      }</button></td>`;
    });
    html += "</tr>";
  });

  html += "</tbody>";
  scheduleTable.innerHTML = html;

  scheduleTable.querySelectorAll(".slot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.key;
      freeSlots.has(key) ? freeSlots.delete(key) : freeSlots.add(key);
      renderSchedule();
    });
  });
}

document.getElementById("prevWeekBtn").addEventListener("click", () => {
  weekOffset -= 1;
  renderSchedule();
});
document.getElementById("nextWeekBtn").addEventListener("click", () => {
  weekOffset += 1;
  renderSchedule();
});

setDifficulty("easy");
renderPlans();
renderSchedule();




