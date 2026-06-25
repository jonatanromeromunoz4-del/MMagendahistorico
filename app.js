'use strict';

/* ─── Default data ───────────────────────────────── */
const DEFAULT_DATA = {
  empresas: ['AiFink Lab SL', 'Inmensia', 'Capital4Trade', 'SL Propia', 'Personal', 'Holding'],
  personas: ['Jonatan', 'Ernesto', 'Equipo', 'Externo'],
  estrategias: [
    { id: 'e1', nombre: 'Estrat. 1', empresa: 'AiFink Lab SL', responsable: 'Jonatan', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e2', nombre: 'Estrat. 2', empresa: 'Inmensia',      responsable: 'Ernesto', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e3', nombre: 'Estrat. 3', empresa: '',              responsable: '',        estado: '',           fecha: '',           detalle: '' },
  ],
  proyectos: [
    { id: 'p1', estrategia: 'e1', nombre: 'Proyecto 1',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-02-13', descripcion: 'Adquisición de participaciones en gestorías de fincas', estado: 'Planificación', prioridad: 'Alta' },
    { id: 'p2', estrategia: 'e1', nombre: 'Proyecto 2',          empresa: 'AiFink Lab SL', responsable: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-10', descripcion: 'Financiación logística para exportadores', estado: 'En Pausa', prioridad: 'Media' },
    { id: 'p3', estrategia: 'e1', nombre: 'Proyecto 3',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-09-11', descripcion: 'Optimización fiscal vía SL unipersonal + dividendos', estado: 'En Pausa', prioridad: 'Alta' },
    { id: 'p4', estrategia: 'e2', nombre: 'Proyecto 4 Inmensia', empresa: 'Inmensia',      responsable: 'Jonatan', fechaInicio: '2026-03-15', fechaFin: '2026-07-25', descripcion: 'Canal de educación financiera en español', estado: 'En Curso', prioridad: 'Media' },
  ],
  tareas: [
    { id: 't1', proyecto: 'p3', nombre: 'Tarea 1', asignada: 'Externo', fechaInicio: '2026-06-10', fechaFin: '2027-01-01', estado: 'Cerrado',       prioridad: 'Alta',  comentarios: 'Hacer seguimiento' },
    { id: 't2', proyecto: 'p1', nombre: 'Tarea 2', asignada: 'Equipo',  fechaInicio: '2026-05-13', fechaFin: '2026-05-13', estado: 'En Curso',      prioridad: 'Alta',  comentarios: 'Volcar datos' },
    { id: 't3', proyecto: 'p3', nombre: 'Tarea 3', asignada: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-21', estado: 'En Curso',      prioridad: 'Media', comentarios: 'Esperar respuesta' },
    { id: 't4', proyecto: 'p4', nombre: 'Tarea 7', asignada: 'Externo', fechaInicio: '2026-02-23', fechaFin: '2026-08-15', estado: 'Planificación', prioridad: 'Media', comentarios: '' },
  ],
};

/* ─── State ──────────────────────────────────────── */
let data = JSON.parse(JSON.stringify(DEFAULT_DATA));
let expanded = {};
let currentTab = 'dashboard';
let modalMeta = {};
let chartProyectos = null;
let chartTareas    = null;
let chartEmpresas  = null;

/* ─── Firebase ───────────────────────────────────── */
const FIREBASE_CONFIG = {
  // ⚠️  RELLENA ESTOS VALORES con los de tu proyecto Firebase
  // Crea un proyecto en https://console.firebase.google.com
  // → Realtime Database → Crear → modo de prueba
  // → Configuración del proyecto → Tu aplicación web → Copiar config
  apiKey:            "AIzaSyCdcl1rxrFsKHtXis92fGAcNh_Tcbqwqic",
  authDomain:        "moore-market-e1476.firebaseapp.com",
  databaseURL:       "https://moore-market-e1476-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:         "moore-market-e1476",
  storageBucket:     "moore-market-e1476.firebasestorage.app",
  messagingSenderId: "809848515211",
  appId:             "1:809848515211:web:2d702f4ca8aff55523028e",
};

let fbDB = null;
let fbRef = null;
let fbConnected = false;

async function initFirebase() {
  try {
    const { initializeApp, getDatabase, ref, set, onValue } = window.__firebaseReady || {};
    if (!initializeApp) { console.warn('Firebase SDK no cargado'); return; }
    if (FIREBASE_CONFIG.apiKey === 'TU_API_KEY') {
      console.warn('⚠ Firebase no configurado — usando localStorage');
      showToast('⚠ Modo local: configura Firebase para sincronizar');
      return;
    }
    const app = initializeApp(FIREBASE_CONFIG);
    fbDB = getDatabase(app);
    fbRef = ref(fbDB, 'holding-data');
    fbConnected = true;

    // Escucha cambios en tiempo real
    onValue(fbRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        data = val;
        render();
      }
    });
  } catch(e) {
    console.error('Firebase error:', e);
  }
}

const STORAGE_KEY = 'holding-tracker-v2';

/* ─── Persistence ────────────────────────────────── */
function loadData() {
  // Firebase cargará los datos vía onValue; localStorage como fallback
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && !fbConnected) {
      data = JSON.parse(raw);
    } else if (!fbConnected) {
      // Seed data preloaded
      const seed = {"empresas":["Moretamar Inversiones","Grupo Moore 2019","Grupo Moore Market","Yumgu International Group","Serfisan","Serfisit","Aifink Lab","Moore Capital Partners","Inmensia Gestion","VGL Investments"],"personas":["Equipo","Mariano","Victor","Jonatan","Albert","Adrian","Mar","Arthur","Juan Carlos","Mario"],"estrategias":[{"id":"_62y8jjt","nombre":"DESARROLLO DE NEGOCIO (Moore Capital Partners)","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_etf3199","nombre":"DESARROLLO DE NEGOCIO (Grupo Moore Market)","empresa":"Grupo Moore Market","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ly30g5m","nombre":"DESARROLLO DE NEGOCIO (Yumgu Internacional Group)","empresa":"Yumgu International Group","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_x8ykogy","nombre":"DESARROLLO DE NEGOCIO (Serfisan)","empresa":"Serfisan","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ihdymq0","nombre":"DESARROLLO DE NEGOCIO (Serfisit)","empresa":"Serfisit","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_2g5md3i","nombre":"DESARROLLO DE NEGOCIO (Aifink)","empresa":"Aifink Lab","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_v1rks3c","nombre":"DESARROLLO DE NEGOCIO (Inmensia Gestión)","empresa":"Inmensia Gestion","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_bi8czkn","nombre":"DESARROLLO DE NEGOCIO (VGL Investments)","empresa":"VGL Investments","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""}],"proyectos":[{"id":"_t29uscs","nombre":"MIRAZUR","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_075n6vi","nombre":"Rock Museum","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Baja","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_3bfqt1s","nombre":"Activo Santa Maria","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_kmqnk1i","nombre":"Pisos Venta Juanjo","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_atlb3ad","nombre":"Adequita (Josep Adsera)","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""}],"driveLinks":{"Inmensia Gestion":"https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn","Grupo Moore Market":"https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"},"tareas":[{"id":"_3r1ubzg","nombre":"Proyecto Eficiencia","proyecto":"_atlb3ad","asignada":"Jonatan","estado":"Cerrado","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":"Eficiencia constante. Configurar Claude conjunto grupo Moore Market"},{"id":"_h6nvx4q","nombre":"LBO 40M ADEQUITA","proyecto":"_atlb3ad","asignada":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":""}]};
      data = seed;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
    }
  } catch(e) {}
}

async function saveData() {
  // Guardar en localStorage siempre (offline fallback)
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
  // Guardar en Firebase si está conectado
  if (fbConnected && fbDB && fbRef) {
    try {
      const { set } = window.__firebaseReady || {};
      if (set) await set(fbRef, data);
    } catch(e) { console.error('Firebase save error:', e); }
  }
}

/* ─── Utils ──────────────────────────────────────── */
function uid() { return '_' + Math.random().toString(36).slice(2,9); }

function esc(s) {
  return String(s||'')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmtDate(d) {
  if (!d) return '';
  try {
    return new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'2-digit'});
  } catch(e) { return d; }
}

function isVencido(fechaFin, estado) {
  if (!fechaFin || estado==='Cerrado' || estado==='Descartado') return false;
  return new Date(fechaFin+'T00:00:00') < new Date();
}

function statusClass(s) {
  return { 'En Curso':'s-en-curso','En Pausa':'s-en-pausa','Planificación':'s-planificacion','Cerrado':'s-cerrado','Descartado':'s-descartado' }[s] || '';
}

function calcAvance(proyId) {
  const ts = data.tareas.filter(t=>t.proyecto===proyId);
  if (!ts.length) return 0;
  return Math.round(ts.filter(t=>t.estado==='Cerrado').length / ts.length * 100);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}

/* ─── Empresa filter sync ────────────────────────── */
function syncEmpresaFilters() {
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todas las empresas</option>' +
      data.empresas.map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  // sync persona filters
  ['filt-e-responsable','filt-p-responsable','filt-t-responsable'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todos los responsables</option>' +
      data.personas.map(p=>`<option value="${esc(p)}"${cur===p?' selected':''}>${esc(p)}</option>`).join('');
  });
}

/* ─── Dashboard: KPI cards ───────────────────────── */
function renderKPI() {
  const ps = data.proyectos;
  const ts = data.tareas;
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';

  const filtPs = emp ? ps.filter(p=>p.empresa===emp) : ps;
  const filtTs = emp ? ts.filter(t=>{
    const p = ps.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  }) : ts;

  const activos   = filtPs.filter(p=>p.estado==='En Curso').length;
  const vencidos  = filtPs.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  const tEnCurso  = filtTs.filter(t=>t.estado==='En Curso').length;
  const tVencidas = filtTs.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  const estratAll = data.estrategias.filter(e=>e.nombre&&e.estado!=='Descartado');
  const estratAct = emp ? estratAll.filter(e=>e.empresa===emp).length : estratAll.length;
  const avanceTotal = filtPs.length ? Math.round(filtPs.reduce((acc,p)=>acc+calcAvance(p.id),0)/filtPs.length) : 0;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-purple kpi-clickable" data-kpi-goto="proyectos" data-kpi-filter="En Curso" title="Ver proyectos en curso">
      <div class="kpi-label">Proyectos activos</div>
      <div class="kpi-val">${activos}</div>
      <div class="kpi-sub">${vencidos>0?`<span class="kpi-warn">⚠ ${vencidos} vencidos</span>`:`de ${filtPs.length} total`}</div>
    </div>
    <div class="kpi-card kpi-teal kpi-clickable" data-kpi-goto="tareas" data-kpi-filter="En Curso" title="Ver tareas en curso">
      <div class="kpi-label">Tareas en curso</div>
      <div class="kpi-val">${tEnCurso}</div>
      <div class="kpi-sub">${tVencidas>0?`<span class="kpi-warn">⚠ ${tVencidas} vencidas</span>`:`de ${filtTs.length} total`}</div>
    </div>
    <div class="kpi-card kpi-amber kpi-clickable" data-kpi-goto="estrategias" title="Ver estrategias">
      <div class="kpi-label">Estrategias activas</div>
      <div class="kpi-val">${estratAct}</div>
      <div class="kpi-sub">${data.estrategias.filter(e=>e.nombre).length} totales</div>
    </div>
`;

  document.querySelectorAll('.kpi-clickable').forEach(card => {
    card.addEventListener('click', () => {
      const goto   = card.dataset.kpiGoto;
      const filter = card.dataset.kpiFilter || '';
      if (goto === 'estrategias') {
        switchTab('estrategia');
      } else {
        switchTab('tree');
        setTimeout(() => {
          const selEst = document.getElementById('filter-estado');
          if (selEst && filter) { selEst.value = filter; }
          renderTree();
        }, 50);
      }
    });
  });
}

/* ─── Dashboard: summary tables ─────────────────── */
function renderDashTables() {
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const ps  = emp ? data.proyectos.filter(p=>p.empresa===emp) : data.proyectos;
  const ts  = data.tareas.filter(t=>{
    if (!emp) return true;
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  });
  const esAll = data.estrategias.filter(e=>e.nombre);
  const es = emp ? esAll.filter(e=>e.empresa===emp) : esAll;

  /* Estrategia */
  const eCurso  = es.filter(e=>e.estado&&e.estado!=='Descartado').length;
  const eDesc   = es.filter(e=>e.estado==='Descartado').length;
  const eVacias = es.filter(e=>!e.estado).length;
  document.getElementById('dash-estrategia-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>Activas</span><span class="sum-row-num c-teal">${eCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-blue"></span>Aprobadas</span><span class="sum-row-num c-blue">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-amber"></span>En revisión</span><span class="sum-row-num c-amber">${eVacias}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-gray"></span>Por revisar</span><span class="sum-row-num c-gray">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="Descartado"><span class="sum-row-label"><span class="sum-dot c-red"></span>Descartadas</span><span class="sum-row-num c-red">${eDesc}</span></div>
      <div class="sum-total">${es.length} estrategias${emp?' en '+emp:' en total'} · ${eDesc} descartadas</div>
    </div>`;

  /* Proyectos */
  const pCurso = ps.filter(p=>p.estado==='En Curso').length;
  const pPausa = ps.filter(p=>p.estado==='En Pausa').length;
  const pPlan  = ps.filter(p=>p.estado==='Planificación').length;
  const pCerr  = ps.filter(p=>p.estado==='Cerrado').length;
  const pVenc  = ps.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  document.getElementById('dash-proyectos-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${pCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${pPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${pPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${pCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidos</span><span class="sum-row-num c-red">${pVenc}</span></div>
      <div class="sum-total">${ps.length} proyectos en total</div>
    </div>`;

  /* Tareas */
  const tCurso = ts.filter(t=>t.estado==='En Curso').length;
  const tPausa = ts.filter(t=>t.estado==='En Pausa').length;
  const tPlan  = ts.filter(t=>t.estado==='Planificación').length;
  const tCerr  = ts.filter(t=>t.estado==='Cerrado').length;
  const tVenc  = ts.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  document.getElementById('dash-tareas-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${tCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${tPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${tPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${tCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidas</span><span class="sum-row-num c-red">${tVenc}</span></div>
      <div class="sum-total">${ts.length} tareas en total</div>
    </div>`;

  /* Wire table cell clicks — navigate with filter pre-applied */
  document.querySelectorAll('.sum-clickable').forEach(cell => {
    cell.addEventListener('click', () => {
      const tab    = cell.dataset.goto;
      const estado = cell.dataset.estado || '';
      // Set the right filter selector for each tab
      if (tab === 'estrategia') {
        const sel = document.getElementById('filt-e-estado');
        if (sel) sel.value = estado;
      } else if (tab === 'proyectos') {
        const selE = document.getElementById('filt-p-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      } else if (tab === 'tareas') {
        const selE = document.getElementById('filt-t-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      }
      switchTab(tab);
    });
  });
}

/* ─── Dashboard: charts ──────────────────────────── */
const CHART_COLORS = {
  'En Curso':      '#A07EC8',   /* violeta suave — morado AiFink */
  'En Pausa':      '#D47AB0',   /* rosa/fucsia tenue */
  'Planificación': '#6BAED4',   /* azul suave */
  'Cerrado':       '#5BB8C0',   /* cyan/teal suave */
  'Descartado':    '#B0AABF',   /* gris lavanda */
};

function destroyChart(ref) { if (ref) { try { ref.destroy(); } catch(e){} } return null; }

function buildDonut(canvasId, counts) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const values = labels.map(k=>counts[k]);
  const colors = labels.map(k=>CHART_COLORS[k]||'#aaa');
  const total  = values.reduce((a,b)=>a+b,0);

  return new Chart(canvas, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 }] },
    options: {
      cutout: '68%',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.raw} (${total ? Math.round(ctx.raw/total*100) : 0}%)`
          }
        }
      }
    }
  });
}

function buildLegend(containerId, counts) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const total  = labels.reduce((a,k)=>a+counts[k],0);
  el.innerHTML = labels.map(k=>`
    <span class="legend-item">
      <span class="legend-dot" style="background:${CHART_COLORS[k]||'#aaa'}"></span>
      ${esc(k)}: <strong>${counts[k]}</strong> (${total?Math.round(counts[k]/total*100):0}%)
    </span>`).join('');
}

function buildBarChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const empresas = data.empresas;
  const estados = ['En Curso', 'En Pausa', 'Planificación'];
  const stateColors = { 'En Curso': '#A07EC8', 'En Pausa': '#D47AB0', 'Planificación': '#6BAED4' };

  const datasets = estados.map(est => ({
    label: est,
    data: empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&p.estado===est).length),
    backgroundColor: stateColors[est],
    borderRadius: 4,
    borderSkipped: false,
  }));

  const maxVal = Math.max(...empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&estados.includes(p.estado)).length), 1);

  return new Chart(canvas, {
    type: 'bar',
    data: { labels: empresas, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'bottom', labels: { font:{size:11}, color:'#5C5B60', boxWidth:12, padding:12 } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}` } }
      },
      scales: {
        y: { beginAtZero: true, stacked: true, max: maxVal+1, ticks: { stepSize: 1, color: '#9B9A9E', font:{size:11} }, grid: { color: '#E2E0DA' } },
        x: { stacked: true, ticks: { color: '#5C5B60', font:{size:11} }, grid: { display: false } }
      }
    }
  });
}

