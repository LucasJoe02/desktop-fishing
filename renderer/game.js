const { ipcRenderer } = require('electron');

const FISH = [
  { name: 'Bluegill',        emoji: '🐟', min: 4,  max: 10, weight: 30, rarity: 'Common'    },
  { name: 'Yellow Perch',    emoji: '🐠', min: 6,  max: 14, weight: 24, rarity: 'Common'    },
  { name: 'Common Carp',     emoji: '🐡', min: 14, max: 30, weight: 16, rarity: 'Uncommon'  },
  { name: 'Largemouth Bass', emoji: '🐟', min: 10, max: 24, weight: 12, rarity: 'Uncommon'  },
  { name: 'Channel Catfish', emoji: '🐠', min: 12, max: 28, weight: 8,  rarity: 'Uncommon'  },
  { name: 'Rainbow Trout',   emoji: '🐡', min: 8,  max: 20, weight: 5,  rarity: 'Rare'      },
  { name: 'Northern Pike',   emoji: '🐟', min: 18, max: 40, weight: 3,  rarity: 'Rare'      },
  { name: 'Walleye',         emoji: '🐠', min: 12, max: 28, weight: 1.8,rarity: 'Rare'      },
  { name: 'Atlantic Salmon', emoji: '🐡', min: 20, max: 36, weight: 0.8,rarity: 'Epic'      },
  { name: 'Lake Sturgeon',   emoji: '🐟', min: 36, max: 72, weight: 0.4,rarity: 'Legendary' },
];

const S = { CASTING: 0, WAITING: 1, NIBBLE: 2, BITE: 3, REELING: 4, CATCH: 5, MISSED: 6 };

let state = S.CASTING;
let stateTimer = null;
let biteTimer = null;
let pendingFish = null;
let pendingSize = 0;

// Bobber animation
let bobPhase = 0;
let bobBaseY = 200;
let bobVisible = false;
let reelProgress = 0;

const BOBBER_X = 128;
const LINE_X1 = 88, LINE_Y1 = 108;

// DOM
const $charGroup = document.getElementById('char-group');
const $biteInd = document.getElementById('bite-ind');
const $status  = document.getElementById('status-text');
const $notif   = document.getElementById('catch-notif');
const $cnEmoji = document.getElementById('cn-emoji');
const $cnName  = document.getElementById('cn-name');
const $cnSize  = document.getElementById('cn-size');
const $cnNew   = document.getElementById('cn-new');
const $fl      = document.getElementById('fl');
const $bobR    = document.getElementById('bob-r');
const $bobW    = document.getElementById('bob-w');

function rand(min, max) { return Math.round(min + Math.random() * (max - min)); }

function pickFish() {
  const total = FISH.reduce((s, f) => s + f.weight, 0);
  let r = Math.random() * total;
  for (const f of FISH) { r -= f.weight; if (r <= 0) return f; }
  return FISH[0];
}

function setBobberPos(y) {
  $fl.setAttribute('x2', BOBBER_X);
  $fl.setAttribute('y2', y - 4);
  $bobR.setAttribute('cy', y);
  $bobW.setAttribute('cy', y + 5);
}

function setBobberVisible(v) {
  const op = v ? '1' : '0';
  $bobR.setAttribute('opacity', op);
  $bobW.setAttribute('opacity', op);
  $fl.setAttribute('stroke-opacity', v ? '.55' : '.15');
}

function clearTimers() {
  clearTimeout(stateTimer);
  clearTimeout(biteTimer);
}

