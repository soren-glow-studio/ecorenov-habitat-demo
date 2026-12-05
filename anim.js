/* Animations discrètes : apparition au défilement, en-tête, compteur. Sans effet si « mouvement réduit ». */
(()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window))return;
const root=document.documentElement;root.classList.add('anim');
/* en-tête : ombre et fine barre de lecture */
const head=document.querySelector('header');
if(head){const bar=document.createElement('i');bar.className='an-bar';head.append(bar);
 const maj=()=>{const m=root.scrollHeight-innerHeight;head.classList.toggle('an-head',scrollY>8);bar.style.transform=`scaleX(${m>0?Math.min(1,scrollY/m):0})`};
 addEventListener('scroll',maj,{passive:true});maj()}
const tel=matchMedia('(max-width:900px)').matches;
/* sur mobile, on attend que l'élément soit vraiment à l'écran, au-dessus du bouton fixe */
/* apparition en cascade ; les classes sont retirées ensuite pour laisser vivre les survols */
const sel='main section .title,main section .sub,.ben,.prod,.slider,.mq,.rev,.quote,.tile,.band,.qfs img,.sol,.ad-card,.ad-scroll,.ad-faq details,.steps>*,.cards>*,.page h1,.page .lede,footer .fc>div,footer .legal';
const io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el.style.animationDelay=Math.min(n++,6)*90+'ms';el.classList.add('an-in');
 el.addEventListener('animationend',function fin(ev){if(ev.target!==el||ev.animationName!=='an-up')return;el.removeEventListener('animationend',fin);el.classList.remove('an-wait','an-in');el.classList.add('an-done');el.style.animationDelay=''})})},{threshold:.08,rootMargin:tel?'0px 0px -18% 0px':'0px 0px -4% 0px'});
document.querySelectorAll(sel).forEach(el=>{el.classList.add('an-wait');io.observe(el)});
/* preuve sociale et photo du hero : rien ne joue tant qu'on ne les voit pas */
const vu=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;vu.unobserve(e.target);e.target.classList.add('an-vu');if(e.target.matches('.preuve'))compter(e.target.querySelector('.pt'))}),{threshold:.55,rootMargin:tel?'0px 0px -12% 0px':'0px'});
function compter(pt){const m=pt&&pt.textContent.match(/\d+/);if(!m)return;const fin=+m[0],txt=pt.textContent,t0=performance.now()+350;
 const pas=t=>{const p=Math.min(1,Math.max(0,(t-t0)/1600));pt.textContent=txt.replace(m[0],Math.round(fin*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(pas)};pas(0);
 setTimeout(()=>pt.textContent=txt,2500)}
document.querySelectorAll('.preuve,.hr').forEach(el=>vu.observe(el));
})();
