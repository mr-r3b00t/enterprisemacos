/* =============================================
   Modern macOS Security — Shared Navigation JS
   ============================================= */

// Chapter registry — drives the sidebar and prev/next navigation
const CHAPTERS = [
  { num: '',   title: 'Introduction',                        href: 'index.html',      group: 'Getting Started' },
  { num: '1',  title: 'macOS Security Architecture',         href: 'chapter-01.html', group: 'Foundations' },
  { num: '2',  title: 'Built-in Security Features',          href: 'chapter-02.html', group: 'Foundations' },
  { num: '3',  title: 'Personal Device Security',            href: 'chapter-03.html', group: 'Personal' },
  { num: '4',  title: 'BYOD Security',                       href: 'chapter-04.html', group: 'BYOD & Business' },
  { num: '5',  title: 'Microsoft Intune for macOS',          href: 'chapter-05.html', group: 'BYOD & Business' },
  { num: '6',  title: 'Microsoft Defender for Endpoint',     href: 'chapter-06.html', group: 'BYOD & Business' },
  { num: '7',  title: 'The Device Lifecycle',                href: 'chapter-07.html', group: 'Operations' },
  { num: '8',  title: 'Threats, Detection & Response',       href: 'chapter-08.html', group: 'Operations' },
  { num: '9',  title: 'Advanced Topics',                     href: 'chapter-09.html', group: 'Advanced' },
  { num: '10', title: 'Checklists & Reference',              href: 'chapter-10.html', group: 'Reference' },
  { num: '11', title: '802.1x Network Security',            href: 'chapter-11.html', group: 'Network Security' },
  { num: '12', title: 'VPN Deployment via Intune',          href: 'chapter-12.html', group: 'Network Security' },
];

// ── Sidebar ────────────────────────────────────────────────────────────────

function buildNav() {
  const current = location.pathname.split('/').pop() || 'index.html';
  const container = document.getElementById('sidebar');
  if (!container) return;

  let html = '<div class="sidebar-inner">';
  let lastGroup = null;

  CHAPTERS.forEach((ch, i) => {
    if (ch.group !== lastGroup) {
      html += `<span class="nav-group-label">${ch.group}</span>`;
      lastGroup = ch.group;
    }
    const isActive = (current === ch.href) || (current === '' && ch.href === 'index.html');
    html += `
      <a class="nav-item${isActive ? ' active' : ''}" href="${ch.href}">
        <span class="nav-num">${ch.num}</span>
        <span>${ch.title}</span>
      </a>`;
  });

  html += '</div>';
  container.innerHTML = html;
}

// ── Sidebar toggle ─────────────────────────────────────────────────────────

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  sb.classList.toggle('hidden');
}

// ── Dark / Light mode ──────────────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('themeIcon');
  const lbl  = document.getElementById('themeLbl');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  if (lbl)  lbl.textContent  = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('macos-sec-theme', next);
  applyTheme(next);
}

function loadTheme() {
  const saved = localStorage.getItem('macos-sec-theme');
  // Also respect OS preference if nothing saved
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}

// ── Read progress bar ──────────────────────────────────────────────────────

function updateProgress() {
  const main = document.querySelector('.main');
  const fill = document.getElementById('progressFill');
  if (!main || !fill) return;
  const pct = main.scrollTop / (main.scrollHeight - main.clientHeight) * 100;
  fill.style.width = Math.min(100, pct) + '%';
}

// ── Chapter prev/next ──────────────────────────────────────────────────────

function buildChapterNav(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const current = location.pathname.split('/').pop() || 'index.html';
  const idx = CHAPTERS.findIndex(c => c.href === current);
  const prev = idx > 0  ? CHAPTERS[idx - 1] : null;
  const next = idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  let html = '<div class="chapter-nav">';

  if (prev) {
    html += `
      <a class="chapter-nav-btn prev" href="${prev.href}">
        <span class="nav-direction">← Previous</span>
        <span class="nav-title">${prev.num ? 'Ch ' + prev.num + ': ' : ''}${prev.title}</span>
      </a>`;
  } else {
    html += '<div class="chapter-nav-btn spacer"></div>';
  }

  if (next) {
    html += `
      <a class="chapter-nav-btn next primary" href="${next.href}">
        <span class="nav-direction">Next →</span>
        <span class="nav-title">${next.num ? 'Ch ' + next.num + ': ' : ''}${next.title}</span>
      </a>`;
  } else {
    html += '<div class="chapter-nav-btn spacer"></div>';
  }

  html += '</div>';
  container.innerHTML = html;
}

// ── Interactive checklists ─────────────────────────────────────────────────

function initChecklists() {
  document.querySelectorAll('.check-box').forEach(box => {
    const key = 'chk-' + box.dataset.key;
    // Restore saved state
    if (localStorage.getItem(key) === '1') {
      box.classList.add('checked');
      box.textContent = '✓';
      box.closest('li').classList.add('checked');
    }
    box.addEventListener('click', () => {
      const isChecked = box.classList.toggle('checked');
      box.textContent = isChecked ? '✓' : '';
      box.closest('li').classList.toggle('checked', isChecked);
      localStorage.setItem(key, isChecked ? '1' : '0');
    });
  });
}

// ── Bootstrap ──────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  buildNav();
  buildChapterNav('chapterNav');
  initChecklists();

  const main = document.querySelector('.main');
  if (main) main.addEventListener('scroll', updateProgress, { passive: true });
});
