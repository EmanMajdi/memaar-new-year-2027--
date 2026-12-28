const $=s=>document.querySelector(s);
function fit(){const s=Math.min(innerWidth/360,innerHeight/640);gsap.set('#stage',{scale:s});document.body.style.setProperty('--s',s)}
addEventListener('resize',fit);fit();
for(let i=0;i<22;i++){const d=document.createElement('i');d.style.cssText=`left:${Math.random()*360}px;top:${Math.random()*640}px;animation-delay:-${Math.random()*14}s`;$('#dust').append(d)}
const hide=()=>{$('#loader').style.opacity=0;$('#loader').style.pointerEvents='none'};
addEventListener('load',hide);setTimeout(hide,5000);

/* sound: generated in the browser, no audio files */
let ac,out,muted=false,music;
function note(f,t,len,vol){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
function paper(delay,len,vol){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);d.forEach((_,i)=>d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length));const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=2600;g.gain.value=vol;s.connect(f).connect(g).connect(out);s.start(ac.currentTime+delay)}
function audio(){const C=window.AudioContext||window.webkitAudioContext;if(ac||!C)return;ac=new C();out=ac.createGain();out.gain.value=muted?0:.8;out.connect(ac.destination);
 const chords=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];let n=0;
 const play=()=>{const c=chords[n++%4],t=ac.currentTime;note(c[0]/2,t,4,.05);c.forEach((f,i)=>note(f*2,t+i*.55,2.6,.045))};play();music=setInterval(play,3200)}
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'SOUND OFF':'SOUND ON';if(out)out.gain.value=muted?0:.8};

const env=['.back','.pocket','.flap'];
const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'},onComplete:()=>{hold=gsap.delayedCall(2.5,enter)}});
tl.to('#open',{autoAlpha:0,duration:.4})
 .to('.seal',{scale:.95,duration:.18,yoyo:true,repeat:1},0)
 .add(()=>paper(0,.9,.25),.5)
 .to('.left',{x:-12,scaleX:.94,skewY:2,duration:.6},.5)
 .to('.right',{x:12,scaleX:.94,skewY:-2,duration:.6},.5)
 .to('.left',{x:-430,y:90,rotation:-12,duration:1.5,ease:'power2.in'},1.1)
 .to('.right',{x:430,y:90,rotation:12,duration:1.5,ease:'power2.in'},1.1)
 .to('.top',{y:-650,rotation:-4,duration:1.5},1.2)
 .to('.bottom',{y:650,rotation:4,duration:1.5},1.2)
 .add(()=>paper(0,1.2,.35),2.5)
 .to(env,{y:105,duration:1},2.4)
 .to('.flap',{rotationX:180,duration:1.7,ease:'sine.inOut',onUpdate:()=>gsap.set('.flap',{zIndex:gsap.getProperty('.flap','rotationX')>90?1:4})},2.5)
 .to('.flap',{scaleX:1.025,duration:.85,ease:'sine.inOut',yoyo:true,repeat:1},2.5)
 .set('.card',{visibility:'visible',y:215},3.4)
 .add(()=>paper(0,1.8,.18),3.7)
 .to('.card',{y:-290,duration:2.4,ease:'sine.inOut'},3.6)
 .to(env,{y:420,duration:1.9,ease:'sine.inOut'},5.3)
 .set('.cardclip',{zIndex:8,clipPath:'none'},5.95)
 .to('.card',{y:-170,duration:1.8,ease:'sine.inOut'},5.7)
 .to('#env',{scale:1.05,duration:2.2,ease:'sine.inOut'},5.6);

