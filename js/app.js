// js/app.js - CARGA DE DATOS E INICIALIZACIÓN
const DATA_URL = 'data/formulas.json';
let formulas = [];

async function loadFormulas() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const rawData = await response.json();
    formulas = rawData;
    
    // Inicializar UI después de cargar los datos
    if (typeof initUI === 'function') {
      initUI(formulas);
    } else {
      console.error('initUI no está disponible. Verifica que ui.js esté cargado.');
      // Fallback: renderizar grid simple
      renderGrid(formulas);
    }
    
  } catch (error) {
    console.error('Error cargando fórmulas:', error);
    showError();
  }
}

function showError() {
  const grid = document.getElementById('formula-grid');
  grid.innerHTML = `
    <div class="col-12">
      <div class="alert alert-danger">
        <h5>❌ Error cargando fórmulas</h5>
        <p>No se pudo cargar data/formulas.json</p>
        <ul class="small">
          <li>Verifica que el archivo exista en la carpeta data/</li>
          <li>Asegúrate de usar un servidor local (no file://)</li>
          <li>Revisa la consola para más detalles</li>
        </ul>
      </div>
    </div>
  `;
}

// Función de respaldo (grid simple)
function renderGrid(list) {
  const grid = document.getElementById('formula-grid');
  grid.innerHTML = '';
  
  if (list.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="card p-4 text-center text-muted">
          <i class="bi bi-search display-4 text-muted mb-3"></i>
          <p>No se encontraron fórmulas</p>
        </div>
      </div>
    `;
    return;
  }
  
  list.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4 mb-4';
    
    const card = document.createElement('div');
    card.className = 'card h-100';
    card.innerHTML = `
      <div class="card-body">
        <h6 class="card-title">#${item.id} - ${item.title}</h6>
        <div class="latex">$$${item.latex}$$</div>
        ${item.description ? `<p class="card-text small text-muted mt-2">${item.description}</p>` : ''}
      </div>
    `;
    
    col.appendChild(card);
    grid.appendChild(col);
    
    renderLatexIn(card);
  });
}

// Inicialización cuando se carga la página
window.addEventListener('load', () => {
  loadFormulas();
});

// Funciones de utilidad para LaTeX (mantener compatibilidad)
function renderLatexIn(node) {
  if (typeof renderMathInElement === 'function') {
    renderMathInElement(node, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true }
      ],
      throwOnError: false
    });
  }
}


// js/app.js
/*const DATA_URL = 'data/formulas.json';
let formulas = [];

async function loadFormulas(){
  try{
    const resp = await fetch(DATA_URL);
    if(!resp.ok) throw new Error('HTTP ' + resp.status);
    // No hacemos ningún replace masivo aquí; confiamos en que el JSON tenga parejas de escapes correctas.
    formulas = await resp.json();
    renderGrid(formulas);
  }catch(err){
    console.error('Error cargando formulas.json', err);
    const grid = document.getElementById('formula-grid');
    grid.innerHTML = `<div class="col-12"><div class="alert alert-danger">No se pudo cargar data/formulas.json — revisa rutas o ejecuta un servidor local.</div></div>`;
  }
}



function renderGrid(list){
  const grid = document.getElementById('formula-grid');
  grid.innerHTML = '';
  if(list.length === 0){
    grid.innerHTML = `<div class="col-12"><div class="card p-4 text-center text-muted">No se encontraron resultados.</div></div>`;
    return;
  }
  list.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card p-3 h-100';
    const safeLatex = item.latex.replace(/'/g, "&#39;");
    card.innerHTML = `
  <div class="d-flex justify-content-between align-items-start">
    <div>
      <div class="fw-bold">#${item.id} — ${item.title}</div>
      <div class="small text-muted">${item.category} › ${item.subsection || ''}</div>
    </div>
    <div>
      <button class="btn btn-sm btn-outline-secondary btn-copy" data-latex='${safeLatex}' title="Copiar LaTeX"><i class="bi bi-clipboard"></i></button>
      <button class="btn btn-sm btn-outline-warning btn-fav" data-id='${item.id}' title="Favorito"><i class="bi bi-star"></i></button>
    </div>
  </div>
  <hr>
  <div class="latex">$$${item.latex}$$</div>
  ${item.description ? `<div class="mt-2 small text-muted">${item.description}</div>` : ''}
`;

    col.appendChild(card);
    grid.appendChild(col);

    // render latex within the card
    renderLatexIn(card);
  });

  // attach handlers
  document.querySelectorAll('.btn-copy').forEach(btn => {
    btn.addEventListener('click', function(){
      const latex = this.dataset.latex;
      navigator.clipboard.writeText(latex).then(()=>{ showToast('LaTeX copiado al portapapeles'); }).catch(()=>{ showToast('No se pudo copiar'); });
    });
  });

  document.querySelectorAll('.btn-fav').forEach(btn => {
    const id = btn.dataset.id;
    if(isFavorite(id)) btn.classList.add('active');
    btn.addEventListener('click', function(){
      toggleFavorite(id);
      this.classList.toggle('active');
    });
  });
}

function initSearch(){
  const input = document.getElementById('search-input');
  const btn = document.getElementById('search-btn');
  function doSearch(){
    const q = input.value.trim().toLowerCase();
    if(!q){ renderGrid(formulas); return; }
    const filtered = formulas.filter(f => {
      const tags = (f.tags || []).join(' ').toLowerCase();
      return (f.id && f.id.toString().toLowerCase().includes(q)) ||
             (f.title && f.title.toLowerCase().includes(q)) ||
             (tags && tags.includes(q)) ||
             (f.latex && f.latex.toLowerCase().includes(q));
    });
    renderGrid(filtered);
  }
  input.addEventListener('input', doSearch);
  btn.addEventListener('click', doSearch);
}

function favoriteKey(){ return 'mf_integrales_favs_v1'; }
function getFavorites(){ try{ return JSON.parse(localStorage.getItem(favoriteKey())||'[]'); }catch(e){ return []; } }
function isFavorite(id){ return getFavorites().includes(id); }
function toggleFavorite(id){ const fav = getFavorites(); const idx = fav.indexOf(id); if(idx===-1) fav.push(id); else fav.splice(idx,1); localStorage.setItem(favoriteKey(), JSON.stringify(fav)); }

function showToast(msg){ const el = document.createElement('div'); el.className='toast-notice'; el.textContent = msg; document.body.appendChild(el); setTimeout(()=>el.remove(),1600); }

window.addEventListener('load', ()=>{
  loadFormulas();
  initSearch();

  // category links
  document.querySelectorAll('.category-link').forEach(link=>{
    link.addEventListener('click', (e)=>{
      e.preventDefault();
      const cat = link.dataset.cat;
      const filtered = formulas.filter(f => f.category === cat);
      renderGrid(filtered);
    });
  });

  // difficulty filter (currently no-op because items lack difficulty; prepared for expansion)
  document.getElementById('filter-difficulty').addEventListener('change', function(){
    const v = this.value;
    if(!v) renderGrid(formulas);
    else {
      const filtered = formulas.filter(f => (f.difficulty||'').toLowerCase() === v.toLowerCase());
      renderGrid(filtered);
    }
  });
});*/