function renderCharts() {
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const ps = emp ? data.proyectos.filter(p=>p.empresa===emp) : data.proyectos;
  const ts = data.tareas.filter(t=>{
    if (!emp) return true;
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  });

  const pCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ps.forEach(p=>{ if (pCounts[p.estado]!==undefined) pCounts[p.estado]++; });

  const tCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ts.forEach(t=>{ if (tCounts[t.estado]!==undefined) tCounts[t.estado]++; });

  chartProyectos = destroyChart(chartProyectos);
  chartTareas    = destroyChart(chartTareas);
  chartEmpresas  = destroyChart(chartEmpresas);

  chartProyectos = buildDonut('chart-proyectos', pCounts);
  buildLegend('legend-proyectos', pCounts);

  chartTareas    = buildDonut('chart-tareas', tCounts);
  buildLegend('legend-tareas', tCounts);

  chartEmpresas  = buildBarChart('chart-empresas');
}

/* ─── Tree ───────────────────────────────────────── */
function getFilters() {
  return {
    emp: (document.getElementById('filter-empresa')||{}).value||'',
    est: (document.getElementById('filter-estado')||{}).value||'',
  };
}

function renderTree() {
  const root = document.getElementById('tree-root');
  if (!root) return;
  const { emp, est } = getFilters();
  let html = '';

  data.estrategias.forEach(e => {
    if (!e.nombre) return;
    const proys = data.proyectos.filter(p=>p.estrategia===e.id);
    const filtP = proys.filter(p=>(!emp||p.empresa===emp)&&(!est||p.estado===est));
    const eMatch = (!emp||e.empresa===emp)&&(!est||e.estado===est);
    if (!eMatch && !filtP.length) return;

    const eKey  = 'e_'+e.id;
    const eOpen = expanded[eKey]!==false;

    html += `<div class="tree-row strategy">
      <div class="row-header" data-toggle="${eKey}">
        <span class="row-toggle ${eOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${e.empresa?`<span class="bdg bdg-empresa">${esc(e.empresa)}</span>`:''}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          <div class="row-actions">
            <button class="row-act-btn" data-edit-e="${e.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>`;

    if (eOpen) {
      html += `<div class="tree-children">`;
      if (!filtP.length) html += `<div class="empty-sub">Sin proyectos vinculados a esta estrategia.</div>`;

      filtP.forEach(p => {
        const tareas  = data.tareas.filter(t=>t.proyecto===p.id);
        const filtT   = tareas.filter(t=>!est||t.estado===est);
        const pKey    = 'p_'+p.id;
        const pOpen   = expanded[pKey]!==false;
        const avance  = calcAvance(p.id);
        const venc    = isVencido(p.fechaFin,p.estado);

        html += `<div class="tree-row project">
          <div class="row-header" data-toggle="${pKey}">
            <span class="row-toggle ${pOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
            <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
            <span class="row-name">${esc(p.nombre)}</span>
            <span class="row-meta">
              ${p.empresa?`<span class="bdg bdg-empresa">${esc(p.empresa)}</span>`:''}
              ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
              ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
              ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
              ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
              ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
              <div class="row-actions">
                <button class="row-act-btn" data-add-task="${p.id}" title="Nueva tarea"><i class="ti ti-plus" aria-hidden="true"></i></button>
                <button class="row-act-btn" data-edit-p="${p.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                <button class="row-act-btn del" data-del-p="${p.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
              </div>
            </span>
          </div>
          ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}`;

        if (pOpen) {
          html += `<div class="tree-children">`;
          if (!filtT.length) html += `<div class="empty-sub">Sin tareas${tareas.length?` que coincidan con el filtro`:` — usa + para añadir`}.</div>`;
          filtT.forEach(t => {
            const tv = isVencido(t.fechaFin,t.estado);
            html += `<div class="tree-row task">
              <div class="row-header">
                <span class="row-toggle" style="visibility:hidden"><i class="ti ti-chevron-down"></i></span>
                <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
                <span class="row-name">${esc(t.nombre)}</span>
                <span class="row-meta">
                  ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
                  ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
                  ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
                  ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
                  ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
                  <div class="row-actions">
                    <button class="row-act-btn" data-edit-t="${t.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                    <button class="row-act-btn del" data-del-t="${t.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
                  </div>
                </span>
              </div>
            </div>`;
          });
          html += `</div>`;
        }
        html += `</div>`;
      });
      html += `</div>`;
    }
    html += `</div>`;
  });

  if (!html) html = `<div class="empty-state">No hay datos. Usa los botones del panel izquierdo para crear estrategias, proyectos y tareas.</div>`;
  root.innerHTML = html;

  root.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', ev => {
      if (ev.target.closest('[data-edit-e],[data-del-e],[data-edit-p],[data-del-p],[data-add-task],[data-edit-t],[data-del-t]')) return;
      const k = el.dataset.toggle;
      expanded[k] = expanded[k]===false ? true : false;
      renderTree();
    });
  });
  root.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  root.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
  root.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  root.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
  root.querySelectorAll('[data-add-task]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',null,b.dataset.addTask);}));
  root.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',b.dataset.editT);}));
  root.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('tarea',b.dataset.delT);}));
}

