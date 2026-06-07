/* ═══════════════════════════════════════════
   Pirate Academy — Application Logic
   ═══════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── Constants ─── */
  const STORAGE_KEY = 'pirateAcademyData';
  const SESSION_KEY = 'pirateAcademySession';
  const TEACHER_USER = 'Asliyaxon';
  const TEACHER_PASS = 'pirateacher';
  const TOTAL_MAP_PIECES = 15;

  const AVATARS = [
    { id: 'mugshot', src: 'images/avatar-mugshot.png', label: 'Wanted Captain' },
    { id: 'matrix', src: 'images/avatar-matrix.png', label: 'Cyber Pirate' },
    { id: 'treasure', src: 'images/avatar-treasure.png', label: 'Gold Hunter' }
  ];

  const RANKS = [
    { name: 'Cabin Boy', min: 0 },
    { name: 'Deck Hand', min: 20 },
    { name: 'First Mate', min: 40 },
    { name: 'Quartermaster', min: 60 },
    { name: 'Captain', min: 80 },
    { name: 'Pirate King', min: 100 }
  ];

  const ARTIFACTS = {
    skull:          { name: 'Skull',          icon: '💀', category: 'all',    symbol: '☠' },
    parrot:         { name: 'Parrot',         icon: '🦜', category: 'all',    symbol: '🪶' },
    'golden-coin':  { name: 'Golden Coin',    icon: '🪙', category: 'coins',  symbol: '◎' },
    'silver-key':   { name: 'Silver Key',     icon: '🗝️', category: 'keys',   symbol: '⚿' },
    anchor:         { name: 'Anchor',         icon: '⚓', category: 'anchors', symbol: '⚓' },
    compass:        { name: 'Compass',        icon: '🧭', category: 'all',    symbol: '⊕' },
    'pirate-flag':  { name: 'Pirate Flag',    icon: '🏴‍☠️', category: 'all', symbol: '⚑' },
    diamond:        { name: 'Diamond',        icon: '💎', category: 'all',    symbol: '◆' },
    'treasure-chest': { name: 'Treasure Chest', icon: '📦', category: 'all', symbol: '▣' }
  };

  const MISSIONS = [
    { key: 'homework',      label: 'Complete Homework',      reward: 'Map Piece or Artifact' },
    { key: 'attendance',    label: 'Attend Today\'s Lesson',  reward: 'Golden Coin' },
    { key: 'participation', label: 'Participate in Class',    reward: 'Silver Key' },
    { key: 'quiz',          label: 'Pass Today\'s Quiz',      reward: 'Map Piece' }
  ];

  const GRADE_KEYS = [
    { key: 'homework',      label: 'Homework',      color: '#4a90c2' },
    { key: 'attendance',    label: 'Attendance',    color: '#57cc99' },
    { key: 'quiz',          label: 'Quizzes',       color: '#9b59b6' },
    { key: 'participation', label: 'Participation', color: '#f4b942' },
    { key: 'projects',      label: 'Projects',      color: '#e76f51' }
  ];

  const DEFAULT_LETTERS = {
    skull: 'A', parrot: 'N', 'golden-coin': 'C', 'silver-key': 'H',
    anchor: 'O', compass: 'R', 'pirate-flag': 'P', diamond: 'I', 'treasure-chest': 'E'
  };

  /* Path: level 1 bottom-left → level 15 top-right (percent positions on map image) */
  const MAP_LEVELS = [
    { name: 'Lesson 1',  x: 9,  y: 93, revealR: 0.11 },
    { name: 'Lesson 2',  x: 13, y: 87, revealR: 0.10 },
    { name: 'Lesson 3',  x: 17, y: 81, revealR: 0.10 },
    { name: 'Lesson 4',  x: 21, y: 75, revealR: 0.10 },
    { name: 'Lesson 5',  x: 24, y: 69, revealR: 0.10 },
    { name: 'Lesson 6',  x: 19, y: 63, revealR: 0.11 },
    { name: 'Lesson 7',  x: 26, y: 57, revealR: 0.10 },
    { name: 'Lesson 8',  x: 34, y: 51, revealR: 0.11 },
    { name: 'Lesson 9',  x: 42, y: 45, revealR: 0.10 },
    { name: 'Lesson 10', x: 50, y: 39, revealR: 0.10 },
    { name: 'Lesson 11', x: 58, y: 33, revealR: 0.11 },
    { name: 'Lesson 12', x: 66, y: 28, revealR: 0.10 },
    { name: 'Lesson 13', x: 72, y: 22, revealR: 0.10 },
    { name: 'Lesson 14', x: 79, y: 14, revealR: 0.10 },
    { name: 'Lesson 15', x: 87, y: 6,  revealR: 0.12 }
  ];

  const MISSION_REWARDS = {
    'map-piece':    { label: 'Map Piece',    icon: '🗺', artifact: null },
    'golden-coin':  { label: 'Golden Coin',  icon: '🪙', artifact: 'golden-coin' },
    skull:          { label: 'Skull',        icon: '☠', artifact: 'skull' },
    parrot:         { label: 'Parrot',       icon: '🦜', artifact: 'parrot' },
    'silver-key':   { label: 'Silver Key',   icon: '🗝', artifact: 'silver-key' },
    anchor:         { label: 'Anchor',       icon: '⚓', artifact: 'anchor' },
    diamond:        { label: 'Diamond',      icon: '💎', artifact: 'diamond' },
    'pirate-flag':  { label: 'Pirate Flag',  icon: '🏴', artifact: 'pirate-flag' },
    scroll:         { label: 'Scroll',       icon: '📜', artifact: null, sticker: true }
  };

  /* ─── State ─── */
  let data = null;
  let session = null;
  let selectedAvatar = AVATARS[0].id;
  let selectedRewardArtifact = null;
  let selectedCollectionFilter = 'all';
  let selectedArtifactId = null;
  let editSelectedAvatar = AVATARS[0].id;
  let newStudentAvatar = AVATARS[0].id;
  let missionImageData = null;
  let activeMissionTab = 'active';

  /* ─── DOM Helpers ─── */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ─── Data Layer ─── */
  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      data = JSON.parse(raw);
      migrateData();
      return;
    }
    data = createDefaultData();
    saveData();
  }

  function migrateData() {
    if (!data.dailyMissions) data.dailyMissions = [];
    if (!data.submissions) data.submissions = [];
    if (data.captainMessage === undefined) data.captainMessage = '';
    data.students.forEach(s => {
      if (!s.missionProgress) s.missionProgress = {};
    });
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadSession() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    session = raw ? JSON.parse(raw) : null;
  }

  function saveSession() {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  function uid() {
    return 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function createDefaultData() {
    return {
      students: [],
      dailyMissions: [],
      submissions: [],
      captainMessage: '',
      settings: {
        artifactLetters: { ...DEFAULT_LETTERS },
        treasurePassword: 'ANCHOR'
      }
    };
  }

  function getStudent(id) {
    return data.students.find(s => s.id === id);
  }

  function getCurrentStudent() {
    if (!session || session.role !== 'student') return null;
    return getStudent(session.userId);
  }

  function getRankFromProgress(pct) {
    let current = RANKS[0];
    let next = RANKS[1];
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (pct >= RANKS[i].min) {
        current = RANKS[i];
        next = RANKS[i + 1] || RANKS[i];
        break;
      }
    }
    const range = next.min - current.min || 1;
    const progress = next === current ? 100 : Math.round(((pct - current.min) / range) * 100);
    return { name: current.name, progress: Math.min(progress, 100), next: next.name };
  }

  function updateStudentRank(student) {
    const avg = Object.values(student.grades).reduce((a, b) => a + b, 0) / 5;
    const info = getRankFromProgress(Math.round(avg));
    student.rank = info.name;
    student.rankProgress = info.progress;
  }

  /* ─── Daily Missions ─── */
  function getMission(id) {
    return data.dailyMissions.find(m => m.id === id);
  }

  function getMissionStatus(mission) {
    if (!mission) return 'expired';
    if (mission.dueDate && mission.dueDate < todayStr()) return 'expired';
    return 'active';
  }

  function getRewardLabel(rewardKey) {
    const r = MISSION_REWARDS[rewardKey];
    return r ? r.icon + ' ' + r.label : rewardKey;
  }

  function getLatestMission(type) {
    return data.dailyMissions
      .filter(m => m.type === type && getMissionStatus(m) === 'active')
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))[0] || null;
  }

  function getStudentMissionStatus(student, missionId) {
    if (!student.missionProgress[missionId]) return 'waiting';
    return student.missionProgress[missionId].status;
  }

  function formatDueLabel(dueDate) {
    if (!dueDate) return 'No due date';
    const due = new Date(dueDate + 'T00:00:00');
    const today = new Date(todayStr() + 'T00:00:00');
    const diff = Math.round((due - today) / 86400000);
    if (diff === 0) return 'Due Today';
    if (diff === 1) return 'Due Tomorrow';
    if (diff === -1) return 'Due Yesterday';
    if (diff < 0) return 'Expired';
    return 'Due ' + formatDate(dueDate);
  }

  function getPendingSubmissions() {
    return data.submissions.filter(s => s.status === 'pending');
  }

  function updatePendingBadges() {
    const count = getPendingSubmissions().length;
    ['missions-pending-badge', 'pending-tab-badge', 'teacher-notif-count'].forEach(id => {
      const el = $('#' + id);
      if (!el) return;
      el.textContent = count;
      el.classList.toggle('hidden', count === 0);
    });
  }

  function applyMissionReward(student, rewardKey, reason) {
    const reward = MISSION_REWARDS[rewardKey];
    if (!reward) return;

    if (rewardKey === 'map-piece') {
      if (student.mapPieces < TOTAL_MAP_PIECES) student.mapPieces++;
      updateTreasureNav(student);
    } else if (reward.artifact) {
      student.artifacts.push({
        id: uid(),
        type: reward.artifact,
        date: formatDate(new Date()),
        reason: reason || 'Mission Reward'
      });
    }

    student.stickers = (student.stickers || 0) + 1;
    updateStudentRank(student);
  }

  function renderMissionImageHtml(image, className) {
    if (!image) return '';
    return '<div class="mission-image-wrap' + (className ? ' ' + className : '') + '"><img src="' + image + '" alt="Mission image"></div>';
  }

  function renderStudentMissionBlock(student, mission, containerId, emptyText) {
    const container = $(containerId);
    if (!container) return;

    if (!mission) {
      container.innerHTML = '<div class="mission-empty"><div class="mission-empty-icon">🗺️</div><p>' + emptyText + '</p></div>';
      return;
    }

    const status = getStudentMissionStatus(student, mission.id);
    const statusLabels = {
      waiting: 'Waiting',
      pending: 'Waiting for Captain Approval',
      completed: 'Completed',
      rejected: 'Waiting'
    };
    const btnText = mission.buttonText || 'Mark as Completed';
    const canSubmit = status === 'waiting' || status === 'rejected';

    container.innerHTML =
      renderMissionImageHtml(mission.image) +
      '<h4 class="mission-display-title">' + mission.title + '</h4>' +
      '<p class="mission-display-desc">' + mission.description + '</p>' +
      '<div class="mission-meta">' +
      '<div class="mission-meta-item"><span class="mission-meta-label">Reward</span><span class="mission-meta-value">' + getRewardLabel(mission.reward) + '</span></div>' +
      '<div class="mission-meta-item"><span class="mission-meta-label">Due</span><span class="mission-meta-value">' + formatDueLabel(mission.dueDate) + '</span></div>' +
      '<div class="mission-meta-item"><span class="mission-meta-label">Status</span><span class="mission-status-tag ' + status + '">' + statusLabels[status] + '</span></div>' +
      '</div>' +
      (canSubmit
        ? '<button class="btn btn-primary btn-ripple mission-submit-btn" data-mission-id="' + mission.id + '">' + btnText + '</button>'
        : (status === 'completed'
          ? '<p style="color:var(--success);font-weight:600">✓ Mission completed!</p>'
          : '<p style="color:var(--text-muted);font-style:italic">Awaiting teacher approval...</p>'));
  }

  function submitMission(student, missionId) {
    const mission = getMission(missionId);
    if (!mission || getMissionStatus(mission) !== 'active') {
      toast('This mission is no longer active.', 'error');
      return;
    }

    const status = getStudentMissionStatus(student, missionId);
    if (status === 'pending' || status === 'completed') return;

    student.missionProgress[missionId] = {
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    const existing = data.submissions.find(s =>
      s.studentId === student.id && s.missionId === missionId && s.status === 'pending'
    );

    if (!existing) {
      data.submissions.push({
        id: uid(),
        studentId: student.id,
        missionId,
        status: 'pending',
        submittedAt: new Date().toISOString()
      });
    }

    saveData();
    updatePendingBadges();
    toast('Submitted! Waiting for Captain approval.', 'success');
    renderHome(student);
  }

  function approveSubmission(submissionId) {
    const sub = data.submissions.find(s => s.id === submissionId);
    if (!sub) return;

    const student = getStudent(sub.studentId);
    const mission = getMission(sub.missionId);
    if (!student || !mission) return;

    sub.status = 'approved';
    sub.approvedAt = new Date().toISOString();
    student.missionProgress[mission.id] = {
      status: 'completed',
      submittedAt: sub.submittedAt,
      approvedAt: sub.approvedAt
    };

    applyMissionReward(student, mission.reward, mission.title);
    saveData();
    updatePendingBadges();
    toast(student.name + ' approved — reward granted!', 'success');
    renderDailyMissionsPage();
    renderQuickMissionWidget();
  }

  function rejectSubmission(submissionId) {
    const sub = data.submissions.find(s => s.id === submissionId);
    if (!sub) return;

    const student = getStudent(sub.studentId);
    if (student) {
      student.missionProgress[sub.missionId] = { status: 'rejected', submittedAt: sub.submittedAt };
    }

    sub.status = 'rejected';
    saveData();
    updatePendingBadges();
    toast('Submission rejected.', 'error');
    renderDailyMissionsPage();
  }

  function populateMissionRewardSelect() {
    const select = $('#mission-reward');
    if (!select) return;
    select.innerHTML = Object.entries(MISSION_REWARDS).map(([key, r]) =>
      '<option value="' + key + '">' + r.icon + ' ' + r.label + '</option>'
    ).join('');
  }

  function openMissionModal(missionId) {
    populateMissionRewardSelect();
    missionImageData = null;

    if (missionId) {
      const m = getMission(missionId);
      if (!m) return;
      $('#mission-modal-title').textContent = 'Edit Mission';
      $('#edit-mission-id').value = m.id;
      $('#mission-title').value = m.title;
      $('#mission-description').value = m.description;
      $('#mission-type').value = m.type;
      $('#mission-reward').value = m.reward;
      $('#mission-due-date').value = m.dueDate;
      $('#mission-button-text').value = m.buttonText || '';
      missionImageData = m.image;
      if (m.image) {
        $('#mission-preview-img').src = m.image;
        $('#mission-image-preview').classList.remove('hidden');
      } else {
        $('#mission-image-preview').classList.add('hidden');
      }
    } else {
      $('#mission-modal-title').textContent = 'Create Mission';
      $('#edit-mission-id').value = '';
      $('#mission-title').value = '';
      $('#mission-description').value = '';
      $('#mission-type').value = 'daily';
      $('#mission-reward').value = 'map-piece';
      $('#mission-due-date').value = todayStr();
      $('#mission-button-text').value = '';
      $('#mission-image').value = '';
      $('#mission-image-preview').classList.add('hidden');
    }

    openModal('#mission-modal');
  }

  function publishMission() {
    const title = $('#mission-title').value.trim();
    const description = $('#mission-description').value.trim();
    const type = $('#mission-type').value;
    const reward = $('#mission-reward').value;
    const dueDate = $('#mission-due-date').value;
    const buttonText = $('#mission-button-text').value.trim();
    const editId = $('#edit-mission-id').value;

    if (!title || !description) {
      toast('Title and description are required.', 'error');
      return;
    }
    if (!dueDate) {
      toast('Please set a due date.', 'error');
      return;
    }

    if (editId) {
      const mission = getMission(editId);
      if (mission) {
        mission.title = title;
        mission.description = description;
        mission.type = type;
        mission.reward = reward;
        mission.dueDate = dueDate;
        mission.buttonText = buttonText || 'Mark as Completed';
        mission.image = missionImageData;
      }
      toast('Mission updated!', 'success');
    } else {
      data.dailyMissions.unshift({
        id: uid(),
        title,
        description,
        type,
        reward,
        dueDate,
        buttonText: buttonText || 'Mark as Completed',
        image: missionImageData,
        publishedAt: new Date().toISOString()
      });
      toast('Mission published to all students!', 'success');
    }

    saveData();
    closeModals();
    renderDailyMissionsPage();
    renderQuickMissionWidget();
    renderDashboardStats();
  }

  function deleteMission(missionId) {
    if (!confirm('Delete this mission permanently?')) return;
    data.dailyMissions = data.dailyMissions.filter(m => m.id !== missionId);
    data.submissions = data.submissions.filter(s => s.missionId !== missionId);
    data.students.forEach(s => {
      if (s.missionProgress && s.missionProgress[missionId]) {
        delete s.missionProgress[missionId];
      }
    });
    saveData();
    toast('Mission deleted.', 'success');
    renderDailyMissionsPage();
    renderQuickMissionWidget();
  }

  function renderDailyMissionsPage() {
    updatePendingBadges();
    const grid = $('#teacher-mission-cards');
    if (!grid) return;

    const missions = data.dailyMissions.slice().sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    if (!missions.length) {
      grid.innerHTML = '<div class="mission-empty card glass" style="grid-column:1/-1"><div class="mission-empty-icon">🎯</div><p>No missions yet. Create your first mission!</p></div>';
    } else {
      grid.innerHTML = missions.map(m => {
        const status = getMissionStatus(m);
        const typeLabel = m.type === 'daily' ? 'Daily' : 'Homework';
        return '<div class="teacher-mission-card card glass">' +
          '<div class="tmc-header"><h4 class="tmc-title">' + m.title + '</h4>' +
          '<span class="mission-status-tag ' + status + '">' + status.charAt(0).toUpperCase() + status.slice(1) + '</span></div>' +
          '<span class="badge" style="font-size:0.7rem;margin-bottom:0.5rem;display:inline-block">' + typeLabel + '</span>' +
          (m.image ? '<div class="tmc-preview"><img src="' + m.image + '" alt=""></div>' : '') +
          '<p class="tmc-desc">' + m.description + '</p>' +
          '<div class="tmc-footer">' +
          '<span>Reward: <strong>' + getRewardLabel(m.reward) + '</strong></span>' +
          '<span>Due: <strong>' + formatDueLabel(m.dueDate) + '</strong></span>' +
          '</div>' +
          '<div class="tmc-actions">' +
          '<button class="btn btn-ghost btn-sm" data-edit-mission="' + m.id + '">Edit</button>' +
          '<button class="btn btn-danger btn-sm" data-delete-mission="' + m.id + '">Delete</button>' +
          '</div></div>';
      }).join('');

      grid.querySelectorAll('[data-edit-mission]').forEach(btn => {
        btn.addEventListener('click', () => openMissionModal(btn.dataset.editMission));
      });
      grid.querySelectorAll('[data-delete-mission]').forEach(btn => {
        btn.addEventListener('click', () => deleteMission(btn.dataset.deleteMission));
      });
    }

    renderPendingSubmissions();
  }

  function renderPendingSubmissions() {
    const list = $('#pending-submissions-list');
    if (!list) return;

    const pending = getPendingSubmissions().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    if (!pending.length) {
      list.innerHTML = '<div class="mission-empty card glass"><div class="mission-empty-icon">✅</div><p>No pending submissions. All caught up!</p></div>';
      return;
    }

    list.innerHTML = pending.map(sub => {
      const student = getStudent(sub.studentId);
      const mission = getMission(sub.missionId);
      if (!student || !mission) return '';
      const time = new Date(sub.submittedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      return '<div class="submission-card card glass">' +
        '<div class="submission-avatar">' + avatarImgHtml(student.avatar) + '</div>' +
        '<div class="submission-info"><h4>' + student.name + '</h4>' +
        '<p><strong>' + mission.title + '</strong> · Submitted ' + time + '</p>' +
        '<p>Reward: ' + getRewardLabel(mission.reward) + '</p></div>' +
        '<div class="submission-actions">' +
        '<button class="btn btn-sm btn-approve" data-approve="' + sub.id + '">✅ Approve</button>' +
        '<button class="btn btn-sm btn-reject" data-reject="' + sub.id + '">❌ Reject</button>' +
        '</div></div>';
    }).join('');

    list.querySelectorAll('[data-approve]').forEach(btn => {
      btn.addEventListener('click', () => approveSubmission(btn.dataset.approve));
    });
    list.querySelectorAll('[data-reject]').forEach(btn => {
      btn.addEventListener('click', () => rejectSubmission(btn.dataset.reject));
    });
  }

  function renderQuickMissionWidget() {
    const body = $('#quick-mission-body');
    if (!body) return;

    const daily = getLatestMission('daily') || getLatestMission('homework');

    if (!daily) {
      body.innerHTML = '<p class="text-muted">No active mission published yet.</p>' +
        '<button class="btn btn-primary btn-sm" id="widget-create-mission">Create New</button>';
      $('#widget-create-mission')?.addEventListener('click', () => openMissionModal());
      return;
    }

    const status = getMissionStatus(daily);
    body.innerHTML =
      '<div class="quick-mission-item"><label>Title</label><p>' + daily.title + '</p></div>' +
      '<div class="quick-mission-item"><label>Reward</label><p>' + getRewardLabel(daily.reward) + '</p></div>' +
      '<div class="quick-mission-item"><label>Status</label><p><span class="mission-status-tag ' + status + '">' + (status === 'active' ? 'Published' : 'Expired') + '</span></p></div>' +
      '<div class="quick-mission-actions">' +
      '<button class="btn btn-ghost btn-sm" id="widget-edit-mission">Edit</button>' +
      '<button class="btn btn-danger btn-sm" id="widget-delete-mission">Delete</button>' +
      '<button class="btn btn-primary btn-sm" id="widget-create-mission">Create New</button>' +
      '</div>';

    $('#widget-edit-mission')?.addEventListener('click', () => openMissionModal(daily.id));
    $('#widget-delete-mission')?.addEventListener('click', () => deleteMission(daily.id));
    $('#widget-create-mission')?.addEventListener('click', () => openMissionModal());
  }

  function renderDashboardStats() {
    const container = $('#dashboard-stats');
    if (!container) return;

    const totalStudents = data.students.length;
    const pending = getPendingSubmissions().length;
    const activeMissions = data.dailyMissions.filter(m => getMissionStatus(m) === 'active').length;
    const avgHomework = totalStudents
      ? Math.round(data.students.reduce((a, s) => a + s.grades.homework, 0) / totalStudents)
      : 0;

    container.innerHTML = [
      { label: 'Students', value: totalStudents },
      { label: 'Pending Reviews', value: pending },
      { label: 'Active Missions', value: activeMissions },
      { label: 'Avg Homework', value: avgHomework + '%' }
    ].map(s =>
      '<div class="dashboard-stat glass"><div class="dashboard-stat-label">' + s.label + '</div>' +
      '<div class="dashboard-stat-value">' + s.value + '</div></div>'
    ).join('');
  }

  function renderDashboard() {
    renderQuickMissionWidget();
    renderDashboardStats();
    const msgInput = $('#captain-message-input');
    if (msgInput) msgInput.value = data.captainMessage || '';
  }

  function saveCaptainMessage() {
    data.captainMessage = $('#captain-message-input').value.trim();
    saveData();
    toast('Captain\'s message saved!', 'success');
  }

  function switchMissionTab(tab) {
    activeMissionTab = tab;
    $$('.missions-tab').forEach(t => t.classList.toggle('active', t.dataset.mtab === tab));
    $$('.missions-tab-panel').forEach(p => p.classList.toggle('active', p.id === 'mtab-' + tab));
    if (tab === 'pending') renderPendingSubmissions();
  }

  function bindStudentMissionButtons(student) {
    document.querySelectorAll('.mission-submit-btn').forEach(btn => {
      btn.addEventListener('click', () => submitMission(student, btn.dataset.missionId));
    });
  }

  /* ─── Toast ─── */
  function toast(msg, type = 'info') {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast' + (type !== 'info' ? ' ' + type : '');
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  /* ─── Navigation ─── */
  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $(id).classList.add('active');
  }

  function showAuthView(viewId) {
    $$('.auth-view').forEach(v => v.classList.remove('active'));
    $(viewId).classList.add('active');
  }

  function navigateStudent(page) {
    $$('#student-app .page').forEach(p => p.classList.remove('active'));
    const el = $('#page-' + page);
    if (el) el.classList.add('active');

    $$('#student-sidebar .nav-item[data-page]').forEach(n => {
      n.classList.toggle('active', n.dataset.page === page);
    });
    $$('#student-bottom-nav .bottom-nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.page === page);
    });

    renderStudentPage(page);
  }

  function navigateTeacher(page) {
    $$('#teacher-app .tpage').forEach(p => p.classList.remove('active'));
    const el = $('#tpage-' + page);
    if (el) el.classList.add('active');

    $$('.teacher-sidebar .nav-item[data-tpage]').forEach(n => {
      n.classList.toggle('active', n.dataset.tpage === page);
    });
    $$('.teacher-bottom-nav .bottom-nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.tpage === page);
    });

    renderTeacherPage(page);
  }

  /* ─── Modals ─── */
  function openModal(modalId) {
    $('#modal-overlay').classList.remove('hidden');
    $$('.modal').forEach(m => m.classList.add('hidden'));
    $(modalId).classList.remove('hidden');
  }

  function closeModals() {
    $('#modal-overlay').classList.add('hidden');
    $$('.modal').forEach(m => m.classList.add('hidden'));
  }

  /* ─── Auth ─── */
  function initAuth() {
    buildAvatarPicker('#avatar-picker', selectedAvatar, (a) => { selectedAvatar = a; });
    buildAvatarPicker('#new-student-avatars', newStudentAvatar, (a) => { newStudentAvatar = a; });

    $('#show-register').addEventListener('click', (e) => { e.preventDefault(); showAuthView('#register-view'); });
    $('#show-login').addEventListener('click', (e) => { e.preventDefault(); showAuthView('#login-view'); });
    $('#show-teacher-login').addEventListener('click', (e) => { e.preventDefault(); showAuthView('#teacher-login-view'); });
    $('#back-to-login').addEventListener('click', (e) => { e.preventDefault(); showAuthView('#login-view'); });

    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#login-name').value.trim();
      const pass = $('#login-password').value;

      const student = data.students.find(s =>
        s.name.toLowerCase() === name.toLowerCase() && s.password === pass
      );

      if (!student) {
        toast('Invalid name or password.', 'error');
        return;
      }

      session = { role: 'student', userId: student.id };
      saveSession();
      enterStudentApp();
    });

    $('#register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#reg-name').value.trim();
      const pass = $('#reg-password').value;
      const confirm = $('#reg-confirm').value;

      if (name.toLowerCase() === TEACHER_USER.toLowerCase()) {
        toast('This name is reserved.', 'error');
        return;
      }
      if (pass !== confirm) {
        toast('Passwords do not match.', 'error');
        return;
      }
      if (pass.length < 4) {
        toast('Password must be at least 4 characters.', 'error');
        return;
      }
      if (data.students.some(s => s.name.toLowerCase() === name.toLowerCase())) {
        toast('A captain with this name already exists.', 'error');
        return;
      }

      const student = {
        id: uid(),
        name,
        password: pass,
        role: 'student',
        avatar: selectedAvatar,
        mapPieces: 0,
        artifacts: [],
        grades: { homework: 0, attendance: 0, quiz: 0, participation: 0, projects: 0 },
        missions: {},
        rank: 'Cabin Boy',
        rankProgress: 0,
        stickers: 0,
        joinedDate: formatDate(new Date()),
        treasureUnlocked: false,
        missionProgress: {}
      };
      MISSIONS.forEach(m => { student.missions[m.key] = { completed: false, date: todayStr() }; });

      data.students.push(student);
      saveData();

      session = { role: 'student', userId: student.id };
      saveSession();
      toast('Welcome aboard, Captain ' + name + '!', 'success');
      enterStudentApp();
    });

    $('#teacher-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#teacher-name').value.trim();
      const pass = $('#teacher-password').value;

      if (name !== TEACHER_USER || pass !== TEACHER_PASS) {
        toast('Invalid teacher credentials.', 'error');
        return;
      }

      session = { role: 'teacher' };
      saveSession();
      enterTeacherApp();
    });

    $('#student-logout').addEventListener('click', logout);
    $('#teacher-logout').addEventListener('click', logout);
  }

  function logout() {
    session = null;
    saveSession();
    showScreen('#auth-screen');
    showAuthView('#login-view');
    $('#login-form').reset();
  }

  function resolveAvatarId(avatar) {
    if (AVATARS.some(a => a.id === avatar)) return avatar;
    return AVATARS[0].id;
  }

  function getAvatar(avatarId) {
    return AVATARS.find(a => a.id === resolveAvatarId(avatarId)) || AVATARS[0];
  }

  function avatarImgHtml(avatarId) {
    const av = getAvatar(avatarId);
    return '<img src="' + av.src + '" alt="' + av.label + '" class="avatar-img">';
  }

  function setAvatarEl(el, avatarId) {
    if (!el) return;
    el.innerHTML = avatarImgHtml(avatarId);
  }

  function buildAvatarPicker(containerSel, selected, onSelect) {
    const container = $(containerSel);
    if (!container) return;
    const selectedId = resolveAvatarId(selected);
    container.innerHTML = '';
    AVATARS.forEach(a => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'avatar-option' + (a.id === selectedId ? ' selected' : '');
      btn.title = a.label;
      btn.innerHTML = '<img src="' + a.src + '" alt="' + a.label + '">';
      btn.addEventListener('click', () => {
        container.querySelectorAll('.avatar-option').forEach(o => o.classList.remove('selected'));
        btn.classList.add('selected');
        onSelect(a.id);
      });
      container.appendChild(btn);
    });
  }

  /* ─── Student App ─── */
  function enterStudentApp() {
    showScreen('#student-app');
    const student = getCurrentStudent();
    if (!student) return logout();

    updateTreasureNav(student);
    navigateStudent('home');
  }

  function updateTreasureNav(student) {
    const nav = $('#treasure-nav');
    if (student.mapPieces >= TOTAL_MAP_PIECES) {
      nav.classList.remove('hidden');
    } else {
      nav.classList.add('hidden');
    }
  }

  function renderStudentPage(page) {
    const student = getCurrentStudent();
    if (!student) return;

    $('#student-greeting').textContent = 'Ahoy, Captain ' + student.name + '! ⚓';
    $('#student-subgreeting').textContent = 'Rank: ' + student.rank;
    $('#header-avatar').textContent = '';
    setAvatarEl($('#header-avatar'), student.avatar);

    switch (page) {
      case 'home': renderHome(student); break;
      case 'map': renderMap(student); break;
      case 'collection': renderCollection(student); break;
      case 'grades': renderGrades(student); break;
      case 'missions': renderMissions(student); break;
      case 'profile': renderProfile(student); break;
      case 'treasure': renderTreasure(student); break;
    }
  }

  function renderHome(student) {
    const msgEl = $('#captain-message-text');
    if (msgEl) {
      msgEl.textContent = data.captainMessage ||
        'All hands on deck — check today\'s mission below!';
    }

    const dailyMission = getLatestMission('daily');
    const homeworkMission = getLatestMission('homework');

    renderStudentMissionBlock(student, dailyMission, '#today-mission-content', 'No daily mission yet. Check back soon, Captain!');
    renderStudentMissionBlock(student, homeworkMission, '#homework-mission-content', 'No homework assigned right now. Enjoy the calm seas!');
    bindStudentMissionButtons(student);

    $('#home-rank').textContent = student.rank;
    $('#home-map').textContent = student.mapPieces + ' / ' + TOTAL_MAP_PIECES + ' pieces';
    $('#home-artifacts').textContent = student.artifacts.length + ' collected';

    const dailyStatuses = [dailyMission, homeworkMission].filter(Boolean).map(m =>
      getStudentMissionStatus(student, m.id)
    );
    const completedCount = dailyStatuses.filter(s => s === 'completed').length;
    const totalMissions = dailyStatuses.length || 1;
    const pct = Math.round((completedCount / totalMissions) * 100);
    $('#home-mission-bar').style.width = pct + '%';
    $('#home-mission-pct').textContent = pct + '%';

    const pendingMission = [dailyMission, homeworkMission].find(m =>
      m && getStudentMissionStatus(student, m.id) !== 'completed'
    );
    $('#home-mission-preview').innerHTML = pendingMission
      ? '<p style="font-size:0.9rem;color:var(--text-muted)">Next: <strong>' + pendingMission.title + '</strong></p>'
      : '<p style="color:var(--success);font-weight:600">All missions complete! 🎉</p>';

    const rewards = student.artifacts.slice(-4).reverse();
    const list = $('#home-rewards');
    list.innerHTML = rewards.length
      ? rewards.map(a => {
          const art = ARTIFACTS[a.type];
          return '<li><span class="reward-icon">' + art.icon + '</span><span><strong>' + art.name + '</strong> — ' + a.reason + '</span></li>';
        }).join('')
      : '<li style="color:var(--text-muted)">No rewards yet. Complete missions!</li>';
  }

  function renderMap(student) {
    $('#map-counter').textContent = student.mapPieces + ' / ' + TOTAL_MAP_PIECES + ' pieces';

    const fogLayer = $('#map-fog-layer');
    const levelsEl = $('#map-levels');
    if (!fogLayer || !levelsEl) return;

    if (student.mapPieces >= TOTAL_MAP_PIECES) {
      fogLayer.innerHTML = '';
    } else {
      const revealCount = student.mapPieces + 1;
      const maskCircles = MAP_LEVELS.slice(0, revealCount).map(level => {
        const cx = (level.x / 100).toFixed(4);
        const cy = (level.y / 100).toFixed(4);
        const r = level.revealR.toFixed(4);
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="black"/>';
      }).join('');

      fogLayer.innerHTML =
        '<svg class="fog-mask-svg" aria-hidden="true" width="0" height="0">' +
        '<defs><mask id="mapFogMask" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">' +
        '<rect width="1" height="1" fill="white"/>' + maskCircles +
        '</mask></defs></svg>' +
        '<div class="fog-surface" style="-webkit-mask:url(#mapFogMask);mask:url(#mapFogMask)">' +
        '<div class="fog-drift fog-drift-1"></div>' +
        '<div class="fog-drift fog-drift-2"></div>' +
        '<div class="fog-drift fog-drift-3"></div>' +
        '</div>';
    }

    levelsEl.innerHTML = MAP_LEVELS.map((level, i) => {
      const levelNum = i + 1;
      const collected = i < student.mapPieces;
      const isCurrent = i === student.mapPieces && student.mapPieces < TOTAL_MAP_PIECES;
      if (!collected && !isCurrent) return '';
      const stateClass = collected ? 'collected' : 'current';

      return '<div class="map-level ' + stateClass + '" style="left:' + level.x + '%;top:' + level.y + '%" title="' + level.name + '">' +
        '<div class="level-marker">' + (collected ? '✓' : levelNum) + '</div>' +
        '</div>';
    }).join('');
  }

  function renderCollection(student) {
    const filters = ['all', 'coins', 'keys', 'anchors'];
    const filterLabels = { all: 'All', coins: 'Coins', keys: 'Keys', anchors: 'Anchors' };

    const filtersEl = $('#collection-filters');
    filtersEl.innerHTML = filters.map(f =>
      '<button class="filter-tab' + (f === selectedCollectionFilter ? ' active' : '') + '" data-filter="' + f + '">' + filterLabels[f] + '</button>'
    ).join('');

    filtersEl.querySelectorAll('.filter-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedCollectionFilter = btn.dataset.filter;
        renderCollection(student);
      });
    });

    const ownedTypes = new Set(student.artifacts.map(a => a.type));
    const allTypes = Object.keys(ARTIFACTS);
    const mapComplete = student.mapPieces >= TOTAL_MAP_PIECES;

    const filtered = allTypes.filter(t => {
      if (selectedCollectionFilter === 'all') return true;
      return ARTIFACTS[t].category === selectedCollectionFilter || ARTIFACTS[t].category === 'all';
    });

    const grid = $('#artifact-grid');
    grid.innerHTML = filtered.map(type => {
      const art = ARTIFACTS[type];
      const owned = student.artifacts.filter(a => a.type === type);
      const hasOwned = owned.length > 0;
      return '<div class="artifact-card' + (hasOwned ? '' : ' locked') + (selectedArtifactId === type ? ' selected' : '') + '" data-type="' + type + '">' +
        '<div class="artifact-card-icon">' + art.icon + '</div>' +
        '<div class="artifact-card-title">' + art.name + (owned.length > 1 ? ' (×' + owned.length + ')' : '') + '</div>' +
        '</div>';
    }).join('');

    grid.querySelectorAll('.artifact-card:not(.locked)').forEach(card => {
      card.addEventListener('click', () => {
        selectedArtifactId = card.dataset.type;
        renderCollection(student);
        showArtifactDetail(student, card.dataset.type);
      });
    });

    if (selectedArtifactId && ownedTypes.has(selectedArtifactId)) {
      showArtifactDetail(student, selectedArtifactId);
    }
  }

  function showArtifactDetail(student, type) {
    const art = ARTIFACTS[type];
    const items = student.artifacts.filter(a => a.type === type);
    if (!items.length) return;

    const item = items[items.length - 1];
    const mapComplete = student.mapPieces >= TOTAL_MAP_PIECES;
    let symbolDisplay = '?';
    if (mapComplete) {
      symbolDisplay = art.symbol;
    }

    $('#artifact-detail').innerHTML =
      '<div class="detail-icon">' + art.icon + '</div>' +
      '<div class="detail-title">' + art.name + '</div>' +
      '<div class="detail-row"><span>Date Obtained</span><span>' + item.date + '</span></div>' +
      '<div class="detail-row"><span>Reason</span><span>' + item.reason + '</span></div>' +
      '<div class="detail-symbol"><span style="font-size:0.85rem;color:var(--text-muted)">Secret Symbol</span>' +
      '<div class="detail-symbol-value">' + symbolDisplay + '</div></div>';
  }

  function renderGrades(student) {
    const container = $('#grades-cards');
    container.innerHTML = GRADE_KEYS.map(g => {
      const val = student.grades[g.key] || 0;
      return '<div class="grade-card slide-up">' +
        '<div class="grade-card-header"><h4>' + g.label + '</h4><span class="grade-pct">' + val + '%</span></div>' +
        '<div class="grade-bar"><div class="grade-bar-fill" style="width:' + val + '%;background:' + g.color + '"></div></div>' +
        '</div>';
    }).join('');
  }

  function renderMissions(student) {
    const list = $('#missions-list');
    const teacherMissions = data.dailyMissions.filter(m => getMissionStatus(m) === 'active');
    let html = '';

    if (teacherMissions.length) {
      html += teacherMissions.map(m => {
        const status = getStudentMissionStatus(student, m.id);
        const done = status === 'completed';
        const pending = status === 'pending';
        return '<div class="mission-item' + (done ? ' done' : '') + '">' +
          '<div class="mission-check">' + (done ? '✓' : '') + '</div>' +
          '<div class="mission-info"><h4>' + m.title + '</h4><p>Reward: ' + getRewardLabel(m.reward) + ' · ' + formatDueLabel(m.dueDate) + '</p></div>' +
          '<span class="mission-reward">' + (done ? 'Completed' : pending ? 'Pending Approval' : 'Active') + '</span>' +
          '</div>';
      }).join('');
    }

    html += MISSIONS.map(m => {
      const done = student.missions[m.key]?.completed;
      return '<div class="mission-item' + (done ? ' done' : '') + '">' +
        '<div class="mission-check">' + (done ? '✓' : '') + '</div>' +
        '<div class="mission-info"><h4>' + m.label + '</h4><p>Reward: ' + m.reward + '</p></div>' +
        '<span class="mission-reward">' + (done ? 'Earned!' : 'Pending') + '</span>' +
        '</div>';
    }).join('');

    list.innerHTML = html || '<p class="text-muted">No missions available.</p>';
  }

  function renderProfile(student) {
    setAvatarEl($('#profile-avatar'), student.avatar);
    $('#profile-name').textContent = 'Captain ' + student.name;
    $('#profile-rank').textContent = student.rank;
    $('#profile-rank-bar').style.width = student.rankProgress + '%';
    $('#profile-rank-pct').textContent = student.rankProgress + '% to Next Rank';

    const coins = student.artifacts.filter(a => a.type === 'golden-coin').length;
    const keys = student.artifacts.filter(a => a.type === 'silver-key').length;

    $('#profile-stats').innerHTML = [
      { icon: '🗺️', value: student.mapPieces + '/' + TOTAL_MAP_PIECES, label: 'Map Pieces' },
      { icon: '💎', value: student.artifacts.length, label: 'Artifacts' },
      { icon: '🪙', value: coins, label: 'Coins' },
      { icon: '🗝️', value: keys, label: 'Keys' }
    ].map(s =>
      '<div class="profile-stat"><div class="profile-stat-icon">' + s.icon + '</div>' +
      '<div class="profile-stat-value">' + s.value + '</div>' +
      '<div class="profile-stat-label">' + s.label + '</div></div>'
    ).join('');

    $('#profile-joined').textContent = 'Joined ' + student.joinedDate + ' · ' + student.stickers + ' stickers earned';
  }

  function renderTreasure(student) {
    const pwLen = data.settings.treasurePassword.length;
    const container = $('#password-inputs');
    container.innerHTML = '';

    for (let i = 0; i < pwLen; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'password-box';
      input.dataset.index = i;
      input.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase();
        if (e.target.value && i < pwLen - 1) {
          container.children[i + 1].focus();
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && i > 0) {
          container.children[i - 1].focus();
        }
      });
      container.appendChild(input);
    }

    $('#unlock-treasure').onclick = () => {
      const entered = Array.from(container.querySelectorAll('.password-box'))
        .map(inp => inp.value.toUpperCase())
        .join('');

      if (entered === data.settings.treasurePassword.toUpperCase()) {
        student.treasureUnlocked = true;
        saveData();
        showCelebration();
      } else {
        toast('Incorrect password. Decode your artifact symbols!', 'error');
        $('#treasure-chest').style.animation = 'none';
        setTimeout(() => { $('#treasure-chest').style.animation = ''; }, 100);
      }
    };
  }

  function showCelebration() {
    const cel = $('#celebration');
    cel.classList.remove('hidden');

    const confettiEl = $('#confetti');
    confettiEl.innerHTML = '';
    const colors = ['#f4b942', '#57cc99', '#e76f51', '#12355b', '#fff'];
    for (let i = 0; i < 80; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[randomInt(0, colors.length - 1)];
      piece.style.animationDelay = Math.random() * 2 + 's';
      piece.style.animationDuration = (2 + Math.random() * 2) + 's';
      confettiEl.appendChild(piece);
    }

    setTimeout(() => {
      cel.classList.add('hidden');
    }, 6000);
  }

  /* ─── Teacher App ─── */
  function enterTeacherApp() {
    showScreen('#teacher-app');
    updatePendingBadges();
    navigateTeacher('dashboard');
  }

  function renderTeacherPage(page) {
    const titles = {
      dashboard: ['Teacher Dashboard', 'Manage your crew\'s progress'],
      students: ['Students', 'View and manage your crew'],
      'daily-missions': ['Daily Missions', 'Create and review mission submissions'],
      rewards: ['Rewards', 'Assign artifacts to students'],
      grades: ['Grades', 'Overview of student performance'],
      settings: ['Settings', 'Configure treasure password and symbols']
    };
    const t = titles[page] || titles.dashboard;
    $('#teacher-header-title').textContent = t[0];
    $('#teacher-header-sub').textContent = t[1];

    switch (page) {
      case 'dashboard': renderDashboard(); break;
      case 'students': renderStudentsTable(); break;
      case 'daily-missions': renderDailyMissionsPage(); break;
      case 'rewards': break;
      case 'grades': renderQuizStats(); renderReports(); break;
      case 'settings': renderSettings(); break;
    }
  }

  function renderStudentsTable(filter = '') {
    const tbody = $('#students-tbody');
    const q = filter.toLowerCase();
    const students = data.students.filter(s =>
      !q || s.name.toLowerCase().includes(q)
    );

    tbody.innerHTML = students.map(s =>
      '<tr>' +
      '<td><div class="student-cell"><span class="student-cell-avatar">' + avatarImgHtml(s.avatar) + '</span>' + s.name + '</div></td>' +
      '<td>' + s.mapPieces + '/' + TOTAL_MAP_PIECES + '</td>' +
      '<td>' + s.artifacts.length + '</td>' +
      '<td>' + s.grades.homework + '%</td>' +
      '<td>' + s.grades.attendance + '%</td>' +
      '<td>' + s.grades.quiz + '%</td>' +
      '<td><div class="action-btns">' +
      '<button class="action-btn" title="View Profile" data-action="profile" data-id="' + s.id + '">👁</button>' +
      '<button class="action-btn" title="Edit" data-action="edit" data-id="' + s.id + '">✏️</button>' +
      '<button class="action-btn action-btn-delete" title="Delete Student" data-action="delete" data-id="' + s.id + '" data-name="' + s.name.replace(/"/g, '&quot;') + '">🗑️</button>' +
      '<button class="action-btn" title="Add Reward" data-action="reward" data-id="' + s.id + '">🎁</button>' +
      '</div></td></tr>'
    ).join('');

    tbody.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (btn.dataset.action === 'profile') openStudentProfile(id);
        if (btn.dataset.action === 'edit') openEditStudent(id);
        if (btn.dataset.action === 'delete') deleteStudent(id, btn.dataset.name);
        if (btn.dataset.action === 'reward') openRewardModal(id);
      });
    });
  }

  function openStudentProfile(id) {
    const student = getStudent(id);
    if (!student) return;

    const body = $('#student-profile-body');
    body.innerHTML =
      '<div class="sp-header">' +
      '<span class="sp-avatar">' + avatarImgHtml(student.avatar) + '</span>' +
      '<div><h3>Captain ' + student.name + '</h3>' +
      '<p class="text-muted">' + student.rank + ' · Map: ' + student.mapPieces + '/' + TOTAL_MAP_PIECES + ' · Artifacts: ' + student.artifacts.length + '</p></div></div>' +
      '<div class="sp-grades" id="sp-grades"></div>' +
      '<div class="sp-actions">' +
      '<button class="btn btn-primary" data-sp="homework">+ Homework</button>' +
      '<button class="btn btn-primary" data-sp="attendance">+ Attendance</button>' +
      '<button class="btn btn-primary" data-sp="participation">+ Participation</button>' +
      '<button class="btn btn-primary" data-sp="quiz">+ Quiz</button>' +
      '<button class="btn btn-accent" data-sp="mapPiece">+ Map Piece</button>' +
      '</div>';

    const gradesEl = body.querySelector('#sp-grades');
    gradesEl.innerHTML = GRADE_KEYS.map(g =>
      '<div class="sp-grade-item"><label>' + g.label + '</label>' +
      '<input type="number" min="0" max="100" value="' + student.grades[g.key] + '" data-grade="' + g.key + '"></div>'
    ).join('');

    gradesEl.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('change', () => {
        student.grades[inp.dataset.grade] = Math.min(100, Math.max(0, parseInt(inp.value) || 0));
        updateStudentRank(student);
        saveData();
        toast('Grade updated.', 'success');
      });
    });

    body.querySelectorAll('[data-sp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.sp;
        if (action === 'mapPiece') {
          if (student.mapPieces >= TOTAL_MAP_PIECES) {
            toast('Student already has all map pieces!', 'error');
            return;
          }
          student.mapPieces++;
          completeMissionFor(student, 'quiz');
          toast('Map piece awarded! (' + student.mapPieces + '/' + TOTAL_MAP_PIECES + ')', 'success');
        } else {
          student.grades[action] = Math.min(100, (student.grades[action] || 0) + randomInt(3, 8));
          completeMissionFor(student, action);
          updateStudentRank(student);
          toast(capitalize(action) + ' progress added!', 'success');
        }
        saveData();
        openStudentProfile(id);
      });
    });

    $('#sp-modal-title').textContent = 'Captain ' + student.name;
    openModal('#student-profile-modal');
  }

  function completeMissionFor(student, key) {
    if (student.missions[key]) {
      student.missions[key].completed = true;
      student.missions[key].date = todayStr();
    }
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function openEditStudent(id) {
    const student = getStudent(id);
    if (!student) return;

    $('#edit-student-id').value = id;
    $('#edit-student-name').value = student.name;
    editSelectedAvatar = resolveAvatarId(student.avatar);
    buildAvatarPicker('#edit-student-avatars', editSelectedAvatar, (a) => { editSelectedAvatar = a; });
    openModal('#edit-student-modal');
  }

  function openRewardModal(studentId) {
    populateRewardModal();
    if (studentId) $('#reward-student').value = studentId;
    openModal('#reward-modal');
  }

  function populateRewardModal() {
    const select = $('#reward-student');
    select.innerHTML = data.students.map(s =>
      '<option value="' + s.id + '">' + s.name + '</option>'
    ).join('');

    const grid = $('#reward-artifacts');
    grid.innerHTML = Object.entries(ARTIFACTS).map(([key, art]) =>
      '<button type="button" class="artifact-select-btn' + (selectedRewardArtifact === key ? ' selected' : '') + '" data-artifact="' + key + '">' +
      '<span class="as-icon">' + art.icon + '</span>' + art.name + '</button>'
    ).join('');

    grid.querySelectorAll('.artifact-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.artifact-select-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedRewardArtifact = btn.dataset.artifact;
      });
    });

    selectedRewardArtifact = null;
  }

  function saveReward() {
    const studentId = $('#reward-student').value;
    const reason = $('#reward-reason').value;
    const customReason = $('#reward-custom-reason').value.trim();
    const finalReason = reason === 'Custom' ? (customReason || 'Special Reward') : reason;

    if (!selectedRewardArtifact) {
      toast('Please select an artifact.', 'error');
      return;
    }

    const student = getStudent(studentId);
    if (!student) return;

    student.artifacts.push({
      id: uid(),
      type: selectedRewardArtifact,
      date: formatDate(new Date()),
      reason: finalReason
    });
    student.stickers++;

    if (['Homework', 'Quiz'].includes(finalReason)) {
      completeMissionFor(student, finalReason === 'Homework' ? 'homework' : 'quiz');
    }
    if (finalReason === 'Attendance') completeMissionFor(student, 'attendance');
    if (finalReason === 'Participation') completeMissionFor(student, 'participation');

    saveData();
    closeModals();
    toast('Reward added to ' + student.name + '\'s collection!', 'success');
    renderStudentsTable($('#student-search').value);
  }

  function renderQuizStats() {
    const container = $('#quiz-stats');
    container.innerHTML = data.students.map(s =>
      '<div class="report-card glass"><h4>' + s.name + '</h4>' +
      '<div class="report-value">' + s.grades.quiz + '%</div></div>'
    ).join('');
  }

  function renderReports() {
    const grid = $('#reports-grid');
    const totalStudents = data.students.length;
    const avgMap = totalStudents
      ? Math.round(data.students.reduce((a, s) => a + s.mapPieces, 0) / totalStudents * 10) / 10
      : 0;
    const totalArtifacts = data.students.reduce((a, s) => a + s.artifacts.length, 0);
    const avgHomework = totalStudents
      ? Math.round(data.students.reduce((a, s) => a + s.grades.homework, 0) / totalStudents)
      : 0;

    grid.innerHTML = [
      { label: 'Total Students', value: totalStudents },
      { label: 'Avg Map Progress', value: avgMap + '/' + TOTAL_MAP_PIECES },
      { label: 'Total Artifacts', value: totalArtifacts },
      { label: 'Avg Homework', value: avgHomework + '%' }
    ].map(r =>
      '<div class="report-card glass"><h4>' + r.label + '</h4><div class="report-value">' + r.value + '</div></div>'
    ).join('');
  }

  function renderSettings() {
    const container = $('#artifact-letters-settings');
    container.innerHTML = Object.entries(ARTIFACTS).map(([key, art]) =>
      '<div class="setting-item">' +
      '<span>' + art.icon + '</span>' +
      '<span style="flex:1;font-size:0.85rem">' + art.name + '</span>' +
      '<input type="text" maxlength="1" data-artifact-key="' + key + '" value="' +
      (data.settings.artifactLetters[key] || '') + '">' +
      '</div>'
    ).join('');

    $('#treasure-password-input').value = data.settings.treasurePassword;
  }

  function saveSettings() {
    const inputs = $$('#artifact-letters-settings input');
    inputs.forEach(inp => {
      data.settings.artifactLetters[inp.dataset.artifactKey] = inp.value.toUpperCase().slice(0, 1);
    });
    data.settings.treasurePassword = $('#treasure-password-input').value.toUpperCase().replace(/[^A-Z]/g, '');
    saveData();
    toast('Settings saved!', 'success');
  }

  function addStudent() {
    const name = $('#new-student-name').value.trim();
    const pass = $('#new-student-pass').value;

    if (!name || !pass) {
      toast('Name and password required.', 'error');
      return;
    }
    if (data.students.some(s => s.name.toLowerCase() === name.toLowerCase())) {
      toast('Student already exists.', 'error');
      return;
    }

    const student = {
      id: uid(),
      name,
      password: pass,
      role: 'student',
      avatar: newStudentAvatar,
      mapPieces: 0,
      artifacts: [],
      grades: { homework: 0, attendance: 0, quiz: 0, participation: 0, projects: 0 },
      missions: {},
      rank: 'Cabin Boy',
      rankProgress: 0,
      stickers: 0,
      joinedDate: formatDate(new Date()),
      treasureUnlocked: false,
      missionProgress: {}
    };
    MISSIONS.forEach(m => { student.missions[m.key] = { completed: false, date: todayStr() }; });

    data.students.push(student);
    saveData();
    closeModals();
    toast('Student ' + name + ' added!', 'success');
    renderStudentsTable();
  }

  function saveEditStudent() {
    const id = $('#edit-student-id').value;
    const student = getStudent(id);
    if (!student) return;

    student.name = $('#edit-student-name').value.trim() || student.name;
    student.avatar = resolveAvatarId(editSelectedAvatar);
    saveData();
    closeModals();
    toast('Profile updated.', 'success');
    renderStudentsTable($('#student-search').value);
  }

  function deleteStudent(id, name) {
    const studentId = id || $('#edit-student-id').value;
    const student = getStudent(studentId);
    if (!student) return;

    const displayName = name || student.name;
    if (!confirm('Delete ' + displayName + ' permanently? All their progress, artifacts, and grades will be removed.')) return;

    data.students = data.students.filter(s => s.id !== studentId);
    saveData();

    if (session && session.role === 'student' && session.userId === studentId) {
      session = null;
      saveSession();
    }

    closeModals();
    toast(displayName + ' has been deleted.', 'success');
    renderStudentsTable($('#student-search').value);
  }

  function resetPassword() {
    const id = $('#edit-student-id').value;
    const student = getStudent(id);
    if (!student) return;

    const newPass = prompt('Enter new password for ' + student.name + ':');
    if (!newPass || newPass.length < 4) {
      toast('Password must be at least 4 characters.', 'error');
      return;
    }
    student.password = newPass;
    saveData();
    toast('Password reset successfully.', 'success');
  }

  /* ─── Event Bindings ─── */
  function initNavigation() {
    const sidebar = $('#student-sidebar');
    $('#student-menu-btn')?.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    $$('#student-sidebar .nav-item[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigateStudent(btn.dataset.page);
        sidebar.classList.remove('open');
      });
    });
    $$('#student-bottom-nav .bottom-nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigateStudent(btn.dataset.page));
    });
    $$('.teacher-sidebar .nav-item[data-tpage]').forEach(btn => {
      btn.addEventListener('click', () => navigateTeacher(btn.dataset.tpage));
    });
    $$('.teacher-bottom-nav .bottom-nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigateTeacher(btn.dataset.tpage));
    });
  }

  function initTeacherEvents() {
    $('#student-search').addEventListener('input', (e) => {
      renderStudentsTable(e.target.value);
    });

    $('#add-student-btn').addEventListener('click', () => {
      $('#new-student-name').value = '';
      $('#new-student-pass').value = '';
      newStudentAvatar = AVATARS[0].id;
      buildAvatarPicker('#new-student-avatars', newStudentAvatar, (a) => { newStudentAvatar = a; });
      openModal('#add-student-modal');
    });

    $('#save-new-student').addEventListener('click', addStudent);
    $('#save-edit-student').addEventListener('click', saveEditStudent);
    $('#delete-student-btn').addEventListener('click', () => deleteStudent());
    $('#reset-password-btn').addEventListener('click', resetPassword);

    $('#quick-add-reward').addEventListener('click', () => openRewardModal());
    $('#open-reward-modal').addEventListener('click', () => openRewardModal());
    $('#save-reward').addEventListener('click', saveReward);

    $('#reward-reason').addEventListener('change', (e) => {
      $('#reward-custom-reason').classList.toggle('hidden', e.target.value !== 'Custom');
    });

    $('#save-settings').addEventListener('click', saveSettings);

    $('#create-mission-btn').addEventListener('click', () => openMissionModal());
    $('#publish-mission').addEventListener('click', publishMission);
    $('#save-captain-message').addEventListener('click', saveCaptainMessage);

    $('#teacher-notifications').addEventListener('click', () => {
      navigateTeacher('daily-missions');
      switchMissionTab('pending');
    });

    $$('.missions-tab').forEach(tab => {
      tab.addEventListener('click', () => switchMissionTab(tab.dataset.mtab));
    });

    $('#mission-image').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const valid = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!valid.includes(file.type)) {
        toast('Please upload jpg, jpeg, png, or gif only.', 'error');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast('Image must be under 2MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        missionImageData = ev.target.result;
        $('#mission-preview-img').src = missionImageData;
        $('#mission-image-preview').classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    });

    $('#remove-mission-image').addEventListener('click', () => {
      missionImageData = null;
      $('#mission-image').value = '';
      $('#mission-image-preview').classList.add('hidden');
    });

    $$('[data-close]').forEach(btn => {
      btn.addEventListener('click', closeModals);
    });
    $('#modal-overlay').addEventListener('click', (e) => {
      if (e.target === $('#modal-overlay')) closeModals();
    });
  }

  /* ─── Init ─── */
  function init() {
    loadData();
    loadSession();
    initAuth();
    initNavigation();
    initTeacherEvents();

    if (session) {
      if (session.role === 'teacher') {
        enterTeacherApp();
      } else if (session.role === 'student') {
        enterStudentApp();
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
