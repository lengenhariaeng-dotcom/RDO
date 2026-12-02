'use strict';
/* RDO Digital - inteiramente local, sem bibliotecas externas e sem servidor. */
const $ = (id) => document.getElementById(id);
const PWIDTH=595.2, PHEIGHT=841.8, DPR=2.8;
const SECTIONS = ['indireta','direta','subcontratada','equipamento'];
const SEC_POS={
 indireta:[83.6,124.7,143.95,163.3,182.1],
 direta:[182.5,224.0,243.95,263.25,289.75],
 subcontratada:[290.2,331.5,350.55,369.7,388.85],
 equipamento:[389.4,442.9,464.35,484.35,509.1]
};
const defaults = () => ({
 numeroRdo:'44',dataRdo:'2026-11-03',horario:'7h00',hhDia:'09:00',
 inicioServicos:'2026-08-31',fimContrato:'2029-05-25',
 contratante:'Christian Pistila Fujimoto',emissor:'Thiago Leandro Machado',
 elaborador:'Jose Antonio Martins - Jam Ge',verificador:'---',aprovador:'Frederico Lobo Leite Bruno',
 atividades:'',planejamento:'',fiscalizacao:'',seguranca:'Ótimo',limpeza:'Bom',tempo:'Bom',
 grupos:{indireta:[],direta:[
  {nome:'Engenheiro pleno',prevista:1,presente:1,horas:'09:00'},
  {nome:'Projetista Pleno',prevista:1,presente:0,horas:'00:00'},
  {nome:'Técnico em edificações',prevista:1,presente:1,horas:'09:00'}],subcontratada:[],equipamento:[]}
});
let model = defaults(), group='direta';
const fields = ['numeroRdo','dataRdo','horario','hhDia','inicioServicos','fimContrato','contratante','emissor','elaborador','verificador','aprovador','atividades','planejamento','fiscalizacao','seguranca','limpeza','tempo'];
let image, timer=0, currentOverflow='';
function parseDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;const [y,m,d]=s.split('-').map(Number);const t=Date.UTC(y,m-1,d);return new Date(t).toISOString().slice(0,10)===s?t:null;}
function dateBr(s){const t=parseDate(s);if(t===null)return '---';const [y,m,d]=s.split('-');return `${d}/${m}/${y.slice(2)}`;}
function weekday(s){const t=parseDate(s);if(t===null)return '---';return ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'][new Date(t).getUTCDay()];}
function dates(){const dt=parseDate(model.dataRdo), start=parseDate(model.inicioServicos), end=parseDate(model.fimContrato);return {elapsed:dt!==null&&start!==null?Math.max(0,Math.floor((dt-start)/86400000)+1):0, remaining:dt!==null&&end!==null?Math.max(0,Math.floor((end-dt)/86400000)):0,valid:dt!==null&&start!==null&&end!==null&&start<=end};}
function hourNumber(s){if(typeof s==='number')return Math.max(0,s);s=String(s||'0').trim().replace(',','.');if(/^\d{1,3}:\d{1,2}$/.test(s)){const [h,m]=s.split(':').map(Number);return Math.max(0,h+m/60);}let v=Number(s);return Number.isFinite(v)?Math.max(0,v):0;}
function number(n){return Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
function workforceTotals(){let persons=0,hh=0;for(const k of SECTIONS){if(k==='equipamento')continue;for(const r of model.grupos[k]){const present=Math.max(0,Number(r.presente)||0);persons+=present;hh+=present*hourNumber(r.horas);}}return {persons,hh};}
function initials(name){const words=String(name||'').trim().split(/\s+/).filter(Boolean).filter((s,i)=>i===0||!['de','da','do','das','dos','e'].includes(s.toLowerCase()));return words.slice(0,5).map((s,i)=>i?s[0].toLowerCase():s[0].toUpperCase()).join('')||'—';}
function rerenderUi(){const t=dates(),w=workforceTotals();$('diaSemana').value=weekday(model.dataRdo);$('diasDecorridos').value=t.elapsed;$('diasRestantes').value=t.remaining;$('visto').value=initials(model.emissor);$('elapsedDisplay').textContent=t.elapsed;$('remainingDisplay').textContent=t.remaining;$('efetivoDisplay').textContent=w.persons;$('hhtDisplay').textContent=number(w.hh)+' h';$('progressBar').style.width=(t.elapsed+t.remaining?Math.min(100,100*t.elapsed/(t.elapsed+t.remaining)):0)+'%';}
function save(){try{localStorage.setItem('rdo-digital-v1',JSON.stringify(model));$('save-status').textContent='Alterações salvas neste navegador';}catch(e){$('save-status').textContent='Dados não puderam ser salvos neste navegador';}}
function schedule(){rerenderUi();clearTimeout(timer);timer=setTimeout(()=>{save();renderPreview();},130);}
function load(){try{const old=JSON.parse(localStorage.getItem('rdo-digital-v1')||'null');if(old&&old.grupos){const fresh=defaults();model={...fresh,...old,grupos:{...fresh.grupos,...old.grupos}};}}catch(e){}for(const id of fields)$(id).value=model[id]??'';}
function rowInput(row,field,type){const e=document.createElement('input');e.type=type;e.value=String(row[field]??'');if(type==='number'){e.min='0';e.max='9999';e.step='1';}if(field==='horas')e.placeholder='09:00';e.setAttribute('aria-label',field);e.addEventListener('input',()=>{row[field]=type==='number'?(e.value===''?0:Math.max(0,Number(e.value))):e.value;schedule();});return e;}
function makeTable(){const tbody=$('workRows');tbody.replaceChildren();const rows=model.grupos[group];for(const [i,r] of rows.entries()) {const tr=document.createElement('tr');for(const field of ['nome','prevista','presente','horas']){const td=document.createElement('td');td.append(rowInput(r,field,['prevista','presente'].includes(field)?'number':'text'));tr.append(td);}const last=document.createElement('td');const remove=document.createElement('button');remove.type='button';remove.className='remove';remove.textContent='×';remove.title='Excluir esta linha';remove.addEventListener('click',()=>{rows.splice(i,1);makeTable();schedule();});last.append(remove);tr.append(last);tbody.append(tr);}if(!rows.length){const tr=document.createElement('tr');const cell=document.createElement('td');cell.colSpan=5;cell.textContent='Nenhuma linha nesta categoria. Use “Adicionar linha”.';cell.style.color='#8795a2';cell.style.padding='15px 5px';tr.append(cell);tbody.append(tr);}}
function newCanvas(){const c=document.createElement('canvas');c.width=Math.round(PWIDTH*DPR);c.height=Math.round(PHEIGHT*DPR);return c;}
function ctxPage(c){const ctx=c.getContext('2d',{alpha:false});ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,PWIDTH,PHEIGHT);return ctx;}
function t(ctx,v,x,y,maxW,sz=4.5,align='center',bold=false,color='#18232b'){
 ctx.save();ctx.fillStyle=color;ctx.font=`${bold?'bold ':''}${sz}px Arial, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(v||''),x,y,maxW);ctx.restore();
}
function field(ctx,v,x0,y0,x1,y1,opt={}){const xmid=(x0+x1)/2,ymid=(y0+y1)/2; if(opt.fill){ctx.fillStyle=opt.fill;ctx.fillRect(x0+0.45,y0+0.4,x1-x0-0.9,y1-y0-0.8);}t(ctx,v,xmid,ymid,Math.max(5,x1-x0-2.8),opt.sz||4.15,opt.align||'center',!!opt.bold,opt.color||'#1a2936');}
function lineWrap(ctx,text,maxWidth){const lines=[];for(const paragraph of String(text||'').replace(/\r\n?/g,'\n').split('\n')){if(!paragraph.trim()){lines.push('');continue;}let current='';for(const word of paragraph.split(/\s+/)){let next=current?current+' '+word:word;if(ctx.measureText(next).width>maxWidth&&current){lines.push(current);current=word;}else current=next;if(ctx.measureText(current).width>maxWidth){let part='';for(const ch of current){if(ctx.measureText(part+ch).width>maxWidth&&part){lines.push(part);part=ch;}else part+=ch;}current=part;}}lines.push(current);}return lines;}
function textArea(ctx,raw,x,y,w,height,fontSize=5.9,lineHeight=7.8){
 ctx.save();ctx.font=`${fontSize}px Arial, sans-serif`;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#161f2a';const lines=lineWrap(ctx,raw,w);const max=Math.max(1,Math.floor(height/lineHeight));for(let i=0;i<Math.min(max,lines.length);i++)ctx.fillText(lines[i],x,y+i*lineHeight);ctx.restore();return lines.length>max?lines.slice(max).join('\n'):'';
}
function drawWorkforce(ctx){for(const cat of SECTIONS){const xs=SEC_POS[cat];for(let i=0;i<Math.min(13,model.grupos[cat].length);i++){const r=model.grupos[cat][i],y0=188.8+10.18*i,y1=y0+9.7;const vv=[r.nome,r.prevista===undefined?'':r.prevista,r.presente===undefined?'':r.presente,r.horas||''];for(let j=0;j<4;j++){if(vv[j]===null||vv[j]===undefined)continue;field(ctx,vv[j],xs[j],y0,xs[j+1],y1,{sz:4.15});}}}}
function drawConditions(ctx){ // pequenos indicadores do formulario, sem mover o layout
 const quality={Ruim:69.8,Bom:76.3,'Ótimo':82.5};
 // As marcas antigas foram removidas apenas na cópia visual da página gerada.
 ctx.fillStyle='#fff';ctx.fillRect(251.8,68.2,5.6,18.1);ctx.fillRect(378.0,68.2,4.3,18.1);
 t(ctx,'x',254.2,quality[model.seguranca]||82.5,3.1,4.4,'center',true);
 t(ctx,'x',379.8,quality[model.limpeza]||76.3,3.1,4.4,'center',true);
 const ws={Bom:333.8,'Instável':340.4,Chuvoso:345.7};
 for(const x of [234.3,254.5,277]){ctx.fillStyle='white';ctx.fillRect(x-2,331.7,4.3,15.7);t(ctx,'x',x,ws[model.tempo]||333.8,3,4.2,'center',true);}
}
function renderFirst(){const c=newCanvas(),ctx=ctxPage(c);ctx.drawImage(image,0,0,PWIDTH,PHEIGHT);const dd=dates(),ww=workforceTotals();
 field(ctx,model.contratante,125.3,129.1,181.2,136.8,{sz:4.5});
 field(ctx,model.emissor,263.8,129.8,384.6,136.8,{sz:4.5,align:'center'});
 const vals=[String(Math.max(1,Number(model.numeroRdo)||1)).padStart(3,'0'),dateBr(model.dataRdo),weekday(model.dataRdo),model.horario,/^\d{1,2}:\d{2}$/.test(model.hhDia)?model.hhDia+':00':model.hhDia,dateBr(model.inicioServicos),dateBr(model.fimContrato),dd.elapsed,dd.remaining];
 const cols=[[83.6,122],[122.3,181.9],[182.5,223.9],[224.3,289.5],[290.0,331.4],[332,389.3],[389.5,419.7],[420,452.6],[452.9,509.4]];
 for(let i=0;i<vals.length;i++)field(ctx,vals[i],cols[i][0],151.3,cols[i][1],159.6,{sz:4.25,fill:i>=7?'#ffffff':undefined,bold:i>=7,color:'#18232b'});
 drawWorkforce(ctx);
 field(ctx,ww.persons,157.7,323.15,181.0,330.5,{sz:4.7,bold:true});
 field(ctx,number(ww.hh)+' h',154.7,341.9,181.0,348.6,{sz:4.6,bold:true});
 drawConditions(ctx);
 const remaining=textArea(ctx,model.atividades,85.4,362.5,423.3,189.7,5.8,7.65);
 if(model.planejamento)textArea(ctx,model.planejamento,85.2,568.4,423,96,4.8,10.18);
 if(model.fiscalizacao)textArea(ctx,model.fiscalizacao,85.2,680.0,423,94,4.8,10.17);
 // Emissor no rodape: nome e iniciais geradas; nao e assinatura digital.
 field(ctx,model.emissor,103.3,789.3,174.8,797.2,{sz:3.9});
 const vis=initials(model.emissor);
 // Visto ilustrativo: traço pequeno e fino, em estilo de caneta, sem imitar assinatura autêntica.
 ctx.save();
 ctx.translate(163,784.9);ctx.rotate(-0.075);ctx.transform(1,0,-0.12,1,0,0);
 ctx.fillStyle='#263144';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='italic 8.7px "URW Chancery L", "Segoe Script", "Lucida Handwriting", cursive';
 ctx.fillText(vis,0,0,29);
 ctx.strokeStyle='#263144';ctx.lineWidth=0.20;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-9.8,4.7);ctx.bezierCurveTo(-3.7,5.0,5.2,5.3,12.0,3.8);ctx.stroke();
 ctx.restore();
 field(ctx,model.elaborador,94,815.2,213,821.0,{sz:4.2});
 field(ctx,model.verificador,227,815.2,350,821.0,{sz:4.2});
 field(ctx,model.aprovador,355.5,815.2,507.5,821.0,{sz:4.2});
 return {canvas:c,overflow:remaining};
}
function continuation(text,leftNo){const c=newCanvas(),ctx=ctxPage(c);ctx.strokeStyle='#5c6977';ctx.lineWidth=.6;ctx.strokeRect(73,40,450,755);t(ctx,'RELATÓRIO DIÁRIO DE OBRAS - CONTINUAÇÃO',297,62,400,12,'center',true,'#18354b');t(ctx,`RDO ${String(model.numeroRdo).padStart(3,'0')}  |  ${dateBr(model.dataRdo)}`,297,86,370,8.5,'center',false);ctx.strokeStyle='#cbd4dc';ctx.beginPath();ctx.moveTo(82,103);ctx.lineTo(514,103);ctx.stroke();const rest=textArea(ctx,text,85,121,421,630,8,12);t(ctx,`Continuação | Emissor: ${model.emissor}`,85,768,410,6.3,'left');t(ctx,`Folha ${leftNo}`,480,768,60,6.3,'center');return {canvas:c,overflow:rest};}
function buildPages(){let result=renderFirst(),arr=[result.canvas],rest=result.overflow;for(let i=0;rest&&i<40;i++){const p=continuation(rest,i+2);arr.push(p.canvas);rest=p.overflow;}if(rest)throw Error('O texto é muito extenso. Divida-o em relatórios separados.');currentOverflow=result.overflow;return arr;}
function renderPreview(){if(!image)return;try{const result=renderFirst();const display=$('preview');display.width=result.canvas.width;display.height=result.canvas.height;display.getContext('2d').drawImage(result.canvas,0,0);let pages=1,rest=result.overflow;for(;rest&&pages<41;pages++){const tmp=continuation(rest,pages+1);rest=tmp.overflow;}$('paginas-info').textContent=pages===1?'1 página A4':`${pages} páginas A4 (texto continua nas páginas adicionais)`;}catch(err){$('mensagem').textContent='Falha na prévia: '+err.message;}}
function byte(s){return new TextEncoder().encode(s);}
function concat(chunks){let len=0;for(const c of chunks)len+=c.length;const a=new Uint8Array(len);let p=0;for(const c of chunks){a.set(c,p);p+=c.length;}return a;}
function createPdf(canvases){
 // PDF A4 multipagina, JPEG nativo. Sem bibliotecas, internet ou servidores.
 const jpegs=canvases.map(c=>{const b64=c.toDataURL('image/jpeg',0.94).split(',')[1],binary=atob(b64),a=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)a[i]=binary.charCodeAt(i);return a;});
 const chunks=[],offsets=[0];let len=0;const put=(x)=>{let a=typeof x==='string'?byte(x):x;chunks.push(a);len+=a.length;};const obj=(id,parts)=>{offsets[id]=len;put(`${id} 0 obj\n`);for(const p of parts)put(p);put('\nendobj\n');};
 put('%PDF-1.4\n%PDFGEN\n');obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);const kids=jpegs.map((_,i)=>`${3+i*3} 0 R`).join(' ');obj(2,[`<< /Type /Pages /Count ${jpegs.length} /Kids [${kids}] >>`]);
 jpegs.forEach((jpg,i)=>{const p=3+i*3,c=p+1,im=p+2;
 obj(p,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PWIDTH} ${PHEIGHT}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${c} 0 R >>`]);
 const content=byte(`q\n${PWIDTH} 0 0 ${PHEIGHT} 0 0 cm\n/Im0 Do\nQ\n`);obj(c,[`<< /Length ${content.length} >>\nstream\n`,content,'\nendstream']);
 obj(im,[`<< /Type /XObject /Subtype /Image /Width ${canvases[i].width} /Height ${canvases[i].height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream']);
 });
 const xref=len;put(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob([concat(chunks)],{type:'application/pdf'});
}
function download(){const {valid}=dates();if(!valid){$('mensagem').textContent='Confira as datas: início, inspeção e término devem ser válidos, e início deve ser anterior ao término.';return;}try{$('mensagem').textContent='Gerando PDF...';const pdf=createPdf(buildPages());const link=document.createElement('a'),url=URL.createObjectURL(pdf);link.href=url;link.download=`RDO_${String(model.numeroRdo).padStart(3,'0')}_${model.dataRdo.replaceAll('-','')}.pdf`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);$('mensagem').textContent='PDF gerado e salvo no seu dispositivo.';}catch(e){console.error(e);$('mensagem').textContent='Não foi possível gerar o PDF: '+e.message;}}
function start(){load();for(const id of fields)$(id).addEventListener('input',()=>{model[id]=$(id).value;schedule();});for(const tab of document.querySelectorAll('.tab'))tab.addEventListener('click',()=>{group=tab.dataset.tab;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b===tab));makeTable();});$('addRow').addEventListener('click',()=>{if(model.grupos[group].length>=13){$('mensagem').textContent='O formulário original comporta até 13 linhas por categoria.';return;}model.grupos[group].push({nome:'',prevista:0,presente:0,horas:'00:00'});makeTable();schedule();});$('limpar').addEventListener('click',()=>{if(!confirm('Restaurar o RDO nº 044 de 03/11/2026? Os campos de atividades e comentários ficarão em branco.'))return;model=defaults();for(const id of fields)$(id).value=model[id];makeTable();schedule();$('mensagem').textContent='Exemplo inicial restaurado.';});$('gerar').addEventListener('click',download);$('imprimir').addEventListener('click',()=>{if(!image)return;const first=renderFirst().canvas;const a=window.open('','_blank');if(!a){$('mensagem').textContent='Autorize janelas pop-up para imprimir.';return;}a.document.write(`<html><head><title>Prévia RDO</title><style>@page{size:A4;margin:0}body{margin:0}img{width:210mm;height:297mm;display:block}</style></head><body><img src="${first.toDataURL('image/jpeg',.95)}" onload="window.print()"></body></html>`);a.document.close();});makeTable();rerenderUi();image=new Image();image.onload=()=>renderPreview();image.onerror=()=>{$('mensagem').textContent='Falha ao carregar o modelo do RDO.';};image.src=window.RDO_MODELO;}
document.addEventListener('DOMContentLoaded',start);