/* ─── Proyectos tab ──────────────────────────────── */
function renderProyectosTab() {
  const el = document.getElementById('proyectos-list');
  if (!el) return;
  const fEmp  = (document.getElementById('filt-p-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-p-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-p-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-p-prioridad')||{}).value||'';
  let ps = data.proyectos;
  if (fEmp)  ps = ps.filter(p=>p.empresa===fEmp);
  if (fResp) ps = ps.filter(p=>p.responsable===fResp);
  if (fEst)  ps = ps.filter(p=>p.estado===fEst);
  if (fPrio) ps = ps.filter(p=>p.prioridad===fPrio);
  if (!ps.length) { el.innerHTML='<div class="empty-state">No hay proyectos que coincidan.</div>'; return; }
  el.innerHTML = ps.map(p => {
    const est = data.estrategias.find(e=>e.id===p.estrategia);
    const avance = calcAvance(p.id);
    const venc = isVencido(p.fechaFin, p.estado);
    const tareas = data.tareas.filter(t => t.proyecto === p.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-p="${p.id}">
      <div class="row-header" style="cursor:pointer" title="Ver tareas de este proyecto">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
        <span class="row-name">${esc(p.nombre)}</span>
        <span class="row-meta">
          ${p.empresa?`<span class="bdg bdg-empresa">${esc(p.empresa)}</span>`:''}
          ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
          ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
          ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
          ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
          ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
          ${est?`<span class="bdg bdg-empresa" title="Estrategia"><i class="ti ti-target" style="font-size:10px;margin-right:3px"></i>${esc(est.nombre)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-p="${p.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-p="${p.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
      ${p.descripcion?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(p.descripcion)}</div>`:''}
      <div class="drill-panel" id="drill-pt-${p.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle tareas panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const pId = card.dataset.drillP;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  el.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
}

/* ─── Tareas tab ─────────────────────────────────── */
function renderTareasTab() {
  const el = document.getElementById('tareas-list');
  if (!el) return;
  const fResp = (document.getElementById('filt-t-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-t-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-t-prioridad')||{}).value||'';
  let ts = data.tareas;
  if (fResp) ts = ts.filter(t=>t.asignada===fResp);
  if (fEst)  ts = ts.filter(t=>t.estado===fEst);
  if (fPrio) ts = ts.filter(t=>t.prioridad===fPrio);
  if (!ts.length) { el.innerHTML='<div class="empty-state">No hay tareas que coincidan.</div>'; return; }
  el.innerHTML = ts.map(t => {
    const proy = data.proyectos.find(p=>p.id===t.proyecto);
    const tv = isVencido(t.fechaFin, t.estado);
    return `
    <div class="estrat-card" style="border-left-color:#E09030">
      <div class="row-header" style="cursor:default">
        <span class="row-toggle" style="visibility:hidden"></span>
        <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
        <span class="row-name">${esc(t.nombre)}</span>
        <span class="row-meta">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
          ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
          ${proy?`<span class="bdg bdg-empresa" title="Proyecto"><i class="ti ti-clipboard-list" style="font-size:10px;margin-right:3px"></i>${esc(proy.nombre)}</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-t="${t.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-t="${t.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${t.comentarios?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(t.comentarios)}</div>`:''}
    </div>`;
  }).join('');
  el.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',()=>openModal('tarea',b.dataset.editT)));
  el.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',()=>confirmDelete('tarea',b.dataset.delT)));
}


/* ─── Estrategia drill-down: proyectos & tareas ── */
function renderEstrategiaProyectos(eId, container) {
  const proyectos = data.proyectos.filter(p => p.estrategia === eId);
  if (!proyectos.length) {
    container.innerHTML = '<div class="empty-state" style="padding:12px 16px;font-size:12px">No hay proyectos en esta estrategia.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:8px 12px 12px;border-top:1px solid var(--border)">
    ${proyectos.map(p => {
      const avance = calcAvance(p.id);
      const venc = isVencido(p.fechaFin, p.estado);
      const tareas = data.tareas.filter(t => t.proyecto === p.id);
      return `
      <div class="drill-proy-card" style="background:var(--surface-2);border-radius:var(--r);margin-bottom:6px;border:1px solid var(--border)">
        <div class="row-header drill-proy-header" data-drill-p="${p.id}" style="cursor:pointer;padding:10px 12px">
          <span class="row-toggle"><i class="ti ti-chevron-right dp-chev" style="font-size:12px;color:var(--text-3)"></i></span>
          <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
          <span class="row-name">${esc(p.nombre)}</span>
          <span class="row-meta">
            ${p.empresa?`<span class="bdg bdg-empresa">${esc(p.empresa)}</span>`:''}
            ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
            ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
            ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
            <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
            <div class="row-actions" style="opacity:1">
              <button class="row-act-btn" data-edit-p="${p.id}" onclick="event.stopPropagation();openModal('proyecto','${p.id}')"><i class="ti ti-edit"></i></button>
              <button class="row-act-btn del" data-del-p="${p.id}" onclick="event.stopPropagation();confirmDelete('proyecto','${p.id}')"><i class="ti ti-trash"></i></button>
            </div>
          </span>
        </div>
        ${avance>0?`<div class="progress-bar" style="margin:0 12px"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
        <div class="drill-task-panel" id="drill-p-${p.id}" style="display:none"></div>
      </div>`;
    }).join('')}
  </div>`;
  
  // Wire proyecto drill-down
  container.querySelectorAll('.drill-proy-header').forEach(header => {
    const pId = header.dataset.drillP;
    const card = header.closest('.drill-proy-card');
    const panel = card.querySelector('.drill-task-panel');
    const chevron = header.querySelector('.dp-chev');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
}

function renderProyectoTareas(pId, container) {
  const tareas = data.tareas.filter(t => t.proyecto === pId);
  if (!tareas.length) {
    container.innerHTML = '<div class="empty-state" style="padding:10px 16px;font-size:12px">No hay tareas en este proyecto.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:6px 12px 10px;border-top:1px solid var(--border)">
    ${tareas.map(t => {
      const tv = isVencido(t.fechaFin, t.estado);
      return `
      <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--surface);border-radius:var(--r);margin-bottom:4px;border:1px solid var(--border)">
        <i class="ti ti-checkbox" style="color:#E09030;flex-shrink:0" aria-hidden="true"></i>
        <span style="flex:1;font-size:13px;font-weight:500">${esc(t.nombre)}</span>
        <span class="row-meta" style="gap:4px">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" onclick="openModal('tarea','${t.id}')"><i class="ti ti-edit"></i></button>
            <button class="row-act-btn del" onclick="confirmDelete('tarea','${t.id}')"><i class="ti ti-trash"></i></button>
          </div>
        </span>
      </div>`;
    }).join('')}
  </div>`;
}

/* ─── Estrategia tab ─────────────────────────────── */
function renderEstrategiaTab() {
  const el = document.getElementById('estrategia-list');
  if (!el) return;
  const fEmp  = (document.getElementById('filt-e-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-e-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-e-estado')||{}).value||'';
  let activas = data.estrategias.filter(e=>e.nombre);
  if (fEmp)  activas = activas.filter(e=>e.empresa===fEmp);
  if (fResp) activas = activas.filter(e=>e.responsable===fResp);
  if (fEst)  activas = activas.filter(e=>e.estado===fEst);
  if (!activas.length) { el.innerHTML='<div class="empty-state">No hay estrategias que coincidan.</div>'; return; }
  el.innerHTML = activas.map(e=>{
    const proys = data.proyectos.filter(p=>p.estrategia===e.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-e="${e.id}">
      <div class="row-header" style="cursor:pointer" title="Ver proyectos de esta estrategia">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${e.empresa?`<span class="bdg bdg-empresa">${esc(e.empresa)}</span>`:''}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          ${e.fecha?`<span class="bdg bdg-date">${fmtDate(e.fecha)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${proys.length} proyecto${proys.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-e="${e.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      <div class="drill-panel" id="drill-e-${e.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle proyectos panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const eId = card.dataset.drillE;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderEstrategiaProyectos(eId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  el.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
}

/* ─── Config tab ─────────────────────────────────── */
function renderConfig() {
  ['empresas','personas'].forEach(type => {
    const el = document.getElementById(type+'-chips');
    if (!el) return;
    el.innerHTML = data[type].map((v,i)=>
      `<span class="chip">${esc(v)}<button data-del="${type}:${i}" aria-label="Eliminar ${esc(v)}">×</button></span>`
    ).join('');
    el.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{
      const [t,i] = b.dataset.del.split(':');
      data[t].splice(+i,1);
      saveData(); render();
    }));
  });
}

/* ─── Delete ─────────────────────────────────────── */
function confirmDelete(type, id) {
  const msg = {
    estrategia: '¿Eliminar esta estrategia? Se eliminarán también sus proyectos y tareas asociadas.',
    proyecto: '¿Eliminar este proyecto y todas sus tareas?',
    tarea: '¿Eliminar esta tarea?',
  }[type];
  if (!confirm(msg)) return;
  if (type==='estrategia') {
    const pIds = data.proyectos.filter(p=>p.estrategia===id).map(p=>p.id);
    data.tareas = data.tareas.filter(t=>!pIds.includes(t.proyecto));
    data.proyectos = data.proyectos.filter(p=>p.estrategia!==id);
    data.estrategias = data.estrategias.filter(e=>e.id!==id);
  } else if (type==='proyecto') {
    data.tareas = data.tareas.filter(t=>t.proyecto!==id);
    data.proyectos = data.proyectos.filter(p=>p.id!==id);
  } else {
    data.tareas = data.tareas.filter(t=>t.id!==id);
  }
  saveData(); render();
  showToast('Eliminado correctamente');
}

/* ─── Modal ──────────────────────────────────────── */
const ESTADOS_FULL  = ['En Curso','En Pausa','Planificación','Cerrado','Descartado'];
const ESTADOS_TAREA = ['En Curso','En Pausa','Planificación','Cerrado'];
const PRIORIDADES   = ['Alta','Media','Baja'];

function optList(list, cur, valKey) {
  return list.map(x=>{
    const val   = valKey ? x[valKey] : x;
    const label = valKey ? (x.nombre||x[valKey]) : x;
    return `<option value="${esc(val)}"${cur===val?' selected':''}>${esc(label)}</option>`;
  }).join('');
}

function openModal(type, id, parentId) {
  modalMeta = { type, id, parentId };
  let item = null;
  if (id) {
    if (type==='estrategia') item = data.estrategias.find(e=>e.id===id);
    else if (type==='proyecto') item = data.proyectos.find(p=>p.id===id);
    else item = data.tareas.find(t=>t.id===id);
  }

  const titles = { estrategia:'estrategia', proyecto:'proyecto', tarea:'tarea' };
  document.getElementById('modal-title').textContent = (id?'Editar ':'Nueva ')+titles[type];

  let body = '';
  if (type==='estrategia') {
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Ej. Estrategia de expansión" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label><select id="f-empresa"><option value="">—</option>${optList(data.empresas,item?.empresa||'')}</select></div>
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optList(data.personas,item?.responsable||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
        <div class="form-group"><label>Fecha</label><input type="date" id="f-fecha" value="${esc(item?.fecha||'')}"></div>
      </div>
      <div class="form-group"><label>Detalle / contexto</label><textarea id="f-detalle" placeholder="Descripción, objetivos…">${esc(item?.detalle||'')}</textarea></div>`;
  } else if (type==='proyecto') {
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre del proyecto" autofocus></div>
      <div class="form-group"><label>Filtrar por empresa</label><select id="f-emp-fil"><option value="">— Todas las empresas —</option>${optList(data.empresas,'')}</select></div>
      <div class="form-group"><label>Estrategia vinculada</label><select id="f-estrategia"><option value="">Sin estrategia</option>${optList(data.estrategias.filter(e=>e.nombre),item?.estrategia||'','id')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label><select id="f-empresa"><option value="">—</option>${optList(data.empresas,item?.empresa||'')}</select></div>
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optList(data.personas,item?.responsable||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
        <div class="form-group"><label>Fecha fin est.</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      </div>
      <div class="form-group"><label>Descripción / objetivo</label><textarea id="f-descripcion" placeholder="Objetivo del proyecto…">${esc(item?.descripcion||'')}</textarea></div>`;
  } else {
    const defP = parentId||item?.proyecto||(data.proyectos[0]||{}).id||'';
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre de la tarea" autofocus></div>
      <div class="form-group"><label>Filtrar por empresa</label><select id="f-emp-fil-t"><option value="">— Todas las empresas —</option>${optList(data.empresas,'')}</select></div>
      <div class="form-group"><label>Proyecto</label><select id="f-proyecto">${data.proyectos.map(p=>`<option value="${p.id}"${defP===p.id?' selected':''}>${esc(p.nombre)}</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Asignada a</label><select id="f-asignada"><option value="">—</option>${optList(data.personas,item?.asignada||'')}</select></div>
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
      </div>
      <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_TAREA,item?.estado||'')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
        <div class="form-group"><label>Fecha fin</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      </div>
      <div class="form-group"><label>Comentarios / resultado</label><textarea id="f-comentarios" placeholder="Notas, resultados…">${esc(item?.comentarios||'')}</textarea></div>`;
  }

  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  setTimeout(()=>{ const f=document.querySelector('#modal-body input'); if(f)f.focus(); },50);

  /* Filtros dinámicos por empresa */
  if (type==='proyecto') {
    const selFiltro = document.getElementById('f-emp-fil');
    const selEst    = document.getElementById('f-estrategia');
    const selEmp    = document.getElementById('f-empresa');
    if (selFiltro) {
      selFiltro.addEventListener('change', () => {
        const emp = selFiltro.value;
        const lista = emp ? data.estrategias.filter(e=>e.nombre && e.empresa===emp) : data.estrategias.filter(e=>e.nombre);
        selEst.innerHTML = '<option value="">Sin estrategia</option>' +
          lista.map(e=>`<option value="${e.id}"${item?.estrategia===e.id?' selected':''}>${esc(e.nombre)}</option>`).join('');
        if (selEmp && emp) selEmp.value = emp;
      });
    }
    if (selEst && selEmp) {
      selEst.addEventListener('change', () => {
        const est = data.estrategias.find(e=>e.id===selEst.value);
        if (est?.empresa) { selEmp.value = est.empresa; if(selFiltro) selFiltro.value = est.empresa; }
      });
    }
  }
  if (type==='tarea') {
    const selFiltro = document.getElementById('f-emp-fil-t');
    const selProy   = document.getElementById('f-proyecto');
    if (selFiltro && selProy) {
      selFiltro.addEventListener('change', () => {
        const emp = selFiltro.value;
        const lista = emp ? data.proyectos.filter(p=>p.empresa===emp) : data.proyectos;
        selProy.innerHTML = lista.length
          ? lista.map(p=>`<option value="${p.id}"${defP===p.id?' selected':''}>${esc(p.nombre)}</option>`).join('')
          : '<option value="">— Sin proyectos para esta empresa —</option>';
      });
    }
  }
}

function closeModal() {
  _modalCustomCallback = null;
  document.getElementById('modal-bg').style.display = 'none';
  document.getElementById('modal-body').innerHTML = '';
  modalMeta = {};
}

function saveModal() {
  // Si hay callback custom (usuario, evento, OKR), ejecutarlo y salir
  if (_modalCustomCallback) { _modalCustomCallback(); return; }

  const { type, id, parentId } = modalMeta;
  const nombre = (document.getElementById('f-nombre')||{}).value?.trim()||'';
  if (!nombre) { alert('El nombre es obligatorio.'); return; }

  if (type==='estrategia') {
    const obj = { id:id||uid(), nombre,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      fecha: document.getElementById('f-fecha')?.value||'',
      detalle: document.getElementById('f-detalle')?.value||'',
    };
    if (id) { const i=data.estrategias.findIndex(e=>e.id===id); data.estrategias[i]=obj; }
    else data.estrategias.push(obj);
  } else if (type==='proyecto') {
    const estId = document.getElementById('f-estrategia')?.value||'';
    const obj = { id:id||uid(), nombre, estrategia:estId,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      descripcion: document.getElementById('f-descripcion')?.value||'',
    };
    if (id) { const i=data.proyectos.findIndex(p=>p.id===id); data.proyectos[i]=obj; }
    else { data.proyectos.push(obj); if(estId) expanded['e_'+estId]=true; }
  } else {
    const pId = document.getElementById('f-proyecto')?.value||parentId||'';
    const obj = { id:id||uid(), nombre, proyecto:pId,
      asignada: document.getElementById('f-asignada')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      comentarios: document.getElementById('f-comentarios')?.value||'',
    };
    if (id) { const i=data.tareas.findIndex(t=>t.id===id); data.tareas[i]=obj; }
    else { data.tareas.push(obj); if(pId) expanded['p_'+pId]=true; }
  }

  saveData();
  closeModal();
  render();
  showToast('Guardado correctamente');
}

/* ─── Export / Import ────────────────────────────── */
function exportData() {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `holding-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.estrategias||!parsed.proyectos||!parsed.tareas) throw new Error('Formato inválido');
      data = parsed;
      saveData(); render();
      showToast('Datos importados');
    } catch(err) { alert('Error al importar: '+err.message); }
  };
  reader.readAsText(file);
}

/* ─── Full render ────────────────────────────────── */
function renderDashboard() {
  renderKPI();
  renderDashTables();
  renderCharts();
}

function render() {
  applyRoleUI();
  syncEmpresaFilters();
  renderDashboard();
  renderDriveDashboard();
  renderTree();
  renderEstrategiaTab();
  renderProyectosTab();
  renderTareasTab();
  renderConfig();
  renderDriveLinks();
  renderUsuariosConfig();
}

/* ─── Tab switching ──────────────────────────────── */
function switchTab(tab) {
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active', p.id==='tab-'+tab));
  currentTab = tab;
  if (tab==='dashboard')     { renderDashboard(); renderDriveDashboard(); }
  if (tab==='proyectos')     renderProyectosTab();
  if (tab==='tareas')        renderTareasTab();
  if (tab==='estrategia')    renderEstrategiaTab();
  if (tab==='agenda')        { initAgenda(); renderAgenda(); }
  if (tab==='okrs')          { initOKRFilters(); renderOKRs(); }
  if (tab==='historial')     renderHistorial();
  if (tab==='configuracion') { renderConfig(); renderDriveLinks(); renderUsuariosConfig(); }
  if (tab==='documentacion') renderDocumentacion();
}

/* ─── Init ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  render();

  // Firebase
  initFirebase();

  /* Navigation */
  document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click',()=>switchTab(n.dataset.tab)));

  /* Quick-nav buttons (sidebar desktop) */
  document.querySelectorAll('.quicknav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  /* Mobile nav buttons */
  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('mob-btn-estrategia')?.addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('mob-btn-proyecto')?.addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('mob-btn-tarea')?.addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* Create buttons in sidebar — open modal directly */
  document.getElementById('btn-new-estrategia').addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('btn-new-proyecto').addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('btn-new-tarea').addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* Estrategia tab button */
  document.getElementById('btn-add-strat').addEventListener('click',()=>openModal('estrategia',null));

  /* Proyectos tab button */
  document.getElementById('btn-add-proyecto-page')?.addEventListener('click',()=>openModal('proyecto',null));

  /* Tareas tab button */
  document.getElementById('btn-add-tarea-page')?.addEventListener('click',()=>openModal('tarea',null));

  /* Filters — dashboard */
  document.getElementById('filter-empresa-dash')?.addEventListener('change',()=>renderDashboard());
  document.getElementById('filter-empresa')?.addEventListener('change',()=>renderTree());
  document.getElementById('filter-estado')?.addEventListener('change',()=>renderTree());

  /* Filters — Estrategia tab */
  ['filt-e-empresa','filt-e-responsable','filt-e-estado'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderEstrategiaTab());
  });
  /* Filters — Proyectos tab */
  ['filt-p-empresa','filt-p-responsable','filt-p-estado','filt-p-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderProyectosTab());
  });
  /* Filters — Tareas tab */
  ['filt-t-responsable','filt-t-estado','filt-t-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderTareasTab());
  });

  /* Expand/collapse */
  document.getElementById('btn-expand-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=true);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=true);
    renderTree();
  });
  document.getElementById('btn-collapse-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=false);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=false);
    renderTree();
  });

  /* Modal */
  document.getElementById('modal-close').addEventListener('click',closeModal);
  document.getElementById('modal-cancel').addEventListener('click',closeModal);
  document.getElementById('modal-save').addEventListener('click',saveModal);
  document.getElementById('modal-bg').addEventListener('click',e=>{ if(e.target.id==='modal-bg') closeModal(); });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') closeModal();
    if (e.key==='Enter'&&e.ctrlKey&&document.getElementById('modal-bg').style.display!=='none') saveModal();
  });

  /* Config inputs */
  ['empresa','persona'].forEach(type=>{
    document.getElementById('btn-add-'+type).addEventListener('click',()=>{
      const inp = document.getElementById('new-'+type);
      const v = inp.value.trim();
      const key = type+'s';
      if (v && !data[key].includes(v)) { data[key].push(v); saveData(); render(); inp.value=''; }
    });
    document.getElementById('new-'+type).addEventListener('keydown',e=>{ if(e.key==='Enter') document.getElementById('btn-add-'+type).click(); });
  });

  /* Export/Import/Reset — hidden from UI but kept for data safety */
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const btnReset  = document.getElementById('btn-reset');
  if (btnExport) btnExport.addEventListener('click',exportData);
  if (btnImport) btnImport.addEventListener('change',e=>{ if(e.target.files[0]) importData(e.target.files[0]); });
  if (btnReset)  btnReset.addEventListener('click',()=>{
    if (!confirm('¿Restaurar datos de demo? Se perderán los cambios actuales.')) return;
    data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    expanded = {};
    saveData(); render();
    showToast('Datos de demo restaurados');
  });
});


/* ═══════════════════════════════════════════════════
   VARIABLES GLOBALES AUTH + ROLES
   ═══════════════════════════════════════════════════ */

let fbAuth = null;
let currentUser = null;
let currentRole = 'viewer';
let currentUserEmpresas = [];

const PERMS = {
  admin:  { canEdit:true,  canDelete:true,  canConfig:true,  canStrategy:true,  canUsers:true  },
  editor: { canEdit:true,  canDelete:false, canConfig:false, canStrategy:false, canUsers:false },
  viewer: { canEdit:false, canDelete:false, canConfig:false, canStrategy:false, canUsers:false }
};
function can(perm) { return PERMS[currentRole]?.[perm] || false; }

function getUserEmpresas() {
  if (currentRole === 'admin') return data.empresas || [];
  if (!currentUserEmpresas?.length) return [];
  return (data.empresas || []).filter(e => currentUserEmpresas.includes(e));
}
function getEstrategiasVisibles() {
  if (currentRole === 'admin') return data.estrategias || [];
  return (data.estrategias || []).filter(e => getUserEmpresas().includes(e.empresa));
}
function getProyectosVisibles() {
  if (currentRole === 'admin') return data.proyectos || [];
  return (data.proyectos || []).filter(p => getUserEmpresas().includes(p.empresa));
}
function getTareasVisibles() {
  if (currentRole === 'admin') return data.tareas || [];
  const ids = getProyectosVisibles().map(p=>p.id);
  return (data.tareas || []).filter(t => ids.includes(t.proyecto));
}

/* ═══════════════════════════════════════════════════
   FIREBASE COMPAT INIT
   ═══════════════════════════════════════════════════ */

async function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey === 'TU_API_KEY') { console.warn('Firebase no configurado'); return; }
    firebase.initializeApp(FIREBASE_CONFIG);
    const db   = firebase.database();
    const auth = firebase.auth();
    fbAuth = auth;
    fbConnected = true;
    const holdingRef = db.ref('holding-data');
    fbRef = holdingRef;
    window.fbSet = (ref, val) => ref.set(val);
    window.fbOn  = (ref, cb) => ref.on('value', snap => cb(snap.val()));

    holdingRef.on('value', snap => {
      const val = snap.val();
      if (val) {
        data = val;
        if (!data.driveLinks) data.driveLinks = {
          "Inmensia Gestion": "https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn",
          "Grupo Moore Market": "https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"
        };
      } else {
        loadData();
      }
      render();
    });

    auth.onAuthStateChanged(async user => {
      if (user) {
        currentUser = user;
        try {
          const snap = await db.ref('holding-data/usuarios/' + user.uid).once('value');
          const ud = snap.val();
          currentRole = ud?.rol || 'viewer';
          currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
        } catch(e) { currentRole = 'viewer'; }
        hideLogin();
        setTimeout(() => { applyRoleUI(); render(); }, 200);
      } else {
        currentUser = null; currentRole = 'viewer';
        showLogin();
      }
    });
  } catch(e) { console.error('Firebase error:', e); loadData(); render(); }
}

function saveData() {
  if (fbConnected && fbRef) { fbRef.set(data); return; }
  try { localStorage.setItem('mm_data', JSON.stringify(data)); } catch(e) {}
}

/* ═══════════════════════════════════════════════════
   LOGIN UI
   ═══════════════════════════════════════════════════ */

function showLogin() { document.getElementById('login-screen').style.display='flex'; document.querySelector('.layout').style.display='none'; }
function hideLogin() { document.getElementById('login-screen').style.display='none'; document.querySelector('.layout').style.display='flex'; }

function applyRoleUI() {
  const isAdmin  = currentRole==='admin';
  const isEditor = currentRole==='editor';
  const navConfig = document.querySelector('.nav-item[data-page="configuracion"]');
  if (navConfig) navConfig.style.display = isAdmin ? '' : 'none';
  const navHistorial = document.getElementById('nav-historial');
  if (navHistorial) navHistorial.style.display = isAdmin ? '' : 'none';
  const btnEst = document.getElementById('btn-new-estrategia');
  if (btnEst) btnEst.style.display = isAdmin ? '' : 'none';
  const btnProy = document.getElementById('btn-new-proyecto');
  if (btnProy) btnProy.style.display = (isAdmin||isEditor) ? '' : 'none';
  const btnTarea = document.getElementById('btn-new-tarea');
  if (btnTarea) btnTarea.style.display = (isAdmin||isEditor) ? '' : 'none';
  const sidebarUser = document.getElementById('sidebar-user');
  if (sidebarUser) sidebarUser.style.display = 'flex';
  const un = document.getElementById('sidebar-user-name');
  if (un && currentUser) un.textContent = currentUser.email;
  const ur = document.getElementById('sidebar-user-role');
  if (ur) ur.textContent = {admin:'👑 Admin', editor:'✏️ Editor', viewer:'👁 Viewer'}[currentRole] || currentRole;
}

function logAction(accion, entidad, detalle) {
  if (!currentUser || !fbRef) return;
  firebase.database().ref('holding-data/trazabilidad/'+Date.now()).set({
    usuario: currentUser.email, uid: currentUser.uid,
    accion, entidad, detalle: detalle||'', fecha: new Date().toISOString()
  });
}

window.addEventListener('load', () => {
  const loginBtn   = document.getElementById('login-btn');
  const loginEmail = document.getElementById('login-email');
  const loginPass  = document.getElementById('login-password');
  const loginErr   = document.getElementById('login-error');
  const btnLogout  = document.getElementById('btn-logout');
  const toggleBtn  = document.getElementById('toggle-password');
  const toggleIcon = document.getElementById('toggle-password-icon');

  showLogin();
  initFirebase();

  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const email = loginEmail?.value?.trim();
      const pass  = loginPass?.value;
      if (!email||!pass) { loginErr.textContent='Introduce email y contraseña.'; loginErr.style.display='block'; return; }
      loginBtn.disabled=true; loginBtn.textContent='Entrando...';
      try {
        const cred = await fbAuth.signInWithEmailAndPassword(email, pass);
        currentUser = cred.user;
        const snap = await firebase.database().ref('holding-data/usuarios/'+cred.user.uid).once('value');
        const ud = snap.val();
        currentRole = ud?.rol||'viewer';
        currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
        hideLogin(); applyRoleUI(); render();
        logAction('LOGIN','sistema','Inicio de sesión');
      } catch(err) {
        const msgs = {'auth/user-not-found':'Usuario no encontrado.','auth/wrong-password':'Contraseña incorrecta.','auth/invalid-email':'Email no válido.','auth/invalid-credential':'Email o contraseña incorrectos.'};
        loginErr.textContent = msgs[err.code]||'Error al iniciar sesión.';
        loginErr.style.display='block';
      } finally { loginBtn.disabled=false; loginBtn.textContent='Entrar'; }
    });
    [loginEmail,loginPass].forEach(el=>el?.addEventListener('keydown',e=>{if(e.key==='Enter')loginBtn.click();}));
  }

  if (toggleBtn && loginPass) {
    toggleBtn.addEventListener('click', () => {
      const hidden = loginPass.type==='password';
      loginPass.type = hidden?'text':'password';
      if (toggleIcon) toggleIcon.className = hidden?'ti ti-eye-off':'ti ti-eye';
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      logAction('LOGOUT','sistema','Cierre de sesión');
      await fbAuth.signOut();
      showLogin();
    });
  }
});

/* ═══════════════════════════════════════════════════
   MODAL CUSTOM (para usuarios, visitas, OKRs)
   ═══════════════════════════════════════════════════ */

let _modalCustomCallback = null;

function openModalCustom(title, body) {
  _modalCustomCallback = null;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
}



/* ═══════════════════════════════════════════════════
   GESTIÓN DE USUARIOS
   ═══════════════════════════════════════════════════ */

function renderUsuariosConfig() {
  const card = document.getElementById('usuarios-config-card');
  if (card) card.style.display = can('canUsers') ? '' : 'none';
  if (!can('canUsers')) return;
  const container = document.getElementById('usuarios-list');
  if (!container) return;
  const usuarios = data.usuarios || {};
  const uids = Object.keys(usuarios);

  // Tabla de usuarios
  let html = `<div style="overflow-x:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="border-bottom:2px solid var(--border);">
          <th style="text-align:left;padding:8px 10px;color:var(--muted);font-weight:500;">Nombre</th>
          <th style="text-align:left;padding:8px 10px;color:var(--muted);font-weight:500;">Email</th>
          <th style="text-align:left;padding:8px 10px;color:var(--muted);font-weight:500;">Perfil</th>
          <th style="text-align:left;padding:8px 10px;color:var(--muted);font-weight:500;">Empresas</th>
          <th style="padding:8px 10px;"></th>
        </tr>
      </thead>
      <tbody>`;

  if (!uids.length) {
    html += `<tr><td colspan="5" style="padding:16px 10px;color:var(--muted);text-align:center;">No hay usuarios registrados aún.</td></tr>`;
  } else {
    uids.forEach(uid => {
      const u = usuarios[uid];
      const emps = Array.isArray(u.empresas) ? u.empresas : [];
      const rolLabel = {admin:'👑 Admin',editor:'✏️ Editor',viewer:'👁 Viewer'}[u.rol]||u.rol;
      html += `<tr style="border-bottom:1px solid var(--border);">
        <td style="padding:10px;">${esc(u.nombre||'—')}</td>
        <td style="padding:10px;color:var(--muted);">${esc(u.email||uid)}</td>
        <td style="padding:10px;"><span style="font-size:11px;padding:2px 8px;border-radius:var(--r);background:var(--surface);border:1px solid var(--border);">${rolLabel}</span></td>
        <td style="padding:10px;font-size:12px;color:var(--muted);">${emps.length?emps.join(', '):'Todas'}</td>
        <td style="padding:10px;text-align:right;">
          <button class="btn-sm" onclick="openModalUsuario('${uid}')" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
        </td>
      </tr>`;
    });
  }

  html += `</tbody></table></div>`;
  container.innerHTML = html;

  // Botón nuevo usuario
  const btnAdd = document.getElementById('btn-add-usuario');
  if (btnAdd) {
    const newBtn = btnAdd.cloneNode(true);
    btnAdd.parentNode.replaceChild(newBtn, btnAdd);
    newBtn.addEventListener('click', () => openModalUsuario(null));
  }
}

function openModalUsuario(uid) {
  const u = uid ? (data.usuarios?.[uid]||{}) : {};
  const asignadas = Array.isArray(u.empresas) ? u.empresas : [];
  const empresasOpts = (data.empresas||[]).map(emp=>`
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;padding:8px 4px;border-bottom:1px solid var(--border);">
      <input type="checkbox" value="${esc(emp)}" ${asignadas.includes(emp)?'checked':''} style="width:16px;height:16px;cursor:pointer;">
      <span>${esc(emp)}</span>
    </label>`).join('');
  const body = `
    <div class="form-group"><label>Nombre</label>
      <input id="f-user-nombre" value="${esc(u.nombre||'')}" placeholder="Nombre completo">
    </div>
    <div class="form-group"><label>Email ${uid?'':'*'}</label>
      <input id="f-user-email" type="email" value="${esc(u.email||'')}" placeholder="usuario@empresa.com" ${uid?'disabled style="opacity:0.7;background:var(--bg);"':''}>
    </div>
    <div class="form-group"><label>${uid?'Nueva contraseña (vacío = no cambiar)':'Contraseña *'}</label>
      <input id="f-user-password" type="password" placeholder="••••••••">
    </div>
    <div class="form-group"><label>Nivel de acceso</label>
      <select id="f-user-rol">
        <option value="viewer" ${(!u.rol||u.rol==='viewer')?'selected':''}>👁 Viewer — solo lectura</option>
        <option value="editor" ${u.rol==='editor'?'selected':''}>✏️ Editor — crea proyectos y tareas</option>
        <option value="admin"  ${u.rol==='admin'?'selected':''}>👑 Admin — acceso total</option>
      </select>
    </div>
    <div class="form-group" id="f-empresas-section">
      <label>Empresas con acceso</label>
      <p style="font-size:12px;color:var(--muted);margin:0 0 8px;">Solo ve información de las empresas seleccionadas. Los Admins ven todo.</p>
      <div style="border:1px solid var(--border);border-radius:var(--r);max-height:220px;overflow-y:auto;" id="f-user-empresas-list">
        ${empresasOpts}
      </div>
    </div>
    ${uid?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteUsuario('${uid}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar usuario</button></div>`:''}`;

  openModalCustom(uid?'Editar usuario':'Nuevo usuario', body);

  _modalCustomCallback = async () => {
    const email = document.getElementById('f-user-email')?.value?.trim();
    const pass  = document.getElementById('f-user-password')?.value;
    const rol   = document.getElementById('f-user-rol')?.value;
    const emps  = rol==='admin' ? [] : Array.from(document.querySelectorAll('#f-user-empresas-list input:checked')).map(cb=>cb.value);
    if (!uid && (!email||!pass)) { showToast('Email y contraseña son obligatorios'); return; }
    const nombre = document.getElementById('f-user-nombre')?.value?.trim()||'';
    try {
      if (!uid) {
        const cred = await fbAuth.createUserWithEmailAndPassword(email, pass);
        if (!data.usuarios) data.usuarios={};
        data.usuarios[cred.user.uid] = {email, nombre, rol, empresas:emps};
        logAction('CREAR','usuario',`${email} (${rol})`);
      } else {
        if (!data.usuarios) data.usuarios={};
        data.usuarios[uid] = {email:u.email, nombre, rol, empresas:emps};
        logAction('EDITAR','usuario',`${u.email} → ${rol}`);
      }
      saveData(); closeModal(); renderUsuariosConfig();
      showToast(uid?'Usuario actualizado':'Usuario creado');
    } catch(err) { showToast('Error: '+(err.message||err.code)); }
  };

  setTimeout(()=>{
    const sr=document.getElementById('f-user-rol');
    const se=document.getElementById('f-empresas-section');
    const toggle=()=>{ if(sr&&se) se.style.opacity=sr.value==='admin'?'0.4':'1'; };
    toggle(); sr?.addEventListener('change',toggle);
  },100);
}

function deleteUsuario(uid) {
  if (!confirm('¿Eliminar este usuario?')) return;
  delete data.usuarios[uid];
  saveData(); closeModal(); renderUsuariosConfig();
}

/* ═══════════════════════════════════════════════════
   DRIVE EN CONFIGURACIÓN
   ═══════════════════════════════════════════════════ */

function renderDriveLinks() {
  const container = document.getElementById('drive-links-list');
  if (!container) return;
  const driveLinks = data.driveLinks || {};
  container.innerHTML = (data.empresas||[]).map(emp => {
    const url = driveLinks[emp]||'';
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
      <span style="min-width:180px;font-size:13px;font-weight:500;">${esc(emp)}</span>
      <input type="text" class="drive-link-input" data-empresa="${esc(emp)}" value="${esc(url)}" placeholder="https://drive.google.com/drive/folders/..." style="flex:1;font-size:12px;" ${can('canConfig')?'':'disabled'}>
      ${can('canConfig')?`<button class="btn-sm btn-drive-save" data-empresa="${esc(emp)}"><i class="ti ti-check"></i></button>`:''}
    </div>`;
  }).join('');
  container.querySelectorAll('.btn-drive-save').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const emp = btn.dataset.empresa;
      const url = container.querySelector(`.drive-link-input[data-empresa="${emp}"]`)?.value?.trim()||'';
      if (!data.driveLinks) data.driveLinks={};
      data.driveLinks[emp]=url;
      saveData(); showToast('Link Drive actualizado');
      logAction('EDITAR','Drive',emp);
    });
  });
}


/* ─── Documentación / Drive ─────────────────────── */
function renderDocumentacion() {
  const grid = document.getElementById('drive-cards-grid');
  if (!grid) return;
  const driveLinks = data.driveLinks || {};
  const empresas = getUserEmpresas();
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  let html = '';
  conLink.forEach(emp=>{
    const url=driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:32px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:12px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:11px;" aria-hidden="true"></i> Abrir en Drive</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:32px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:12px;color:var(--muted);margin:0;">Sin carpeta configurada</p>
      </div>`;
    });
  }
  if (!html) html='<p style="color:var(--muted);font-size:14px;">No hay carpetas de Drive configuradas. El administrador puede añadirlas desde Configuración.</p>';
  grid.innerHTML = html;
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill,minmax(160px,1fr))';
  grid.style.gap = '16px';
}

/* ═══════════════════════════════════════════════════
   DRIVE EN DASHBOARD
   ═══════════════════════════════════════════════════ */

function renderDriveDashboard() {
  const section = document.getElementById('drive-dashboard-section');
  const grid    = document.getElementById('drive-dashboard-grid');
  if (!section||!grid) return;
  const driveLinks = data.driveLinks||{};
  const empresas = getUserEmpresas();
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  section.style.display = empresas.length ? '' : 'none';
  let html = '';
  conLink.forEach(emp=>{
    const url = driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:26px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:10px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:10px;" aria-hidden="true"></i> Abrir</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:26px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:10px;color:var(--muted);margin:0;">Sin configurar</p>
      </div>`;
    });
  }
  grid.innerHTML = html;
}

/* ═══════════════════════════════════════════════════
   FILTROS POR EMPRESA EN RENDERS
   ═══════════════════════════════════════════════════ */

function syncEmpresaFilters() {
  const empresasVisibles = getUserEmpresas();
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa'].forEach(id=>{
    const sel=document.getElementById(id);
    if(!sel) return;
    const cur=sel.value;
    sel.innerHTML='<option value="">Todas las empresas</option>'+
      empresasVisibles.map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  const sp=document.getElementById('filter-empresa-resp');
  if(sp) { const cur=sp.value; sp.innerHTML='<option value="">Todos</option>'+(data.personas||[]).map(p=>`<option value="${esc(p)}"${cur===p?' selected':''}>${esc(p)}</option>`).join(''); }
}

/* ═══════════════════════════════════════════════════
   AGENDA
   ═══════════════════════════════════════════════════ */

let agendaView='mes', agendaDate=new Date();
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_S=['D','L','M','X','J','V','S'];
const DIAS_L=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const VEST_COLOR={'Pendiente':{bg:'#FFF3CD',color:'#856404'},'Confirmada':{bg:'#D1FAE5',color:'#065F46'},'Realizada':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelada':{bg:'#FEE2E2',color:'#991B1B'}};

function isSameDay(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }

function initAgenda(){
  // Activar botón mes por defecto
  document.querySelectorAll('.agenda-view-btn').forEach(b=>{
    const isActive = b.dataset.view === agendaView;
    b.style.background = isActive ? 'var(--purple)' : 'transparent';
    b.style.color = isActive ? '#fff' : 'var(--muted)';
  });
  document.querySelectorAll('.agenda-view-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      agendaView=btn.dataset.view;
      document.querySelectorAll('.agenda-view-btn').forEach(b=>{
        b.style.background=b===btn?'var(--purple)':'transparent';
        b.style.color=b===btn?'#fff':'var(--muted)';
      });
      renderAgenda();
    });
  });
  document.getElementById('agenda-prev')?.addEventListener('click',()=>moveAgenda(-1));
  document.getElementById('agenda-next')?.addEventListener('click',()=>moveAgenda(1));
  document.getElementById('agenda-hoy')?.addEventListener('click',()=>{agendaDate=new Date();renderAgenda();});
  document.getElementById('btn-new-evento')?.addEventListener('click',()=>openModalEvento(null));
}

function moveAgenda(dir){
  const d=new Date(agendaDate);
  if(agendaView==='dia') d.setDate(d.getDate()+dir);
  if(agendaView==='semana') d.setDate(d.getDate()+dir*7);
  if(agendaView==='mes') d.setMonth(d.getMonth()+dir);
  agendaDate=d; renderAgenda();
}

function renderAgenda(){
  const el=document.getElementById('agenda-content');
  const per=document.getElementById('agenda-periodo');
  if(!el) return;
  const visitas=(data.eventos||[]).filter(v=>currentRole==='admin'||getUserEmpresas().includes(v.empresa));

  if(agendaView==='dia'){
    if(per) per.textContent=`${DIAS_L[agendaDate.getDay()]} ${agendaDate.getDate()} de ${MESES[agendaDate.getMonth()]} ${agendaDate.getFullYear()}`;
    const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),agendaDate)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
    el.innerHTML=dvs.length?`<div style="display:flex;flex-direction:column;gap:8px;">${dvs.map(v=>visitaCard(v)).join('')}</div>`:'<div class="empty-state"><i class="ti ti-calendar-off"></i><p>Sin visitas este día</p></div>';
  }

  if(agendaView==='semana'){
    const lun=new Date(agendaDate); lun.setDate(agendaDate.getDate()-((agendaDate.getDay()+6)%7));
    const dom=new Date(lun); dom.setDate(lun.getDate()+6);
    if(per) per.textContent=`${lun.getDate()} ${MESES[lun.getMonth()]} — ${dom.getDate()} ${MESES[dom.getMonth()]} ${dom.getFullYear()}`;
    let html='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;">';
    for(let i=0;i<7;i++){
      const d=new Date(lun); d.setDate(lun.getDate()+i);
      const hoy=isSameDay(d,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),d)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
      html+=`<div style="background:var(--surface);border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:10px;min-height:120px;">
        <p style="font-size:11px;font-weight:500;color:${hoy?'var(--purple)':'var(--muted)'};margin:0 0 8px;">${DIAS_S[d.getDay()]} ${d.getDate()}</p>
        ${dvs.map(v=>{const ec=VEST_COLOR[v.estado]||{bg:'#eee',color:'#333'};return`<div onclick="openModalEvento('${v.id}')" style="background:${ec.bg};border-radius:4px;padding:4px 6px;margin-bottom:4px;cursor:pointer;"><p style="font-size:11px;font-weight:500;color:${ec.color};margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(v.titulo||'Visita')}</p><p style="font-size:10px;color:var(--muted);margin:0;">${esc(v.hora||'')}</p></div>`;}).join('')}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }

  if(agendaView==='mes'){
    const año=agendaDate.getFullYear(),mes=agendaDate.getMonth();
    if(per) per.textContent=`${MESES[mes]} ${año}`;
    const primer=new Date(año,mes,1);
    const diasMes=new Date(año,mes+1,0).getDate();
    const offset=(primer.getDay()+6)%7;
    let html='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px;">'+['L','M','X','J','V','S','D'].map(d=>`<div style="font-size:11px;color:var(--muted);text-align:center;padding:4px 0;">${d}</div>`).join('')+'</div>';
    html+='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">';
    for(let i=0;i<offset;i++) html+='<div></div>';
    for(let d=1;d<=diasMes;d++){
      const fecha=new Date(año,mes,d);
      const hoy=isSameDay(fecha,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),fecha));
      html+=`<div style="background:transparent;border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:6px;min-height:56px;cursor:pointer;" onclick="agendaDate=new Date(${año},${mes},${d});document.querySelector('[data-view=dia]').click();">
        <p style="font-size:12px;font-weight:${hoy?600:400};color:${hoy?'var(--purple)':'var(--text)'};margin:0 0 3px;">${d}</p>
        ${dvs.slice(0,2).map(v=>{const ec=VEST_COLOR[v.estado]||{color:'var(--purple)'};return`<div style="width:7px;height:7px;border-radius:50%;background:${ec.color};display:inline-block;margin-right:2px;"></div>`;}).join('')}
        ${dvs.length>2?`<span style="font-size:10px;color:var(--muted);">+${dvs.length-2}</span>`:''}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }
}

function visitaCard(v){
  const ec=VEST_COLOR[v.estado]||{bg:'#f3f4f6',color:'#374151'};
  const proy=v.proyecto?(data.proyectos||[]).find(p=>p.id===v.proyecto):null;
  return `<div class="dash-card" style="cursor:pointer;" onclick="openModalEvento('${v.id}')">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
      <div style="flex:1;">
        <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 6px;">${esc(v.titulo||'Visita')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:var(--muted);">
          ${v.hora?`<span><i class="ti ti-clock" aria-hidden="true"></i> ${esc(v.hora)}</span>`:''}
          ${v.empresa?`<span><i class="ti ti-building" aria-hidden="true"></i> ${esc(v.empresa)}</span>`:''}
          ${v.responsable?`<span><i class="ti ti-user" aria-hidden="true"></i> ${esc(v.responsable)}</span>`:''}
          ${proy?`<span><i class="ti ti-clipboard-list" aria-hidden="true"></i> ${esc(proy.nombre)}</span>`:''}
        </div>
        ${v.notas?`<p style="font-size:12px;color:var(--muted);margin:6px 0 0;">${esc(v.notas)}</p>`:''}
      </div>
      <span style="font-size:11px;padding:3px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};white-space:nowrap;">${esc(v.estado||'Pendiente')}</span>
    </div>
  </div>`;
}

function openModalEvento(id){
  const v=id?(data.eventos||[]).find(x=>x.id===id)||{}:{};
  const emps = getUserEmpresas();
  const proyTodos = getProyectosVisibles();
  const proyOpts = proyTodos.map(p=>`<option value="${p.id}" ${v.proyecto===p.id?'selected':''} data-empresa="${esc(p.empresa||'')}">${esc(p.nombre)}</option>`).join('');

  const body=`
    <div class="form-group"><label>Título *</label>
      <input id="f-e-titulo" value="${esc(v.titulo||'')}" placeholder="Ej. Reunión con cliente" autofocus>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Fecha *</label><input type="date" id="f-e-fecha" value="${esc(v.fecha||'')}"></div>
      <div class="form-group"><label>Hora</label><input type="time" id="f-e-hora" value="${esc(v.hora||'')}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label>
        <select id="f-e-empresa">
          <option value="">— Selecciona empresa —</option>
          ${emps.map(e=>`<option value="${esc(e)}" ${v.empresa===e?'selected':''}>${esc(e)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Responsable</label>
        <select id="f-e-resp">
          <option value="">—</option>
          ${(data.personas||[]).map(p=>`<option value="${esc(p)}" ${v.responsable===p?'selected':''}>${esc(p)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="f-e-proyecto">
        <option value="">Sin vincular</option>
        ${proyOpts}
      </select>
    </div>
    <div class="form-group"><label>Estado</label>
      <select id="f-e-estado">
        ${['Pendiente','Confirmada','Realizada','Cancelada'].map(e=>`<option ${v.estado===e?'selected':''}>${e}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>Notas</label><textarea id="f-e-notas">${esc(v.notas||'')}</textarea></div>
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteEvento('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar evento</button></div>`:''}`;

  openModalCustom(id?'Editar evento':'Nuevo evento', body);

  // Filtrar proyectos por empresa seleccionada
  setTimeout(() => {
    const selEmp  = document.getElementById('f-e-empresa');
    const selProy = document.getElementById('f-e-proyecto');
    if (selEmp && selProy) {
      const filtrarProy = () => {
        const empSel = selEmp.value;
        Array.from(selProy.options).forEach(opt => {
          if (!opt.value) return; // Sin vincular siempre visible
          opt.style.display = (!empSel || opt.dataset.empresa === empSel) ? '' : 'none';
        });
        // Si el proyecto seleccionado no es de esta empresa, resetear
        const optSel = selProy.options[selProy.selectedIndex];
        if (optSel?.value && empSel && optSel.dataset.empresa !== empSel) {
          selProy.value = '';
        }
      };
      selEmp.addEventListener('change', filtrarProy);
      filtrarProy(); // Aplicar al abrir si hay empresa pre-seleccionada
    }
  }, 100);
  _modalCustomCallback = () => {
    const titulo = document.getElementById('f-e-titulo')?.value?.trim();
    const fecha  = document.getElementById('f-e-fecha')?.value;
    if (!titulo) { showToast('El título es obligatorio'); return; }
    if (!fecha)  { showToast('La fecha es obligatoria'); return; }
    if (!data.eventos) data.eventos = [];
    const obj = {
      titulo, fecha,
      hora:        document.getElementById('f-e-hora')?.value || '',
      empresa:     document.getElementById('f-e-empresa')?.value || '',
      responsable: document.getElementById('f-e-resp')?.value || '',
      proyecto:    document.getElementById('f-e-proyecto')?.value || '',
      estado:      document.getElementById('f-e-estado')?.value || 'Pendiente',
      notas:       document.getElementById('f-e-notas')?.value || ''
    };
    if (id) {
      const idx = data.eventos.findIndex(x=>x.id===id);
      if (idx>=0) { data.eventos[idx] = {...data.eventos[idx], ...obj}; logAction('EDITAR','evento',titulo); }
    } else {
      data.eventos.push({id:'ev'+Date.now(), ...obj});
      logAction('CREAR','evento',titulo);
    }
    saveData(); closeModal(); renderAgenda();
    showToast(id ? 'Evento actualizado' : 'Evento creado');
  };
}
function deleteEvento(id){
  if (!confirm('¿Eliminar este evento?')) return;
  data.eventos = (data.eventos||[]).filter(v=>v.id!==id);
  saveData(); closeModal(); renderAgenda();
  logAction('ELIMINAR','evento',id);
}

/* ═══════════════════════════════════════════════════
   OKRs
   ═══════════════════════════════════════════════════ */

const OKR_PERIODOS=['Q1 2026','Q2 2026','Q3 2026','Q4 2026','Anual 2026','Q1 2027','Q2 2027','Q3 2027','Q4 2027','Anual 2027'];

function calcPctTiempo(periodo){
  if(!periodo) return 50;
  const now=new Date(), año=parseInt(periodo.match(/\d{4}/)?.[0])||now.getFullYear();
  let inicio,fin;
  if(periodo.startsWith('Q1')){inicio=new Date(año,0,1);fin=new Date(año,2,31);}
  else if(periodo.startsWith('Q2')){inicio=new Date(año,3,1);fin=new Date(año,5,30);}
  else if(periodo.startsWith('Q3')){inicio=new Date(año,6,1);fin=new Date(año,8,30);}
  else if(periodo.startsWith('Q4')){inicio=new Date(año,9,1);fin=new Date(año,11,31);}
  else{inicio=new Date(año,0,1);fin=new Date(año,11,31);}
  return Math.min(100,Math.max(0,Math.round(((now-inicio)/(fin-inicio))*100)));
}

function calcOKRProgreso(okr){
  const krs=okr.krs||[];
  if(!krs.length) return 0;
  return Math.round(krs.reduce((acc,kr)=>acc+Math.min(100,(parseFloat(kr.actual)||0)/(parseFloat(kr.objetivo)||1)*100),0)/krs.length);
}

function calcOKREstado(okr){
  if(okr.estadoManual==='Conseguido') return 'Conseguido';
  if(okr.estadoManual==='Cancelado') return 'Cancelado';
  const p=calcOKRProgreso(okr);
  if(p>=100) return 'Conseguido';
  if(calcPctTiempo(okr.periodo)-p>15) return 'En riesgo';
  return 'En curso';
}

function initOKRFilters(){
  const sp=document.getElementById('okr-filter-periodo');
  const se=document.getElementById('okr-filter-empresa');
  const sr=document.getElementById('okr-filter-resp');
  if(sp){sp.innerHTML='<option value="">Todos los períodos</option>'+OKR_PERIODOS.map(p=>`<option>${p}</option>`).join('');sp.addEventListener('change',renderOKRs);}
  if(se){se.innerHTML='<option value="">Todas las empresas</option>'+(getUserEmpresas()||[]).map(e=>`<option>${esc(e)}</option>`).join('');se.addEventListener('change',renderOKRs);}
  if(sr){sr.innerHTML='<option value="">Todos los responsables</option>'+(data.personas||[]).map(p=>`<option>${esc(p)}</option>`).join('');sr.addEventListener('change',renderOKRs);}
  document.getElementById('btn-new-okr')?.addEventListener('click',()=>openModalOKR(null));
}

function renderOKRs(){
  const el=document.getElementById('okr-list');
  if(!el) return;
  const fP=document.getElementById('okr-filter-periodo')?.value||'';
  const fE=document.getElementById('okr-filter-empresa')?.value||'';
  const fR=document.getElementById('okr-filter-resp')?.value||'';
  let okrs=(data.okrs||[]);
  if(currentRole!=='admin') okrs=okrs.filter(o=>getUserEmpresas().includes(o.empresa));
  if(fP) okrs=okrs.filter(o=>o.periodo===fP);
  if(fE) okrs=okrs.filter(o=>o.empresa===fE);
  if(fR) okrs=okrs.filter(o=>o.responsable===fR);
  if(!okrs.length){el.innerHTML='<div class="empty-state"><i class="ti ti-target"></i><p>No hay objetivos para este período</p></div>';return;}
  const EC={'En curso':{bg:'#D1FAE5',color:'#065F46'},'En riesgo':{bg:'#FEF3C7',color:'#92400E'},'Conseguido':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelado':{bg:'#F3F4F6',color:'#6B7280'}};
  el.innerHTML=okrs.map(okr=>{
    const p=calcOKRProgreso(okr),est=calcOKREstado(okr),ec=EC[est]||EC['En curso'],pt=calcPctTiempo(okr.periodo);
    return `<div class="dash-card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:10px;flex:1;">
          <div style="width:38px;height:38px;background:${ec.bg};border-radius:var(--r);display:flex;align-items:center;justify-content:center;">
            <i class="ti ti-target" style="font-size:18px;color:${ec.color};" aria-hidden="true"></i>
          </div>
          <div>
            <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 3px;">${esc(okr.titulo||'')}</p>
            <p style="font-size:11px;color:var(--muted);margin:0;">${esc(okr.empresa||'')} · ${esc(okr.responsable||'')} · ${esc(okr.periodo||'')}</p>
          </div>
        </div>
        <div style="text-align:right;">
          <p style="font-size:22px;font-weight:500;color:${ec.color};margin:0;">${p}%</p>
          <span style="font-size:11px;padding:2px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};">${est}</span>
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-bottom:4px;"><span>Tiempo del período</span><span>${pt}%</span></div>
        <div style="height:4px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pt}%;background:var(--muted);border-radius:4px;"></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${(okr.krs||[]).map((kr,i)=>{const max=parseFloat(kr.objetivo)||1,act=parseFloat(kr.actual)||0,pct=Math.min(100,Math.round(act/max*100)),bar=pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';return`<div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><p style="font-size:12px;color:var(--text-2);margin:0;flex:1;">KR${i+1} — ${esc(kr.descripcion||'')}</p><p style="font-size:12px;font-weight:500;color:var(--text);margin:0;white-space:nowrap;margin-left:12px;">${esc(String(act))} / ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')} <span style="color:var(--muted);font-weight:400;">— ${pct}%</span></p></div><div style="height:6px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:${bar};border-radius:4px;"></div></div></div>`;}).join('')}
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalOKR('${okr.id}')"><i class="ti ti-edit" aria-hidden="true"></i> Editar</button>
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalProgreso('${okr.id}')"><i class="ti ti-refresh" aria-hidden="true"></i> Actualizar</button>
      </div>
    </div>`;
  }).join('');
}

function openModalOKR(id){
  const okr=id?(data.okrs||[]).find(o=>o.id===id)||{}:{};
  const krs=okr.krs||[{descripcion:'',objetivo:'',actual:'0',unidad:''}];
  const krsHTML=krs.map((kr,i)=>`<div class="kr-row" style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;margin-bottom:8px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p>
      <button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button>
    </div>
    <div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" value="${esc(kr.descripcion||'')}" class="kr-desc" style="font-size:13px;"></div>
    <div class="form-row">
      <div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" value="${esc(String(kr.objetivo||''))}" placeholder="100" style="font-size:12px;"></div>
      <div class="form-group"><label>Unidad</label><input class="kr-uni" value="${esc(kr.unidad||'')}" placeholder="€, %, clientes..." style="font-size:12px;"></div>
    </div>
    <div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" value="${esc(kr.fecha||'')}" style="font-size:12px;"></div>
  </div>`).join('');
  const body=`
    <div class="form-group"><label>Título *</label><input id="f-okr-titulo" value="${esc(okr.titulo||'')}" placeholder="Objetivo principal" autofocus></div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label><select id="f-okr-empresa"><option value="">—</option>${optList(getUserEmpresas(),okr.empresa||'')}</select></div>
      <div class="form-group"><label>Responsable</label><select id="f-okr-resp"><option value="">—</option>${optList(data.personas||[],okr.responsable||'')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Período</label><select id="f-okr-periodo">${OKR_PERIODOS.map(p=>`<option ${okr.periodo===p?'selected':''}>${p}</option>`).join('')}</select></div>
      <div class="form-group"><label>Estado manual</label><select id="f-okr-estado"><option value="">Automático</option>${['Conseguido','Cancelado'].map(e=>`<option ${okr.estadoManual===e?'selected':''}>${e}</option>`).join('')}</select></div>
    </div>
    <div id="krs-container">${krsHTML}</div>
    <button type="button" onclick="addKRRow()" style="font-size:12px;color:var(--purple);background:none;border:none;cursor:pointer;"><i class='ti ti-plus'></i> Añadir KR</button>
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteOKR('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar</button></div>`:''}`;
  openModalCustom(id?'Editar objetivo':'Nuevo objetivo',body);
  _modalCustomCallback=()=>{
    const titulo=document.getElementById('f-okr-titulo')?.value?.trim();
    if(!titulo){showToast('El título es obligatorio');return;}
    const krsData=Array.from(document.querySelectorAll('.kr-row')).map(row=>({descripcion:row.querySelector('.kr-desc')?.value?.trim()||'',objetivo:row.querySelector('.kr-obj')?.value||'100',actual:'0',unidad:row.querySelector('.kr-uni')?.value?.trim()||'',fecha:row.querySelector('.kr-fecha')?.value||''})).filter(k=>k.descripcion);
    const obj={titulo,empresa:document.getElementById('f-okr-empresa')?.value||'',responsable:document.getElementById('f-okr-resp')?.value||'',periodo:document.getElementById('f-okr-periodo')?.value||'',estadoManual:document.getElementById('f-okr-estado')?.value||'',krs:krsData};
    if(!data.okrs) data.okrs=[];
    if(id){const idx=data.okrs.findIndex(o=>o.id===id);if(idx>=0){data.okrs[idx]={...data.okrs[idx],...obj};logAction('EDITAR','OKR',titulo);}}
    else{data.okrs.push({id:'okr'+Date.now(),...obj});logAction('CREAR','OKR',titulo);}
    saveData();closeModal();renderOKRs();
  };
}

function addKRRow(){
  const c=document.getElementById('krs-container');
  if(!c) return;
  const i=c.querySelectorAll('.kr-row').length;
  const div=document.createElement('div');
  div.className='kr-row';
  div.style.cssText='background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:10px;margin-bottom:8px;';
  div.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p><button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button></div><div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" class="kr-desc" style="font-size:13px;"></div><div class="form-row"><div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" placeholder="100" style="font-size:12px;"></div><div class="form-group"><label>Unidad</label><input class="kr-uni" placeholder="€, %, clientes..." style="font-size:12px;"></div></div><div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" style="font-size:12px;"></div>`;
  c.appendChild(div);
}

function openModalProgreso(id){
  const okr=(data.okrs||[]).find(o=>o.id===id);
  if(!okr) return;
  const body=`<p style="font-size:13px;color:var(--muted);margin:0 0 14px;">Actualiza el progreso de <strong>${esc(okr.titulo)}</strong></p>
    ${(okr.krs||[]).map((kr,i)=>`<div style="margin-bottom:12px;"><label style="font-size:12px;color:var(--text-2);">KR${i+1} — ${esc(kr.descripcion)}</label><div class="form-row" style="margin-top:4px;"><div class="form-group"><input type="number" class="kr-act-${i}" value="${esc(String(kr.actual||0))}" style="font-size:13px;"></div><div class="form-group" style="display:flex;align-items:center;font-size:12px;color:var(--muted);">/ ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')}</div></div></div>`).join('')}`;
  openModalCustom('Actualizar progreso',body);
  _modalCustomCallback=()=>{
    const idx=data.okrs.findIndex(o=>o.id===id);
    if(idx<0) return;
    (okr.krs||[]).forEach((kr,i)=>{kr.actual=document.querySelector(`.kr-act-${i}`)?.value||'0';});
    data.okrs[idx].krs=okr.krs;
    logAction('ACTUALIZAR','OKR',okr.titulo);
    saveData();closeModal();renderOKRs();
  };
}

function deleteOKR(id){if(!confirm('¿Eliminar objetivo?'))return;data.okrs=(data.okrs||[]).filter(o=>o.id!==id);saveData();closeModal();renderOKRs();}

/* ═══════════════════════════════════════════════════
   HISTORIAL
   ═══════════════════════════════════════════════════ */

function renderHistorial(){
  const el=document.getElementById('historial-list');
  if(!el) return;
  const traz=data.trazabilidad||{};
  const entries=Object.entries(traz).map(([ts,v])=>({ts:parseInt(ts),...v})).sort((a,b)=>b.ts-a.ts).slice(0,100);
  if(!entries.length){el.innerHTML='<div class="empty-state"><i class="ti ti-history"></i><p>No hay actividad registrada aún</p></div>';return;}
  const IC={CREAR:'ti-plus',EDITAR:'ti-edit',ELIMINAR:'ti-trash',LOGIN:'ti-login',LOGOUT:'ti-logout',ACTUALIZAR:'ti-refresh'};
  const CC={CREAR:'#10B981',EDITAR:'#3B82F6',ELIMINAR:'#EF4444',LOGIN:'#8B5CF6',LOGOUT:'#8B5CF6',ACTUALIZAR:'#F59E0B'};
  el.innerHTML='<div style="display:flex;flex-direction:column;gap:8px;">'+entries.map(e=>{
    const fecha=new Date(e.ts),ic=IC[e.accion]||'ti-activity',cc=CC[e.accion]||'var(--muted)';
    return `<div class="dash-card" style="display:flex;align-items:center;gap:12px;padding:10px 14px;">
      <div style="width:32px;height:32px;border-radius:50%;background:${cc}20;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <i class="ti ${ic}" style="font-size:14px;color:${cc};" aria-hidden="true"></i>
      </div>
      <div style="flex:1;">
        <p style="font-size:13px;color:var(--text);margin:0;"><strong style="font-weight:500;">${esc(e.accion||'')}</strong> — ${esc(e.entidad||'')} <span style="color:var(--muted);">${esc(e.detalle||'')}</span></p>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 0;">${esc(e.usuario||'')} · ${fecha.toLocaleDateString('es-ES')} ${fecha.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</p>
      </div>
      <span style="font-size:11px;padding:2px 8px;border-radius:var(--r);background:${cc}20;color:${cc};">${esc(e.accion||'')}</span>
    </div>`;
  }).join('')+'</div>';
}




