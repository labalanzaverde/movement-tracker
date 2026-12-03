import { CALISTHENICS_POOL, CAPOEIRA_SKILL_TREE } from './src/data/data.js';

const STORAGE_KEY = 'movement_tracker_state';
const DAILY_FOCUS_KEY = 'daily_focus';

// --- State Management ---
let state = {
  calisthenics: {
    goalRounds: 4,
    currentRound: 1,
    exercises: [],
    completedExercises: {},
    roundStartTime: null,
    history: []
  },
  capoeira: {
    skills: [...CAPOEIRA_SKILL_TREE]
  }
};

// --- DOM Elements ---
const app = document.getElementById('app');
let activeTab = 'calisthenics';

// --- Helpers ---
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    // Merge with defaults to handle new fields
    state.calisthenics = { ...state.calisthenics, ...parsed.calisthenics };
    state.capoeira = { ...state.capoeira, ...parsed.capoeira };
  }
}

function generateDailyCircuit() {
  // Simple shuffle - pick all exercises for now (can be randomized later)
  return [...CALISTHENICS_POOL];
}

function render() {
  app.innerHTML = `
    <header>
      <h1>Movement Tracker</h1>
    </header>
    <div class="tabs">
      <button class="tab-btn ${activeTab === 'calisthenics' ? 'active' : ''}" data-tab="calisthenics">🏋️ Circuits</button>
      <button class="tab-btn ${activeTab === 'capoeira' ? 'active' : ''}" data-tab="capoeira">🎯 Capoeira</button>
    </div>
    <div id="content"></div>
  `;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render();
    });
  });

  if (activeTab === 'calisthenics') renderCalisthenics();
  else renderCapoeira();
}

function renderCalisthenics() {
  const content = document.getElementById('content');
  const c = state.calisthenics;

  // Initialize exercises if empty
  if (c.exercises.length === 0) {
    c.exercises = generateDailyCircuit();
    saveState();
  }

  const currentExercises = c.exercises;
  const completedInRound = c.completedExercises[c.currentRound] || [];

  content.innerHTML = `
    <div class="card">
      <h3 style="margin-bottom: 1rem;">Round ${c.currentRound} / ${c.goalRounds}</h3>
      <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
        <button class="secondary" id="prev-round" ${c.currentRound === 1 ? 'disabled' : ''}>← Prev</button>
        <button class="secondary" id="next-round" ${c.currentRound >= c.goalRounds ? 'disabled' : ''}>Next →</button>
      </div>

      <ul class="exercise-list" id="exercise-list">
        ${currentExercises.map(ex => `
          <li class="exercise-item">
            <input type="checkbox" id="ex-${ex.id}-${c.currentRound}" ${completedInRound.includes(ex.id) ? 'checked' : ''} data-ex-id="${ex.id}" data-round="${c.currentRound}">
            <label for="ex-${ex.id}-${c.currentRound}"><strong>${ex.name}</strong> <span style="color: var(--text-muted);">(${ex.category})</span></label>
          </li>
        `).join('')}
      </ul>

      <div style="display: flex; gap: 0.5rem;">
        <button id="finish-round" ${completedInRound.length < currentExercises.length ? 'disabled' : ''}>
          ✅ Finish Round ${c.currentRound}
        </button>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 1rem;">Settings</h3>
      <label style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0;">
        Goal Rounds:
        <input type="number" id="goal-rounds" value="${c.goalRounds}" min="1" max="20" style="width: 60px; background: var(--bg-color); border: 1px solid var(--border); color: var(--text-color); padding: 0.25rem; border-radius: 4px;">
      </label>
      <button class="secondary" id="new-circuit">🔄 Generate New Circuit</button>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 1rem;">History</h3>
      ${c.history.length === 0 ? '<p style="color: var(--text-muted);">No completed sessions yet.</p>' : c.history.slice(-5).reverse().map(h => `
        <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border);">
          <strong>${new Date(h.date).toLocaleDateString()}</strong> - ${h.roundsCompleted}/${h.goalRounds} rounds
        </div>
      `).join('')}
    </div>
  `;

  // Event listeners
  document.querySelectorAll('#exercise-list input').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const exId = e.target.dataset.exId;
      const round = parseInt(e.target.dataset.round);
      if (!state.calisthenics.completedExercises[round]) state.calisthenics.completedExercises[round] = [];
      if (e.target.checked) state.calisthenics.completedExercises[round].push(exId);
      else state.calisthenics.completedExercises[round] = state.calisthenics.completedExercises[round].filter(id => id !== exId);
      saveState();
      render();
    });
  });

  document.getElementById('prev-round')?.addEventListener('click', () => {
    if (state.calisthenics.currentRound > 1) {
      state.calisthenics.currentRound--;
      saveState(); render();
    }
  });

  document.getElementById('next-round')?.addEventListener('click', () => {
    if (state.calisthenics.currentRound < state.calisthenics.goalRounds) {
      state.calisthenics.currentRound++;
      saveState(); render();
    }
  });

  document.getElementById('finish-round')?.addEventListener('click', () => {
    const c = state.calisthenics;
    if (c.currentRound === c.goalRounds) {
      // Session complete!
      c.history.push({
        date: new Date().toISOString(),
        goalRounds: c.goalRounds,
        roundsCompleted: c.currentRound,
        exercises: c.exercises
      });
      // Reset for next session
      c.currentRound = 1;
      c.completedExercises = {};
      c.exercises = generateDailyCircuit();
      alert('🎉 Session Complete! Great work!');
    } else {
      c.currentRound++;
    }
    saveState(); render();
  });

  document.getElementById('goal-rounds')?.addEventListener('change', (e) => {
    state.calisthenics.goalRounds = parseInt(e.target.value);
    saveState(); render();
  });

  document.getElementById('new-circuit')?.addEventListener('click', () => {
    state.calisthenics.exercises = generateDailyCircuit();
    state.calisthenics.currentRound = 1;
    state.calisthenics.completedExercises = {};
    saveState(); render();
  });
}

