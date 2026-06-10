// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
}

// ===== MODAL SYSTEM =====
let activeModal = null;
function openModal(data) {
  let overlay = document.getElementById('modalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modalOverlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-image-wrap" id="modalImageWrap"></div>
        <div class="modal-emoji" id="modalEmoji"></div>
        <div class="modal-header">
          <h2 class="modal-title" id="modalTitle"></h2>
          <button class="modal-close" onclick="closeModal()" aria-label="Cerrar">✕</button>
        </div>
        <div class="modal-body">
          <div class="modal-tags" id="modalTags"></div>
          <p id="modalDesc"></p>
          <p id="modalDesc2"></p>
          <div class="modal-info" id="modalInfo"></div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  const imgWrap = document.getElementById('modalImageWrap');
  const emojiEl = document.getElementById('modalEmoji');

  if (data.image) {
    imgWrap.style.display = 'block';
    imgWrap.style.backgroundImage = `url('${data.image}')`;
    imgWrap.innerHTML = `<div class="modal-image-emoji">${data.emoji || ''}</div>`;
    emojiEl.style.display = 'none';
  } else {
    imgWrap.style.display = 'none';
    imgWrap.innerHTML = '';
    emojiEl.style.display = 'block';
    emojiEl.textContent = data.emoji || '';
  }

  document.getElementById('modalTitle').textContent = data.name;
  document.getElementById('modalDesc').textContent = data.desc;
  document.getElementById('modalDesc2').textContent = data.desc2 || '';
  
  const tags = document.getElementById('modalTags');
  tags.innerHTML = (data.tags || []).map(t => `<span class="meta-tag highlight">${t}</span>`).join('');

  const info = document.getElementById('modalInfo');
  info.innerHTML = `
    <div class="modal-info-item"><strong>Departamento</strong><span>${data.depto || '—'}</span></div>
    <div class="modal-info-item"><strong>Dificultad</strong><span>${data.dificultad || '—'}</span></div>
    <div class="modal-info-item"><strong>Mejor época</strong><span>${data.epoca || '—'}</span></div>
    <div class="modal-info-item"><strong>Actividades</strong><span>${data.actividades || '—'}</span></div>
  `;

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  activeModal = overlay;
}

function closeModal() {
  if (activeModal) {
    activeModal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// ===== RENDER CARDS =====
function renderCards(items, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = `
      <div class="no-results" style="grid-column:1/-1">
        <div class="nr-icon">🔍</div>
        <h3>No se encontraron resultados</h3>
        <p>Intenta con otro término de búsqueda.</p>
      </div>`;
    return;
  }

  items.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'dest-card anim-in';
    card.style.animationDelay = `${i * 0.07}s`;
    
    let cardImgStyle = '';
    let emojiHtml = '';
    if (item.image) {
      cardImgStyle = `background-image: url('${item.image}'); background-size: cover; background-position: center;`;
      emojiHtml = `<span class="card-emoji-overlay">${item.emoji}</span>`;
    } else {
      cardImgStyle = `background: ${item.bg || 'linear-gradient(135deg, #1a2a3a, #0d1a2a)'};`;
      emojiHtml = `<span>${item.emoji}</span>`;
    }

    card.innerHTML = `
      <div class="dest-card-img" style="${cardImgStyle}">
        <div class="card-label">${item.categoria}</div>
        ${emojiHtml}
      </div>
      <div class="dest-card-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="dest-card-meta">
          ${(item.tags || []).slice(0,3).map(t => `<span class="meta-tag">${t}</span>`).join('')}
        </div>
      </div>`;
    card.addEventListener('click', () => openModal(item));
    container.appendChild(card);
  });
}

// ===== FILTER / SEARCH =====
function setupFilter(data, containerId, searchId, filterBtns) {
  let activeFilter = 'todos';
  let searchVal = '';

  function apply() {
    let filtered = data;
    if (activeFilter !== 'todos') {
      filtered = filtered.filter(d => d.categoria.toLowerCase() === activeFilter.toLowerCase() || d.subcat === activeFilter);
    }
    if (searchVal) {
      const q = searchVal.toLowerCase();
      filtered = filtered.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.desc.toLowerCase().includes(q) ||
        (d.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (d.depto || '').toLowerCase().includes(q)
      );
    }
    renderCards(filtered, containerId);
    if (filterBtns) {
      filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === activeFilter));
    }
  }

  if (filterBtns) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        apply();
      });
    });
  }

  const searchEl = document.getElementById(searchId);
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchVal = e.target.value;
      apply();
    });
  }

  apply();
}

// ===== SCROLL ANIMATION =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.style.animationPlayState = 'running';
  });
}, { threshold: 0.1 });

document.querySelectorAll('.anim-in').forEach(el => {
  el.style.animationPlayState = 'paused';
  observer.observe(el);
});
