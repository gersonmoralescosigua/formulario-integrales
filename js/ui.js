/* js/ui.js - SISTEMA DE RENDERIZADO POR SECCIONES Y SUBSECCIONES */
const FAVORITE_KEY = 'mf_integrales_favs_v1';

// ===== FUNCIONES AUXILIARES =====
function groupBy(list, keyFn) {
  return list.reduce((acc, item) => {
    const k = keyFn(item);
    (acc[k] = acc[k] || []).push(item);
    return acc;
  }, {});
}

function getFavorites() { 
  try { 
    return JSON.parse(localStorage.getItem(FAVORITE_KEY) || '[]'); 
  } catch(e) { 
    return []; 
  } 
}

function isFavorite(id) { 
  return getFavorites().includes(id); 
}

function toggleFavorite(id) { 
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx === -1) {
    favs.push(id);
    showToast('⭐ Agregado a favoritos');
  } else {
    favs.splice(idx, 1);
    showToast('💫 Eliminado de favoritos');
  }
  localStorage.setItem(FAVORITE_KEY, JSON.stringify(favs));
  updateFavList();
}

// ===== SIDEBAR DINÁMICO =====
function buildSidebar(items) {
  const catList = document.getElementById('category-list');
  catList.innerHTML = '';
  
  const cats = groupBy(items, it => it.category || 'Sin categoría');
  
  Object.keys(cats).forEach(cat => {
    const catItem = document.createElement('div');
    catItem.className = 'mb-3';
    
    const catTitle = document.createElement('div');
    catTitle.className = 'fw-semibold mb-2 text-primary';
    catTitle.textContent = cat;
    catItem.appendChild(catTitle);
    
    const subs = groupBy(cats[cat], it => it.subsection || 'General');
    Object.keys(subs).forEach(sub => {
      const link = document.createElement('a');
      link.href = '#';
      link.className = 'd-block small text-decoration-none py-1 ps-3';
      link.innerHTML = `<i class="bi bi-caret-right me-1"></i>${sub}`;
      link.dataset.cat = cat;
      link.dataset.sub = sub;
      
      link.addEventListener('click', (e) => {
        e.preventDefault();
        renderSections(items, { category: cat, subsection: sub });
        document.getElementById('section-container').scrollIntoView({ 
          behavior: 'smooth' 
        });
      });
      
      catItem.appendChild(link);
    });
    
    catList.appendChild(catItem);
  });
}

// ===== LISTA DE FAVORITOS =====
function updateFavList() {
  const favList = document.getElementById('fav-list');
  const favs = getFavorites();
  
  if (!favs.length) {
    favList.innerHTML = '<span class="text-muted">(sin favoritos)</span>';
    return;
  }
  
  let html = '';
  favs.forEach(id => {
    html += `
      <div class="d-flex justify-content-between align-items-center py-1 border-bottom">
        <span class="small">#${id}</span>
        <button class="btn btn-sm btn-outline-danger btn-remove-fav" data-id="${id}">
          <i class="bi bi-x"></i>
        </button>
      </div>
    `;
  });
  
  favList.innerHTML = html;

  favList.querySelectorAll('.btn-remove-fav').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = this.dataset.id;
      toggleFavorite(id);
      document.querySelectorAll(`.btn-fav[data-id="${id}"]`).forEach(b => {
        b.classList.remove('active');
      });
    });
  });
}

