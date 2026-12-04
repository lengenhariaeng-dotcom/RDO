/* V11 pilot: authenticated browser access, no service key. */
(() => {
 'use strict';
 const base='https://krmzdpizrmhnpnwvppsp.supabase.co';
 const key='sb_publishable_uVnv1RrjNbHLufYqCd7gRA_9hYFH23M';
 const sessionKey='rdo-cloud-session-v12';
 let session=null, renewal=null, role=null;
 function egis(){if(role!=='EGIS')throw Error('Somente EGIS pode alterar os relatórios e arquivos.')}
 function keep(s){session={...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600)};try{sessionStorage.setItem(sessionKey,JSON.stringify(session))}catch(_){}return session}
 function clear(){session=null;try{sessionStorage.removeItem(sessionKey)}catch(_){}}
 async function request(path,{method='GET',data,blob,token,headers={},raw=false}={}){
   const h={apikey:key,...headers};if(token)h.Authorization='Bearer '+token;if(data!==undefined)h['Content-Type']='application/json';if(blob)h['Content-Type']=blob.type||'application/octet-stream';
   const r=await fetch(base+path,{method,headers:h,body:blob|| (data===undefined?undefined:JSON.stringify(data)),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000)});
   if(r.ok&&raw)return r.blob();const t=await r.text();let result;try{result=JSON.parse(t)}catch(_){result=t}if(!r.ok){let e=Error('HTTP '+r.status+' — '+(result?.message||result?.msg||result?.error_description||result?.error||t.slice(0,200)||'Falha de acesso'));e.status=r.status;throw e}return result;
 }
 async function token(force=false){if(!session)throw Error('Entre novamente no aplicativo.');if(!force&&session.expires_at>Date.now()/1000+90)return session.access_token;if(!renewal)renewal=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',data:{refresh_token:session.refresh_token}}).then(keep).finally(()=>renewal=null);try{return (await renewal).access_token}catch(e){clear();throw Error('Sessão encerrada. Recarregue a página e entre novamente.')}}
 async function api(path,opts={}){let t=await token();try{return await request(path,{...opts,token:t})}catch(e){if(e.status!==401)throw e;return request(path,{...opts,token:await token(true)})}}
 const objectPath=p=>p.split('/').map(encodeURIComponent).join('/');
 function uuid(){if(crypto.randomUUID)return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));a[6]=a[6]&15|64;a[8]=a[8]&63|128;const s=Array.from(a,v=>v.toString(16).padStart(2,'0')).join('');return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`}
 async function upload(path,blob,upsert=false){egis();return api('/storage/v1/object/RDO/'+objectPath(path),{method:'POST',blob,headers:{'x-upsert':String(upsert)}})}
 async function getFile(path){return api('/storage/v1/object/authenticated/RDO/'+objectPath(path),{raw:true})}
 async function remove(paths){egis();if(paths.length)await api('/storage/v1/object/RDO',{method:'DELETE',data:{prefixes:paths}})}
 async function pages(path){let all=[],offset=0;for(;;){let part=await api(path+'&limit=100&offset='+offset);if(!Array.isArray(part))throw Error('Resposta inválida do histórico.');all.push(...part);if(part.length<100)break;offset+=part.length}return all}
 async function list(){let [rows,comments]=await Promise.all([pages('/rest/v1/rdos?select=id,data_rdo,dados&order=id'),pages('/rest/v1/rdo_comentarios?select=rdo_id,planejamento_fisico_cba,comentarios_fiscalizacao&order=rdo_id')]);let map=new Map(comments.map(x=>[x.rdo_id,x]));return rows.filter(x=>x.dados?.state&&(role==='EGIS'||!x.dados.deleted)).map(x=>{let r={...x.dados,id:x.id,day:x.data_rdo};let m=map.get(x.id);if(m)r.state={...r.state,B53:m.planejamento_fisico_cba??'',B58:m.comentarios_fiscalizacao??''};return r})}
 async function saveComments(id,plan,comment){if(role!=='CBA')throw Error('Somente CBA pode registrar comentários.');let data={planejamento_fisico_cba:plan,comentarios_fiscalizacao:comment};let path='/rest/v1/rdo_comentarios?rdo_id=eq.'+encodeURIComponent(id);let opts={method:'PATCH',headers:{Prefer:'return=representation'},data};let r=await api(path,opts);if(r.length===1)return r[0];try{r=await api('/rest/v1/rdo_comentarios',{method:'POST',headers:{Prefer:'return=representation'},data:{rdo_id:id,...data}})}catch(e){if(e.status!==409)throw e;r=await api(path,opts)}if(r.length!==1)throw Error('Não foi possível confirmar a gravação dos comentários.');return r[0]}
 async function save(record){egis();const {pdf,excel,...r}=record;let prevFiles={...(r.files||{})};let paths=[];r.files={...prevFiles};r.updated=new Date().toISOString();let prefix='individuais/'+r.day.slice(0,7)+'/'+r.id+'/'+uuid();
  try{for(let [kind,blob,ext] of [['excel',excel,'xlsx'],['pdf',pdf,'pdf']])if(blob instanceof Blob){let p=prefix+'/RDO.'+ext;await upload(p,blob);paths.push(p);r.files[kind]=p}}
  catch(e){try{await remove(paths)}catch(_){}throw e}
  // A network timeout during a database write is ambiguous; do not delete uploaded files in that case.
  let saved=await api('/rest/v1/rdos?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},data:{id:r.id,data_rdo:r.day,dados:r}});if(!Array.isArray(saved)||saved.length!==1)throw Error('Não foi possível confirmar a gravação. Atualize o histórico antes de tentar novamente.');
  return {...r,...(excel?{excel}:{}),...(pdf?{pdf}:{})};
 }
 async function profile(){let a=await api('/rest/v1/rdo_usuarios?select=nome,perfil&id=eq.'+encodeURIComponent(session.user.id));if(a.length!==1||!['EGIS','CBA'].includes(a[0].perfil))throw Error('Usuário sem perfil autorizado.');role=a[0].perfil;return a[0]}
 window.rdoCloud={get role(){return role},list,save,upload,getFile,uuid,saveComments,async logout(){try{if(session)await api('/auth/v1/logout',{method:'POST'})}finally{clear();location.reload()}}};
 function loadScript(src){return new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(Error('Falha ao carregar '+src));document.body.append(s)})}
 const el=id=>document.getElementById(id);let launched=false;
 async function launch(){const p=await profile();if(launched)return;document.body.classList.toggle('fiscal',role==='CBA');await loadScript('modelo-embutido.js?v=12-fiscal');await loadScript('app.js?v=12-fiscal');launched=true;el('cloud-user').textContent='Online • '+p.nome+' • '+role;el('cloud-login').hidden=true;el('cloud-app').hidden=false}
 el('cloud-out').onclick=()=>{if(confirm('Sair do aplicativo? Salve antes as alterações pendentes.'))window.rdoCloud.logout()};
 el('cloud-form').onsubmit=async e=>{e.preventDefault();el('cloud-enter').disabled=true;el('cloud-message').textContent='Conectando…';try{keep(await request('/auth/v1/token?grant_type=password',{method:'POST',data:{email:el('cloud-email').value.trim(),password:el('cloud-password').value}}));await launch()}catch(e){clear();el('cloud-message').textContent=e.message}finally{el('cloud-password').value='';el('cloud-enter').disabled=false}};
 try{session=JSON.parse(sessionStorage.getItem(sessionKey)||'null')}catch(_){}if(session?.access_token){el('cloud-message').textContent='Verificando sessão…';launch().catch(e=>{clear();el('cloud-message').textContent=e.message})}
})();
