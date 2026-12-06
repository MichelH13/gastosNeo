const $=id=>document.getElementById(id);
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
let cats=load('neo_cats',[
 {n:'Aluguel',e:'🏠',c:'#0b3d7a'},{n:'Água',e:'💧',c:'#29b6f6'},{n:'Luz',e:'💡',c:'#f5a53a'},
 {n:'Streaming',e:'🎬',c:'#8e44ad'},{n:'Celular',e:'📱',c:'#26a69a'}]);
let items=load('neo_items',[]);
let ents=load('neo_ent',[]);
let cur=new Date();cur.setDate(1);
let dia=null;
const save=()=>{localStorage.setItem('neo_cats',JSON.stringify(cats));localStorage.setItem('neo_items',JSON.stringify(items));localStorage.setItem('neo_ent',JSON.stringify(ents))};
const getCat=n=>cats.find(c=>c.n===n)||{n,e:'💸',c:'#999'};
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
const doMes=d=>items.filter(i=>i.d.startsWith(key(d)));
const soma=a=>a.reduce((s,i)=>s+i.v,0);
const mesNome=d=>d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});

function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2200)}
function count(el,to){const from=+el.dataset.v||0;el.dataset.v=to;const t0=performance.now();
 (function f(t){const p=Math.min((t-t0)/900,1),e=1-Math.pow(1-p,3);el.textContent=brl(from+(to-from)*e);if(p<1)requestAnimationFrame(f)})(t0)}

function render(){
 const mes=doMes(cur),tot=soma(mes);
 $('mesNome').textContent=mesNome(cur);$('heroMes').textContent=mesNome(cur);
 count($('total'),tot);
 const ant=new Date(cur.getFullYear(),cur.getMonth()-1,1),ta=soma(doMes(ant));
 $('comp').textContent=ta?(tot>ta?`▲ ${brl(tot-ta)} a mais que no mês passado`:tot<ta?`▼ ${brl(ta-tot)} a menos que no mês passado`:'Igual ao mês passado'):(tot?'Primeiro mês com lançamentos':'Nenhum gasto neste mês ainda');
 const por=cats.map(c=>({...c,t:soma(mes.filter(i=>i.c===c.n))})).filter(c=>c.t>0).sort((a,b)=>b.t-a.t);
 $('faixa').innerHTML=por.map(c=>`<i style="background:${c.c}" data-w="${c.t/tot*100}"></i>`).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#faixa i').forEach(i=>i.style.width=i.dataset.w+'%')));
 $('catCards').innerHTML=cats.map(c=>`<div class="cc ${dia==='c:'+c.n?'on':''}" style="--c:${c.c}" data-c="${c.n}"><span>${c.e}</span><small>${c.n}</small><b>${brl(soma(mes.filter(i=>i.c===c.n)))}</b></div>`).join('');
 $('cat').innerHTML=cats.map(c=>`<option>${c.n}</option>`).join('');
 const sal=soma(ents)-soma(items),em=ents.filter(i=>i.d.startsWith(key(cur)));
 count($('saldo'),sal);count($('entMes'),soma(em));document.querySelector('.saldo').classList.toggle('neg',sal<0);
 $('ents').innerHTML=em.length?[...em].sort((a,b)=>b.d.localeCompare(a.d)).map(i=>`<li><span class="ic" style="background:#2e9e6b22">💰</span><div><b>${i.t}</b><small>${i.d.split('-').reverse().join('/')}</small></div><span class="v mais">+ ${brl(i.v)}</span><button data-dele="${i.id}" aria-label="Apagar">🗑</button></li>`).join(''):'<li class="vazio">Nenhum saldo adicionado neste mês.</li>';
 $('legenda').innerHTML=por.length?por.map(c=>`<li><i style="background:${c.c}"></i>${c.e} ${c.n}<em>${brl(c.t)} <small>${Math.round(c.t/tot*100)}%</small></em></li>`).join(''):'<li class="vazio">Sem gastos para mostrar</li>';
 $('dTotal').textContent=brl(tot);
 donut(por,tot);barras();calendario(mes);lista(mes);
}

function donut(por,tot){
 const c=$('donut'),x=c.getContext('2d'),W=300,cx=150,r=112,lw=38;let t0=performance.now();
 (function f(t){const p=Math.min((t-t0)/900,1),e=1-Math.pow(1-p,3);x.clearRect(0,0,W,W);
  x.lineWidth=lw;x.lineCap='butt';
  if(!tot){x.strokeStyle='#e2e9f3';x.beginPath();x.arc(cx,cx,r,0,7);x.stroke();return}
  let a=-Math.PI/2;por.forEach(s=>{const sw=s.t/tot*Math.PI*2*e;x.strokeStyle=s.c;x.beginPath();x.arc(cx,cx,r,a,a+sw-(por.length>1?.03:0));x.stroke();a+=sw});
  if(p<1)requestAnimationFrame(f)})(t0);
}

