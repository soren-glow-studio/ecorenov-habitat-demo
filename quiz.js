const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={"maison": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 15 16 5l12 10M7 13v15h18V13\"/><path class=\"p\" d=\"M13 28v-8h6v8z\"/></svg>", "appart": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M7 28V4h18v24M3 28h26M12 9h2M18 9h2M12 15h2M18 15h2\"/><path class=\"p\" d=\"M13 28v-7h6v7z\"/></svg>", "salon": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 14v10h22V14M8 24v3M24 24v3M9 17V9h14v8\"/><path class=\"p\" d=\"M9 17h14v4H9z\"/></svg>", "dehors": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 8h24v18H4zM8 26v3M24 26v3M22 13h3M22 18h3\"/><circle class=\"p\" cx=\"13\" cy=\"17\" r=\"5\"/></svg>", "tableau": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 3h20v26H6zM10 8h12\"/><path class=\"p\" d=\"M17 12l-6 8h5l-1 6 6-8h-5z\"/></svg>", "video": "<svg class=\"ic\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M3 7h26v18H3z\"/><path class=\"p\" d=\"M13 11l8 5-8 5z\"/></svg>"};
const OI={'Une maison':IC.maison,'Un appartement':IC.appart};
/* Schémas des solutions */
const SOL=[
['Mono-split',1,'Une pièce à rafraîchir ou chauffer.',['1 unité intérieure + 1 groupe extérieur','Idéal : salon ou grande chambre','Maison ou appartement avec emplacement extérieur']],
['Bi-split',2,'Deux pièces, un seul groupe dehors.',['2 unités intérieures','Idéal : salon + chambre','Réglage indépendant par pièce']],
['Tri-split',3,'Trois pièces ou plus.',['3 unités intérieures','Idéal : étage des chambres','Un seul groupe extérieur']],
['Gainable','g','La clim invisible.',['Réseau caché dans les combles ou un faux plafond','Seules des grilles discrètes sont visibles','Demande de la place : à vérifier sur place']],
['PAC air/eau','e','Chauffer la maison par vos radiateurs.',['Remplace une chaudière gaz ou fioul','Radiateurs à eau ou plancher chauffant','Peut aussi produire l\'eau chaude']]];
const STEPS={
 hiver:[['Capter','Le groupe extérieur prend la chaleur présente dans l\'air, même quand il fait froid.'],['Transporter','Le fluide la fait circuler jusqu\'à l\'intérieur par des liaisons isolées.'],['Diffuser','Chaque unité souffle l\'air chaud dans sa pièce, à la température que vous choisissez.']],
 ete:[['Absorber','L\'unité intérieure prend la chaleur en trop dans la pièce.'],['Évacuer','Le fluide l\'emporte vers l\'extérieur par des liaisons isolées.'],['Rejeter','Le groupe la relâche dehors : la pièce se rafraîchit.']],
 eau:[['Capter','L\'hélice aspire l\'air extérieur et en récupère les calories.'],['Monter en température','Le compresseur élève la température, le module la transmet à l\'eau.'],['Chauffer la maison','L\'eau chaude alimente radiateurs, plancher chauffant et ballon.']]};
