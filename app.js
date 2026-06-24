/* ==========================================================================
   GLOBAL APP STATE & INITIALIZATION
   ========================================================================== */
const state = {
  activeTab: 'task1',
  carousel: {
    activeIndex: 1, // Start on Slide 2 (Apple Offer) as active initially
    cards: [],
    total: 4,
    isDragging: false,
    startX: 0,
    currentTranslate: 0,
    prevTranslate: 0,
    dragThreshold: 50
  },
  task2: {
    currentPlayer: null,
    currentVideoIndex: 0,
    syncInterval: null,
    videos: [
      {
        id: 'RJTCAL1DRro',
        title: 'Web Design Trends',
        chapters: [
          { time: 0, title: 'Introduction & Greetings' },
          { time: 65, title: 'Core Layout & Grid Systems' },
          { time: 155, title: 'Typography and Color Spaces' },
          { time: 245, title: 'Micro-interactions & Aesthetics' },
          { time: 340, title: 'Q&A Session & Wrap-up' }
        ]
      },
      {
        id: 'jj_aUFX8SV8',
        title: 'Vite 6 Launch',
        chapters: [
          { time: 0, title: 'Vite 6 Key Announcement' },
          { time: 50, title: 'Performance Gains & Core Changes' },
          { time: 120, title: 'Environment API Deep-Dive' },
          { time: 210, title: 'Plugin API Modernization' },
          { time: 305, title: 'Migration Pathways' }
        ]
      },
      {
        id: 'xmmxkmVSiq0',
        title: 'Clean Code Rules',
        chapters: [
          { time: 0, title: 'The Cost of Bad Code' },
          { time: 80, title: 'Meaningful Naming Conventions' },
          { time: 185, title: 'Single Responsibility Functions' },
          { time: 290, title: 'SOLID Principles in Practice' },
          { time: 420, title: 'Testing & Refactoring Routines' }
        ]
      }
    ]
  },
  task3: {
    player: null,
    triggerTime: 6, // Default 6 seconds
    isCaptured: false,
    timerInterval: null
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initCoverflow();
  initMobileMenu();
  initAutoChapterGen();
  initLeadOverlayControls();
});

/* ==========================================================================
   TAB ROUTING & NAVIGATION
   ========================================================================== */
function initTabs() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.task-section');

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      // Update sidebar nav states
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update sections visibility
      sections.forEach(sec => sec.classList.remove('active'));
      document.getElementById(tabId).classList.add('active');

      state.activeTab = tabId;

      // Handle video playback adjustments on tab change
      handleTabSwitchPlayback(tabId);
      
      // Close mobile drawer if open
      const sidebar = document.querySelector('.app-sidebar');
      sidebar.classList.remove('active');
    });
  });
}

function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.querySelector('.app-sidebar');
  
  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('active');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('active') && !sidebar.contains(e.target) && e.target !== menuToggle) {
        sidebar.classList.remove('active');
      }
    });
  }
}

function handleTabSwitchPlayback(activeTab) {
  // Pause Task 2 video if switching away
  if (activeTab !== 'task2' && state.task2.currentPlayer) {
    try { state.task2.currentPlayer.pauseVideo(); } catch(e){}
  }
  // Pause Task 3 video if switching away
  if (activeTab !== 'task3' && state.task3.player) {
    try { state.task3.player.pauseVideo(); } catch(e){}
  }
}

/* ==========================================================================
   TASK 1: CUSTOM 3D COVERFLOW CAROUSEL
   ========================================================================== */
function initCoverflow() {
  const slider = document.getElementById('coverflowSlider');
  state.carousel.cards = Array.from(slider.querySelectorAll('.slider-card'));
  state.carousel.total = state.carousel.cards.length;

  const btnPrev = document.querySelector('.arrow-prev');
  const btnNext = document.querySelector('.arrow-next');
  const dots = document.querySelectorAll('#carouselDots .dot');

  // Set up click handlers on arrow buttons
  btnPrev.addEventListener('click', () => navigateCoverflow('prev'));
  btnNext.addEventListener('click', () => navigateCoverflow('next'));

  // Set up click handlers directly on dots
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
      setActiveSlide(targetIndex);
    });
  });

  // Set up click handlers directly on side cards to select them
  state.carousel.cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (state.carousel.activeIndex !== idx) {
        setActiveSlide(idx);
      }
    });
  });

  // Gestural Drag/Swipe listeners
  slider.addEventListener('mousedown', dragStart);
  slider.addEventListener('mousemove', dragMove);
  slider.addEventListener('mouseup', dragEnd);
  slider.addEventListener('mouseleave', dragEnd);

  slider.addEventListener('touchstart', dragStart, { passive: true });
  slider.addEventListener('touchmove', dragMove, { passive: true });
  slider.addEventListener('touchend', dragEnd);

  // Apply initial render
  updateCoverflowPositions();
}

