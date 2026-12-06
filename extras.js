/* Kazzly Diary · extras (Etapa 2). Se carga DESPUÉS del script principal de index.html.
   Contiene: botón flotante +, categoría Misión con días, fecha límite independiente y subrayado. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const U = '\u0332'; // marca de subrayado (combinación Unicode, funciona en un textarea)
  const strip = s => (s || '').split(U).join('');
  const feature = (name, fn) => { try { fn(); } catch (e) { console.error('[extras] ' + name + ':', e); } };
  window.KZ_EXTRAS = '2.0-etapa2.1';

  /* ---------- Estilos ---------- */
  feature('css', () => {
    const st = document.createElement('style');
    st.textContent = `
main{padding-bottom:170px}
#p0>.ad{display:none}
#p0>.ad.kz-open{display:block;position:fixed;z-index:14;left:max(16px,calc(50vw - 264px));right:max(16px,calc(50vw - 264px));bottom:calc(168px + env(safe-area-inset-bottom,0px));margin:0;max-height:calc(100vh - 190px - env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 190px - env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain;transform-origin:100% 100%;animation:kzPop .28s cubic-bezier(.2,.9,.3,1.15)}
@keyframes kzPop{from{opacity:0;transform:translateY(14px) scale(.9)}}
#kzFab{position:fixed;z-index:6;right:max(16px,calc(50vw - 264px));bottom:calc(98px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;border:0;padding:0;background:var(--ac);color:#000;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;box-shadow:0 8px 24px color-mix(in srgb,var(--ac) 45%,transparent),0 2px 8px rgba(0,0,0,.5);transition:transform .25s cubic-bezier(.3,1.5,.5,1)}
#kzFab svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
#kzFab:active{transform:scale(.9)}
#kzFab.on{z-index:14}#kzFab.on svg{transform:rotate(135deg)}
body:has(#p0:not(.on)) #kzFab,body:has(#ne:not([hidden])) #kzFab,body:has(#en:not([hidden])) #kzFab,body:has(#ent:not([hidden])) #kzFab,body:has(#tp:not([hidden])) #kzFab,body:has(#lk:not([hidden])) #kzFab,body:has(#ob:not(.x)) #kzFab{display:none}
#kzScrim{position:fixed;inset:0;z-index:13;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .25s}
#kzScrim.on{opacity:1;pointer-events:auto}
.kz-md{margin:2px 0 12px}.kz-mdl{font-size:13px;color:var(--mu)}
#kzDlb{margin-top:-4px}.chip.kz-late{color:#ff453a;border-color:#ff453a}
.kz-dl{color:var(--ac)}.kz-dl.late{color:#ff453a}
.it:not(.nt) .tg{cursor:pointer}
.kz-hint{color:var(--mu);font-size:13px;display:block;margin:10px 4px 0}`;
    document.head.appendChild(st);
  });

  /* ---------- Hoja inferior reutilizable ---------- */
  function mkSheet(id, html) {
    const s = document.createElement('div');
    s.id = id; s.className = 'sheet'; s.hidden = true;
    s.innerHTML = '<div class="shb">' + html + '</div>';
    s.addEventListener('click', e => { if (e.target === s) s.hidden = true; });
    document.body.appendChild(s);
    return s;
  }
  const BACKSVG = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  const XSVG = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- 1. Botón flotante + ---------- */
  feature('fab', () => {
    const ad = $('#p0>.ad'); if (!ad) return;
    const fab = document.createElement('button');
    fab.id = 'kzFab'; fab.type = 'button';
    fab.setAttribute('aria-label', 'Crear nota o misión'); fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
    const scrim = document.createElement('div'); scrim.id = 'kzScrim';
    // El cuadro vive dentro de <main>, que crea su propio contexto de apilado (z-index:1).
    // La capa oscura debe estar en ESE mismo contexto: si está en <body> queda por encima
    // del cuadro, lo oscurece y se come todos los toques (Agregar, campo, Nota/Misión).
    (document.querySelector('main') || document.body).appendChild(scrim);
    document.body.appendChild(fab);
    const open = o => {
      ad.classList.toggle('kz-open', o); fab.classList.toggle('on', o);
      scrim.classList.toggle('on', o); fab.setAttribute('aria-expanded', String(o));
      // en pantallas táctiles no se enfoca solo: el teclado redimensiona la pantalla y mueve el botón
      if (o && !matchMedia('(pointer: coarse)').matches) setTimeout(() => { const t = $('#tin'); if (t) t.focus({ preventScroll: true }); }, 60);
    };
    const afterAdd = () => setTimeout(() => { if (!$('#tin').value) open(false); }, 40);
    fab.addEventListener('click', () => open(!ad.classList.contains('kz-open')));
    scrim.addEventListener('click', () => open(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ad.classList.contains('kz-open')) open(false); });
    document.addEventListener('click', e => {
      if (e.target.closest('#add')) afterAdd();
      if (e.target.closest('nav .nb')) open(false);
    }, true);
    $('#tin').addEventListener('keydown', e => { if (e.key === 'Enter') afterAdd(); });
  });

  /* ---------- 2. Categoría Misión + días ---------- */
  let drawMd = () => {};
  feature('mision', () => {
    TAGS.mision = { n: 'Misión', c: '#ff9f0a' };
    tgBar();
    const md = document.createElement('div');
    md.id = 'kzMd'; md.className = 'kz-md'; md.hidden = true;
    $('#neTg').insertAdjacentElement('afterend', md);
    drawMd = i => {
      if (!i || i.tag !== 'mision') { md.hidden = true; return; }
      const sel = i.md || [];
      md.hidden = false;
      md.innerHTML = '<div class="kz-mdl">Días de la misión (toca uno o varios)</div><div class="row">' +
        DN.map((x, j) => `<button type="button" class="ch${sel.includes(j) ? ' on' : ''}" data-kzmd="${j}">${x}</button>`).join('') + '</div>';
    };
    md.addEventListener('click', e => {
      const b = e.target.closest('[data-kzmd]'); if (!b) return;
      const i = cur(); if (!i) return;
      const s = new Set(i.md || []), j = +b.dataset.kzmd;
      if (s.has(j)) s.delete(j); else s.add(j);
      i.md = [...s].sort(); save(); drawMd(i);
    });
    const oDraw = window.tgDraw;
    window.tgDraw = function (i) { oDraw(i); drawMd(i); };

    // editar los días de una misión diaria ya creada (toca la línea "Diaria · L M …")
    const dsh = mkSheet('kzDays', '<div class="rm-h"><b>Días de la misión</b><button class="cb2" id="kzDaysX" type="button" aria-label="Cerrar">' + XSVG + '</button></div><div class="row" id="kzDaysR" style="margin-top:14px"></div><small class="kz-hint">Elige uno o varios días. Se actualiza tu racha según los días elegidos.</small>');
    let mid = null;
    const drawDays = () => {
      const i = S.items.find(x => x.id == mid); if (!i) return;
      $('#kzDaysR').innerHTML = DN.map((x, j) => `<button type="button" class="ch${i.days.includes(j) ? ' on' : ''}" data-kzdd="${j}">${x}</button>`).join('');
    };
    $('#kzDaysX').addEventListener('click', () => { dsh.hidden = true; });
    $('#kzDaysR').addEventListener('click', e => {
      const b = e.target.closest('[data-kzdd]'); if (!b) return;
      const i = S.items.find(x => x.id == mid); if (!i) return;
      const j = +b.dataset.kzdd;
      i.days = i.days.includes(j) ? i.days.filter(x => x !== j) : [...i.days, j].sort();
      if (!i.days.length) i.days = [j];
      save(); drawDays(); all();
    });
    $('#ls').addEventListener('click', e => {
      const tg = e.target.closest('.tg'); if (!tg) return;
      const li = tg.closest('.it'); if (!li || li.classList.contains('nt')) return;
      const i = S.items.find(x => x.id == li.dataset.id);
      if (!i || !i.daily) return;
      mid = i.id; drawDays(); dsh.hidden = false;
    });
  });

  /* ---------- 3. Fecha límite (independiente del recordatorio) ---------- */
  let dlUpdate = () => {};
  feature('limite', () => {
    const chip = document.createElement('button');
    chip.id = 'kzDlb'; chip.type = 'button'; chip.className = 'chip';
    chip.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg><span id="kzDlt">Añadir fecha límite</span>';
    $('#neRmb').insertAdjacentElement('afterend', chip);
    const sh = mkSheet('kzDl', '<div class="rm-h"><button class="cb" id="kzDlBack" type="button" aria-label="Volver">' + BACKSVG + '</button><b>Fecha límite</b><button class="lk" id="kzDlDel" type="button">Borrar</button></div>' +
      '<div class="grp g" style="margin-top:12px"><label class="rw"><span class="lb">Fecha límite</span><input type="date" id="kzDlD"></label><label class="rw"><span class="lb">Hora límite</span><input type="time" id="kzDlT"></label></div>' +
      '<small class="kz-hint">Es independiente del recordatorio: no cambia cuándo recibes el aviso.</small>');
    dlUpdate = i => {
      const t = $('#kzDlt'); if (!t) return;
      if (i && i.dl) { t.textContent = 'Límite: ' + fd(i.dl); chip.classList.add('on'); chip.classList.toggle('kz-late', new Date(i.dl) < new Date()); }
      else { t.textContent = 'Añadir fecha límite'; chip.classList.remove('on', 'kz-late'); }
    };
    const oNe2 = window.ne2;
    window.ne2 = function (i) { oNe2(i); dlUpdate(i); };
    chip.addEventListener('click', () => {
      const i = cur(); if (!i) return;
      const d = i.dl ? i.dl.split('T') : ['', ''];
      $('#kzDlD').value = d[0] || key(); $('#kzDlT').value = d[1] || '18:00';
      sh.hidden = false;
    });
    const set = () => {
      const i = cur(), d = $('#kzDlD').value; if (!i || !d) return;
      i.dl = d + 'T' + ($('#kzDlT').value || '18:00'); save(); dlUpdate(i);
    };
    $('#kzDlD').addEventListener('change', set); $('#kzDlT').addEventListener('change', set);
    $('#kzDlBack').addEventListener('click', () => { sh.hidden = true; });
    $('#kzDlDel').addEventListener('click', () => { const i = cur(); if (i) { i.dl = ''; save(); dlUpdate(i); } sh.hidden = true; });
  });

  /* ---------- 4. Subrayado del texto seleccionado ---------- */
  feature('subrayado', () => {
    const t = $('#neB'), bar = $('.tbar'); if (!t || !bar) return;
    const btn = document.createElement('button');
    btn.className = 'cb2'; btn.type = 'button'; btn.dataset.f = 'u'; btn.setAttribute('aria-label', 'Subrayar');
    btn.style.cssText = 'font-size:18px;font-weight:600;text-decoration:underline';
    btn.textContent = 'U';
    bar.insertBefore(btn, bar.querySelector('[data-f=a]'));
    function underline() {
      let s = t.selectionStart, e = t.selectionEnd;
      if (s === e) { toast('Selecciona el texto que quieres subrayar'); return; }
      const v = t.value;
      while (s > 0 && v[s] === U) s--;           // incluir la letra a la que pertenece la marca
      while (e < v.length && v[e] === U) e++;
      const seg = v.slice(s, e), base = strip(seg);
      const chars = Array.from(base).filter(c => c !== '\n' && c !== '\r').length;
      const marks = seg.split(U).length - 1;
      const out = (chars > 0 && marks >= chars) ? base                      // ya estaba subrayado: quitar
        : Array.from(base).map(c => (c === '\n' || c === '\r') ? c : c + U).join('');
      t.value = v.slice(0, s) + out + v.slice(e);
      t.setSelectionRange(s, s + out.length); t.focus(); ed();
    }
    const oFmt = window.fmt;
    window.fmt = function (k) { if (k === 'u') return underline(); return oFmt.apply(this, arguments); };
    // borrar una letra subrayada con una sola pulsación (letra + marca)
    t.addEventListener('beforeinput', e => {
      if (e.inputType !== 'deleteContentBackward') return;
      const s = t.selectionStart; if (s !== t.selectionEnd || s < 2 || t.value[s - 1] !== U) return;
      e.preventDefault();
      t.value = t.value.slice(0, s - 2) + t.value.slice(s);
      t.setSelectionRange(s - 2, s - 2); ed();
    });
  });

  /* ---------- 5. Lista: búsqueda sin marcas + datos nuevos ---------- */
  feature('lista', () => {
    const oList = window.list;
    window.list = function () {
      const real = S.items;
      if (real.some(i => (i.t && i.t.includes(U)) || (i.b && i.b.includes(U))))
        S.items = real.map(i => Object.assign({}, i, { t: strip(i.t), b: strip(i.b) }));
      try { oList(); } finally { S.items = real; }
      document.querySelectorAll('#ls .it.nt').forEach(li => {
        const i = S.items.find(x => x.id == li.dataset.id); if (!i) return;
        const tg = li.querySelector('.tg');
        if (tg && i.tag === 'mision' && i.md && i.md.length) tg.textContent = tg.textContent.replace(/^Misión/, 'Misión · ' + i.md.map(x => DN[x]).join(' '));
        if (i.dl) {
          const d = document.createElement('span');
          d.className = 'tg kz-dl' + (new Date(i.dl) < new Date() ? ' late' : '');
          d.textContent = '⏳ Límite: ' + fd(i.dl);
          li.querySelector('.bd').appendChild(d);
        }
      });
    };
    window.list();
  });
})();