const gp=(s,h,x='')=>`<g class="sc-p" data-s="${s}" ${x}>${h}</g>`;
const tx=(x,y,t,c='sc-lb',a='start')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const pipe=(d,w)=>`<path d="${d}" class="sc-case"/><path d="${d}" class="sc-al${w?' sc-wa':''}"/><path d="${d}" class="sc-re" transform="translate(4 4)"/>`;
const air=(x,y,n=4,l=44)=>`<g class="sc-air">${Array.from({length:n},(_,j)=>`<path style="animation-delay:${-j*.45}s" d="M${x+j*(70/n)+6} ${y}q-7 ${l/4} 0 ${l/2}t0 ${l/2}"/>`).join('')}</g>`;
const split=(x,y)=>`<rect x="${x}" y="${y}" width="86" height="24" rx="8" class="sc-unit"/><path d="M${x+9} ${y+17}h58" class="sc-slot"/><circle cx="${x+76}" cy="${y+9}" r="2.6" class="sc-led"/>${air(x,y+28)}`;
const temp=(x,y,i)=>`<g class="sc-temp"><rect x="${x}" y="${y}" width="60" height="38" rx="10"/><text x="${x+30}" y="${y+14}" text-anchor="middle" class="sc-rn">${['Salon','Chambre','Bureau'][i]}</text><text x="${x+30}" y="${y+32}" text-anchor="middle" data-t="${i}">--°</text></g>`;
const rad=(x,y,w)=>`<g class="sc-rad"><rect x="${x}" y="${y}" width="${w}" height="30" rx="4"/>${Array.from({length:Math.floor(w/10)-1},(_,j)=>`<path d="M${x+10+j*10} ${y+4}v22"/>`).join('')}</g><g class="sc-heat">${[0,1,2].map(j=>`<path style="animation-delay:${-j*.7}s" d="M${x+10+j*(w/3)} ${y-5}q6-7 0-13t0-13"/>`).join('')}</g>`;
function scene(k,mode){
 const n=typeof k=='number'?k:0, eau=k=='e', g=k=='g', hiver=mode=='hiver';
 const on=[eau||g||n>=1, eau||g||n>=2, eau||g||n>=3];
 let s=`<svg viewBox="0 0 640 440" role="img" aria-label="Schéma animé : ${eau?'pompe à chaleur air/eau':g?'climatisation gainable':n+' unité(s) intérieure(s)'}"><defs><linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hiver?'#102431':'#17402f'}"/><stop offset="1" stop-color="${hiver?'#1c3b45':'#2c6246'}"/></linearGradient></defs><rect width="640" height="440" rx="16" fill="url(#sc-sky)"/>`;
 s+=hiver?`<g class="sc-snow">${Array.from({length:22},(_,j)=>`<circle cx="${(j*83)%630+5}" cy="${(j*37)%90}" r="${1.4+j%3*.7}" style="animation-delay:${-(j*.53)%7}s"/>`).join('')}</g>`
  :`<g transform="translate(62 62)"><circle r="19" fill="#ffd25a"/><g class="sc-rays">${Array.from({length:10},(_,j)=>`<path d="M0-27v-10" transform="rotate(${j*36})"/>`).join('')}</g></g>`;
 s+=tx(20,128,'Dehors')+tx(20,152,hiver?'−2 °C':'34 °C','sc-big');
 s+='<rect y="390" width="640" height="50" fill="#10281c"/><path d="M0 390h640" stroke="#5b9a32" stroke-width="3"/><g class="sc-tree"><path d="M606 390v-46" stroke="#7a5a3a" stroke-width="6"/><circle cx="606" cy="326" r="24" fill="#5b9a32"/><circle cx="592" cy="342" r="15" fill="#4b8329"/></g>';
 s+='<path d="M170 390V170H560V390Z" class="sc-wall"/><path d="M150 176 365 58 580 176" class="sc-roof"/><path d="M470 102V72h24v43" class="sc-roof" style="stroke-width:4"/>';
 /* pièces : 0 salon, 1 chambre, 2 bureau */
 const R=[[172,282,386,106],[172,172,191,106],[367,172,191,106]];
 R.forEach(([x,y,w,h],i)=>s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="sc-room${on[i]?' sc-on':''}"/>`);
 s+='<path d="M170 280H560M365 170V280" class="sc-floor"/>';
 s+='<g class="sc-furn"><path d="M262 384v-22h12v-12h74v12h12v22M274 362h74M312 350v12"/><path d="M506 384v-18M496 366h20l-4-16h-12z"/><path d="M208 278v-34M208 262h92v16M214 262v-9h24v9"/><path d="M455 278v-24M520 278v-24M449 254h77M474 254v-16h28v16"/></g>';
 s+='<g class="sc-win"><path d="M522 305h24v34h-24zM534 305v34"/><path d="M530 196h18v30h-18z"/></g>';
  /* groupe extérieur */
 s+=gp(eau||g||hiver?1:3,`<g class="sc-wind"><path d="M2 330h26M-4 351h30M4 372h22"/></g><rect x="34" y="318" width="102" height="66" rx="8" class="sc-out"/><circle cx="73" cy="351" r="26" fill="#143323"/><g transform="translate(73 351)"><g class="sc-fan">${[0,120,240].map(a=>`<path transform="rotate(${a})" d="M0 0C5-9 14-20 3-23-5-24-6-13 0 0Z"/>`).join('')}</g><circle r="4" fill="#fff"/></g><g stroke="#24523b" stroke-width="3" stroke-linecap="round"><path d="M108 330h18M108 340h18M108 350h18M108 360h18M108 370h18"/></g><path d="M46 384v6M124 384v6" stroke="#eef5e9" stroke-width="5"/>`+tx(34,410,'Groupe extérieur'));
 if(n){
  const U=[[420,296],[212,182],[432,182]], P=['M136 336H182V290H430V296','M136 336H182V176H250V182','M136 336H182V174H470V182'];
  s+=gp(2,P.slice(0,n).map(d=>pipe(d)).join(''));
  s+=gp(hiver?3:1,U.slice(0,n).map(p=>split(...p)).join(''));
 }
 if(g){
  s+=gp(2,pipe('M136 336H182V166H300V146H326'));
  s+=gp(2,'<path d="M326 148H255V170M424 148H485V170M365 164V288H440" class="sc-duct"/><path d="M326 148H255V170M424 148H485V170M365 164V288H440" class="sc-ductf"/>');
  s+=gp(hiver?3:1,`<rect x="326" y="130" width="98" height="34" rx="6" class="sc-unit"/><path d="M338 140h50M338 148h50M338 156h50" class="sc-slot"/><circle cx="410" cy="140" r="3" class="sc-led"/>${[[255,171],[485,171],[440,284]].map(([x,y])=>`<rect x="${x-24}" y="${y}" width="48" height="7" rx="2" class="sc-grille"/>${air(x-38,y+12,4,40)}`).join('')}`);
  s+=tx(282,92,'Unité dans les combles','sc-lb','end');
 }
 if(eau){
  s+=gp(2,pipe('M136 336H194'));
  s+=gp(2,'<rect x="194" y="306" width="36" height="66" rx="6" class="sc-unit"/><circle cx="212" cy="324" r="7" fill="#24523b"/><path d="M204 344h16M204 354h16" class="sc-slot"/><circle cx="212" cy="364" r="2.6" class="sc-led"/>'+tx(188,410,'Module'));
  s+=gp(3,pipe('M230 322H242',1)+'<rect x="242" y="308" width="30" height="76" rx="13" class="sc-tank"/><rect x="246" y="344" width="22" height="36" rx="9" class="sc-water"/>'+pipe('M230 336H236V294H376V366H404',1)+pipe('M236 294V240H330V248',1)+pipe('M376 294V240H410V248',1)+'<path d="M200 386H540" class="sc-ufh"/>'+rad(404,352,80)+rad(306,248,54)+rad(386,248,54)+tx(250,428,'Ballon'));
 }
 s+=temp(300,304,0)+temp(300,194,1)+temp(369,194,2);
 return s+'</svg>'}
let cur=0,mode='hiver',step=0,timer,tick,seen=true;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function count(){
 cancelAnimationFrame(tick);
 const k=SOL[cur][1], from=mode=='hiver'?14:31, to=mode=='hiver'?21:23, t0=performance.now();
 const run=t=>{const p=reduce?1:Math.min(1,Math.max(0,(t-t0)/4200));document.querySelectorAll('#svg [data-t]').forEach(e=>{const i=+e.dataset.t,act=typeof k!='number'||i<k;e.textContent=Math.round(act?from+(to-from)*p:from)+'°'});if(p<1)tick=requestAnimationFrame(run)};
 run(t0)}
function setStep(j){step=j;$('#svg').dataset.step=j+1;document.querySelectorAll('#txt .sc-st').forEach((b,i)=>b.setAttribute('aria-current',i==j))}
function auto(){clearInterval(timer);if(!reduce&&seen)timer=setInterval(()=>setStep((step+1)%3),10000);$('#svg').classList.toggle('sc-auto',!!(!reduce&&seen))}
function show(i){
 cur=i;const[nm,k,d,l]=SOL[i];if(k=='e')mode='hiver';
 const st=STEPS[k=='e'?'eau':mode];
 $('#svg').className='scene sc-'+mode;$('#svg').innerHTML=scene(k,mode)+'<p class="sc-leg"><span><i class="sc-i1"></i>Aller</span><span><i class="sc-i2"></i>Retour</span><span>Schéma de principe, températures d\'illustration</span></p>';
 $('#txt').innerHTML=`<h3>${nm}</h3><p>${d}</p><div class="sc-mode" role="group" aria-label="Saison">${[['hiver','Hiver : chauffer'],['ete','Été : rafraîchir']].map(([m,t])=>`<button type="button" data-m="${m}" aria-pressed="${m==mode}" ${k=='e'&&m=='ete'?'disabled':''}>${t}</button>`).join('')}</div><div class="sc-steps">${st.map(([a,b],j)=>`<button type="button" class="sc-st"><em>${j+1}</em><span><strong>${a}</strong><small>${b}</small></span><u></u></button>`).join('')}</div><div class="sc-chips">${l.map(x=>`<span>${x}</span>`).join('')}</div>`;
 [...$('#tabs').children].forEach((b,j)=>b.setAttribute('aria-selected',i==j));
 document.querySelectorAll('#txt [data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;show(cur)});
 document.querySelectorAll('#txt .sc-st').forEach((b,j)=>b.onclick=()=>{setStep(j);clearInterval(timer);$('#svg').classList.remove('sc-auto')});
 document.querySelectorAll('#svg .sc-p').forEach(e=>e.onclick=()=>document.querySelectorAll('#txt .sc-st')[e.dataset.s-1].click());
 setStep(0);auto();count()}
SOL.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s[0];b.role='tab';b.onclick=()=>show(i);$('#tabs').append(b)});show(0);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;$('#svg').classList.toggle('sc-off',!seen);if(seen&&!was){setStep(0);auto();count()}else if(!seen)clearInterval(timer)},{threshold:.15}).observe($('#svg'));

/* Quiz */
const A={},P={};
const heat=()=>A.besoin&&A.besoin!='Rafraîchir (climatisation)';
const Q=[
 {k:'logement',q:'Vous habitez…',o:['Une maison','Un appartement']},
 {k:'statut',q:'Vous êtes…',o:['Propriétaire','Locataire']},
 {k:'besoin',q:'Votre besoin principal ?',o:['Rafraîchir (climatisation)','Chauffer et rafraîchir','Remplacer mon chauffage']},
 {k:'exterieur',q:'Où poser le groupe extérieur ?',h:'La contrainte n°1 en appartement.',if:()=>A.logement=='Un appartement',o:['Jardin ou terrasse','Balcon','Façade ou toiture','Aucun emplacement','Je ne sais pas']},
 {k:'copro',q:'Accord de la copropriété ?',if:()=>A.logement=='Un appartement',o:['Oui, obtenu','Pas encore demandé','Refusé','Je ne sais pas']},
 {k:'chauffage',q:'Votre chauffage actuel ?',if:heat,o:['Radiateurs à eau (gaz, fioul)','Plancher chauffant à eau','Radiateurs électriques','Autre ou je ne sais pas']},
 {k:'delai',q:'Pour quand ?',o:['Dès que possible','Dans 1 à 3 mois','Avant l\'été','Je me renseigne']},
 {t:'photos'},{t:'contact'}];
let i=0;
const list=()=>Q.filter(q=>!q.if||q.if());
function render(){
 const L=list(),q=L[i],B=$('#box');
 let h=`<div class="bar"><i style="width:${(i+1)/(L.length+1)*100}%"></i></div>`;
 if(q.o){h+=`<h3>${q.q}</h3>${q.h?`<p class="hint">${q.h}</p>`:''}`+q.o.map(o=>`<button class="opt${A[q.k]==o?' on':''}">${OI[o]||''}${o}</button>`).join('')}
 if(q.t=='photos'){h+='<h3>Montrez-nous chez vous</h3><p class="hint">Au moins 1 photo. C\'est ce qui rend notre réponse précise.</p>'+[['piece','La pièce à équiper',IC.salon],['dehors','L\'emplacement extérieur',IC.dehors],['tableau','Votre tableau électrique',IC.tableau]].map(([k,n,e])=>`<label class="up"><span class="th" ${P[k]?`style="background-image:url(${P[k]})"`:''}>${P[k]?'':e}</span><span><b>${n}</b><small>${P[k]?'Ajoutée ✔ (toucher pour changer)':'Prendre ou choisir une photo'}</small></span><input type="file" accept="image/*" data-k="${k}"></label>`).join('')}
 if(q.t=='contact'){const f=(k,p,t='text',c)=>`<input type="${t}" name="${k}" placeholder="${p}" autocomplete="${c}" value="${esc(A[k])}" required>`;
  h+=`<h3>Où envoyer votre réponse ?</h3><form id="f"><div class="two">${f('prenom','Prénom','text','given-name')}${f('nom','Nom','text','family-name')}</div>${f('adresse','Adresse','text','street-address')}<div class="two">${f('tel','Téléphone','tel','tel')}${f('email','E-mail','email','email')}</div><label class="chk"><input type="checkbox" required> J'accepte d'être recontacté au sujet de mon projet.</label><div class="nav"><button type="button" class="back">← Retour</button><button class="btn">Voir mon résultat</button></div></form>`}
 else h+=`<div class="nav">${i?'<button class="back">← Retour</button>':'<span></span>'}${q.t?`<button class="btn" id="next" ${Object.keys(P).length?'':'disabled'}>Continuer</button>`:''}</div>`;
 B.innerHTML=h;
 B.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{A[q.k]=b.textContent;go(1)});
 B.querySelectorAll('input[type=file]').forEach(n=>n.onchange=()=>{if(n.files[0]){if(P[n.dataset.k])URL.revokeObjectURL(P[n.dataset.k]);P[n.dataset.k]=URL.createObjectURL(n.files[0]);render()}});
 const bk=B.querySelector('.back');if(bk)bk.onclick=()=>{save();go(-1)};
 const nx=$('#next');if(nx)nx.onclick=()=>go(1);
 const f=$('#f');if(f)f.onsubmit=e=>{e.preventDefault();save();result()};
}
function reveal(){const t=$('#box').getBoundingClientRect().top;if(t<96)scrollBy({top:t-104,behavior:'smooth'})}
function save(){const f=$('#f');if(f)new FormData(f).forEach((v,k)=>A[k]=v.trim())}
function go(d){i=Math.max(0,Math.min(list().length-1,i+d));render();reveal()}
function verdict(){
 const v=[],apt=A.logement=='Un appartement',eau=/eau|Plancher/.test(A.chauffage||'');
 let sol='Climatisation réversible (air/air)';
 if(A.besoin=='Remplacer mon chauffage'&&!apt&&eau)sol='Pompe à chaleur air/eau';
 if(A.exterieur=='Aucun emplacement')v.push(['no','Sans emplacement extérieur, un système classique n\'est pas posable. Seule une étude peut dire s\'il existe une alternative.']);
 else v.push(['',`Piste adaptée : <b>${sol}</b>`]);
 if(heat()&&eau&&apt)v.push(['w1','PAC air/eau rarement possible en appartement : on privilégie l\'air/air.']);
 if(A.chauffage=='Radiateurs électriques')v.push(['w1','Sans réseau d\'eau, la PAC air/eau demanderait de gros travaux : l\'air/air est plus logique.']);
 if(A.copro=='Refusé')v.push(['no','La copropriété a refusé : le groupe extérieur ne peut pas être posé en l\'état.']);
 else if(apt&&A.copro!='Oui, obtenu')v.push(['w1','À obtenir : accord de la copropriété et déclaration préalable en mairie.']);
 if(A.statut=='Locataire')v.push(['w1','Il faudra l\'accord écrit de votre propriétaire.']);
 return{v,sol}}
function result(){
 const{v,sol}=verdict(),bad=v.some(x=>x[0]=='no'),warn=v.filter(x=>x[0]=='w1').length;
 const hot=!bad&&A.statut=='Propriétaire'&&A.delai!='Je me renseigne';
 const dot=c=>`<i class="dot" style="background:${c}"></i>`;const tag=bad?dot('#d6453d')+'Bloquant':hot&&warn<2?dot('#7fd15a')+'Prioritaire':dot('#e8a317')+'À vérifier';
 const rows=[['Contact',`${A.prenom} ${A.nom}`],['Téléphone',A.tel],['E-mail',A.email],['Adresse',A.adresse],['Logement',`${A.logement}, ${A.statut}`],['Besoin',A.besoin],...(A.exterieur?[['Extérieur',A.exterieur]]:[]),...(A.logement=='Un appartement'?[['Copropriété',A.copro]]:[]),...(heat()?[['Chauffage',A.chauffage]]:[]),['Piste',bad?'À étudier':sol],['Délai',A.delai]];
 $('#box').innerHTML=`<h3>${esc(A.prenom)}, voici votre résultat</h3><p class="hint">Première orientation, à confirmer lors d'une visite.</p>${v.map(x=>`<div class="v ${x[0]}">${x[1]}</div>`).join('')}<div class="nav"><button class="back" id="re">↺ Recommencer</button><button class="btn s" id="see" style="background:var(--n)">Démo : voir la fiche reçue</button></div><div class="lead" id="lead" hidden><h4><span>Nouvelle demande</span><span>${tag}</span></h4><dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><div class="ph">${Object.values(P).map(u=>`<img src="${u}" alt="Photo envoyée">`).join('')}</div></div>`;
 $('#see').onclick=()=>{$('#lead').hidden=false;$('#lead').scrollIntoView({block:'nearest'})};
 $('#re').onclick=()=>{for(const k in A)delete A[k];for(const k in P)delete P[k];i=0;render()};
 reveal()}
render();