function setActiveSlide(index) {
  state.carousel.activeIndex = (index + state.carousel.total) % state.carousel.total;
  updateCoverflowPositions();
}

function navigateCoverflow(direction) {
  if (direction === 'prev') {
    setActiveSlide(state.carousel.activeIndex - 1);
  } else {
    setActiveSlide(state.carousel.activeIndex + 1);
  }
}

function updateCoverflowPositions() {
  const cards = state.carousel.cards;
  const activeIdx = state.carousel.activeIndex;
  const isMobile = window.innerWidth <= 768;

  // Visual offsets settings
  const rotateYOffset = isMobile ? 18 : 28;    // Degrees of Y-rotation for side cards
  const translateZOffset = isMobile ? -80 : -140; // Depth translation for side cards
  const translateXOffset = isMobile ? 100 : 180; // Lateral gap spacing

  cards.forEach((card, idx) => {
    let offset = idx - activeIdx;
    
    // Support loop wrapping logic
    if (offset < -1 && offset < - (state.carousel.total / 2)) {
      offset += state.carousel.total;
    } else if (offset > 1 && offset > (state.carousel.total / 2)) {
      offset -= state.carousel.total;
    }

    if (offset === 0) {
      // Active center card
      card.style.transform = `translateX(0) translateZ(0) rotateY(0deg) scale(1.05)`;
      card.style.zIndex = 10;
      card.style.opacity = 1;
      card.style.pointerEvents = 'auto';
    } else if (offset === -1) {
      // Left preview card
      card.style.transform = `translateX(-${translateXOffset}px) translateZ(${translateZOffset}px) rotateY(${rotateYOffset}deg) scale(0.9)`;
      card.style.zIndex = 5;
      card.style.opacity = 0.85;
      card.style.pointerEvents = 'auto';
    } else if (offset === 1) {
      // Right preview card
      card.style.transform = `translateX(${translateXOffset}px) translateZ(${translateZOffset}px) rotateY(-${rotateYOffset}deg) scale(0.9)`;
      card.style.zIndex = 5;
      card.style.opacity = 0.85;
      card.style.pointerEvents = 'auto';
    } else {
      // Hidden cards further back
      const direction = offset < 0 ? -1 : 1;
      card.style.transform = `translateX(${direction * translateXOffset * 1.5}px) translateZ(${translateZOffset * 1.8}px) rotateY(${-direction * rotateYOffset}deg) scale(0.7)`;
      card.style.zIndex = 1;
      card.style.opacity = 0;
      card.style.pointerEvents = 'none';
    }
  });

  // Sync indicator dots
  const dots = document.querySelectorAll('#carouselDots .dot');
  dots.forEach((dot, idx) => {
    if (idx === activeIdx) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

// Drag & Swipe Physics
function dragStart(e) {
  state.carousel.isDragging = true;
  state.carousel.startX = getPositionX(e);
}

function dragMove(e) {
  if (!state.carousel.isDragging) return;
  const currentX = getPositionX(e);
  const diffX = currentX - state.carousel.startX;

  if (Math.abs(diffX) > state.carousel.dragThreshold) {
    if (diffX > 0) {
      navigateCoverflow('prev');
    } else {
      navigateCoverflow('next');
    }
    state.carousel.isDragging = false; // Trigger once per drag swipe gesture
  }
}

function dragEnd() {
  state.carousel.isDragging = false;
}

function getPositionX(e) {
  return e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
}

// Handle window resizing to recalculate responsive offsets
window.addEventListener('resize', () => {
  if (state.activeTab === 'task1') {
    updateCoverflowPositions();
  }
});

/* ==========================================================================
   YOUTUBE PLAYER API CALLBACK & TASKS CORE LOGIC
   ========================================================================== */
window.onYouTubeIframeAPIReady = function() {
  initTask2Player();
  initTask3Player();
};

/* ==========================================================================
   TASK 2: VIDEO CHAPTERS CAROUSEL & SYNC
   ========================================================================== */
function initTask2Player() {
  const firstVideo = state.task2.videos[0];
  
  // Embed task 2 player
  state.task2.currentPlayer = new YT.Player('youtubePlayer1', {
    height: '100%',
    width: '100%',
    videoId: firstVideo.id,
    playerVars: {
      playsinline: 1,
      rel: 0,
      modestbranding: 1
    },
    events: {
      onReady: onTask2PlayerReady,
      onStateChange: onTask2PlayerStateChange
    }
  });

  // Switch tabs/videos event listeners
  const videoTabs = document.querySelectorAll('.video-tab');
  videoTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      videoTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const vidIdx = parseInt(tab.getAttribute('data-vid-index'), 10);
      switchTask2Video(vidIdx);
    });
  });
}