function renderCapoeira() {
  const content = document.getElementById('content');
  const skills = state.capoeira.skills;
  const tiers = [1, 2, 3];

  content.innerHTML = `
    ${tiers.map(tier => {
      const tierSkills = skills.filter(s => s.tier === tier);
      return `
        <div class="card">
          <h3 style="margin-bottom: 1rem; color: var(--primary);">Tier ${tier} ${tier === 1 ? '🌱' : tier === 2 ? '🌊' : '🔥'}</h3>
          ${tierSkills.map(s => `
            <div class="skill-item">
              <div>
                <strong>${s.name}</strong>
                ${s.mastered ? '<span style="margin-left: 0.5rem; color: #f59e0b;">✨</span>' : ''}
              </div>
              <span class="badge ${s.mastered ? 'mastered' : s.unlocked ? 'unlocked' : 'locked'}">
                ${s.mastered ? 'Mastered' : s.unlocked ? 'In Progress' : 'Locked'}
              </span>
            </div>
          `).join('')}
        </div>
      `;
    }).join('')}

    <div class="card">
      <h3 style="margin-bottom: 1rem;">🎲 Daily Focus</h3>
      <div id="daily-focus" style="text-align: center; padding: 1rem;">
        ${renderDailyFocus()}
      </div>
      <button class="secondary" id="reroll-focus">Reroll Focus</button>
    </div>
  `;

  // Add click handlers for skill progression
  skills.forEach((s, idx) => {
    const isFirstInTier = !skills.some(sk => sk.tier === s.tier && skills.indexOf(sk) < idx);
    const prevInTier = skills.filter(sk => sk.tier === s.tier).find((sk, i, arr) => arr[i+1]?.id === s.id);
    const canUnlock = s.tier === 1 || (prevInTier && prevInTier.mastered);

    // We can't easily attach to dynamically created elements without IDs, so we handle via delegation
  });

  document.getElementById('reroll-focus')?.addEventListener('click', () => {
    localStorage.removeItem(DAILY_FOCUS_KEY);
    render();
  });
}

function renderDailyFocus() {
  const unlocked = state.capoeira.skills.filter(s => s.unlocked && !s.mastered);
  if (unlocked.length === 0) return '<p style="color: var(--text-muted);">All skills mastered! 🏆</p>';

  let focus = localStorage.getItem(DAILY_FOCUS_KEY);
  if (!focus || !unlocked.find(s => s.id === focus)) {
    focus = unlocked[Math.floor(Math.random() * unlocked.length)].id;
    localStorage.setItem(DAILY_FOCUS_KEY, focus);
  }
  const skill = state.capoeira.skills.find(s => s.id === focus);
  return `<strong style="font-size: 1.2rem; color: var(--accent);">${skill.name}</strong><br><small style="color: var(--text-muted);">Practice this today</small>`;
}

// Skill click handling via event delegation
document.addEventListener('click', (e) => {
  if (e.target.closest('.skill-item') && activeTab === 'capoeira') {
    const item = e.target.closest('.skill-item');
    const skillName = item.querySelector('strong').textContent;
    const skill = state.capoeira.skills.find(s => s.name === skillName);
    if (!skill) return;

    if (!skill.unlocked) return; // Locked - do nothing

    if (!skill.mastered) {
      // Check if can unlock next
      const tierSkills = state.capoeira.skills.filter(s => s.tier === skill.tier);
      const idx = tierSkills.findIndex(s => s.id === skill.id);
      const isLastInTier = idx === tierSkills.length - 1;

      skill.mastered = true;

      // Unlock next in tier
      if (!isLastInTier) {
        const nextSkill = tierSkills[idx + 1];
        nextSkill.unlocked = true;
      }
      // Unlock first of next tier
      else {
        const nextTier = state.capoeira.skills.find(s => s.tier === skill.tier + 1);
        if (nextTier) nextTier.unlocked = true;
      }

      saveState();
      render();
    }
  }
});

// Initialize
loadState();
render();