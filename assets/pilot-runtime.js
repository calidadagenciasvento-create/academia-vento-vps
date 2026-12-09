(() => {
  'use strict';
  const config = window.VENTO_PILOT_CONFIG || {};
  const accounts = {
    'calidad.agencias.vento@gmail.com': {name:'Mario Alberto Jeronimo Yescas',role:'admin',scope:'Red nacional · entorno piloto',kind:'GESTOR'},
    'coordinadordesarrolloytalento@gmail.com': {name:'Dayan Guadalupe Luna Reygoza',role:'coordinador',scope:'Revisión nacional de contenidos',kind:'GESTOR'},
    'especiantegracion@gmail.com': {name:'Uzi Nazaret López López',role:'especialista',scope:'Integración y procesos',kind:'GESTOR'},
    'especialoperativaprocesos@gmail.com': {name:'María Fernanda Loyo González',role:'especialista',scope:'Procesos y apoyo operativo',kind:'GESTOR'},
    'fernandaloyo758@gmail.com': {name:'María Fernanda Loyo González',role:'vendedor',scope:'03 Condesa · prueba',agency:'03 Condesa',kind:'PRUEBA'},
    'lopez.uzi@hotmail.com': {name:'Uzi Nazaret López López',role:'gerente',scope:'28 Naucalpan · prueba',agency:'28 Naucalpan',kind:'PRUEBA'},
    'lu.lunarey@gmail.com': {name:'Dayan Guadalupe Luna Reygoza',role:'vendedor',scope:'17 Cuautla · prueba',agency:'17 Cuautla',kind:'PRUEBA'}
  };
  const api = {
    enabled:Boolean(config.apiUrl),
    async call(action,payload={}) {
      if (!this.enabled) throw new Error('API_NOT_CONFIGURED');
      const response = await fetch(config.apiUrl,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,...payload})});
      const data = await response.json();
      if (!data.ok) throw new Error(data.error || 'API_ERROR');
      return data;
    },
    requestCode(email){return this.call('requestAccessCode',{email,cohort:config.cohort})},
    verifyCode(email,code){return this.call('verifyAccessCode',{email,code,cohort:config.cohort})},
    saveProgress(payload){return this.call('saveProgress',payload)},
    saveCourse(payload){return this.call('saveCourse',payload)},
    listCourses(token){return this.call('listCourses',{token,cohort:config.cohort})},
    sendInvitations(){return this.call('sendPilotInvitations',{cohort:config.cohort})}
  };
  window.VentoPilotAPI=api;
  const normalizeEmail=value=>String(value||'').trim().toLowerCase();
  const loginButton=document.querySelector('#loginButton'),emailInput=document.querySelector('#demoEmail'),codeInput=document.querySelector('#demoPassword');
  if(!loginButton||!emailInput||!codeInput)return;
  const coreLogin=loginButton.onclick;
  emailInput.value='';emailInput.placeholder='correo@ejemplo.com';codeInput.value='';codeInput.placeholder=api.enabled?'Código recibido por correo':'Código de prueba';
  const passwordLabel=codeInput.closest('label');if(passwordLabel)passwordLabel.childNodes[0].textContent='Código temporal';
  document.querySelector('.login-help').textContent=api.enabled?'Solicita un código de un solo uso. Vigencia: 10 minutos.':'Piloto local: usa el código proporcionado por el administrador.';
  const requestButton=document.createElement('button');requestButton.type='button';requestButton.className='btn secondary pilot-request-code';requestButton.textContent=api.enabled?'Enviar código a mi correo':'Validar cuenta de prueba';loginButton.before(requestButton);
  const feedback=document.createElement('div');feedback.className='pilot-login-feedback';loginButton.after(feedback);
  const showFeedback=(message,tone='info')=>{feedback.className=`pilot-login-feedback ${tone}`;feedback.textContent=message};
  async function syncCourses(token){
    if(!api.enabled||!token||token==='demo'||!window.VentoCatalogSync)return;
    try{const result=await api.listCourses(token);window.VentoCatalogSync.replace(result.courses||[])}catch(error){console.warn('No fue posible sincronizar el catálogo.',error)}
  }
  function setIdentity(account,email,token='demo'){
    if(typeof roleMeta!=='undefined'&&roleMeta[account.role]){roleMeta[account.role].name=account.name;roleMeta[account.role].scope=account.scope}
    localStorage.setItem('ventoPilotIdentity',JSON.stringify({email,name:account.name,role:account.role,scope:account.scope,agency:account.agency||'',kind:account.kind,cohort:config.cohort,environment:config.environment,includeInOfficialMetrics:false,token}));
    document.querySelector(`[data-role="${account.role}"]`)?.click();
    syncCourses(token);
  }
  requestButton.onclick=async()=>{
    const email=normalizeEmail(emailInput.value);if(!accounts[email])return showFeedback('Este correo no está dado de alta en la cohorte piloto.','error');
    if(!api.enabled)return showFeedback('Cuenta localizada. Captura el código temporal del piloto.','ok');
    requestButton.disabled=true;try{await api.requestCode(email);showFeedback('Código enviado. Revisa la bandeja de entrada y correo no deseado.','ok')}catch{showFeedback('No fue posible enviar el código. Verifica la conexión del piloto.','error')}finally{requestButton.disabled=false}
  };
  loginButton.onclick=async()=>{
    const email=normalizeEmail(emailInput.value),code=String(codeInput.value||'').trim(),account=accounts[email];
    if(!account)return showFeedback('Correo no registrado en el piloto.','error');if(!code)return showFeedback('Captura tu código temporal.','error');
    loginButton.disabled=true;try{let token='demo';if(api.enabled){token=(await api.verifyCode(email,code)).token}else if(code!==config.demoAccessCode){throw new Error('INVALID_CODE')}setIdentity(account,email,token);coreLogin();installPilotChrome()}catch{showFeedback('Código incorrecto o vencido. Solicita uno nuevo.','error')}finally{loginButton.disabled=false}
  };
  function installPilotChrome(){if(document.querySelector('#pilotEnvironmentBanner'))return;const banner=document.createElement('div');banner.id='pilotEnvironmentBanner';banner.className='pilot-environment-banner';banner.innerHTML='<b>ENTORNO PILOTO</b><span>Cohorte '+String(config.cohort||'PILOTO')+' · datos excluidos de indicadores oficiales</span>';document.querySelector('.main')?.prepend(banner);document.body.classList.add('pilot-environment')}
  const stored=(()=>{try{return JSON.parse(localStorage.getItem('ventoPilotIdentity'))}catch{return null}})();if(stored?.email&&accounts[stored.email])setIdentity(accounts[stored.email],stored.email,stored.token||'demo');
  window.addEventListener('vento:progress',event=>{const identity=JSON.parse(localStorage.getItem('ventoPilotIdentity')||'null');if(!identity||!api.enabled)return;api.saveProgress({token:identity.token,cohort:config.cohort,environment:config.environment,...event.detail}).catch(()=>{})});
  window.addEventListener('vento:catalog',event=>{
    const identity=JSON.parse(localStorage.getItem('ventoPilotIdentity')||'null');if(!identity?.token||!api.enabled)return;
    const changed=(event.detail?.courses||[]).filter(c=>c.id!=='pilot');
    Promise.all(changed.map(data=>api.saveCourse({token:identity.token,courseId:data.id,block:data.block,title:data.title,profiles:data.profile,duration:data.duration||'',modality:data.type,passingScore:'85/100',status:data.status,version:data.version,cohort:config.cohort,environment:config.environment}).then(result=>data.resourceUrl?api.call('registerResource',{token:identity.token,courseId:result.courseId,version:data.version,type:data.type,driveUrl:data.resourceUrl,description:data.title,cohort:config.cohort}):result))).catch(()=>{});
  });
})();