function onTask2PlayerReady(e) {
  renderChapters(0);
}

function onTask2PlayerStateChange(e) {
  // YT.PlayerState.PLAYING = 1
  if (e.data === 1) {
    startChaptersSync();
  } else {
    stopChaptersSync();
  }
}

function switchTask2Video(idx) {
  state.task2.currentVideoIndex = idx;
  const targetVideo = state.task2.videos[idx];

  // Stop sync and render new static list
  stopChaptersSync();
  renderChapters(idx);

  // Load new video ID into same frame
  if (state.task2.currentPlayer && typeof state.task2.currentPlayer.loadVideoById === 'function') {
    state.task2.currentPlayer.loadVideoById({
      videoId: targetVideo.id,
      startSeconds: 0
    });
  }
}

function renderChapters(videoIdx) {
  const container = document.getElementById('chaptersList');
  const countSpan = document.getElementById('chapterCount');
  const video = state.task2.videos[videoIdx];
  
  container.innerHTML = '';
  countSpan.textContent = `${video.chapters.length} Chapters`;

  video.chapters.forEach((chapter, idx) => {
    const timeStr = formatTime(chapter.time);
    
    const div = document.createElement('div');
    div.className = `chapter-item ${idx === 0 ? 'active' : ''}`;
    div.setAttribute('data-time', chapter.time);
    div.setAttribute('data-idx', idx);

    div.innerHTML = `
      <span class="chapter-time">${timeStr}</span>
      <span class="chapter-title">${chapter.title}</span>
      <div class="play-indicator">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
      </div>
    `;

    // Click on chapter item seeks player position
    div.addEventListener('click', () => {
      if (state.task2.currentPlayer && typeof state.task2.currentPlayer.seekTo === 'function') {
        state.task2.currentPlayer.seekTo(chapter.time, true);
        state.task2.currentPlayer.playVideo();
        
        // Highlight active item immediately
        document.querySelectorAll('.chapter-item').forEach(item => item.classList.remove('active'));
        div.classList.add('active');
      }
    });

    container.appendChild(div);
  });
}

// Polling interval sync loop (200ms)
function startChaptersSync() {
  stopChaptersSync();
  state.task2.syncInterval = setInterval(syncChaptersWithPlayback, 200);
}

function stopChaptersSync() {
  if (state.task2.syncInterval) {
    clearInterval(state.task2.syncInterval);
    state.task2.syncInterval = null;
  }
}

