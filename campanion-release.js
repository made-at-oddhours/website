// CAMPANION: official public release data, no credentials or tracking.
// One stable full-installer asset per latest release: CAMPANION-LATEST.zip.
(() => {
  'use strict';
  const card = document.getElementById('downloads');
  if (!card) return;
  const button = card.querySelector('.download-main');
  const label = document.getElementById('campanion-download-label');
  const version = document.getElementById('campanion-release-version');
  const date = document.getElementById('campanion-release-date');
  const game = document.getElementById('campanion-game-patch');
  const patch = document.getElementById('campanion-patch-link');
  if (![button,label,version,date,game,patch].every(Boolean)) return;
  const base = 'https://github.com/made-at-oddhours/campanion/releases/latest';
  const stable = base + '/download/CAMPANION-LATEST.zip';
  const api = 'https://api.github.com/repos/made-at-oddhours/campanion/releases/latest';
  const th = document.documentElement.lang.toLowerCase().startsWith('th');
  const tr = (en,thai) => th ? thai : en;
  patch.textContent = tr('Update patch ↗','อัปเดตแพตช์ ↗');
  patch.title = tr('For existing installations','สำหรับผู้ที่ติดตั้งแล้ว');
  patch.href = base;

  const datePattern = /\b(\d{2}\.\d{2}\.\d{2})\b/;
  function releaseDate(r) {
    // Prefer the CAMPANION patch date chosen by the creator, not publication time.
    const titleDate = String(r.name || '').match(datePattern);
    if (titleDate) return titleDate[1];
    for (const a of (Array.isArray(r.assets) ? r.assets : [])) {
      const d = String(a.name || '').match(/^CAMPANION-PATCH-(\d{2}\.\d{2}\.\d{2})\.zip$/i);
      if (d) return d[1];
    }
    const p = new Date(r.published_at || '');
    if (!Number.isFinite(p.valueOf())) return '';
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',day:'2-digit',month:'2-digit',year:'2-digit'}).formatToParts(p);
    return ['day','month','year'].map(type=>parts.find(x=>x.type===type)?.value || '').join('.');
  }
  function gamePatch(r) {
    const body = String(r.body || '');
    // Optional invisible metadata for future notes; recognise the existing News line.
    const m = body.match(/<!--\s*campanion-game-patch\s*:\s*(v?\d+\.\d+\.\d+(?:[-.][a-z0-9]+)?)\s*-->/i)
           || body.match(/(?:Latest\s+game\s+patch|Night\s+Camp(?:\s+game)?\s+patch|Game\s+patch)\s*[:(]?\s*(v?\d+\.\d+\.\d+(?:[-.][a-z0-9]+)?)/i);
    if (!m) return '';
    return m[1].toLowerCase().startsWith('v') ? m[1] : 'v'+m[1];
  }
  function defaultState() {
    button.href = stable;
    button.setAttribute('download','');
    label.textContent = tr('Download','ดาวน์โหลด');
    version.textContent = tr('FULL INSTALLER','ตัวติดตั้งเต็ม');
    date.textContent = tr('Latest update on GitHub','อัปเดตล่าสุดบน GitHub');
    game.hidden = true;
  }
  function paint(r) {
    if (!r || r.draft || r.prerelease || !/^v?\d+\.\d+\.\d+(?:[.-][a-z0-9.-]+)?$/i.test(String(r.tag_name || ''))) throw Error('Invalid release');
    const assets = Array.isArray(r.assets) ? r.assets : [];
    const full = assets.some(a=>a.name === 'CAMPANION-LATEST.zip' && (!a.state || a.state === 'uploaded') && Number(a.size)>0);
    if (full) {
      button.href = stable;
      button.setAttribute('download','');
      label.textContent = tr('Download','ดาวน์โหลด');
      version.textContent = r.tag_name;
      const d = releaseDate(r);
      date.textContent = tr('Latest update','อัปเดตล่าสุด') + (d ? ' · '+d : '');
      const patchName = gamePatch(r);
      game.textContent = patchName ? 'Night Camp '+patchName : '';
      game.hidden = !patchName;
    } else {
      // Never mistake an incremental patch for a new-install archive.
      button.href = base;
      button.removeAttribute('download');
      label.textContent = tr('View latest release','ดูอัปเดตล่าสุด');
      version.textContent = r.tag_name;
      date.textContent = tr('Full installer not attached yet','กำลังรอไฟล์ติดตั้งเต็ม');
      game.hidden = true;
    }
  }
  let running = false, lastCheck = 0;
  async function refresh() {
    if (running || Date.now()-lastCheck < 120000) return;
    running = true; lastCheck = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const response = await fetch(api,{headers:{Accept:'application/vnd.github+json'},cache:'no-cache',signal:controller.signal,credentials:'omit'});
      if (!response.ok) throw Error('Release lookup unavailable');
      paint(await response.json());
    } catch {
      // No guessed/stale version on failure. The stable latest asset URL remains usable.
      defaultState();
    } finally { clearTimeout(timeout); running = false; }
  }
  defaultState();
  refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh();});
  window.addEventListener('focus',refresh);
})();