function setState(s) {
  clearTimers();
  state = s;
  $charGroup.classList.remove('excited');
  $biteInd.classList.remove('show');
  $status.classList.remove('bite-text');

  switch (s) {
    case S.CASTING:
      bobVisible = false;
      setBobberVisible(false);
      bobBaseY = 200;
      reelProgress = 0;
      $status.textContent = 'Casting...';
      stateTimer = setTimeout(() => {
        bobVisible = true;
        setBobberVisible(true);
        setState(S.WAITING);
      }, 1400);
      break;

    case S.WAITING:
      $status.textContent = 'Fishing...';
      stateTimer = setTimeout(() => setState(S.NIBBLE), rand(22000, 75000));
      break;

    case S.NIBBLE:
      $status.textContent = '...';
      stateTimer = setTimeout(() => setState(S.BITE), rand(3000, 7000));
      break;

    case S.BITE:
      pendingFish = pickFish();
      pendingSize = rand(pendingFish.min, pendingFish.max);
      $charGroup.classList.add('excited');
      $biteInd.classList.add('show');
      $status.classList.add('bite-text');
      $status.textContent = 'Fish on! Click!';
      biteTimer = setTimeout(() => setState(S.MISSED), rand(8000, 12000));
      break;

    case S.REELING:
      $status.textContent = 'Reeling in...';
      $charGroup.classList.add('excited');
      stateTimer = setTimeout(() => setState(S.CATCH), 1400);
      break;

    case S.CATCH:
      $status.classList.remove('bite-text');
      bobVisible = false;
      setBobberVisible(false);
      showCatch();
      stateTimer = setTimeout(() => {
        hideNotif();
        setTimeout(() => setState(S.CASTING), 350);
      }, 3200);
      break;

    case S.MISSED:
      $status.textContent = "Got away! 😢";
      stateTimer = setTimeout(() => setState(S.CASTING), 2200);
      break;
  }
}

async function showCatch() {
  $cnEmoji.textContent = pendingFish.emoji;
  $cnName.textContent  = pendingFish.name;
  $cnSize.textContent  = `${pendingSize}" · ${pendingFish.rarity}`;
  $cnNew.classList.remove('show');
  $notif.classList.remove('show', 'hide');

  const result = await ipcRenderer.invoke('add-fish', {
    name: pendingFish.name,
    emoji: pendingFish.emoji,
    size: pendingSize,
    rarity: pendingFish.rarity,
  });

  if (result.isNew) $cnNew.classList.add('show');

  $status.textContent = `Caught a ${pendingFish.name}!`;
  void $notif.offsetWidth;
  $notif.classList.add('show');
}

function hideNotif() {
  $notif.classList.remove('show');
  $notif.classList.add('hide');
  setTimeout(() => $notif.classList.remove('hide'), 350);
}

// Animation loop
function loop() {
  bobPhase += 0.05;

  let amp = 0, freq = 1;
  if      (state === S.WAITING) { amp = 2;  freq = 1;   }
  else if (state === S.NIBBLE)  { amp = 5;  freq = 2.8; }
  else if (state === S.BITE)    { amp = 9;  freq = 5;   }
  else if (state === S.REELING) {
    bobBaseY = Math.max(158, bobBaseY - 1.8);
  }

  const y = bobBaseY + Math.sin(bobPhase * freq) * amp;
  if (bobVisible) setBobberPos(y);

  requestAnimationFrame(loop);
}

// Click to catch fish
document.getElementById('game').addEventListener('click', (e) => {
  if (e.target.closest('#collection-btn') || e.target.closest('#quit-btn')) return;
  if (state === S.BITE) {
    clearTimeout(biteTimer);
    setState(S.REELING);
  }
});

document.getElementById('collection-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  ipcRenderer.send('open-collection');
});

document.getElementById('quit-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  ipcRenderer.send('quit-app');
});

// Click-through management
const $game = document.getElementById('game');
$game.addEventListener('mouseenter', () => ipcRenderer.send('mouse-enter'));
$game.addEventListener('mouseleave', () => { if (!isDragging) ipcRenderer.send('mouse-leave'); });

// Drag to reposition window
const $statusBar = document.getElementById('status-bar');
let isDragging = false;
let dragOffsetX = 0, dragOffsetY = 0;

$statusBar.addEventListener('mousedown', (e) => {
  if (e.target.closest('button')) return;
  isDragging = true;
  dragOffsetX = e.screenX - window.screenX;
  dragOffsetY = e.screenY - window.screenY;
  $statusBar.classList.add('dragging');
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  ipcRenderer.send('move-window', {
    x: Math.round(e.screenX - dragOffsetX),
    y: Math.round(e.screenY - dragOffsetY),
  });
});

window.addEventListener('mouseup', () => {
  if (!isDragging) return;
  isDragging = false;
  $statusBar.classList.remove('dragging');
  // Re-enable click-through if mouse has left the widget
  ipcRenderer.send('mouse-leave');
});

setState(S.CASTING);
loop();
