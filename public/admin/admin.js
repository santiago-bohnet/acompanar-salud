const REPO = 'https://api.github.com/repos/santiago-bohnet/acompanar-salud';
const FILE = REPO + '/contents/src/app/content.json';
const BRANCH = 'master';
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
let token = '', sha = '', data = null, base = '', section = 'novedades', index = -1, busy = false;
const types = {
  novedades: { label:'Novedades', singular:'novedad', name:'title', id:'id', fields:[
    ['title','Título'],['category','Categoría',['Capacitaciones','Servicios','Actividades','Comunicados']],['date','Fecha o estado'],['description','Resumen','long'],['body','Texto completo','long']
  ]},
  cursos: { label:'Cursos', singular:'curso', name:'titulo', id:'slug', fields:[
    ['titulo','Nombre'],['descripcion','Descripción','long'],['imagen','Imagen (URL HTTPS o nombre de imagen existente)'],['duracion','Duración'],['modalidad','Modalidad',['Presencial','Virtual','Híbrida']],['certificado','Certificado',['Si','No','A confirmar']],['cargaHoraria','Carga horaria'],['precio','Precio'],['horarios','Días y horarios'],['lugar','Lugar'],['salidaLaboral','Salida laboral (una opción por línea)','lines'],['plan','Resumen del plan de estudios','long'],['modulos','Módulos (uno por línea)','lines']
  ]},
  servicios: { label:'Servicios', singular:'servicio', name:'nombre', id:'id', fields:[
    ['nombre','Nombre'],['modalidad','Modalidad',['Domicilio','Consultorio']],['categoria','Categoría'],['descripcion','Descripción','long']
  ]}
};
const serialize = value => JSON.stringify(value, null, 2) + '\n';
const dirty = () => data !== null && serialize(data) !== base;
function status(text='', error=false){ $('status').textContent=text; $('status').classList.toggle('error',error); }
function encode(text){ let bytes=new TextEncoder().encode(text), binary=''; for(const byte of bytes) binary+=String.fromCharCode(byte); return btoa(binary); }
function decode(text){ return new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g,'')), ch=>ch.charCodeAt(0))); }
function validImage(s){
  if(typeof s !== 'string' || s.includes('..') || /[\s"'<>\\]/.test(s)) return false;
  if(/^https:\/\/[^/?#]/i.test(s)){
    try { return Boolean(new URL(s).hostname); }
    catch { return false; }
  }
  return /^[a-zA-Z0-9][a-zA-Z0-9._/-]*\.(?:png|jpe?g|webp|gif|avif)$/i.test(s);
}
function validate(value){
  if(!value || typeof value!=='object') throw new Error('El archivo de contenidos es inválido.');
  for(const [key,type] of Object.entries(types)){
    const records = value[key];
    if(!Array.isArray(records)) throw new Error('Falta la sección '+type.label+'.');
    const ids=new Set();
    for(const record of records){
      if(!record || typeof record[type.id]!=='string' || !/^[a-z0-9-]+$/.test(record[type.id]) || ids.has(record[type.id])) throw new Error('Identificador inválido o repetido en '+type.label+'.');
      ids.add(record[type.id]);
      if(typeof record.activo!=='boolean'||typeof record.destacado!=='boolean') throw new Error('Estado inválido en '+type.label+'.');
      for(const [field,label,kind] of type.fields){
        const val=record[field];
        if(kind==='lines'){if(!Array.isArray(val)||val.some(x=>typeof x!=='string'||!x.trim())) throw new Error(label+' debe tener una opción por línea.');}
        else if(typeof val!=='string'||!val.trim()||val.length>12000||Array.isArray(kind)&&!kind.includes(val)) throw new Error('Revisá '+label+' en '+type.label+'.');
      }
      if(key==='cursos'&&!validImage(record.imagen)) throw new Error('La imagen debe ser una URL HTTPS o una ruta de imagen válida.');
    }
  }
}
async function request(url, options={}){
  const response=await fetch(url,{...options,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(options.headers||{})}});
  if(!response.ok){
    const messages={401:data ? 'Clave inválida o vencida. Copiá tus cambios pendientes antes de cerrar sesión y volver a ingresar.' : 'Clave inválida o vencida. Revisá que hayas pegado el token completo. Si venció o lo perdiste, creá otro siguiendo «¿Cómo obtengo mi clave?».',403:'GitHub rechazó el acceso. Verificá el permiso Contents: Read and write.',404:'No se encontró el archivo o la clave no tiene permiso para este repositorio.',409:'Otra persona cambió el contenido. No se sobrescribió nada. Recargá y volvé a editar.',422:'GitHub no pudo guardar el cambio. Revisá los permisos o recargá el contenido.',429:'GitHub está limitando solicitudes. Intentá más tarde.'};
    if(response.status===403 && response.headers?.get('x-ratelimit-remaining')==='0'){
      throw new Error(messages[429]);
    }
    if(!data && [401, 403, 404].includes(response.status)) $('token-help').open=true;
    throw new Error(messages[response.status]||'GitHub respondió con error '+response.status+'.');
  }
  return response.json();
}
async function load(){
  const result=await request(FILE+'?ref='+BRANCH);
  const parsed=JSON.parse(decode(result.content)); validate(parsed); data=parsed; sha=result.sha; base=serialize(data); render();
}
function updateControls(){
  $('publish').disabled=busy||!dirty(); $('reload').disabled=busy; $('logout').disabled=busy; $('new').disabled=busy;
  $('pending').textContent=dirty()?'Cambios pendientes de publicación':'Sin cambios pendientes';
}
function render(){
  $('stats').replaceChildren(...Object.entries(types).map(([key,type])=>{const el=make('div',undefined,'stat');el.append(make('span',type.label+' visibles'),make('strong',String(data[key].filter(x=>x.activo).length)));return el;}));
  $('tabs').replaceChildren(...Object.entries(types).map(([key,type])=>{const button=make('button',type.label);button.type='button';button.setAttribute('aria-selected',String(key===section));button.onclick=()=>{section=key;$('search').value='';render();};return button;}));
  const type=types[section]; $('section-title').textContent=type.label; $('new').textContent='+ Crear '+type.singular;
  const query=$('search').value.trim().toLocaleLowerCase('es'); const list=$('list'); list.replaceChildren(); let shown=0;
  data[section].forEach((item,i)=>{
    if(!item[type.name].toLocaleLowerCase('es').includes(query)) return;
    shown++; const row=make('article',undefined,'item'), info=make('div'), actions=make('div',undefined,'actions');
    info.append(make('h3',item[type.name]),make('span',item.activo?'Visible':'Oculto','badge'+(item.activo?'':' off')));
    if(item.destacado) info.append(make('p','Destacado','muted'));
    const action=(label,fn,cls='secondary')=>{const b=make('button',label,cls);b.type='button';b.disabled=busy;b.onclick=fn;actions.append(b);};
    action('Editar',()=>openEditor(i));action(item.activo?'Ocultar':'Mostrar',()=>{item.activo=!item.activo;render();});
    action('Eliminar',()=>{if(confirm('¿Eliminar «'+item[type.name]+'»? El cambio solo se publicará al confirmar la publicación.')){data[section].splice(i,1);render();}},'secondary danger');
    row.append(info,actions);list.append(row);
  });
  $('count').textContent=shown+' de '+data[section].length+' registros';
  if(!shown)list.append(make('p','No hay registros que coincidan.','muted'));
  updateControls();
}
function openEditor(i){
  index=i;const type=types[section], item=i<0?null:data[section][i];$('editor-title').textContent=(i<0?'Crear ':'Editar ')+type.singular;
  const fields=$('fields');fields.replaceChildren();
  for(const [name,label,kind] of type.fields){
    const wrapper=make('div',undefined,'field'), l=make('label',label);l.htmlFor='edit-'+name;
    let control;
    if(Array.isArray(kind)){control=make('select');kind.forEach(x=>{const opt=make('option',x);opt.value=x;control.append(opt);});}
    else {control=make(kind==='long'||kind==='lines'?'textarea':'input');if(control.tagName==='INPUT')control.type='text';}
    control.id='edit-'+name;control.name=name;control.required=kind!=='lines';control.maxLength=12000;
    const defaults={date:'Próximamente',precio:'A confirmar',horarios:'A confirmar',lugar:'A confirmar',certificado:'A confirmar',modalidad:section==='servicios'?'Domicilio':'Presencial',categoria:'Atención general'};
    const value=item?.[name]??defaults[name]??(Array.isArray(kind)?kind[0]:'');
    control.value=Array.isArray(value)?value.join('\n'):value;
    wrapper.append(l,control);fields.append(wrapper);
  }
  for(const [key,label] of [['activo','Mostrar en la web'],['destacado','Destacar en la web']]){
    const wrapper=make('label',undefined,'field check'), control=make('input');control.type='checkbox';control.name=key;control.checked=item?.[key]??(key==='activo');wrapper.append(control,document.createTextNode(label));fields.append(wrapper);
  }
  $('editor').showModal();
}
function slug(text){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,75)||'curso';}
$('edit-form').onsubmit=e=>{
  e.preventDefault();const type=types[section], form=new FormData(e.currentTarget), record={};
  for(const [name,,kind] of type.fields){const v=String(form.get(name)||'').trim();record[name]=kind==='lines'?v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):v;}
  record.activo=form.has('activo');record.destacado=form.has('destacado');
  if(index>=0)record[type.id]=data[section][index][type.id];
  else {let id=section==='cursos'?slug(record.titulo):crypto.randomUUID();while(data[section].some(x=>x[type.id]===id))id+='-'+Math.random().toString(36).slice(2,7);record[type.id]=id;}
  const next=structuredClone(data);if(index>=0)next[section][index]=record;else next[section].unshift(record);
  if(section==='novedades'&&record.destacado)next.novedades.forEach(x=>{if(x.id!==record.id)x.destacado=false;});
  try{validate(next);data=next;$('editor').close();status('Guardado como cambio pendiente.');render();}
  catch(error){alert(error.message);}
};
$('login-form').onsubmit=async e=>{
  e.preventDefault();if(busy)return;token=$('token').value.trim();$('token').value='';
  if(!/^github_pat_\S+$/.test(token)){token='';$('token-help').open=true;status('Pegá la clave de acceso granular completa de GitHub (github_pat_…), sin espacios internos.',true);return;}
  busy=true;$('connect').disabled=true;$('token').disabled=true;status('Conectando con GitHub…');
  try{await load();$('login').hidden=true;$('dashboard').hidden=false;status('Contenido cargado. Ya podés editar.');}
  catch(error){token='';status(error.message,true);}
  finally{busy=false;$('connect').disabled=false;$('token').disabled=false;if(data)render();}
};
$('publish').onclick=async()=>{
  if(busy||!dirty()||!confirm('¿Publicar todos los cambios pendientes en la web?'))return;
  busy=true;render();status('Guardando en GitHub…');
  try{validate(data);const result=await request(FILE,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Actualizar contenido desde el panel de Acompañar Salud',content:encode(serialize(data)),sha,branch:BRANCH})});sha=result.content.sha;base=serialize(data);status('Cambios guardados en GitHub. La web se actualizará cuando finalice la publicación automática.');}
  catch(error){status(error.message,true);}
  finally{busy=false;render();}
};
$('reload').onclick=async()=>{if(busy||dirty()&&!confirm('¿Descartar los cambios pendientes y recargar?'))return;busy=true;render();try{await load();status('Contenido actualizado desde GitHub.');}catch(error){status(error.message,true);}finally{busy=false;render();}};
$('logout').onclick=()=>{if(busy||dirty()&&!confirm('¿Cerrar sesión y descartar los cambios pendientes?'))return;token='';data=null;sha='';base='';$('dashboard').hidden=true;$('login').hidden=false;$('token').value='';status('Sesión cerrada.');};
$('new').onclick=()=>openEditor(-1);$('search').oninput=render;$('close').onclick=$('cancel').onclick=()=>$('editor').close();
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue='';}});
