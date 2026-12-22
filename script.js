(() => {
  'use strict';

  // --- INGREDIENTS CATALOG ---
  const INGREDIENTS = [
    { id: 'bun', name: 'Brioche Bun', icon: '🍞' },
    { id: 'patty', name: 'Beef Patty', icon: '🥩' },
    { id: 'cheese', name: 'Cheddar', icon: '🧀' },
    { id: 'lettuce', name: 'Lettuce', icon: '🥬' },
    { id: 'tomato', name: 'Tomato', icon: '🍅' },
    { id: 'dough', name: 'Pizza Dough', icon: '🫓' },
    { id: 'sauce', name: 'Marinara', icon: '🥫' },
    { id: 'pepperoni', name: 'Pepperoni', icon: '🍕' },
    { id: 'bacon', name: 'Crispy Bacon', icon: '🥓' },
    { id: 'egg', name: 'Fried Egg', icon: '🍳' },
    { id: 'avocado', name: 'Avocado', icon: '🥑' },
    { id: 'chicken', name: 'Grilled Chicken', icon: '🍗' }
  ];

  // --- RECIPES ---
  const RECIPES = [
    {
      id: 'classic-burger',
      name: 'Classic Burger',
      icon: '🍔',
      points: 100,
      coins: 10,
      minLevel: 1,
      steps: ['bun', 'patty', 'cheese', 'lettuce']
    },
    {
      id: 'margherita-pizza',
      name: 'Margherita Pizza',
      icon: '🍕',
      points: 110,
      coins: 12,
      minLevel: 1,
      steps: ['dough', 'sauce', 'cheese', 'tomato']
    },
    {
      id: 'blt-sandwich',
      name: 'BLT Club Sandwich',
      icon: '🥪',
      points: 100,
      coins: 10,
      minLevel: 1,
      steps: ['bun', 'bacon', 'lettuce', 'tomato']
    },
    {
      id: 'pepperoni-pizza',
      name: 'Pepperoni Feast',
      icon: '🍕',
      points: 130,
      coins: 15,
      minLevel: 1,
      steps: ['dough', 'sauce', 'cheese', 'pepperoni']
    },
    {
      id: 'sunrise-burger',
      name: 'Sunrise Egg Burger',
      icon: '🍳',
      points: 150,
      coins: 18,
      minLevel: 2,
      steps: ['bun', 'patty', 'cheese', 'bacon', 'egg']
    },
    {
      id: 'avo-chicken-club',
      name: 'Avocado Chicken Melt',
      icon: '🥑',
      points: 160,
      coins: 20,
      minLevel: 2,
      steps: ['bun', 'chicken', 'cheese', 'avocado', 'lettuce']
    },
    {
      id: 'supreme-pizza',
      name: 'Chef Supreme Pizza',
      icon: '🍕',
      points: 190,
      coins: 24,
      minLevel: 3,
      steps: ['dough', 'sauce', 'cheese', 'pepperoni', 'bacon', 'tomato']
    },
    {
      id: 'double-stack',
      name: 'The Last Order Burger',
      icon: '🍔',
      points: 220,
      coins: 28,
      minLevel: 3,
      steps: ['bun', 'patty', 'cheese', 'patty', 'bacon', 'lettuce']
    }
  ];

  const CUSTOMERS = [
    { name: 'Elena', avatar: '👩🏽', mood: 'Excited for dinner' },
    { name: 'Marcus', avatar: '👨🏾', mood: 'In a hurry!' },
    { name: 'Sofia', avatar: '👩🏼', mood: 'Foodie critic' },
    { name: 'Kenji', avatar: '👨🏻', mood: 'Starving!' },
    { name: 'Aria', avatar: '👩🏾', mood: 'Loves fresh food' },
    { name: 'Lucas', avatar: '🧔🏻', mood: 'Regular guest' }
  ];

  const DIFFICULTY_CONFIG = {
    easy: { baseTime: 28, minTime: 14, timeDecay: 0.8, multiplier: 1.0, lives: 4 },
    normal: { baseTime: 22, minTime: 10, timeDecay: 1.1, multiplier: 1.25, lives: 3 },
    hard: { baseTime: 16, minTime: 8, timeDecay: 1.3, multiplier: 1.6, lives: 3 }
  };

  const STORAGE_KEYS = {
    BEST_SCORE: 'chefsRush_bestScore',
    TOTAL_COINS: 'chefsRush_totalCoins'
  };

  // --- AUDIO SYNTHESIZER (Web Audio API) ---
  class SoundFX {
    constructor() {
      this.muted = false;
      this.ctx = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + delay;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    }

    click() {
      this.playTone(520, 0.07, 'triangle', 0.1);
    }

    success() {
      this.playTone(523.25, 0.12, 'sine', 0.14, 0);
      this.playTone(659.25, 0.12, 'sine', 0.14, 0.09);
      this.playTone(783.99, 0.2, 'sine', 0.16, 0.18);
    }

    error() {
      this.playTone(220, 0.16, 'sawtooth', 0.1, 0);
      this.playTone(165, 0.22, 'sawtooth', 0.1, 0.12);
    }

    levelUp() {
      this.playTone(440, 0.1, 'triangle', 0.12, 0);
      this.playTone(554.37, 0.1, 'triangle', 0.12, 0.08);
      this.playTone(659.25, 0.1, 'triangle', 0.12, 0.16);
      this.playTone(880, 0.25, 'triangle', 0.15, 0.24);
    }

    gameOver() {
      this.playTone(392, 0.2, 'sine', 0.12, 0);
      this.playTone(349.23, 0.2, 'sine', 0.12, 0.18);
      this.playTone(293.66, 0.35, 'sine', 0.14, 0.36);
    }

    cook() {
      this.playTone(320, 0.08, 'triangle', 0.08, 0);
      this.playTone(400, 0.08, 'triangle', 0.08, 0.12);
      this.playTone(480, 0.1, 'triangle', 0.08, 0.24);
    }
  }

  const sfx = new SoundFX();

  // --- GAME STATE ---
  const state = {
    difficulty: 'normal',
    score: 0,
    coins: 0,
    level: 1,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    ordersCompleted: 0,
    bestScore: Number(localStorage.getItem(STORAGE_KEYS.BEST_SCORE)) || 0,
    totalCoins: Number(localStorage.getItem(STORAGE_KEYS.TOTAL_COINS)) || 0,
    currentOrder: null,
    currentCustomer: null,
    tray: [],
    timeLeft: 0,
    maxTime: 20,
    timerId: null,
    cookTimerId: null,
    isCooking: false,
    isPaused: false,
    isPlaying: false
  };

  // --- DOM ELEMENTS ---
  const screens = {
    welcome: document.getElementById('welcome-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen')
  };

  const els = {
    welcomeBestScore: document.getElementById('welcome-best-score'),
    welcomeTotalCoins: document.getElementById('welcome-total-coins'),
    diffBtns: document.querySelectorAll('.diff-btn'),
    playBtn: document.getElementById('play-btn'),
    welcomeMuteBtn: document.getElementById('welcome-mute-btn'),

    hudScore: document.getElementById('hud-score'),
    hudCoins: document.getElementById('hud-coins'),
    hudLevel: document.getElementById('hud-level'),
    hudBest: document.getElementById('hud-best'),
    hudLives: document.getElementById('hud-lives'),
    comboBadge: document.getElementById('combo-badge'),
    comboText: document.getElementById('combo-text'),
    gameMuteBtn: document.getElementById('game-mute-btn'),
    pauseBtn: document.getElementById('pause-btn'),

    customerCard: document.getElementById('customer-card'),
    customerAvatar: document.getElementById('customer-avatar'),
    customerName: document.getElementById('customer-name'),
    customerMood: document.getElementById('customer-mood'),
    timerSeconds: document.getElementById('timer-seconds'),
    timerBar: document.getElementById('timer-bar'),
    dishIcon: document.getElementById('dish-icon'),
    dishName: document.getElementById('dish-name'),
    dishPoints: document.getElementById('dish-points'),
    recipeSequence: document.getElementById('recipe-sequence'),

    prepTray: document.getElementById('prep-tray'),
    prepProgress: document.getElementById('prep-progress'),
    cookingStation: document.getElementById('cooking-station'),
    cookingBar: document.getElementById('cooking-bar'),
    feedbackToast: document.getElementById('feedback-toast'),
    undoBtn: document.getElementById('undo-btn'),
    clearBtn: document.getElementById('clear-btn'),
    serveBtn: document.getElementById('serve-btn'),
    ingredientsGrid: document.getElementById('ingredients-grid'),

    pauseModal: document.getElementById('pause-modal'),
    resumeBtn: document.getElementById('resume-btn'),
    restartFromPauseBtn: document.getElementById('restart-from-pause-btn'),
    quitBtn: document.getElementById('quit-btn'),

    newRecordBadge: document.getElementById('new-record-badge'),
    goScore: document.getElementById('go-score'),
    goCoins: document.getElementById('go-coins'),
    goOrders: document.getElementById('go-orders'),
    goStreak: document.getElementById('go-streak'),
    playAgainBtn: document.getElementById('play-again-btn'),
    goMenuBtn: document.getElementById('go-menu-btn')
  };

  // --- HELPERS ---
  function getIngredient(id) {
    return INGREDIENTS.find((item) => item.id === id);
  }

  function showScreen(name) {
    Object.values(screens).forEach((scr) => scr.classList.remove('active'));
    screens[name].classList.add('active');
  }

  function updateWelcomeStats() {
    els.welcomeBestScore.textContent = state.bestScore;
    els.welcomeTotalCoins.textContent = state.totalCoins;
  }

  function updateMuteUI() {
    const icon = sfx.muted ? '🔇' : '🔊';
    const label = sfx.muted ? 'Sound Off' : 'Sound On';
    els.gameMuteBtn.textContent = icon;
    els.welcomeMuteBtn.querySelector('.sound-icon').textContent = icon;
    els.welcomeMuteBtn.querySelector('.sound-text').textContent = label;
  }

  function toggleMute() {
    sfx.muted = !sfx.muted;
    updateMuteUI();
    if (!sfx.muted) sfx.click();
  }

  function showFeedback(message, type) {
    els.feedbackToast.textContent = message;
    els.feedbackToast.className = `feedback-toast ${type}`;
    clearTimeout(showFeedback._timeout);
    showFeedback._timeout = setTimeout(() => {
      els.feedbackToast.classList.add('hidden');
    }, 1800);
  }

  // --- RENDERING ---
  function renderIngredientsPantry() {
    els.ingredientsGrid.innerHTML = '';
    INGREDIENTS.forEach((ing) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ingredient-btn';
      btn.innerHTML = `
        <span class="ing-icon" aria-hidden="true">${ing.icon}</span>
        <span class="ing-name">${ing.name}</span>
      `;
      btn.addEventListener('click', () => handleIngredientClick(ing.id));
      els.ingredientsGrid.appendChild(btn);
    });
  }

  function renderHUD() {
    els.hudScore.textContent = state.score;
    els.hudCoins.textContent = `🪙 ${state.coins}`;
    els.hudLevel.textContent = state.level;
    els.hudBest.textContent = Math.max(state.bestScore, state.score);
    els.hudLives.textContent = '❤️'.repeat(Math.max(0, state.lives)) || '💔';

    if (state.streak >= 2) {
      els.comboBadge.classList.remove('hidden');
      els.comboText.textContent = `${state.streak}x Streak!`;
    } else {
      els.comboBadge.classList.add('hidden');
    }
  }

  function renderOrder() {
    const order = state.currentOrder;
    const customer = state.currentCustomer;
    const diff = DIFFICULTY_CONFIG[state.difficulty];

    els.customerAvatar.textContent = customer.avatar;
    els.customerName.textContent = customer.name;
    els.customerMood.textContent = customer.mood;

    els.dishIcon.textContent = order.icon;
    els.dishName.textContent = order.name;
    els.dishPoints.textContent = `+${Math.round(order.points * diff.multiplier)} pts`;

    els.customerCard.classList.remove('pop');
    void els.customerCard.offsetWidth;
    els.customerCard.classList.add('pop');

    renderRecipeSteps();
  }

  function renderRecipeSteps() {
    const steps = state.currentOrder.steps;
    els.recipeSequence.innerHTML = '';

    steps.forEach((ingId, index) => {
      const ing = getIngredient(ingId);
      const stepEl = document.createElement('div');
      stepEl.className = 'recipe-step';

      if (index < state.tray.length) {
        if (state.tray[index] === ingId) {
          stepEl.classList.add('matched');
        } else {
          stepEl.classList.add('wrong');
        }
      }

      stepEl.innerHTML = `
        <span class="step-num">${index + 1}</span>
        <span aria-hidden="true">${ing.icon}</span>
        <span>${ing.name}</span>
      `;
      els.recipeSequence.appendChild(stepEl);
    });
  }

  function renderTray() {
    const targetLen = state.currentOrder ? state.currentOrder.steps.length : 0;
    els.prepProgress.textContent = `${state.tray.length} / ${targetLen}`;

    if (state.tray.length === 0) {
      els.prepTray.innerHTML = '<div class="tray-placeholder">Click ingredients below in order...</div>';
      return;
    }

    els.prepTray.innerHTML = '';
    state.tray.forEach((ingId) => {
      const ing = getIngredient(ingId);
      const chip = document.createElement('div');
      chip.className = 'tray-chip';
      chip.innerHTML = `<span aria-hidden="true">${ing.icon}</span><span>${ing.name}</span>`;
      els.prepTray.appendChild(chip);
    });
  }

  function renderTimer() {
    const pct = Math.max(0, (state.timeLeft / state.maxTime) * 100);
    els.timerSeconds.textContent = `${Math.ceil(state.timeLeft)}s`;
    els.timerBar.style.width = `${pct}%`;

    els.timerBar.classList.remove('warning', 'danger');
    if (pct <= 28) {
      els.timerBar.classList.add('danger');
    } else if (pct <= 55) {
      els.timerBar.classList.add('warning');
    }
  }

  // --- GAME FLOW ---
  function startGame() {
    const diff = DIFFICULTY_CONFIG[state.difficulty];
    state.score = 0;
    state.coins = 0;
    state.level = 1;
    state.lives = diff.lives;
    state.streak = 0;
    state.bestStreak = 0;
    state.ordersCompleted = 0;
    state.tray = [];
    state.isCooking = false;
    clearInterval(state.cookTimerId);
    els.cookingStation.classList.add('hidden');
    els.cookingBar.style.width = '0%';
    state.isPaused = false;
    state.isPlaying = true;

    els.pauseModal.classList.add('hidden');
    showScreen('game');
    renderHUD();
    spawnNextOrder();
  }

  function spawnNextOrder() {
    if (!state.isPlaying) return;

    const available = RECIPES.filter((r) => r.minLevel <= state.level);
    const recipe = available[Math.floor(Math.random() * available.length)];
    const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];

    const diff = DIFFICULTY_CONFIG[state.difficulty];
    const calculatedTime = Math.max(
      diff.minTime,
      diff.baseTime - (state.level - 1) * diff.timeDecay
    );

    state.currentOrder = recipe;
    state.currentCustomer = customer;
    state.tray = [];
    state.maxTime = calculatedTime;
    state.timeLeft = calculatedTime;

    renderOrder();
    renderTray();
    renderTimer();
    startTimer();
  }

  function startTimer() {
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      if (state.isPaused || state.isCooking || !state.isPlaying) return;

      state.timeLeft -= 0.1;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        renderTimer();
        handleOrderTimeout();
      } else {
        renderTimer();
      }
    }, 100);
  }

  function handleIngredientClick(ingId) {
    if (!state.isPlaying || state.isPaused || state.isCooking || !state.currentOrder) return;
    if (state.tray.length >= state.currentOrder.steps.length) {
      showFeedback('Tray is full! Click Cook & Serve or Clear.', 'error');
      sfx.error();
      return;
    }

    sfx.click();
    state.tray.push(ingId);
    renderTray();
    renderRecipeSteps();
  }

  function handleUndo() {
    if (!state.isPlaying || state.isPaused || state.isCooking || state.tray.length === 0) return;
    sfx.click();
    state.tray.pop();
    renderTray();
    renderRecipeSteps();
  }

  function handleClear() {
    if (!state.isPlaying || state.isPaused || state.isCooking || state.tray.length === 0) return;
    sfx.click();
    state.tray = [];
    renderTray();
    renderRecipeSteps();
  }

  function handleServeOrder() {
    if (!state.isPlaying || state.isPaused || state.isCooking || !state.currentOrder) return;

    const target = state.currentOrder.steps;
    if (state.tray.length !== target.length) {
      sfx.error();
      showFeedback(`Need ${target.length} ingredients!`, 'error');
      return;
    }

    startCookingAndServe(target);
  }

  function startCookingAndServe(target) {
    state.isCooking = true;
    els.cookingStation.classList.remove('hidden');
    els.cookingBar.style.width = '0%';
    sfx.cook();

    const cookDuration = 1200;
    const stepMs = 50;
    let elapsed = 0;

    clearInterval(state.cookTimerId);
    state.cookTimerId = setInterval(() => {
      if (state.isPaused || !state.isPlaying) return;

      elapsed += stepMs;
      const pct = Math.min(100, (elapsed / cookDuration) * 100);
      els.cookingBar.style.width = `${pct}%`;

      if (elapsed >= cookDuration) {
        clearInterval(state.cookTimerId);
        state.isCooking = false;
        els.cookingStation.classList.add('hidden');
        els.cookingBar.style.width = '0%';

        const isCorrect = target.every((step, idx) => step === state.tray[idx]);
        if (isCorrect) {
          handleOrderSuccess();
        } else {
          handleOrderMistake('Wrong ingredient order! -40 pts');
        }
      }
    }, stepMs);
  }

  function handleOrderSuccess() {
    clearInterval(state.timerId);
    const diff = DIFFICULTY_CONFIG[state.difficulty];

    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    state.ordersCompleted += 1;

    const timeBonus = Math.round(state.timeLeft * 3);
    const streakBonus = state.streak >= 2 ? state.streak * 15 : 0;
    const earnedPoints = Math.round(
      (state.currentOrder.points + timeBonus + streakBonus) * diff.multiplier
    );
    const earnedCoins = state.currentOrder.coins + (state.streak >= 3 ? 5 : 0);

    state.score += earnedPoints;
    state.coins += earnedCoins;

    const newLevel = Math.floor(state.ordersCompleted / 4) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      sfx.levelUp();
      showFeedback(`Level ${state.level}! +${earnedPoints} pts`, 'success');
    } else {
      sfx.success();
      showFeedback(`Delicious! +${earnedPoints} pts, +${earnedCoins} coins`, 'success');
    }

    renderHUD();
    setTimeout(spawnNextOrder, 450);
  }

  function handleOrderMistake(msg) {
    sfx.error();
    state.streak = 0;
    state.score = Math.max(0, state.score - 40);
    state.lives -= 1;

    showFeedback(msg, 'error');
    renderHUD();

    if (state.lives <= 0) {
      endGame();
    } else {
      state.tray = [];
      renderTray();
      renderRecipeSteps();
    }
  }

  function handleOrderTimeout() {
    clearInterval(state.timerId);
    sfx.error();
    state.streak = 0;
    state.score = Math.max(0, state.score - 50);
    state.lives -= 1;

    showFeedback("Time's up! Customer left (-50 pts)", 'error');
    renderHUD();

    if (state.lives <= 0) {
      endGame();
    } else {
      setTimeout(spawnNextOrder, 600);
    }
  }

  function togglePause() {
    if (!state.isPlaying) return;
    state.isPaused = !state.isPaused;
    els.pauseModal.classList.toggle('hidden', !state.isPaused);
    sfx.click();
  }

  function endGame() {
    clearInterval(state.timerId);
    state.isPlaying = false;
    sfx.gameOver();

    const isNewRecord = state.score > state.bestScore;
    if (isNewRecord) {
      state.bestScore = state.score;
      localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(state.bestScore));
    }

    state.totalCoins += state.coins;
    localStorage.setItem(STORAGE_KEYS.TOTAL_COINS, String(state.totalCoins));

    els.newRecordBadge.classList.toggle('hidden', !isNewRecord);
    els.goScore.textContent = state.score;
    els.goCoins.textContent = `🪙 ${state.coins}`;
    els.goOrders.textContent = state.ordersCompleted;
    els.goStreak.textContent = state.bestStreak;

    updateWelcomeStats();
    showScreen('gameover');
  }

  function quitToMenu() {
    clearInterval(state.timerId);
    clearInterval(state.cookTimerId);
    state.isCooking = false;
    state.isPlaying = false;
    state.isPaused = false;
    els.pauseModal.classList.add('hidden');
    updateWelcomeStats();
    showScreen('welcome');
  }

  // --- EVENT LISTENERS ---
  els.diffBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.click();
      els.diffBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.difficulty = btn.dataset.diff;
    });
  });

  els.playBtn.addEventListener('click', () => {
    sfx.click();
    startGame();
  });

  els.welcomeMuteBtn.addEventListener('click', toggleMute);
  els.gameMuteBtn.addEventListener('click', toggleMute);
  els.pauseBtn.addEventListener('click', togglePause);
  els.resumeBtn.addEventListener('click', togglePause);
  els.restartFromPauseBtn.addEventListener('click', () => {
    sfx.click();
    startGame();
  });
  els.quitBtn.addEventListener('click', () => {
    sfx.click();
    quitToMenu();
  });

  els.undoBtn.addEventListener('click', handleUndo);
  els.clearBtn.addEventListener('click', handleClear);
  els.serveBtn.addEventListener('click', handleServeOrder);

  els.playAgainBtn.addEventListener('click', () => {
    sfx.click();
    startGame();
  });
  els.goMenuBtn.addEventListener('click', () => {
    sfx.click();
    quitToMenu();
  });

  // --- INIT ---
  renderIngredientsPantry();
  updateWelcomeStats();
  updateMuteUI();
})();