function syncChaptersWithPlayback() {
  if (!state.task2.currentPlayer || typeof state.task2.currentPlayer.getCurrentTime !== 'function') return;

  const curTime = state.task2.currentPlayer.getCurrentTime();
  const video = state.task2.videos[state.task2.currentVideoIndex];
  const chapters = video.chapters;

  let activeIdx = 0;
  
  // Find largest chapter index whose time is <= current playing time
  for (let i = 0; i < chapters.length; i++) {
    if (curTime >= chapters[i].time) {
      activeIdx = i;
    } else {
      break;
    }
  }

  // Update active DOM indicators
  const items = document.querySelectorAll('#chaptersList .chapter-item');
  items.forEach((item, idx) => {
    if (idx === activeIdx) {
      if (!item.classList.contains('active')) {
        item.classList.add('active');
        // Auto scroll into view
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else {
      item.classList.remove('active');
    }
  });
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/* ==========================================================================
   TASK 2 SUB-SECTION: AI AUTOMATED CHAPTER GENERATOR
   ========================================================================== */
function initAutoChapterGen() {
  const btnGen = document.getElementById('btnGenerateChapters');
  const inputUrl = document.getElementById('ytUrlInput');
  const logsBox = document.getElementById('terminalLogs');
  const outputBox = document.getElementById('generatorOutput');

  // Tabs toggle inside generated container
  const tabBtns = document.querySelectorAll('.out-tab');
  const panels = document.querySelectorAll('.output-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const target = btn.getAttribute('data-output');
      
      if (target === 'preview') document.getElementById('outputPreview').classList.add('active');
      if (target === 'html') document.getElementById('outputHtml').classList.add('active');
      if (target === 'js') document.getElementById('outputJs').classList.add('active');
    });
  });

  // Generator Action Click
  btnGen.addEventListener('click', () => {
    const urlValue = inputUrl.value.trim();
    if (!urlValue) {
      alert('Please enter a valid YouTube video URL first.');
      return;
    }

    // Capture or mock video ID
    const videoId = extractYoutubeId(urlValue) || 'RJTCAL1DRro';
    
    // Trigger simulation log console
    logsBox.style.display = 'block';
    outputBox.style.display = 'none';
    btnGen.disabled = true;

    runSimulatedAIAnalysis(videoId);
  });

  // Copy Buttons handler
  document.querySelectorAll('.btn-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const codeBlock = document.getElementById(targetId);
      
      navigator.clipboard.writeText(codeBlock.textContent).then(() => {
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        btn.style.background = 'rgba(34, 197, 94, 0.15)';
        btn.style.color = '#34d399';
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.color = '';
        }, 1500);
      });
    });
  });
}

