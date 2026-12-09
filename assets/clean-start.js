/* Academia VENTO · arranque operativo limpio, sin eliminar respaldos anteriores. */
(() => {
  'use strict';
  const catalogKey='ventoLmsContentCatalogCleanV1';
  const readCatalog=()=>{try{return JSON.parse(localStorage.getItem(catalogKey)||'[]')}catch{return []}};
  const published=course=>{
    if(course==='pilot')return true;
    return readCatalog().some(c=>c.status==='published'&&(c.id===course||String(c.title||'').toLowerCase().includes(course)));
  };
  const safe=window.safe16||window.esc15||(v=>String(v||''));

  if(typeof window.route15==='function'){
    window.route15=function(role,kind='initial'){
      const blocks=kind==='seed'?seed15(role):profile15(role);
      const meta=roleMeta[role];
      return '<div class="v16hero"><small>'+(kind==='seed'?'RUTA DE CRECIMIENTO':'MI FORMACIÓN')+'</small><h1>'+safe(meta.label)+'</h1><p>Los contenidos se habilitan conforme son publicados.</p></div><div class="v15cards">'+blocks.map(b=>{
        const available=published(String(b.course||'').toLowerCase());
        const status=available?'Disponible':'Próximamente';
        return '<article class="card v16course '+(available?'':'seedshade clean-locked')+'">'+art16(b.n)+'<span class="badge '+(available?'green':'gray')+'">'+status+'</span><h3 style="margin:10px 0">Bloque '+b.n+' · '+safe(b.title)+'</h3><p>'+(available?'Material publicado':'Contenido previsto · aún no publicado')+'</p><button class="btn secondary" data-open15="'+b.n+'" '+(available?'':'disabled')+'>'+(available?'Ver contenido':'Próximamente')+'</button></article>';
      }).join('')+'</div>';
    };
  }

  const oldHome=window.renderHome;
  window.renderHome=function(){
    if(state.role!=='admin'){oldHome();return}
    const catalog=readCatalog(),sessions=JSON.parse(localStorage.getItem('ventoLmsSessionsCleanV1')||'[]'),notes=JSON.parse(localStorage.getItem('ventoLmsNotificationsCleanV1')||'[]');
    const root=document.querySelector('#inicio');
    root.innerHTML='<div class="admin-hero"><div><span class="eyebrow" style="color:#7bd4fb">Control nacional · arranque limpio</span><h1>Academia VENTO</h1><p>El piloto comienza sin datos simulados. PILOT es el único curso publicado; los demás se habilitarán mediante el flujo autorizado.</p><div class="actions" style="margin-top:18px"><button class="btn" data-go="contenidos">Gestionar contenidos</button><button class="btn secondary" data-go="sesiones">Programar primera sesión</button></div></div><span class="badge green">PILOTO ACTIVO</span></div><div class="metric-grid">'+metric('Cursos publicados',catalog.filter(c=>c.status==='published').length)+metric('En revisión',catalog.filter(c=>c.status==='review').length)+metric('Borradores',catalog.filter(c=>c.status==='draft').length)+metric('Sesiones',sessions.length)+'</div><div class="grid two"><div class="card"><h2>Actividad reciente</h2><p>Sin actividad operativa todavía. Los registros aparecerán a partir de la primera acción real del equipo.</p></div><div class="card"><h2>Estado inicial</h2><p><b>Notificaciones:</b> '+notes.length+'<br><b>Certificaciones:</b> 0<br><b>Avance oficial:</b> 0%</p><div class="notice" style="margin-top:15px">Las cuentas de prueba permanecen excluidas de indicadores oficiales.</div></div></div>';
    bindGo(root);
  };

  const emptyView=(id,title,text)=>{const root=document.querySelector('#'+id);if(root)root.innerHTML=academyHeader(title,text)+'<div class="card"><h2>Sin registros</h2><p>Esta sección comenzará a llenarse con actividad real del piloto.</p></div>'};
  window.renderProgress=()=>emptyView('avance','Avance','El avance inicia en 0% para la nueva cohorte.');
  window.renderCertifications=()=>emptyView('certificaciones','Certificaciones','Todavía no hay certificaciones emitidas.');
  window.renderAgencies=()=>emptyView('agencias','Seguimiento de agencias','Todavía no hay avances ni resultados registrados.');

  const oldLibrary=window.renderLibrary;
  window.renderLibrary=function(){
    oldLibrary();
    document.querySelectorAll('#biblioteca .course-card').forEach(card=>{
      const title=(card.querySelector('h2')?.textContent||'').toLowerCase();
      if(title.includes('pilot'))return;
      card.classList.add('seedshade','clean-locked');
      const badge=card.querySelector('.badge');if(badge){badge.textContent='Próximamente';badge.className='badge gray'}
      card.querySelectorAll('a,button').forEach(el=>{el.onclick=e=>e.preventDefault();el.setAttribute('aria-disabled','true');el.classList.add('disabled')});
    });
  };

  window.VentoCleanCatalog={key:catalogKey,read:readCatalog,published};
})();
