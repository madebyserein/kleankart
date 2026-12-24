(()=>{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const head=$('header.sticky'),contact=$('#contact'),form=$('form',contact);
const go=()=>contact.scrollIntoView();
const wa='https://wa.me/919811042190';

$$('a',contact).filter(a=>a.textContent.includes('WhatsApp')).forEach(a=>{a.href=wa;a.target='_blank';a.rel='noopener'});
$$('button[type="button"]').forEach(b=>b.addEventListener('click',go));

/* service cards preselect the waste type */
const pick=(el,v)=>el.addEventListener('click',e=>{e.preventDefault();$('#pickup-type').value=v;go()});
['household','commercial','ewaste'].forEach(v=>{const a=$(`#services a[href="#${v}"]`);a&&pick(a,v)});
$$('#services-catalog article').forEach((c,i)=>{const t=$('footer a, footer button',c);t&&pick(t,['household','commercial','ewaste'][i])});

/* entrances */
const hero=$('main>section');
if(!calm){
 const col=hero.firstElementChild.children;
 [...col[0].children,col[1]].forEach((el,i)=>{el.classList.add('kk-in');el.style.animationDelay=i*90+'ms'});
}
const cards=$$('#services a, main section[id] article');
cards.forEach(c=>c.classList.add('kk-card'));
if(!calm&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);t.style.animationDelay=n++*100+'ms';t.classList.remove('kk-wait');t.classList.add('kk-in');t.addEventListener('animationend',()=>t.classList.remove('kk-in'),{once:true})})},{threshold:.15});
 cards.forEach(c=>{c.classList.add('kk-wait');io.observe(c)});
}

/* depth: tilt with a mouse, parallax on scroll */
const card=$('[data-component-id="card-elevated"]',hero);
card.classList.add('kk-hero');
if(!calm&&matchMedia('(hover:hover)').matches){
 card.onpointermove=e=>{const r=card.getBoundingClientRect();card.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg');card.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*9+'deg')};
 card.onpointerleave=()=>{card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')};
}
let busy=false;
const onScroll=()=>{busy=false;const y=scrollY;
 head.classList.toggle('kk-scrolled',y>10);};
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* payout count-up */
const pay=$$('span',card).find(e=>e.textContent.trim()==='₹340');
if(pay&&!calm){let t0;const step=t=>{t0??=t;const p=Math.min((t-t0)/1200,1);pay.textContent='₹'+Math.round(340*(1-(1-p)**3));p<1&&requestAnimationFrame(step)};requestAnimationFrame(step)}

/* enquiry form to WhatsApp */
const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
$('#pickup-date').min=d.toISOString().slice(0,10);
$('#pickup-phone').inputMode='numeric';
const note=document.createElement('p');note.setAttribute('role','alert');note.style.color='#BA1A1A';form.append(note);
form.addEventListener('input',e=>e.target.classList.remove('kk-bad'));
form.addEventListener('submit',e=>{e.preventDefault();
 const f=id=>$('#pickup-'+id),val=id=>f(id).value.trim();
 const bad=['name','phone','type','date','address'].filter(id=>{
  const v=val(id);
  const no=!v||(id==='phone'&&!/^[6-9]\d{9}$/.test(v.replace(/[\s-]/g,'').replace(/^(\+91|0)/,'')))||(id==='date'&&v<f('date').min);
  f(id).classList.toggle('kk-bad',no);return no});
 if(bad.length){note.textContent='Please check the highlighted fields.';f(bad[0]).focus();return}
 note.textContent='';
 const msg=`Kleankart pickup enquiry\nName: ${val('name')}\nPhone: ${val('phone')}\nType: ${f('type').selectedOptions[0].text}\nDate: ${val('date')}\nAddress: ${val('address')}\nNote: ${val('notes')||'-'}`;
 const url=wa+'?text='+encodeURIComponent(msg);
 const w=window.open(url,'_blank');if(w)w.opener=null;else location.href=url});
})();
