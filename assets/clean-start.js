/* Academia VENTO · arranque operativo limpio, sin eliminar respaldos anteriores. */
(() => {
  'use strict';
  const catalogKey='ventoLmsContentCatalogCleanV1';
  const pilotSeed={id:'pilot',title:'PILOT y Paternidad de Leads',status:'published'};
  const readCatalog=()=>{try{const rows=JSON.parse(localStorage.getItem(catalogKey)||'[]');return rows.length?rows:[pilotSeed]}catch{return[pilotSeed]}};
  const published=course=>{
    if(!course)return false;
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
        const visual=String(b.course||'').toLowerCase()==='pilot'?'<div class="v16art motor"><img src="assets/pilot/video-creacion-lead.jpg" alt="Capacitación PILOT"></div>':art16(b.n);
        return '<article class="card v16course '+(available?'':'seedshade clean-locked')+'">'+visual+'<span class="badge '+(available?'green':'gray')+'">'+status+'</span><h3 style="margin:10px 0">Bloque '+b.n+' · '+safe(b.title)+'</h3><p>'+(available?'Material publicado':'Contenido previsto · aún no publicado')+'</p><button class="btn secondary" data-open15="'+b.n+'" '+(available?'':'disabled')+'>'+(available?'Ver contenido':'Próximamente')+'</button></article>';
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

  document.querySelector('.demo-access')?.remove();

  let courseActive=false,allowBrowserExit=false;
  const originalOpenCourse=window.openCourse15;
  if(typeof originalOpenCourse==='function')window.openCourse15=function(role,kind,b){
    if(!published(String(b?.course||'').toLowerCase()))return;
    if(!courseActive)history.pushState({ventoCourse:true},'',location.href);
    courseActive=true;allowBrowserExit=false;
    return originalOpenCourse(role,kind,b);
  };
  const saveActiveProgress=()=>{
    if(!courseActive||typeof current15==='undefined'||!current15)return;
    const {role,kind,b}=current15,record=rec15(role,kind,b),total=Math.max(1,b.topics?.length||1);
    const progress=Math.min(100,Math.round(((record.checks?.length||0)/total)*70+(pass15(record)?30:0)));
    window.dispatchEvent(new CustomEvent('vento:progress',{detail:{courseId:String(b.course||'block-'+b.n),course:b.title,progress,theory:record.checks?.length||0,assessment:record.attempts?.at(-1)?.score||'',state:{key:key15(role,kind,b),record}}}));
  };
  document.addEventListener('input',event=>{if(event.target.closest?.('#curso15')){clearTimeout(window.__ventoSaveTimer);window.__ventoSaveTimer=setTimeout(saveActiveProgress,700)}});
  document.addEventListener('change',event=>{if(event.target.closest?.('#curso15'))saveActiveProgress()});
  setInterval(saveActiveProgress,30000);
  window.addEventListener('beforeunload',event=>{saveActiveProgress();if(courseActive&&!allowBrowserExit){event.preventDefault();event.returnValue=''}});
  window.addEventListener('popstate',()=>{
    if(!courseActive||allowBrowserExit)return;
    saveActiveProgress();
    if(confirm('Tu avance fue guardado. ¿Deseas salir del curso y volver al catálogo?')){
      allowBrowserExit=true;courseActive=false;
      const back=document.querySelector('#back15,#pilotBack,#manualBack26,#posBack29');
      if(back)back.click();else if(typeof renderAll==='function')renderAll();
    }else history.pushState({ventoCourse:true},'',location.href)
  });
  document.addEventListener('click',event=>{
    const back=event.target.closest?.('#back15,#pilotBack,#manualBack26,#posBack29');
    if(back){saveActiveProgress();allowBrowserExit=true;courseActive=false}
  });
  window.VentoApplyRemoteProgress=rows=>{
    let changed=false;
    (rows||[]).forEach(row=>{if(row.state?.key&&row.state.record){demo15.learn[row.state.key]=row.state.record;changed=true}});
    if(changed){persist15();if(!document.querySelector('#app')?.classList.contains('hidden'))renderAll()}
  };
})();
