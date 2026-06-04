const { ipcRenderer } = require('electron');

const RARITY_ORDER = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };

function renderCollection(collection, highlightNew = null) {
  const $list    = document.getElementById('fish-list');
  const $empty   = document.getElementById('empty-msg');
  const $total   = document.getElementById('total-caught');
  const $species = document.getElementById('species-count');

  const entries = Object.values(collection);

  if (entries.length === 0) {
    $empty.style.display = 'block';
    $total.textContent   = '0 caught';
    $species.textContent = '0 / 10 species';
    return;
  }

  $empty.style.display = 'none';

  entries.sort((a, b) => {
    const rd = RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity];
    return rd !== 0 ? rd : a.name.localeCompare(b.name);
  });

  const totalCaught = entries.reduce((s, e) => s + e.count, 0);
  $total.textContent   = `${totalCaught} caught`;
  $species.textContent = `${entries.length} / 10 species`;

  $list.innerHTML = '';
  entries.forEach(e => {
    const div = document.createElement('div');
    div.className = 'fish-entry';
    if (e.name === highlightNew) div.classList.add('new-catch');

    div.innerHTML = `
      <div class="fe-emoji">${e.emoji}</div>
      <div class="fe-info">
        <div class="fe-name">${e.name}</div>
        <div class="fe-rarity r-${e.rarity}">${e.rarity}</div>
      </div>
      <div class="fe-stats">
        <div class="fe-size">${e.maxSize}"</div>
        <div class="fe-size-label">longest</div>
        <div class="fe-count">×${e.count} caught</div>
      </div>
    `;
    $list.appendChild(div);
  });
}

// Load on open
ipcRenderer.invoke('get-collection').then(col => renderCollection(col));

// Live updates when a fish is caught while the panel is open
ipcRenderer.on('collection-updated', (event, col) => {
  // The latest entry is the one just added — find the newest by checking count
  renderCollection(col);
});

document.getElementById('close-btn').addEventListener('click', () => {
  ipcRenderer.send('close-collection');
});

window.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'w') ipcRenderer.send('close-collection');
});