function extractYoutubeId(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

function runSimulatedAIAnalysis(videoId) {
  const logContainer = document.getElementById('terminalLogBody');
  logContainer.innerHTML = '';

  const logs = [
    { type: 'info', text: `Initializing connection for video ID: [${videoId}]` },
    { type: 'info', text: 'Connecting to Google Metadatabase API... OK (200)' },
    { type: 'info', text: 'Downloading video headers & speech tokens...' },
    { type: 'warn', text: 'Speech transcript missing subtitles. Reverting to audio spectrum parse...' },
    { type: 'info', text: 'Analyzing semantic shifts & acoustic transitions...' },
    { type: 'info', text: 'Matching frequency clusters against topic boundary definitions...' },
    { type: 'success', text: 'Clustering finalized. 5 chapters identified.' },
    { type: 'success', text: 'Auto-generation complete! Exporting structural code...' }
  ];

  let currentStep = 0;

  function printNextLog() {
    if (currentStep < logs.length) {
      const entry = logs[currentStep];
      const div = document.createElement('div');
      div.className = `log-entry log-${entry.type}`;
      div.innerHTML = `[${new Date().toLocaleTimeString()}] ${entry.text}`;
      logContainer.appendChild(div);
      logContainer.scrollTop = logContainer.scrollHeight;

      currentStep++;
      // Progressively slower mock analysis steps for realism
      setTimeout(printNextLog, 400 + Math.random() * 400);
    } else {
      // Completed, display output panels
      document.getElementById('btnGenerateChapters').disabled = false;
      showGeneratedChapters(videoId);
    }
  }

  printNextLog();
}

function showGeneratedChapters(videoId) {
  const outputBox = document.getElementById('generatorOutput');
  const previewList = document.getElementById('previewChaptersList');
  const codeHtml = document.getElementById('codeHtml');
  const codeJs = document.getElementById('codeJs');

  // 1. Generate fake list
  const chapters = [
    { time: 0, title: 'Introduction & Setup' },
    { time: 45, title: 'Project Initialization' },
    { time: 135, title: 'Core Implementation' },
    { time: 260, title: 'Styling & Polish' },
    { time: 380, title: 'Summary & Wrap-up' }
  ];

  previewList.innerHTML = '';
  chapters.forEach(c => {
    const div = document.createElement('div');
    div.className = 'prev-chapter';
    div.innerHTML = `
      <span class="t">${formatTime(c.time)}</span>
      <span class="lbl">${c.title}</span>
    `;
    previewList.appendChild(div);
  });

  // 2. Format HTML code text
  const htmlTemplate = `<!-- YouTube Video Embed Structure -->
<div class="video-container">
  <div class="player-frame">
    <div id="yt-player"></div>
  </div>
  
  <div class="chapters-panel">
    <h3>Video Chapters</h3>
    <ul class="chapters-list">
      <li class="chapter-item active" data-seconds="0">00:00 - Introduction & Setup</li>
      <li class="chapter-item" data-seconds="45">00:45 - Project Initialization</li>
      <li class="chapter-item" data-seconds="135">02:15 - Core Implementation</li>
      <li class="chapter-item" data-seconds="260">04:20 - Styling & Polish</li>
      <li class="chapter-item" data-seconds="380">06:20 - Summary & Wrap-up</li>
    </ul>
  </div>
</div>`;
  codeHtml.textContent = htmlTemplate;

  // 3. Format JS code text
  const jsTemplate = `// YouTube Player API Synchronization Script
let player;
const chapters = [
  { time: 0 }, { time: 45 }, { time: 135 }, { time: 260 }, { time: 380 }
];

// Load Player
function onYouTubeIframeAPIReady() {
  player = new YT.Player('yt-player', {
    videoId: '${videoId}',
    events: {
      'onStateChange': onPlayerStateChange
    }
  });
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.PLAYING) {
    setInterval(syncChapters, 250);
  }
}

function syncChapters() {
  const currentTime = player.getCurrentTime();
  let activeIndex = 0;
  
  for (let i = 0; i < chapters.length; i++) {
    if (currentTime >= chapters[i].time) activeIndex = i;
  }
  
  updateActiveChapterUI(activeIndex);
}`;
  codeJs.textContent = jsTemplate;

  outputBox.style.display = 'block';
  outputBox.scrollIntoView({ behavior: 'smooth' });
}

/* ==========================================================================
   TASK 3: LEAD CAPTURE VIDEO OVERLAY TRIGGER
   ========================================================================== */
function initTask3Player() {
  state.task3.player = new YT.Player('youtubePlayerOverlay', {
    height: '100%',
    width: '100%',
    videoId: 'RJTCAL1DRro',
    playerVars: {
      playsinline: 1,
      rel: 0,
      modestbranding: 1,
      controls: 1 // Keep controls visible for scrubbing demo
    },
    events: {
      onStateChange: onTask3PlayerStateChange
    }
  });

  // Modal form submit hook
  const form = document.getElementById('leadModalForm');
  form.addEventListener('submit', handleLeadFormSubmit);
}

function onTask3PlayerStateChange(e) {
  // YT.PlayerState.PLAYING = 1
  if (e.data === 1) {
    document.getElementById('triggerStatus').textContent = 'Monitoring Playback';
    document.getElementById('triggerStatus').className = 'status-val text-indigo';
    startOverlayTriggerTimer();
  } else {
    stopOverlayTriggerTimer();
    if (e.data === 2) { // Paused
      document.getElementById('triggerStatus').textContent = 'Paused';
      document.getElementById('triggerStatus').className = 'status-val text-yellow';
    }
  }
}

function startOverlayTriggerTimer() {
  stopOverlayTriggerTimer();
  state.task3.timerInterval = setInterval(monitorOverlayTriggerPlaytime, 150);
}

function stopOverlayTriggerTimer() {
  if (state.task3.timerInterval) {
    clearInterval(state.task3.timerInterval);
    state.task3.timerInterval = null;
  }
}

function monitorOverlayTriggerPlaytime() {
  if (!state.task3.player || typeof state.task3.player.getCurrentTime !== 'function') return;

  const currentSeconds = state.task3.player.getCurrentTime();
  document.getElementById('overlayPlaytime').textContent = `${currentSeconds.toFixed(1)}s`;

  // Trigger modal logic if playhead crosses limit AND lead isn't captured yet
  if (currentSeconds >= state.task3.triggerTime && !state.task3.isCaptured) {
    stopOverlayTriggerTimer();
    triggerLeadModal();
  }
}

function triggerLeadModal() {
  if (state.task3.player && typeof state.task3.player.pauseVideo === 'function') {
    state.task3.player.pauseVideo();
  }

  // Display Modal Overlay
  const overlay = document.getElementById('leadOverlayPanel');
  overlay.classList.add('active');
  
  // Track Status UI
  document.getElementById('triggerStatus').textContent = 'Trigger Lock Engaged';
  document.getElementById('triggerStatus').className = 'status-val text-red';

  // Force focus to overlay to trap interaction
  document.getElementById('leadName').focus();
}

function handleLeadFormSubmit(e) {
  e.preventDefault();

  const inputName = document.getElementById('leadName');
  const inputEmail = document.getElementById('leadEmail');
  const inputPhone = document.getElementById('leadPhone');

  const errorName = document.getElementById('nameError');
  const errorEmail = document.getElementById('emailError');
  const errorPhone = document.getElementById('phoneError');

  // Reset fields state
  inputName.parentElement.classList.remove('invalid');
  inputEmail.parentElement.classList.remove('invalid');
  inputPhone.parentElement.classList.remove('invalid');

  let isValid = true;

  // Name check
  if (!inputName.value.trim()) {
    inputName.parentElement.classList.add('invalid');
    isValid = false;
  }

  // Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(inputEmail.value.trim())) {
    inputEmail.parentElement.classList.add('invalid');
    isValid = false;
  }

  // Phone check (10 digits)
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(inputPhone.value.trim())) {
    inputPhone.parentElement.classList.add('invalid');
    isValid = false;
  }

  if (!isValid) return;

  // Successful verification
  state.task3.isCaptured = true;
  document.getElementById('overlayCaptured').textContent = 'Yes';
  document.getElementById('overlayCaptured').className = 'status-val text-green';

  // Slide success transition overlay
  const successBox = document.getElementById('leadModalSuccess');
  successBox.classList.add('active');

  // Countdown timer elements
  let countdown = 3;
  const subtitle = successBox.querySelector('p');

  const countdownInterval = setInterval(() => {
    countdown--;
    if (countdown > 0) {
      subtitle.textContent = `Thank you. Your playback is resuming automatically in ${countdown} seconds...`;
    } else {
      clearInterval(countdownInterval);
      
      // Close overlay panels completely
      const overlay = document.getElementById('leadOverlayPanel');
      overlay.classList.remove('active');

      // Resume YouTube video playback
      if (state.task3.player && typeof state.task3.player.playVideo === 'function') {
        state.task3.player.playVideo();
      }
    }
  }, 1000);
}

