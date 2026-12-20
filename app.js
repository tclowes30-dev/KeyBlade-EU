(function(){
  const B = window.BRANDS, BL = window.BLADES, CH = window.CHIPS || {}, EX = window.EXTRAS || {};
  const NOEX = {freq:'Check original key', fv:1, oem:'', ov:0};
  const $ = s => document.querySelector(s);
  const view = $('#view');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Flatten
  const codesOf = str => {
    if (/check original/i.test(str)) return [];
    return str.split('/').map(s => s.replace(/\(.*?\)/g,'').trim()).filter(Boolean);
  };
  const lishiOf = codes => codes.map(c => (BL[c] && BL[c].lishi) || '').filter(x => x && x !== 'Not applicable').join(' / ') || '—';
  const flat = [];
  B.forEach((br, bi) => br.models.forEach(([model, vars], mi) => vars.forEach(v => {
    const [gen, yrs, blade, kt, ver] = v;
    const ch = CH[br.name+'|'+model+'|'+gen] || ['Check original key', 1];
    const codes = codesOf(blade);
    const lishi = lishiOf(codes);
    const ex = EX[br.name+'|'+model+'|'+gen] || NOEX;
    flat.push({ex, bi, mi, brand: br.name, model, gen, yrs, blade, kt: kt || '', verify: !!ver, codes, chip: ch[0], chipV: !!ch[1], lishi,
      hay: (br.name+' '+model+' '+gen+' '+yrs+' '+blade+' '+(kt||'')+' '+ch[0]+' '+lishi+' '+ex.freq+' '+ex.oem+' '+ex.oem.replace(/[\s-]/g,'')).toLowerCase()});
  })));
  const bladeIndex = {};
  flat.forEach(r => r.codes.forEach(c => (bladeIndex[c] = bladeIndex[c] || []).push(r)));
  Object.keys(BL).forEach(k => { bladeIndex[k] = bladeIndex[k] || []; });

  const totals = { makes: B.length, models: B.reduce((a,b)=>a+b.models.length,0), variants: flat.length, blades: Object.keys(bladeIndex).filter(k=>bladeIndex[k].length).length };

  // Navigation (in-memory)
  let stack = [];
  let tab = 'makes';
  let bladeFilter = 'all';
  function go(state, push = true){
    if (push) stack.push(current);
    current = state; render();
    window.scrollTo(0,0);
  }
  let current = {v:'home'};
  function back(){ if (stack.length) { current = stack.pop(); render(); } }

  const chip = (code) => BL[code] || bladeIndex[code]
      ? `<button class="chip" data-blade="${esc(code)}">${esc(code)}</button>`
      : `<span class="chip plain">${esc(code)}</span>`;
  const bladeChips = (str) => {
    const codes = codesOf(str);
    if (!codes.length) return `<span class="chip plain">${esc(str)}</span>`;
    const extra = (str.match(/\((.*?)\)/)||[])[1];
    return codes.map(chip).join('') + (extra ? `<span class="chip plain">${esc(extra)}</span>` : '');
  };
  const q = (on, t) => on ? ` <span class="q" title="${t}">?</span>` : '';
  const specLines = (chip, chipV, lishi, ex) => `<span class="spec"><span class="k">Chip</span><span class="v">${esc(chip)}${chipV ? ' <span class="q" title="Chip varies or is unconfirmed for this variant">?</span>' : ''}</span></span>
      <span class="spec"><span class="k">Lishi</span><span class="v">${esc(lishi)}</span></span>
      <span class="spec"><span class="k">Remote</span><span class="v">${esc(ex.freq)}${q(ex.fv,'Frequency unconfirmed for this variant')}</span></span>
      <span class="spec"><span class="k">OEM</span><span class="v mono">${ex.oem ? esc(ex.oem)+q(ex.ov,'Part numbers matched to a close generation, check the original key label') : '<span class="none">Not listed, check original key label</span>'}</span></span>`;
  const verifyBadge = v => v ? '<span class="badge verify" title="Catalogues conflict or entry is unconfirmed">Verify</span>' : '';
  const arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

  function brandBlades(br){
    const s = new Set();
    br.models.forEach(([,vars]) => vars.forEach(v => codesOf(v[2]).forEach(c => s.add(c))));
    return [...s];
  }
  function modelBlades(vars){
    const s = new Set(); vars.forEach(v => codesOf(v[2]).forEach(c => s.add(c))); return [...s];
  }

  function renderHome(){
    const blades = Object.keys(bladeIndex).filter(k=>bladeIndex[k].length);
    const cards = B.map((br,i) => {
      const bb = brandBlades(br);
      return `<button class="card" data-brand="${i}">
        <span class="nm">${esc(br.name)}</span>
        <span class="meta">${esc(br.country)} · ${br.models.length} model${br.models.length>1?'s':''}</span>
        <span class="chips">${bb.slice(0,3).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}${bb.length>3?`<span class="chip plain">+${bb.length-3}</span>`:''}</span>
      </button>`;
    }).join('');
    return `<div class="stats"><span><b>${totals.makes}</b> makes</span><span><b>${totals.models}</b> models</span><span><b>${totals.variants}</b> generations / variants</span><span><b>${totals.blades}</b> blade profiles</span></div>
      <div class="grid">${cards}</div>`;
  }

  function renderBrand(bi, openModel){
    const br = B[bi];
    const models = br.models.map(([name, vars], mi) => {
      const mb = modelBlades(vars);
      const rows = vars.map(([gen, yrs, blade, kt, ver]) => {
        const ch = CH[br.name+'|'+name+'|'+gen] || ['Check original key', 1];
        return `
        <div class="row">
          <span class="gen">${esc(gen)}</span>
          <span class="yrs">${esc(yrs)}</span>
          <span class="kt">${esc(kt||'')}</span>
          <span class="bl"><span class="chips">${bladeChips(blade)}</span>${verifyBadge(ver)}</span>
          <span class="specs">${specLines(ch[0], ch[1], lishiOf(codesOf(blade)), EX[br.name+'|'+name+'|'+gen] || NOEX)}</span>
        </div>`;}).join('');
      return `<div class="model${mi===openModel?' open':''}" id="m${mi}">
        <button class="model-h" data-toggle="${mi}" aria-expanded="${mi===openModel}">
          <span class="nm">${esc(name)}</span>
          <span class="chips">${mb.length ? mb.map(c=>`<span class="chip">${esc(c)}</span>`).join('') : '<span class="chip plain">Check</span>'}</span>
          ${arrow}
        </button>
        <div class="rows">${rows}</div>
      </div>`;
    }).join('');
    const nv = br.models.reduce((a,[,v])=>a+v.length,0);
    return `<h1 class="page">${esc(br.name)}</h1>
      <p class="sub">${esc(br.country)} · ${esc(br.group)} · ${br.models.length} models · ${nv} variants</p>
      ${br.note ? `<p class="note">${esc(br.note)}</p>` : ''}
      <div class="filters"><button class="pill" data-expand="1">Expand all</button><button class="pill" data-expand="0">Collapse all</button></div>
      ${models}`;
  }

  function hitRow(r){
    return `<div class="hit" role="button" tabindex="0" data-brand="${r.bi}" data-model="${r.mi}">
      <span class="t">${esc(r.brand)} ${esc(r.model)}</span>
      <span class="s">${esc(r.gen)} · ${esc(r.yrs)}${r.kt?' · '+esc(r.kt):''}</span>
      <span class="bl">${bladeChips(r.blade)}${verifyBadge(r.verify)}</span>
      <span class="specs">${specLines(r.chip, r.chipV, r.lishi, r.ex)}</span>
    </div>`;
  }

  function renderBlade(code){
    const info = BL[code] || {style:'—', desc:'No description available.', cuts:'-'};
    let rows = bladeIndex[code] || [];
    const groups = {};
    rows.forEach(r => (groups[r.brand] = groups[r.brand] || []).push(r));
    const body = Object.keys(groups).sort().map(b => `<h2 class="section-h">${esc(b)} · ${groups[b].length}</h2>${groups[b].map(hitRow).join('')}`).join('');
    return `<div class="blade-hero">
        <div class="code">${esc(code)}</div>
        <dl><dt>Type</dt><dd>${esc(info.style)}</dd>${info.cuts && info.cuts!=='-'?`<dt>Cuts</dt><dd>${esc(info.cuts)}</dd>`:''}${info.lishi?`<dt>Lishi tool</dt><dd>${esc(info.lishi)}${info.lv?' <span class="q" title="Check tool availability for this profile">?</span>':''}</dd>`:''}<dt>Used on</dt><dd>${rows.length} variant${rows.length===1?'':'s'} across ${Object.keys(groups).length} make${Object.keys(groups).length===1?'':'s'}</dd></dl>
        <p class="sub" style="margin:10px 0 0">${esc(info.desc)}</p>
      </div>${body || '<div class="empty">No vehicles listed for this profile.</div>'}`;
  }

  function renderBlades(){
    const keys = Object.keys(bladeIndex).filter(k => bladeIndex[k].length).sort((a,b) => bladeIndex[b].length - bladeIndex[a].length);
    return `<h1 class="page">Blade profiles</h1><p class="sub">Sorted by how many variants use each profile. Tap a profile to see every vehicle.</p>
      <div class="blade-list">${keys.map(k => {
        const info = BL[k] || {style:'', desc:''};
        const makes = new Set(bladeIndex[k].map(r=>r.brand)).size;
        return `<button class="bcard" data-blade="${esc(k)}"><span class="code">${esc(k)}</span><span class="style">${esc(info.style)}</span><p class="d">${esc(info.desc)}</p>${info.lishi?`<span class="lishi">${esc(info.lishi)}</span>`:''}<span class="cnt">${bladeIndex[k].length} variants · ${makes} makes</span></button>`;
      }).join('')}</div>`;
  }

  function renderSearch(q){
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const bladeHit = Object.keys(bladeIndex).find(k => k.toLowerCase() === q.trim().toLowerCase());
    let rows = flat.filter(r => terms.every(t => r.hay.includes(t)));
    if (bladeFilter === 'confirmed') rows = rows.filter(r => !r.verify);
    const brandHits = B.map((b,i)=>({b,i})).filter(({b}) => terms.every(t => b.name.toLowerCase().includes(t)));
    let html = `<div class="filters"><button class="pill ${bladeFilter==='all'?'on':''}" data-filter="all">All results</button><button class="pill ${bladeFilter==='confirmed'?'on':''}" data-filter="confirmed">Hide "verify" rows</button></div>`;
    if (bladeHit) html += `<button class="bcard" data-blade="${esc(bladeHit)}" style="width:100%;margin-bottom:14px"><span class="code">${esc(bladeHit)}</span><span class="style">${esc((BL[bladeHit]||{}).style||'')}</span><span class="cnt">Open blade profile · ${bladeIndex[bladeHit].length} variants</span></button>`;
    if (brandHits.length) html += `<div class="grid" style="margin-bottom:14px">${brandHits.map(({b,i}) => `<button class="card" data-brand="${i}"><span class="nm">${esc(b.name)}</span><span class="meta">${b.models.length} models</span></button>`).join('')}</div>`;
    if (!rows.length && !brandHits.length) return html + `<div class="empty"><b>No matches</b>Try a make, model, chassis code (e.g. E90, W204, Mk7), blade code (e.g. HU66) or chip (e.g. ID48, Hitag AES).</div>`;
    const shown = rows.slice(0, 200);
    html += `<p class="sub">${rows.length} matching variant${rows.length===1?'':'s'}${rows.length>200?' (showing first 200)':''}</p>` + shown.map(hitRow).join('');
    return html;
  }

  function render(){
    const q = $('#search').value.trim();
    $('#clearSearch').hidden = !q;
    let html;
    if (q) html = renderSearch(q);
    else if (current.v === 'brand') html = renderBrand(current.bi, current.mi);
    else if (current.v === 'blade') html = renderBlade(current.code);
    else if (current.v === 'blades') html = renderBlades();
    else html = renderHome();
    view.innerHTML = html;
    $('#backBtn').hidden = !(stack.length && !q && current.v !== 'home' && current.v !== 'blades');
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === (current.v==='blades'||current.v==='blade' ? 'blades' : 'makes')));
    if (current.v === 'brand' && current.mi != null && !q) {
      const el = document.getElementById('m'+current.mi);
      if (el) setTimeout(() => el.scrollIntoView({block:'start', behavior:'instant'}), 0);
    }
  }

  view.addEventListener('click', e => {
    const blade = e.target.closest('[data-blade]');
    if (blade) { e.stopPropagation(); $('#search').value=''; go({v:'blade', code: blade.dataset.blade}); return; }
    const tog = e.target.closest('[data-toggle]');
    if (tog) { const m = tog.parentElement; m.classList.toggle('open'); tog.setAttribute('aria-expanded', m.classList.contains('open')); return; }
    const exp = e.target.closest('[data-expand]');
    if (exp) { document.querySelectorAll('.model').forEach(m => m.classList.toggle('open', exp.dataset.expand==='1')); return; }
    const f = e.target.closest('[data-filter]');
    if (f) { bladeFilter = f.dataset.filter; render(); return; }
    const br = e.target.closest('[data-brand]');
    if (br) { const mi = br.dataset.model != null ? +br.dataset.model : null; $('#search').value=''; go({v:'brand', bi:+br.dataset.brand, mi}); return; }
  });

  let t;
  $('#search').addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 120); });
  $('#clearSearch').addEventListener('click', () => { $('#search').value=''; render(); $('#search').focus(); });
  $('#backBtn').addEventListener('click', back);
  const home = () => { $('#search').value=''; stack=[]; current={v:'home'}; render(); window.scrollTo(0,0); };
  $('#homeBtn').addEventListener('click', home);
  $('#homeBtn').addEventListener('keydown', e => { if (e.key==='Enter') home(); });
  document.querySelectorAll('.tab').forEach(tb => tb.addEventListener('click', () => {
    $('#search').value=''; stack=[];
    current = tb.dataset.tab === 'blades' ? {v:'blades'} : {v:'home'}; render(); window.scrollTo(0,0);
  }));
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const savedTheme = (() => { try { return localStorage.getItem('keyblade-theme'); } catch (_) { return null; } })();
  root.dataset.theme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const syncThemeMeta = () => {
    if (themeMeta) themeMeta.content = root.dataset.theme === 'dark' ? '#141517' : '#f3f1ec';
  };
  syncThemeMeta();
  $('#themeBtn').setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  $('#themeBtn').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('keyblade-theme', root.dataset.theme); } catch (_) {}
    $('#themeBtn').setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    syncThemeMeta();
  });

  // Keyboard shortcuts: / or Ctrl/Cmd+K focuses search; Escape clears search or returns home.
  document.addEventListener('keydown', e => {
    const tag = e.target && e.target.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      $('#search').focus();
      $('#search').select();
    } else if (e.key === 'Escape') {
      if ($('#search').value) {
        $('#search').value = '';
        render();
      } else if (stack.length) {
        back();
      } else {
        $('#search').blur();
      }
    }
  });

  // Keep the current screen usable with the browser/device back action.
  window.addEventListener('popstate', () => {
    if (stack.length) back();
    else home();
  });
  const originalGo = go;
  go = function(state, push = true) {
    originalGo(state, push);
    try { history.pushState({keyblade: true}, '', '#'+state.v+(state.code ? '-'+encodeURIComponent(state.code) : state.bi != null ? '-'+state.bi : '')); } catch (_) {}
  };
  $('#backBtn').addEventListener('click', () => {
    if (history.state && history.state.keyblade) history.back();
    else back();
  });

  render();
})();