// ===== RENDERIZADO PRINCIPAL =====
function renderSections(items, opts = {}) {
  const container = document.getElementById('section-container');
  container.innerHTML = '';
  
  let filteredItems = items;
  if (opts.category) filteredItems = filteredItems.filter(item => item.category === opts.category);
  if (opts.subsection) filteredItems = filteredItems.filter(item => item.subsection === opts.subsection);
  
  const byCategory = groupBy(filteredItems, item => item.category || 'Sin categoría');
  let colorBand = 0;
  
  Object.keys(byCategory).forEach(category => {
    const sectionDiv = document.createElement('div');
    sectionDiv.className = 'section-wrap';
    
    sectionDiv.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">${category}</h2>
          <div class="section-subtitle">${Object.keys(byCategory[category]).length} subsecciones</div>
        </div>
        <button class="btn btn-sm btn-outline-primary btn-toggle-section">
          <i class="bi bi-chevron-down"></i>
        </button>
      </div>
    `;
    
    const bySubsection = groupBy(byCategory[category], item => item.subsection || 'General');
    
    Object.keys(bySubsection).forEach(subsection => {
      const panel = document.createElement('div');
      panel.className = 'subsection-panel';
      panel.dataset.band = (colorBand % 3).toString();
      colorBand++;
      
      panel.innerHTML = `
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h4 class="fw-semibold mb-1">${subsection}</h4>
            <div class="small text-muted">${bySubsection[subsection].length} fórmulas</div>
          </div>
          <button class="btn btn-sm btn-outline-secondary btn-toggle-sub">
            <i class="bi bi-dash-circle"></i> Ocultar
          </button>
        </div>
        <div class="subsection-grid"></div>
      `;
      
      const grid = panel.querySelector('.subsection-grid');
      bySubsection[subsection].forEach(item => {
        grid.appendChild(createFormulaCard(item));
      });
      
      panel.querySelector('.btn-toggle-sub').addEventListener('click', function() {
        const grid = panel.querySelector('.subsection-grid');
        const hidden = grid.style.display === 'none';
        grid.style.display = hidden ? '' : 'none';
        this.innerHTML = hidden 
          ? '<i class="bi bi-dash-circle"></i> Ocultar'
          : '<i class="bi bi-plus-circle"></i> Mostrar';
      });
      
      sectionDiv.appendChild(panel);
    });
    
    sectionDiv.querySelector('.btn-toggle-section').addEventListener('click', function() {
      const panels = sectionDiv.querySelectorAll('.subsection-panel');
      const allHidden = [...panels].every(p => p.querySelector('.subsection-grid').style.display === 'none');
      
      panels.forEach(panel => {
        const grid = panel.querySelector('.subsection-grid');
        const btn = panel.querySelector('.btn-toggle-sub');
        grid.style.display = allHidden ? '' : 'none';
        btn.innerHTML = allHidden 
          ? '<i class="bi bi-dash-circle"></i> Ocultar'
          : '<i class="bi bi-plus-circle"></i> Mostrar';
      });
      
      this.querySelector('i').className = allHidden ? 'bi bi-chevron-down' : 'bi bi-chevron-up';
    });
    
    container.appendChild(sectionDiv);
  });

  renderLatexIn(container);
}

// ===== TARJETA DE FORMULA =====
function createFormulaCard(item) {
  const card = document.createElement('div');
  card.className = 'formula-card';
  card.dataset.id = item.id;
  
  const safeLatex = (item.latex || '').replace(/'/g, "&#39;");
  const isFav = isFavorite(item.id);

  card.innerHTML = `
    <div class="d-flex justify-content-between align-items-start mb-2">
      <div class="flex-grow-1">
        <div class="fw-bold">#${item.id} — ${item.title}</div>
        <div class="small text-muted mb-2">${item.category} › ${item.subsection || ''}</div>
        ${(item.tags || []).map(tag => `<span class="form-badge">${tag}</span>`).join('')}
      </div>
      <div class="ms-2">
        <button class="btn btn-sm btn-outline-secondary btn-copy" data-latex='${safeLatex}' title="Copiar Fórmula">
          <i class="bi bi-clipboard"></i>
        </button>
        <button class="btn btn-sm btn-outline-warning btn-fav ${isFav ? 'active' : ''}" data-id='${item.id}' title="Favorito">
          <i class="bi bi-star${isFav ? '-fill' : ''}"></i>
        </button>
      </div>
    </div>
    <div class="latex">$$${item.latex || ''}$$</div>
    ${item.description ? `
      <div class="mt-3 small text-muted border-top pt-2">
        <strong>Nota:</strong> ${item.description}
      </div>
    ` : ''}
  `;
  
  card.querySelector('.btn-copy').addEventListener('click', function() {
    navigator.clipboard.writeText(this.dataset.latex)
      .then(() => showToast('📋 Fórmula copiado al portapapeles'))
      .catch(() => showToast('❌ No se pudo copiar'));
  });
  
  card.querySelector('.btn-fav').addEventListener('click', function() {
    toggleFavorite(this.dataset.id);
    this.classList.toggle('active');
    this.querySelector('i').className = this.classList.contains('active') 
      ? 'bi bi-star-fill'
      : 'bi bi-star';
  });

  return card;
}

// ===== TOAST =====
function showToast(message) {
  const existing = document.querySelector('.toast-notice');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-notice';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

// ==========================================================================================
//  NUEVO SISTEMA DE EVENT LISTENERS — EL QUE TÚ ME PIDES
// ==========================================================================================
function initUI(items) {

  buildSidebar(items);
  updateFavList();
  renderSections(items);

  // ===== SIDEBAR SEARCH =====
  const sidebarSearchInput = document.getElementById('sidebar-search-input');
  const sidebarSearchBtn = document.getElementById('sidebar-search-btn');
  const sidebarClearBtn = document.getElementById('sidebar-clear-btn');

  function performSidebarSearch() {
    const query = sidebarSearchInput.value.trim().toLowerCase();
    const categoryList = document.getElementById('category-list');
    const allCategories = categoryList.querySelectorAll('.mb-3');
    
    let visibleCount = 0;
    
    allCategories.forEach(categoryGroup => {
      const categoryTitle = categoryGroup.querySelector('.fw-semibold');
      const categoryLinks = categoryGroup.querySelectorAll('a');
      
      const categoryText = categoryTitle.textContent.toLowerCase();
      let hasVisibleLinks = false;
      
      categoryLinks.forEach(link => {
        const linkText = link.textContent.toLowerCase();
        if (query === '' || categoryText.includes(query) || linkText.includes(query)) {
          link.style.display = 'block';
          hasVisibleLinks = true;
        } else {
          link.style.display = 'none';
        }
      });
      
      if (query === '' || hasVisibleLinks) {
        categoryGroup.style.display = 'block';
        visibleCount++;
      } else {
        categoryGroup.style.display = 'none';
      }
    });

    if (query) showToast(`🔍 ${visibleCount} categorías encontradas`);
  }

  sidebarSearchInput.addEventListener('input', performSidebarSearch);
  sidebarSearchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') performSidebarSearch(); });
  sidebarSearchBtn.addEventListener('click', performSidebarSearch);

  sidebarClearBtn.addEventListener('click', () => {
    sidebarSearchInput.value = '';
    performSidebarSearch();
    renderSections(items);
    showToast('✨ Búsqueda limpiada');
  });

  // ===== NAVBAR SEARCH =====
  const navbarSearchInput = document.getElementById('search-input');
  const navbarSearchBtn = document.getElementById('search-btn');

  function performNavbarSearch() {
    const query = navbarSearchInput.value.trim().toLowerCase();
    
    if (!query) return renderSections(items);

    const filtered = items.filter(item => {
      const searchableText = [
        item.id.toString(),
        item.title || '',
        item.description || '',
        item.latex || '',
        (item.tags || []).join(' ')
      ].join(' ').toLowerCase();
      
      return searchableText.includes(query);
    });
    
    renderSections(filtered);
    showToast(`🔍 ${filtered.length} fórmulas encontradas`);
  }

  navbarSearchInput.addEventListener('keypress', e => { if (e.key === 'Enter') performNavbarSearch(); });
  navbarSearchBtn.addEventListener('click', performNavbarSearch);

  // ===== MODAL ABOUT =====
  document.getElementById('about-btn').addEventListener('click', () => {
    const modal = new bootstrap.Modal(document.getElementById('aboutModal'));
    modal.show();
  });

  // ===== PRINT =====
  document.getElementById('print-btn').addEventListener('click', (e) => {
    e.preventDefault();
    window.print();
  });
}

// Exponer global
window.initUI = initUI;
window.renderSections = renderSections;
window.showToast = showToast;
