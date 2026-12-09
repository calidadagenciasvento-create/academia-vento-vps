/* Academia VENTO · operación limpia del piloto. */
(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const contentKey='ventoLmsContentCatalogCleanV1';
  const notificationKey='ventoLmsNotificationsCleanV1';
  const sessionKey='ventoLmsSessionsCleanV1';
  const nowLabel=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'});
  const defaultCourses=[
    {id:'pilot',block:'04',title:'PILOT y Paternidad de Leads',profile:'Vendedor · Subgerente · Gerente',owner:'Equipo de Calidad y Capacitación',version:'1.0',status:'published',updated:nowLabel,type:'Video + PDF + evaluación',color:'#13877b'}
  ];
  const defaultSessions=[];
  const defaultNotifications=[];
  const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch(e){return fallback}};
  const writeStore=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  let courses=readStore(contentKey,defaultCourses);
  let sessions=readStore(sessionKey,defaultSessions);
  let notifications=readStore(notificationKey,defaultNotifications);

  function ensureDrawers(){
    if(document.querySelector('#contentDrawer'))return;
    document.body.insertAdjacentHTML('beforeend',`
      <div class="drawer-modal" id="contentDrawer"><div class="drawer-panel"><div class="drawer-head"><div><span class="eyebrow">Gestión de contenidos</span><h2 id="contentDrawerTitle">Nuevo curso</h2><p>Los cambios quedan asociados al usuario que los realiza.</p></div><button class="close" data-drawer-close>×</button></div><form id="courseEditor" class="form-grid">
        <input type="hidden" name="id"><div class="form-field"><label>Bloque<input name="block" required placeholder="Ej. 06"></label></div><div class="form-field"><label>Versión<input name="version" required placeholder="Ej. 1.0"></label></div>
        <div class="form-field full"><label>Nombre del curso<input name="title" required></label></div><div class="form-field full"><label>Perfiles destino<select name="profile"><option>Vendedor · Subgerente · Gerente</option><option>Gerente de Agencia</option><option>Regional Jr. · Regional</option><option>Todos los perfiles</option></select></label></div>
        <div class="form-field"><label>Tipo de contenido<select name="type"><option>Constructor interno</option><option>Paquete HTML</option><option>Video + PDF + evaluación</option><option>PDF + práctica + checklist</option></select></label></div><div class="form-field"><label>Estado<select name="status"><option value="draft">Borrador</option><option value="review">Enviar a revisión</option></select></label></div>
        <div class="form-field full"><label>Objetivo pedagógico<textarea name="objective" placeholder="Describe qué podrá hacer el colaborador al concluir."></textarea></label></div>
        <div class="form-field full"><div class="upload-zone"><b>Cargar recursos del curso</b><p>HTML, ZIP, PDF, MP3 o imágenes. Los videos se cargan por separado para no aumentar el peso del curso.</p><input id="courseFiles" type="file" multiple accept=".zip,.html,.pdf,.mp3,.png,.jpg,.webp"><small id="fileSummary"></small></div></div>
        <div class="form-field full"><label>Vínculo del recurso en Google Drive o video<input name="resourceUrl" type="url" placeholder="https://drive.google.com/..."></label><small>Para videos y archivos grandes. La publicación validará permisos y vigencia.</small></div>
        <div class="form-field full"><div class="prototype-callout"><b>Flujo confirmado:</b> Especialistas crean y editan; Dayan revisa; Mario autoriza la publicación final. Cada acción conserva usuario, fecha y versión.</div></div>
        <div class="form-field full"><div class="actions" style="justify-content:flex-end"><button type="button" class="btn secondary" data-drawer-close>Cancelar</button><button class="btn" type="submit">Guardar versión</button></div></div>
      </form></div></div>
      <div class="drawer-modal" id="sessionDrawer"><div class="drawer-panel"><div class="drawer-head"><div><span class="eyebrow">Sesiones con especialista</span><h2>Programar sesión</h2><p>La sesión queda vinculada al curso, cohorte y responsable.</p></div><button class="close" data-session-close>×</button></div><form id="sessionEditor" class="form-grid">
        <div class="form-field full"><label>Curso<select name="course">${courses.filter(c=>c.status==='published').map(c=>`<option>${esc(c.title)}</option>`).join('')}</select></label></div>
        <div class="form-field"><label>Día<input name="date" value="12" required></label></div><div class="form-field"><label>Mes<input name="month" value="DIC" required></label></div><div class="form-field"><label>Horario<input name="time" value="10:00–11:00" required></label></div><div class="form-field"><label>Cohorte<input name="cohort" value="Generación 03 · 20 personas" required></label></div>
        <div class="form-field full"><label>Especialista<input name="specialist" value="Especialista de Capacitación" required></label></div><div class="form-field full"><label>Enlace de Google Meet<input name="meet" type="url" value="https://meet.google.com/" required></label></div>
        <div class="form-field full"><div class="notice"><b>Integración prevista:</b> al conectarse con Google Calendar, el enlace, recordatorios y cambios de horario se sincronizarán automáticamente.</div></div>
        <div class="form-field full"><div class="actions" style="justify-content:flex-end"><button type="button" class="btn secondary" data-session-close>Cancelar</button><button class="btn" type="submit">Programar y notificar</button></div></div>
      </form></div></div>`);
    document.querySelectorAll('[data-drawer-close]').forEach(b=>b.onclick=()=>document.querySelector('#contentDrawer').classList.remove('open'));
    document.querySelectorAll('[data-session-close]').forEach(b=>b.onclick=()=>document.querySelector('#sessionDrawer').classList.remove('open'));
    document.querySelector('#courseFiles').onchange=e=>{const files=[...e.target.files];document.querySelector('#fileSummary').textContent=files.length?files.map(f=>f.name).join(' · '):'Sin archivos seleccionados'};
    document.querySelector('#courseEditor').onsubmit=saveCourse;
    document.querySelector('#sessionEditor').onsubmit=saveSession;
  }

  function renderContentAdmin(){
    const root=document.querySelector('#contenidos');if(!root)return;
    const r=roleMeta[state.role];
    if(!r.contentAdmin){root.innerHTML=academyHeader('Gestión de contenidos','Este módulo está reservado al equipo de Calidad y Capacitación.')+'<div class="notice amber">Tu perfil no cuenta con permisos de edición.</div>';return}
    const permissionText=r.admin?'<span>Crear cursos</span><span>Editar cualquier autor</span><span>Publicar</span><span>Versionar</span><span>Retirar</span><span>Auditoría</span>':state.role==='coordinador'?'<span>Crear cursos</span><span>Editar cualquier autor</span><span>Revisar</span><span>Aprobar revisión</span><span>Versionar</span>':'<span>Crear cursos</span><span>Editar cualquier autor</span><span>Cargar recursos</span><span>Enviar a revisión</span><span>Versionar</span>';
    root.innerHTML=`<div class="admin-hero"><div><span class="eyebrow" style="color:#7bd4fb">Administración académica</span><h1>Gestión de contenidos</h1><p>Crea cursos, carga recursos y actualiza temas sin modificar el código general del LMS. La publicación final corresponde al Administrador.</p><div class="permission-strip">${permissionText}</div></div><button class="btn" id="newCourse">Nuevo curso</button></div>
      <div class="metric-grid">${metric('Publicados',courses.filter(c=>c.status==='published').length)}${metric('En revisión',courses.filter(c=>c.status==='review').length)}${metric('Borradores',courses.filter(c=>c.status==='draft').length)}${metric('Equipo editor','5','Administrador, Coordinación y Especialistas')}</div>
      <div class="admin-tabs"><button class="active">Catálogo</button><button id="viewVersions">Historial de versiones</button><button id="viewWorkflow">Permisos y flujo</button></div>
      <div id="contentAdminMount">${catalogMarkup()}</div>`;
    root.querySelector('#newCourse').onclick=()=>openCourseEditor();
    bindCatalog(root);
    root.querySelector('#viewVersions').onclick=()=>{root.querySelectorAll('.admin-tabs button').forEach(b=>b.classList.toggle('active',b.id==='viewVersions'));root.querySelector('#contentAdminMount').innerHTML=versionMarkup()};
    root.querySelector('#viewWorkflow').onclick=()=>{root.querySelectorAll('.admin-tabs button').forEach(b=>b.classList.toggle('active',b.id==='viewWorkflow'));root.querySelector('#contentAdminMount').innerHTML=workflowMarkup()};
  }
  function catalogMarkup(){return `<div class="content-toolbar"><input id="courseSearch" placeholder="Buscar curso, bloque o responsable"><select id="courseStatus"><option value="">Todos los estados</option><option value="published">Publicados</option><option value="approved">Revisión aprobada</option><option value="review">En revisión</option><option value="draft">Borradores</option></select><button class="btn secondary" id="resetCatalog">Restablecer</button></div><div class="admin-course-list" id="adminCourseList">${courseRows(courses)}</div>`}
  function courseRows(items){const role=roleMeta[state.role];return items.map(c=>{const label=c.status==='published'?'Publicado':c.status==='approved'?'Revisión aprobada':c.status==='review'?'En revisión':'Borrador';let action='';if(role.admin)action=c.status==='published'?'Retirar':'Publicar';else if(state.role==='coordinador')action=c.status==='review'?'Aprobar revisión':c.status==='approved'?'Revisado':'Enviar a revisión';else action=c.status==='draft'?'Enviar a revisión':'En revisión';return `<article class="admin-course" style="--course:${esc(c.color)}"><div class="admin-course-accent"></div><div><span class="eyebrow">Bloque ${esc(c.block)}</span><h3>${esc(c.title)}</h3><small>${esc(c.profile)} · ${esc(c.type)}</small></div><div class="course-owner"><b>${esc(c.owner)}</b><small>Última edición: ${esc(c.updated)}</small></div><div class="course-version"><b>Versión ${esc(c.version)}</b><small>Trazabilidad activa</small></div><div class="admin-course-status"><span class="status-pill ${esc(c.status)}">${label}</span><div class="admin-course-actions" style="margin-top:8px"><button class="btn secondary small" data-edit-course="${esc(c.id)}">Editar</button><button class="btn secondary small" data-duplicate-course="${esc(c.id)}">Duplicar</button><button class="btn small" data-toggle-course="${esc(c.id)}" ${(!role.admin&&state.role!=='coordinador'&&c.status!=='draft')||(state.role==='coordinador'&&c.status==='approved')?'disabled':''}>${action}</button></div></div></article>`}).join('')}
  function bindCatalog(root){
    const list=root.querySelector('#adminCourseList'),search=root.querySelector('#courseSearch'),status=root.querySelector('#courseStatus');
    const filter=()=>{const q=(search.value||'').toLowerCase(),s=status.value;const rows=courses.filter(c=>(!q||(c.title+' '+c.block+' '+c.owner).toLowerCase().includes(q))&&(!s||c.status===s));list.innerHTML=courseRows(rows);bindCourseButtons(list)};
    search.oninput=filter;status.onchange=filter;root.querySelector('#resetCatalog').onclick=()=>{search.value='';status.value='';filter()};bindCourseButtons(list)
  }
  function bindCourseButtons(root){
    root.querySelectorAll('[data-edit-course]').forEach(b=>b.onclick=()=>openCourseEditor(courses.find(c=>c.id===b.dataset.editCourse)));
    root.querySelectorAll('[data-duplicate-course]').forEach(b=>b.onclick=()=>{const c=courses.find(x=>x.id===b.dataset.duplicateCourse);courses.push({...c,id:c.id+'-'+Date.now(),title:c.title+' · copia',status:'draft',version:'0.1',updated:nowLabel,owner:roleMeta[state.role].name});persistCourses('Curso duplicado como borrador');renderContentAdmin()});
    root.querySelectorAll('[data-toggle-course]').forEach(b=>b.onclick=()=>{const c=courses.find(x=>x.id===b.dataset.toggleCourse),role=roleMeta[state.role];if(role.admin)c.status=c.status==='published'?'draft':'published';else if(state.role==='coordinador')c.status=c.status==='review'?'approved':'review';else if(c.status==='draft')c.status='review';c.updated=nowLabel;c.owner=role.name;c.version=incrementVersion(c.version);persistCourses(c.status==='published'?'Curso publicado':c.status==='approved'?'Revisión aprobada':c.status==='review'?'Curso enviado a revisión':'Curso retirado');renderContentAdmin()});
  }
  function incrementVersion(v){const p=String(v||'0.0').split('.').map(Number);return `${p[0]||0}.${(p[1]||0)+1}`}
  function openCourseEditor(course){ensureDrawers();const f=document.querySelector('#courseEditor');f.reset();document.querySelector('#fileSummary').textContent='';document.querySelector('#contentDrawerTitle').textContent=course?'Editar y versionar curso':'Nuevo curso';['id','block','version','title','profile','type','status','objective'].forEach(k=>{if(f.elements[k])f.elements[k].value=course?.[k]||({version:'1.0',status:'draft'}[k]||'')});document.querySelector('#contentDrawer').classList.add('open')}
  function saveCourse(e){e.preventDefault();const f=e.currentTarget,data=Object.fromEntries(new FormData(f).entries()),existing=courses.find(c=>c.id===data.id);if(existing){Object.assign(existing,data,{owner:roleMeta[state.role].name,updated:nowLabel,version:incrementVersion(data.version||existing.version)})}else{courses.push({...data,id:'course-'+Date.now(),owner:roleMeta[state.role].name,updated:nowLabel,color:['#138fd0','#5868c9','#13877b','#b78122'][courses.length%4]})}persistCourses(existing?'Nueva versión guardada':'Curso creado');document.querySelector('#contentDrawer').classList.remove('open');renderContentAdmin()}
  function persistCourses(message){writeStore(contentKey,courses);window.dispatchEvent(new CustomEvent('vento:catalog',{detail:{courses,message}}))}
  function versionMarkup(){return `<div class="card"><h2>Historial de versiones</h2><p>Cada publicación conserva autor, fecha y estado.</p>${courses.slice().reverse().map(c=>`<div class="version-line"><b>v${esc(c.version)}</b><span><b>${esc(c.title)}</b><small>${esc(c.owner)} · ${esc(c.updated)}</small></span><span class="status-pill ${esc(c.status)}">${c.status==='published'?'Publicado':c.status==='approved'?'Aprobado':c.status==='review'?'Revisión':'Borrador'}</span></div>`).join('')}</div>`}
  function workflowMarkup(){return `<div class="grid two"><div class="card"><h2>Permisos autorizados</h2><div class="timeline"><div class="timeline-item"><time>Admin</time><div><b>Mario Jeronimo</b><p>Autoriza la publicación final, administra usuarios, reportes y auditoría.</p></div></div><div class="timeline-item"><time>Coord.</time><div><b>Dayan Guadalupe Luna Reygoza</b><p>Crea, edita cualquier curso, revisa contenidos y programa sesiones.</p></div></div><div class="timeline-item"><time>Especialista</time><div><b>Uzi y María Fernanda</b><p>Crean y editan cualquier curso y lo envían a revisión.</p></div></div></div></div><div class="card"><h2>Flujo con trazabilidad</h2><div class="gate-board"><div class="gate-card ready"><span class="lock">✓</span><b>Borrador</b><p>Especialista.</p></div><div class="gate-card ready"><span class="lock">✓</span><b>Revisión</b><p>Dayan.</p></div><div class="gate-card ready"><span class="lock">✓</span><b>Publicación</b><p>Mario.</p></div><div class="gate-card"><span class="lock">↺</span><b>Versión</b><p>Sin borrar historial.</p></div></div><div class="notice amber" style="margin-top:16px">Ningún borrador llega a los colaboradores hasta que Mario autoriza su publicación.</div></div></div>`}

  function renderSessions(){
    const root=document.querySelector('#sesiones');if(!root)return;const r=roleMeta[state.role],canManage=r.contentAdmin;
    root.innerHTML=academyHeader(canManage?'Administración de sesiones':'Mis sesiones con especialista',canManage?'Programa cohortes, asigna especialistas y genera notificaciones.':'Consulta la preparación, horario y acceso a tus sesiones obligatorias.',canManage?'<button class="btn" id="newSession">Programar sesión</button>':'<span class="badge amber">1 sesión próxima</span>')+
      `<div class="session-layout"><div><div class="admin-course-list">${sessions.map((s,i)=>sessionCard(s,i,canManage)).join('')}</div></div><aside class="meet-shell"><span class="eyebrow" style="color:#7bd4fb">Google Meet en Academia VENTO</span><h2 style="font-size:28px;margin-top:10px">Sesión guiada y trazable</h2><p>La ficha, preparación, asistencia y recursos permanecen dentro del LMS. La videollamada se abre en Google Meet con el usuario autorizado.</p><div class="meet-preview"><div><div class="camera">▣</div><b>Sala preparada</b><small>El acceso se activa según fecha, horario y candados.</small></div></div><div class="gate-board"><div class="gate-card ready"><span class="lock">✓</span><b>Teoría previa</b></div><div class="gate-card ${state.sessionAttended?'ready':'locked'}"><span class="lock">${state.sessionAttended?'✓':'🔒'}</span><b>Asistencia</b></div><div class="gate-card ${state.sessionAttended?'ready':'locked'}"><span class="lock">${state.sessionAttended?'✓':'🔒'}</span><b>Práctica</b></div><div class="gate-card locked"><span class="lock">🔒</span><b>Evaluación</b></div></div></aside></div>`;
    if(canManage)root.querySelector('#newSession').onclick=()=>{ensureDrawers();document.querySelector('#sessionDrawer').classList.add('open')};
    root.querySelectorAll('[data-join-meet]').forEach(b=>b.onclick=()=>window.open(b.dataset.joinMeet,'_blank','noopener'));
    root.querySelectorAll('[data-attendance]').forEach(b=>b.onclick=()=>{state.sessionAttended=true;save();pushNotification('result','Asistencia registrada','La sesión con especialista fue validada y la práctica quedó habilitada.','#18a65b','pilot');renderSessions();refreshNotificationBadge()});
  }
  function sessionCard(s,i,manage){return `<article class="session-card" style="--session:${i===0?'#138fd0':i===1?'#5868c9':'#b78122'}"><div class="session-date"><div class="session-day"><strong>${esc(s.date)}</strong><small>${esc(s.month)}</small></div><div><span class="badge ${s.status==='Programada'?'green':'amber'}">${esc(s.status)}</span><h3 style="margin-top:8px">${esc(s.course)}</h3><p>${esc(s.cohort)}</p></div></div><div class="session-details"><div><small>Horario</small><b>${esc(s.time)}</b></div><div><small>Responsable</small><b>${esc(s.specialist)}</b></div><div><small>Modalidad</small><b>Google Meet</b></div></div><div class="actions"><button class="btn" data-join-meet="${esc(s.meet)}">Entrar a Google Meet</button>${manage?'<button class="btn secondary">Editar</button><button class="btn secondary" data-attendance="'+esc(s.id)+'">Registrar asistencia</button>':'<button class="btn secondary" data-attendance="'+esc(s.id)+'">Simular asistencia</button>'}</div></article>`}
  function saveSession(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget).entries());sessions.push({id:'S-'+Date.now(),...d,status:'Programada'});writeStore(sessionKey,sessions);pushNotification('session','Nueva sesión programada',`${d.course} · ${d.date} ${d.month} · ${d.time}`,'#138fd0','sesiones');document.querySelector('#sessionDrawer').classList.remove('open');renderSessions();refreshNotificationBadge()}

  function renderNotifications(){
    const root=document.querySelector('#notificaciones');if(!root)return;
    root.innerHTML=academyHeader('Centro de notificaciones','Avisos académicos, sesiones, candados y actualizaciones de contenido.','<button class="btn secondary" id="markAllRead">Marcar todas como leídas</button>')+
      `<div class="grid two"><div><div class="notification-list">${notifications.map(n=>`<article class="notification-item ${n.read?'':'unread'}" style="--tone:${esc(n.tone)}"><div class="notification-icon">${n.type==='session'?'▣':n.type==='gate'?'🔒':n.type==='content'?'✎':'✓'}</div><div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><small>${esc(n.date)}</small></div><div class="notification-action"><button class="btn secondary small" data-notification="${esc(n.id)}" data-action="${esc(n.action)}">Ver</button></div></article>`).join('')}</div></div><aside><div class="card"><h2>Candados de avance</h2><p>El sistema avisa por qué un contenido está bloqueado y qué acción debe realizarse.</p><div class="gate-board" style="grid-template-columns:1fr 1fr;margin-top:14px"><div class="gate-card ready"><span class="lock">✓</span><b>Contenido</b><p>Revisado.</p></div><div class="gate-card ${state.sessionAttended?'ready':'locked'}"><span class="lock">${state.sessionAttended?'✓':'🔒'}</span><b>Sesión</b><p>${state.sessionAttended?'Asistencia validada.':'Pendiente.'}</p></div><div class="gate-card ${state.sessionAttended?'ready':'locked'}"><span class="lock">${state.sessionAttended?'✓':'🔒'}</span><b>Práctica</b><p>Depende de sesión.</p></div><div class="gate-card locked"><span class="lock">🔒</span><b>Evaluación</b><p>Mínimo 85/100.</p></div></div></div><div class="card" style="margin-top:16px"><h2>Canales de esta etapa</h2><p>Las notificaciones se muestran dentro del LMS. La integración futura podrá agregar correo y Calendar sin modificar la experiencia visual.</p></div></aside></div>`;
    root.querySelector('#markAllRead').onclick=()=>{notifications.forEach(n=>n.read=true);writeStore(notificationKey,notifications);renderNotifications();refreshNotificationBadge()};
    root.querySelectorAll('[data-notification]').forEach(b=>b.onclick=()=>{const n=notifications.find(x=>x.id===b.dataset.notification);if(n)n.read=true;writeStore(notificationKey,notifications);refreshNotificationBadge();show(b.dataset.action)});
  }
  function pushNotification(type,title,text,tone,action){notifications.unshift({id:'N-'+Date.now(),type,title,text,date:'Ahora',read:false,tone,action});writeStore(notificationKey,notifications)}
  function refreshNotificationBadge(){const count=notifications.filter(n=>!n.read).length,b=document.querySelector('#notificationCount'),trigger=document.querySelector('#notificationTrigger');if(b)b.textContent=count;if(trigger)trigger.classList.toggle('clear',count===0)}

  const originalHome=renderHome;
  renderHome=function(){
    const r=roleMeta[state.role];if(!r.contentAdmin||r.admin){originalHome();return}
    const coordinator=state.role==='coordinador',actionLabel=coordinator?'Revisar':'Enviar a revisión',accessLabel=coordinator?'Revisión y aprobación activas':'Edición y envío a revisión';
    const root=document.querySelector('#inicio');root.innerHTML=`<div class="admin-hero"><div><span class="eyebrow" style="color:#7bd4fb">Equipo de Calidad y Capacitación</span><h1>Hola, ${esc(r.name.split(' ')[0])}.</h1><p>Crea y actualiza materiales, conserva versiones y ${coordinator?'revisa los contenidos antes de solicitar la publicación final.':'envía los contenidos a revisión de la Coordinadora.'}</p><div class="actions" style="margin-top:18px"><button class="btn" data-go="contenidos">Gestionar contenidos</button><button class="btn secondary" data-go="sesiones">Ver sesiones</button></div></div><span class="badge green">${accessLabel}</span></div><div class="metric-grid">${metric('Cursos publicados',courses.filter(c=>c.status==='published').length)}${metric('Pendientes de revisión',courses.filter(c=>c.status==='review').length)}${metric('Sesiones próximas',sessions.length)}${metric('Notificaciones',notifications.filter(n=>!n.read).length)}</div><div class="grid two"><div class="card"><h2>Actividad reciente</h2>${courses.slice(0,3).map(c=>`<div class="timeline-item"><time>v${esc(c.version)}</time><div><b>${esc(c.title)}</b><p>${esc(c.owner)} · ${esc(c.updated)}</p></div></div>`).join('')}</div><div class="card"><h2>Modelo de operación</h2><div class="gate-board"><div class="gate-card ready"><span class="lock">✓</span><b>Crear</b></div><div class="gate-card ready"><span class="lock">✓</span><b>Editar</b></div><div class="gate-card ready"><span class="lock">✓</span><b>${actionLabel}</b></div><div class="gate-card ready"><span class="lock">✓</span><b>Versionar</b></div></div><div class="notice" style="margin-top:15px">Todas las acciones quedan identificadas por usuario, fecha y versión. Mario conserva la publicación final.</div></div></div>`;bindGo(root)
  };

  const originalPilot=renderPilot;
  renderPilot=function(){
    originalPilot();
    document.querySelectorAll('#pilot *').forEach(el=>{if(el.children.length===0&&el.textContent){el.textContent=el.textContent.replace(/mínimo 80%/g,'mínimo 85/100').replace(/score mínimo 80/gi,'calificación mínima 85/100');if(el.classList.contains('resource-icon')&&el.textContent.trim()==='80')el.textContent='85'}})
  };
  const originalGrowth=renderGrowth;
  renderGrowth=function(){originalGrowth();const h=document.querySelector('#crecimiento h1');if(h)h.textContent='Semillero VENTO';const p=document.querySelector('#crecimiento .page-head p');if(p)p.textContent='Autocapacitación, certificación temática y preparación anticipada para futuras oportunidades.'};
  const originalSettings=renderSettings;
  renderSettings=function(){originalSettings();document.querySelectorAll('#configuracion *').forEach(el=>{if(el.children.length===0&&el.textContent)el.textContent=el.textContent.replace('Privado para propietario','Público para validación').replace('La audiencia no fue modificada.','La maqueta puede compartirse para revisión; los datos continúan siendo demostrativos.')})};

  window.renderContentAdmin=renderContentAdmin;
  window.renderSessions=renderSessions;
  window.renderNotifications=renderNotifications;
  window.refreshNotificationBadge=refreshNotificationBadge;
  window.VentoCatalogSync={
    key:contentKey,
    read:()=>courses.slice(),
    replace(remote){
      const pilot=defaultCourses[0];
      const normalized=(remote||[]).filter(c=>c&&c.id&&c.id!=='pilot');
      courses=[pilot,...normalized];
      writeStore(contentKey,courses);
      renderContentAdmin();
      window.dispatchEvent(new CustomEvent('vento:catalog-synced',{detail:{courses}}));
    }
  };
  ensureDrawers();
  document.querySelector('#notificationTrigger').onclick=()=>{renderNotifications();show('notificaciones')};
  refreshNotificationBadge();
})();