function barras(){
 const c=$('barras'),x=c.getContext('2d'),W=520,H=260;const m=[];
 for(let i=5;i>=0;i--){const d=new Date(cur.getFullYear(),cur.getMonth()-i,1);m.push({l:d.toLocaleDateString('pt-BR',{month:'short'}).replace('.',''),t:soma(doMes(d)),a:i===0})}
 const mx=Math.max(...m.map(o=>o.t),1),t0=performance.now();
 (function f(t){const p=Math.min((t-t0)/900,1),e=1-Math.pow(1-p,3);x.clearRect(0,0,W,H);x.textAlign='center';x.font='600 15px sans-serif';
  m.forEach((o,i)=>{const bw=52,gx=i*(W/6)+(W/6-bw)/2,h=(o.t/mx)*170*e,y=205-h;
   const g=x.createLinearGradient(0,y,0,205);g.addColorStop(0,o.a?'#f5a53a':'#1e88e5');g.addColorStop(1,o.a?'#f7c06b':'#0b3d7a');x.fillStyle=g;
   x.beginPath();x.roundRect(gx,y,bw,Math.max(h,3),10);x.fill();
   x.fillStyle='#6b7c93';x.fillText(o.l,gx+bw/2,235);
   if(o.t&&p>.8){x.fillStyle='#0f2440';x.font='700 12px sans-serif';x.fillText(o.t>=1000?(o.t/1000).toFixed(1)+'k':Math.round(o.t),gx+bw/2,y-6);x.font='600 15px sans-serif'}});
  if(p<1)requestAnimationFrame(f)})(t0);
}

function calendario(mes){
 const y=cur.getFullYear(),mo=cur.getMonth(),ini=new Date(y,mo,1).getDay(),n=new Date(y,mo+1,0).getDate(),hoje=ymd(new Date());
 const porDia={};mes.forEach(i=>porDia[i.d]=(porDia[i.d]||0)+i.v);const mx=Math.max(...Object.values(porDia),1);
 let h='<span class="d v"></span>'.repeat(ini);
 for(let d=1;d<=n;d++){const k=`${y}-${pad(mo+1)}-${pad(d)}`,v=porDia[k];
  h+=`<button class="d ${v?'g':''} ${k===hoje?'hoje':''} ${k===dia?'sel':''}" data-d="${k}" ${v?`style="--h:${v/mx}"`:''}>${d}${v?`<small>${Math.round(v)}</small>`:''}</button>`}
 $('cal').innerHTML=h;
}

function lista(mes){
 let l=mes,tit='Lançamentos do mês';
 if(dia&&dia.startsWith('c:')){const n=dia.slice(2);l=mes.filter(i=>i.c===n);tit=n}
 else if(dia){l=items.filter(i=>i.d===dia);tit='Gastos de '+dia.split('-').reverse().join('/')}
 $('listaTit').textContent=tit;$('limpaDia').hidden=!dia;
 l=[...l].sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id);
 $('lista').innerHTML=l.length?l.map((i,k)=>{const c=getCat(i.c);return `<li style="animation-delay:${k*40}ms"><span class="ic" style="background:${c.c}22">${c.e}</span><div><b>${i.t}</b><small>${i.c} · ${i.d.split('-').reverse().join('/')}</small></div><span class="v">${brl(i.v)}</span><button data-del="${i.id}" aria-label="Apagar">🗑</button></li>`}).join(''):'<li class="vazio">Nada por aqui ainda.<br>Salve um gasto no formulário acima.</li>';
}

$('f').onsubmit=e=>{e.preventDefault();
 const v=parseFloat($('val').value);if(!(v>0))return;
 items.push({id:Date.now(),t:$('desc').value.trim(),v,c:$('cat').value,d:$('data').value});save();
 const d=new Date($('data').value+'T12:00');cur=new Date(d.getFullYear(),d.getMonth(),1);
 $('desc').value='';$('val').value='';dia=null;render();toast(soma(ents)-soma(items)<0?'Gasto salvo. Atenção: saldo negativo':'Gasto salvo e descontado do saldo ✔');
};
$('fs').onsubmit=e=>{e.preventDefault();const v=parseFloat($('sval').value);if(!(v>0))return;
 ents.push({id:Date.now(),t:$('sdesc').value.trim(),v,d:$('sdata').value});save();
 const d=new Date($('sdata').value+'T12:00');cur=new Date(d.getFullYear(),d.getMonth(),1);
 $('sdesc').value='';$('sval').value='';dia=null;render();toast('Saldo adicionado ✔')};
$('ents').onclick=e=>{const b=e.target.closest('[data-dele]');if(!b||!confirm('Apagar este saldo?'))return;ents=ents.filter(i=>i.id!=b.dataset.dele);save();render()};
$('addCat').onclick=()=>{const n=$('nc').value.trim();if(!n)return toast('Digite o nome da categoria');
 if(cats.some(c=>c.n.toLowerCase()===n.toLowerCase()))return toast('Essa categoria já existe');
 cats.push({n,e:$('ne').value||'💸',c:$('ncor').value});save();$('nc').value='';render();$('cat').value=n;toast('Categoria criada ✔')};
$('prev').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);dia=null;render()};
$('next').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);dia=null;render()};
$('limpaDia').onclick=()=>{dia=null;render()};
$('cal').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;dia=dia===b.dataset.d?null:b.dataset.d;if(dia)$('data').value=dia;render()};
$('catCards').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const k='c:'+b.dataset.c;dia=dia===k?null:k;render()};
$('lista').onclick=e=>{const b=e.target.closest('[data-del]');if(!b||!confirm('Apagar este gasto?'))return;items=items.filter(i=>i.id!=b.dataset.del);save();render();toast('Gasto apagado')};

$('data').value=$('sdata').value=ymd(new Date());render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