function open(){if(tl.progress())return;$('#env').blur();audio();tl.timeScale(matchMedia('(prefers-reduced-motion: reduce)').matches?4:1).play()}
$('#env').onclick=$('#open').onclick=open;
$('#env').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
let hold,zoom;
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
history.scrollRestoration='manual';scrollTo(0,0);
if(window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
function enter(){
  const card=$('.card'),r=card.getBoundingClientRect(),fly=card.cloneNode(true),s0=r.width/290;
  fly.id='fly';fly.removeAttribute('style');document.body.append(fly);card.style.visibility='hidden';
  const fx=145,fy=385,S=Math.max(innerWidth/180,innerHeight/36),x0=r.left+fx*s0,y0=r.top+fy*s0,p={v:0};
  const draw=()=>{const s=s0*Math.pow(S/s0,p.v);gsap.set(fly,{force3D:false,transformOrigin:'0 0',scale:s,x:x0+(innerWidth/2-x0)*p.v-fx*s,y:y0+(innerHeight/2-y0)*p.v-fy*s})};
  draw();
  zoom=gsap.timeline()
    .to(p,{v:1,duration:calm?.3:3.6,ease:'power2.inOut',onUpdate:draw})
    .set('#intro',{display:'none'})
    .to(fly,{opacity:0,duration:.8})
    .add(()=>{fly.remove();root.classList.remove('locked');window.ScrollTrigger&&ScrollTrigger.refresh()})
    .from('.hero > *',{opacity:0,y:28,duration:1,stagger:.15,ease:'power2.out'},'-=.6');
}
if(window.ScrollTrigger&&!calm){
  document.querySelectorAll('section:not(.hero) > *, footer > *, .proj').forEach(el=>{
    if(el.classList.contains('gallery'))return;
    gsap.from(el,{autoAlpha:0,y:40,duration:1,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 88%'}})});
  document.querySelectorAll('.photo').forEach(el=>gsap.fromTo(el,{backgroundPositionY:'0%',clipPath:'inset(12% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 45%',scrub:true}}));
  gsap.to('.arch img',{y:70,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
}
$('#replay').onclick=()=>{
  hold&&hold.kill();zoom&&zoom.kill();scrollTo(0,0);root.classList.add('locked');
  gsap.set('#intro',{display:'block'});$('.card').style.visibility='';tl.pause(0);gsap.set('#open',{autoAlpha:1});
};

/* snowfall: opening screen only */
(()=>{
  const intro=$('#intro'),cv=document.createElement('canvas'),x=cv.getContext('2d');
  cv.id='snow';cv.setAttribute('aria-hidden','true');intro.prepend(cv);
  const still=matchMedia('(prefers-reduced-motion: reduce)'),rnd=(a,b)=>a+Math.random()*(b-a);
  const sprite=(core)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,'#fff');r.addColorStop(core,'#ffffffcc');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return c};
  const sharp=sprite(.55),soft=sprite(.12);
  //           per Mpx, radius, fall px/s, opacity, wind response
  const layers=[[190,[.6,1.3],[12,26],[.15,.4],.45,sharp],[75,[1.5,2.8],[30,55],[.35,.7],1,sharp],[16,[4,9],[55,92],[.14,.34],1.6,soft]];
  let W=0,H=0,flakes=[],raf=0,last=0,t=0;
  function make(l,anywhere){const [,r,v,a,w,img]=layers[l],glow=l>0&&Math.random()<.07;
    return{l,img,w,glow,r:rnd(...r),v:rnd(...v),a:rnd(...a),x:rnd(-40,W+40),y:anywhere?rnd(0,H):rnd(-60,-10),p:rnd(0,6.28),f:rnd(.3,1.1),s:rnd(5,18)}}
  function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
    const area=Math.min(W*H/1e6,2.2);flakes=layers.flatMap((c,l)=>Array.from({length:Math.round(c[0]*area)},()=>make(l,true)));draw(0)}
  function draw(dt){t+=dt;x.clearRect(0,0,W,H);
    const wind=14*Math.sin(t*.11)+9*Math.sin(t*.047+2)+5*Math.sin(t*.29+4);
    for(let i=0;i<flakes.length;i++){let f=flakes[i];
      f.y+=f.v*dt;f.x+=(wind*f.w+Math.sin(t*f.f+f.p)*f.s)*dt;
      if(f.y>H+20)f=flakes[i]=make(f.l,false);
      if(f.x>W+40)f.x=-40;else if(f.x<-40)f.x=W+40;
      if(f.glow){x.globalAlpha=.1+.06*Math.sin(t*1.4+f.p);x.drawImage(soft,f.x-f.r*5,f.y-f.r*5,f.r*10,f.r*10)}
      x.globalAlpha=f.a;x.drawImage(f.img,f.x-f.r,f.y-f.r,f.r*2,f.r*2)}}
  function loop(now){draw(Math.min((now-last)/1000,.05));last=now;raf=requestAnimationFrame(loop)}
  function sync(){cancelAnimationFrame(raf);raf=0;
    if(!document.hidden&&!still.matches&&intro.style.display!=='none'){last=performance.now();raf=requestAnimationFrame(loop)}}
  addEventListener('resize',size);document.addEventListener('visibilitychange',sync);still.addEventListener?.('change',sync);
  new MutationObserver(sync).observe(intro,{attributes:true,attributeFilter:['style']});
  size();sync();
})();