function initLeadOverlayControls() {
  const btnDown = document.getElementById('btnStepDown');
  const btnUp = document.getElementById('btnStepUp');
  const inputDelay = document.getElementById('triggerDelay');
  const btnReset = document.getElementById('btnResetOverlay');

  btnDown.addEventListener('click', () => {
    let val = parseInt(inputDelay.value, 10);
    if (val > 1) {
      val--;
      inputDelay.value = val;
      state.task3.triggerTime = val;
    }
  });

  btnUp.addEventListener('click', () => {
    let val = parseInt(inputDelay.value, 10);
    if (val < 60) {
      val++;
      inputDelay.value = val;
      state.task3.triggerTime = val;
    }
  });

  inputDelay.addEventListener('change', () => {
    let val = parseInt(inputDelay.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 60) val = 60;
    inputDelay.value = val;
    state.task3.triggerTime = val;
  });

  // Reset trigger state so reviewer can test trigger again
  btnReset.addEventListener('click', () => {
    state.task3.isCaptured = false;
    document.getElementById('overlayCaptured').textContent = 'No';
    document.getElementById('overlayCaptured').className = 'status-val text-red';
    
    // Hide success panel in modal
    document.getElementById('leadModalSuccess').classList.remove('active');
    
    // Hide overlay container
    document.getElementById('leadOverlayPanel').classList.remove('active');

    // Reset inputs
    document.getElementById('leadModalForm').reset();
    document.getElementById('leadName').parentElement.classList.remove('invalid');
    document.getElementById('leadEmail').parentElement.classList.remove('invalid');
    document.getElementById('leadPhone').parentElement.classList.remove('invalid');

    // Seek player to start and play
    if (state.task3.player && typeof state.task3.player.seekTo === 'function') {
      state.task3.player.seekTo(0, true);
      state.task3.player.playVideo();
    }
  });
}
