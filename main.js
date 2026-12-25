// Patshi | one page, one thread
window.PATSHI=window.PATSHI||{packs:{},pack(name,list){this.packs[name]=list}};
(() => {
'use strict';
const $=q=>document.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width:760px)');
let bn=false;
const word=(en,bd)=>bn?bd:en;
const fmt=n=>bn?String(n).replace(/[0-9]/g,x=>'০১২৩৪৫৬৭৮৯'[x]):String(n);
const two=n=>fmt(String(n).padStart(2,'0'));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const icon=s=>'<svg class="icon '+s+'" aria-hidden="true"><use href="#ico-'+s+'"/></svg>';
const listeners=[];

// ---------------------------------------------------------------- language
const tr=$$('[data-b],[data-alt],[data-a]').map(el=>{
 const att=el.dataset.b?'textContent':el.dataset.alt?'alt':'aria-label';
 const orig=att==='textContent'?el.textContent:el.getAttribute(att);
 const translated=el.dataset.b||el.dataset.alt||el.dataset.a;
 return ()=>{if(att==='textContent')el.textContent=word(orig,translated);else el.setAttribute(att,word(orig,translated))}
});
function language(useBangla){
 bn=useBangla;document.documentElement.lang=bn?'bn':'en';
 document.title=word('The Era of Patshi','পাটশির নতুন যুগ');
 tr.forEach(update=>update());
 $('#en').setAttribute('aria-pressed',!bn);$('#bn').setAttribute('aria-pressed',bn);
 listeners.forEach(f=>f());toggleMenu(false);
 try{localStorage.setItem('patshi:language',bn?'bn':'en')}catch{}
}
$('#bn').onclick=()=>language(true);$('#en').onclick=()=>language(false);

// ---------------------------------------------------------------- navigation
const menu=$('button.menu'), navigation=$('#nav'), links=$$('#nav a');
function toggleMenu(on){navigation.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggleMenu(!navigation.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('open')){toggleMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!$('header').contains(e.target))toggleMenu(false)});
const chapters=links.map(a=>$(a.hash));
const hero=$('#hero'), films=$('#films');
const observer=(sel,fn,threshold=.1)=>{
 if(!('IntersectionObserver' in window)){$$(sel).forEach(el=>fn(el,true));return}
 const o=new IntersectionObserver(entries=>entries.forEach(e=>fn(e.target,e.isIntersecting&&e.intersectionRatio>=threshold,o)),{threshold:[0,threshold]});
 $$(sel).forEach(el=>o.observe(el));
};
if('IntersectionObserver' in window&&!prefersStill.matches){
 $$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.97)el.classList.add('waiting')});
 observer('.waiting',(el,shown,o)=>{if(shown){el.classList.remove('waiting');o.unobserve(el)}},.06)
}
// Links to the films land where the zip is already open.
function filmsTop(){const r=films.getBoundingClientRect();return scrollY+r.top+(prefersStill.matches?0:(films.offsetHeight-innerHeight)*.93)}
$$('a[href="#films"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();scrollTo({top:filmsTop(),behavior:prefersStill.matches?'auto':'smooth'});try{history.replaceState(null,'','#films')}catch{}}));

// ---------------------------------------------------------------- stitches
const stitch=(()=>{
 const data=window.PATSHI_STITCH, canvas=$('#stitch');
 if(!data||!canvas)return null;
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
 if(!gl){canvas.hidden=true;$('.stillhero').hidden=false;return null}
 const VS=`#version 300 es
 precision highp float;
 layout(location=0) in vec2 q;
 layout(location=1) in vec2 pA; layout(location=2) in vec2 sA; layout(location=3) in vec4 cA;
 layout(location=4) in vec2 pB; layout(location=5) in vec2 sB; layout(location=6) in vec4 cB;
 uniform vec2 res,cenA,cenB,mouse; uniform float szA,szB,t,intro,time,n,shadow,live,px;
 out vec2 v; out vec3 col; out float al,len;
 float h(float x){return fract(sin(x*91.3458)*47453.5453);}
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 vec2 alive(vec2 p,float form){            // each picture breathes in its own way
  if(form<.5){vec2 b=vec2(0.,-.36);vec2 d=p-b;float r=length(d);float th=atan(d.x,d.y);float k=smoothstep(.34,.62,r)*live;
   d=rot(-(.05*sin(time*.9+th*2.6)+.016*sin(time*2.3+th*7.))*k)*d;return b+d*(1.+.014*sin(time*.9+th*2.6)*k);}
  return p+vec2(.0032*sin(time*1.1+p.y*7.),.0042*sin(time*.9+p.x*6.))*live;}
 uniform float fA,fB,wA,wB;
 void main(){
  float id=float(gl_InstanceID),u=id/n,r1=h(id+1.),r2=h(id+7.),r3=h(id+13.);
  float k=clamp((t*1.62-u*.44-r1*.18),0.,1.);k=k*k*(3.-2.*k);
  vec2 A=cenA+alive(pA,fA)*szA,B=cenB+alive(pB,fB)*szB;
  float mid=sin(3.14159*k);
  vec2 d=B-A;float L=length(d)+1.;vec2 nrm=vec2(-d.y,d.x)/L;
  float wave=sin(k*5.+r2*2.4+u*9.);
  vec2 p=mix(A,B,k)+mid*(nrm*wave*szA*(.10+.16*r2)+vec2(0.,(r3-.5)*szA*.22));
  vec2 vel=d/L+mid*nrm*cos(k*5.+r2*2.4+u*9.)*.7;
  float a=mix(sA.x,sB.x,step(.5,k));float al2=atan(vel.y,vel.x);
  float turn=smoothstep(.08,.45,mid);
  a=a+turn*(mod(al2-a+1.5708,3.14159)-1.5708);
  float ln=mix(sA.y*szA,sB.y*szB,k);float w=mix(wA*szA,wB*szB,k);
  ln*=1.+mid*mid*(5.+7.*r2);w*=1.-.42*mid;
  // first sewing: every stitch arrives along one thread
  float e=clamp(intro*1.75-u*.62-r1*.13,0.,1.);e=1.-pow(1.-e,3.);
  float s=(1.-e);vec2 th=vec2(res.x*(1.15-.4*u),res.y*(.5+.32*sin(u*7.+time*.6)))+vec2(r2,r3)*30.;
  if(s>.001){vec2 dd=p-th;vec2 pp=mix(th,p,e)+vec2(-dd.y,dd.x)*.16*sin(3.14159*e);float aa=atan(dd.y,dd.x);float m=smoothstep(0.,.3,s);a=a+m*(mod(aa-a+1.5708,3.14159)-1.5708);p=pp;ln*=1.+5.*s*e;}
  // the cloth moves away from the pointer
  vec2 md=p-mouse;float mr=length(md)/(szA*.36);float f=exp(-mr*mr*2.6)*live;
  p+=normalize(md+.001)*f*szA*.055;a+=f*.75*(r1-.5);
  vec2 dir=vec2(cos(a),sin(a));
  vec2 o=q*vec2(ln+w,w);
  p+=dir*o.x+vec2(-dir.y,dir.x)*o.y;
  p+=shadow*vec2(1.6,-2.6)*px;
  gl_Position=vec4(p/res*2.-1.,0.,1.);
  v=q*vec2((ln+w)/w,1.);len=(ln)/w;
  vec3 c=mix(cA.rgb,cB.rgb,smoothstep(.25,.75,k));
  col=mix(c,vec3(.80,.58,.32),mid*mid*.42*step(.35,r3));
  al=mix(cA.a,cB.a,k)*smoothstep(0.,.12,e+.0);
 }`;
 const FS=`#version 300 es
 precision mediump float; in vec2 v; in vec3 col; in float al,len; uniform highp float shadow; out vec4 o;
 void main(){
  float d=length(vec2(max(abs(v.x)-len,0.),v.y));float m=1.-smoothstep(.72,1.,d);
  if(shadow>.5){float a=(1.-smoothstep(.35,1.,d))*.30*al;o=vec4(vec3(.16,.06,.03)*a,a);return;}
  float up=sqrt(max(0.,1.-v.y*v.y));
  float tw=.5+.5*sin(v.x*2.6+v.y*2.1);
  float end=smoothstep(len+1.,len-1.4,abs(v.x));
  vec3 c=col*(.60+.44*up+.07*tw)*(.80+.20*end)+vec3(1.,.93,.8)*pow(max(0.,1.-abs(v.y-.32)*1.9),4.)*.10;
  float a=m*al;o=vec4(c*a,a);
 }`;
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();
 try{gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog))}
 catch(err){console.warn(err);canvas.hidden=true;$('.stillhero').hidden=false;return null}
 gl.useProgram(prog);
 const U={};['res','cenA','cenB','mouse','szA','szB','t','intro','time','n','shadow','live','px','fA','fB','wA','wB'].forEach(k=>U[k]=gl.getUniformLocation(prog,k));
 const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const total=data.n;
 const forms=data.forms.map(b=>{
  const raw=Uint8Array.from(atob(b),c=>c.charCodeAt(0)),dv=new DataView(raw.buffer),f=new ArrayBuffer(total*20),fl=new Float32Array(f),by=new Uint8Array(f);
  for(let i=0;i<total;i++){const o=i*10;fl[i*5]=dv.getInt16(o,true)/20000;fl[i*5+1]=dv.getInt16(o+2,true)/20000;fl[i*5+2]=raw[o+4]/255*Math.PI;fl[i*5+3]=raw[o+5]/255*.05;
   by[i*20+16]=raw[o+6];by[i*20+17]=raw[o+7];by[i*20+18]=raw[o+8];by[i*20+19]=raw[o+9]}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);return buf
 });
 const bind=(buf,at)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  [[at,2,gl.FLOAT,false,0],[at+1,2,gl.FLOAT,false,8],[at+2,4,gl.UNSIGNED_BYTE,true,16]].forEach(([l,s,ty,nn,off])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,ty,nn,20*skip,off);gl.vertexAttribDivisor(l,1)})};
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 let W=0,H=0,dpr=1,seg=-1,begun=0,mx=-9999,my=-9999,tx=-9999,ty=-9999,visible=true,raf=0,slow=0,lastT=0,count=total,skip=1;
 function size(){
  dpr=Math.min(devicePixelRatio||1,small.matches?2:1.75)*(slow>40?.7:1);W=canvas.clientWidth;H=canvas.clientHeight;
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);gl.viewport(0,0,canvas.width,canvas.height)
 }
 const place=()=>small.matches?{x:.5,y:.30,s:Math.min(W*.47,H*.30)}:{x:.695,y:.5,s:Math.min(W*.27,H*.44)};
 function draw(now){
  raf=0;if(!visible)return;
  if(lastT){const dt=now-lastT;if(dt>34&&dt<400)slow++;else if(slow>0&&slow<40)slow-=.5;if(slow===40){skip=2;count=total>>1;seg=-1;size()}}
  lastT=now;
  if(!begun)begun=now;
  const p=progress*(forms.length-1), i=Math.min(forms.length-2,Math.floor(p)), f=p-i;
  if(i!==seg){seg=i;bind(forms[i],1);bind(forms[i+1],4)}
  const pl=place(),live=1;mx+=(tx-mx)*.12;my+=(ty-my)*.12;
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.res,canvas.width,canvas.height);
  const cx=pl.x*canvas.width,cy=pl.y*canvas.height,s=pl.s*dpr;
  gl.uniform2f(U.cenA,cx,cy);gl.uniform2f(U.cenB,cx,cy);gl.uniform1f(U.szA,s);gl.uniform1f(U.szB,s);
  // hold each picture, then unpick it
  gl.uniform1f(U.t,smooth((f-.34)/.6));
  gl.uniform1f(U.intro,prefersStill.matches?1:clamp((now-begun)/2900));
  gl.uniform1f(U.time,now/1000);gl.uniform1f(U.n,count);gl.uniform1f(U.live,prefersStill.matches?0:live);gl.uniform1f(U.px,dpr);
  gl.uniform2f(U.mouse,mx*dpr,canvas.height-my*dpr);gl.uniform1f(U.fA,i);gl.uniform1f(U.fB,i+1);gl.uniform1f(U.wA,data.w[i]*.5*(skip>1?1.7:1));gl.uniform1f(U.wB,data.w[i+1]*.5*(skip>1?1.7:1));
  gl.uniform1f(U.shadow,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
  gl.uniform1f(U.shadow,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
  if(!prefersStill.matches||now-begun<200)raf=requestAnimationFrame(draw)
 }
 let progress=0;
 const wake=()=>{if(!raf&&visible)raf=requestAnimationFrame(draw)};
 new ResizeObserver(()=>{size();wake()}).observe(canvas);size();
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(mx<-999){mx=tx;my=ty}});
 hero.addEventListener('pointerleave',()=>{tx=ty=-9999});
 canvas.addEventListener('touchmove',e=>{const r=canvas.getBoundingClientRect(),q=e.touches[0];tx=q.clientX-r.left;ty=q.clientY-r.top;if(mx<-999){mx=tx;my=ty}},{passive:true});
 canvas.addEventListener('touchend',()=>{tx=ty=-9999},{passive:true});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;canvas.hidden=true;$('.stillhero').hidden=false});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;lastT=0;wake()}).observe(canvas);
 wake();
 return {set(p){progress=p;wake()}}
})();
const scenes=$$('.scene'), marksDots=$$('.needle i');let sceneNow=-1;
function heroScroll(){
 const room=hero.offsetHeight-innerHeight, p=room>10?clamp((scrollY-hero.offsetTop)/room):0;
 stitch?.set(p);
 const at=Math.min(3,Math.floor(p*3+.36));
 const night=smooth(1-Math.abs(p*3-2.02)/.62)*1.0;
 hero.style.setProperty('--night',Math.min(1,night*1.6).toFixed(3));hero.classList.toggle('night',night>.4);
 if(at!==sceneNow){sceneNow=at;scenes.forEach((s,i)=>{s.classList.toggle('on',i===at);s.classList.toggle('past',i<at)});marksDots.forEach((d,i)=>d.classList.toggle('on',i===at))}
}

// ---------------------------------------------------------------- drawing to product
(()=>{
 const draft=$('#draft');if(!draft)return;
 let w=100,to=100,held=false,raf=0;
 const run=()=>{raf=0;w+=(to-w)*.09;draft.style.setProperty('--w',w.toFixed(2)+'%');if(Math.abs(to-w)>.05)raf=requestAnimationFrame(run)};
 const go=v=>{to=clamp(v,0,100);if(prefersStill.matches){w=to;draft.style.setProperty('--w',w+'%');return}if(!raf)raf=requestAnimationFrame(run)};
 draft.style.setProperty('--w','100%');
 observer('#draft',(el,shown,o)=>{if(!shown)return;o?.unobserve(el);el.classList.add('drawn');setTimeout(()=>{if(!held)go(47)},prefersStill.matches?0:2300)},.35);
 draft.addEventListener('pointermove',e=>{if(!draft.classList.contains('drawn'))return;held=true;const r=draft.getBoundingClientRect();go((e.clientX-r.left)/r.width*100)});
})();

// ---------------------------------------------------------------- the zip
const zip=(()=>{
 const canvas=$('#zip');if(!canvas||prefersStill.matches)return null;
 const c=canvas.getContext('2d'), tile=new Image();let pat=null,W=0,H=0,dpr=1,p=0,swing=0,vel=0,lastX=0,raf=0,on=false;
 tile.onload=()=>{pat=c.createPattern(tile,'repeat');pat.setTransform?.(new DOMMatrix().scale(.52));draw()};tile.src='assets/tex/canvas.webp';
 const crest=new Image();crest.onload=()=>draw();crest.src='assets/peacock-gold.svg';
 function size(){dpr=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;draw()}
 function gape(x,sx,open){const d=sx-x;if(d<=0)return 0;const u=d/Math.max(W*.62,H*.95);return H*.62*Math.pow(u,1.7)*open.a+H*.85*open.b*smooth(d/(W*.3))}
 function edge(sx,open,s){const pts=[];const n=Math.ceil(W/9);for(let i=0;i<=n;i++){const x=i/n*W;pts.push([x,H/2+s*gape(x,sx,open)])}return pts}
 function half(sx,open,s){
  const pts=edge(sx,open,s);
  c.save();c.beginPath();c.moveTo(0,s<0?-20:H+20);pts.forEach(([x,y])=>c.lineTo(x,y));c.lineTo(W,s<0?-20:H+20);c.closePath();
  c.shadowColor='rgba(40,16,10,.42)';c.shadowBlur=34;c.shadowOffsetY=8;c.fillStyle='#79232C';c.fill();c.shadowColor='transparent';c.clip();
  if(pat){c.fillStyle=pat;c.fillRect(0,0,W,H)}
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,240,214,.16)');g.addColorStop(.5,'rgba(255,240,214,0)');g.addColorStop(1,'rgba(38,6,8,.34)');c.fillStyle=g;c.fillRect(0,0,W,H);
  const along=(off,fn)=>{c.beginPath();pts.forEach(([x,y],i)=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(i-1,0)],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1;const X=x-s*dy/l*off*-1,Y=y+s*dx/l*off;i?c.lineTo(X,Y):c.moveTo(X,Y)});fn()};
  // rolled edge of the cloth, its shade and two rows of thread
  along(30,()=>{c.lineWidth=60;c.strokeStyle='rgba(40,8,10,.22)';c.stroke()});
  along(17,()=>{c.lineWidth=34;c.strokeStyle='#8c2d34';c.stroke()});
  along(35,()=>{c.lineWidth=2;c.strokeStyle='rgba(34,6,8,.55)';c.stroke()});
  along(33,()=>{c.lineWidth=2;c.strokeStyle='rgba(255,214,190,.20)';c.stroke()});
  c.lineCap='round';for(const o of [47,58]){along(o,()=>{c.setLineDash([13,9]);c.lineWidth=3;c.strokeStyle='rgba(38,8,8,.45)';c.save();c.translate(0,2);c.stroke();c.restore();c.strokeStyle='#f2dcb4';c.lineWidth=2.4;c.stroke();c.setLineDash([])})}
  c.restore();
  // teeth
  const step=small.matches?10:13,tw=step*.62,th=small.matches?13:17;let acc=0;
  for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],l=Math.hypot(x1-x0,y1-y0);let q=acc;while(q<l){const k=q/l,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,a=Math.atan2(y1-y0,x1-x0);
    c.save();c.translate(x+(s>0?step/2:0),y);c.rotate(a);c.fillStyle='#4a1218';c.fillRect(-tw/2,s>0?-th*.36:-th*.64,tw,th);c.fillStyle='#b5545a';c.fillRect(-tw/2+1,(s>0?-th*.36:-th*.64)+1,tw-2,th*.5);c.fillStyle='rgba(255,222,210,.5)';c.fillRect(-tw/2+1,(s>0?-th*.36:-th*.64)+1,tw-2,1.6);c.restore();q+=step}acc=q-l}
 }
 function gold(x0,y0,x1,y1){const g=c.createLinearGradient(x0,y0,x1,y1);[[0,'#f3d894'],[.28,'#c79a45'],[.55,'#8d6728'],[.8,'#d9b260'],[1,'#7c5a22']].forEach(([o,k])=>g.addColorStop(o,k));return g}
 function slider(x){
  const k=small.matches?.72:1;c.save();c.translate(x,H/2);c.scale(k,k);c.shadowColor='rgba(20,8,4,.5)';c.shadowBlur=18;c.shadowOffsetY=9;
  c.fillStyle=gold(0,-34,0,34);c.beginPath();c.moveTo(-34,-26);c.quadraticCurveTo(-38,0,-34,26);c.lineTo(18,36);c.quadraticCurveTo(34,34,36,16);c.lineTo(36,-16);c.quadraticCurveTo(34,-34,18,-36);c.closePath();c.fill();
  c.shadowColor='transparent';c.strokeStyle='rgba(255,240,200,.65)';c.lineWidth=1.5;c.stroke();
  c.fillStyle='rgba(74,48,14,.42)';c.fillRect(-16,-6,30,12);
  c.save();c.translate(2,0);c.rotate(swing);
  c.lineWidth=8;c.strokeStyle=gold(0,-14,0,14);c.shadowColor='rgba(20,8,4,.45)';c.shadowBlur=12;c.shadowOffsetY=8;
  c.beginPath();c.ellipse(24,0,26,13,0,0,7);c.stroke();
  c.fillStyle=gold(0,-26,0,26);c.beginPath();c.moveTo(50,-12);c.bezierCurveTo(70,-20,96,-30,150,-29);c.bezierCurveTo(182,-27,190,-14,190,0);c.bezierCurveTo(190,14,182,27,150,29);c.bezierCurveTo(96,30,70,20,50,12);c.closePath();c.fill();
  c.shadowColor='transparent';c.lineWidth=1.5;c.strokeStyle='rgba(255,242,206,.75)';c.stroke();
  if(crest.complete&&crest.naturalWidth){c.save();c.translate(150,0);c.rotate(-Math.PI/2);c.globalAlpha=.8;c.drawImage(crest,-25,-19,50,36.5);c.restore()}
  c.restore();c.restore()
 }
 function draw(){
  if(!W)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  if(p>=.999)return;
  const a=clamp(p/.60),b=smooth((p-.50)/.50),sx=mix(-W*.02+40,W+240,a*a*(3-2*a)*.55+a*.45),open={a:mix(.30,1,smooth(p/.6)),b};
  half(sx,open,-1);half(sx,open,1);if(sx<W+230)slider(sx);
  vel=sx-lastX;lastX=sx
 }
 function tick(){raf=0;swing+=(clamp(-vel*.02,-.5,.5)*0+(1.05-clamp(Math.abs(vel)*.09,0,1.05))-swing)*.09;const o=vel;vel*=.86;draw();vel=o*.86;if(on&&p<.62)raf=requestAnimationFrame(tick)}
 swing=1.05;
 new ResizeObserver(size).observe(canvas);
 new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)raf=requestAnimationFrame(tick)}).observe(canvas);
 return {set(v){if(v!==p){p=v;if(!raf&&on)raf=requestAnimationFrame(tick);if(p>=.6)draw()}}}
})();
const reels=$$('.film');
const watch=new Set();
function wakeFilm(v){if(!v.dataset.ready){v.dataset.ready=1;$$('source',v).forEach(s=>{s.src=s.dataset.src});v.load()}}
function playFilms(on){reels.forEach(f=>{const v=f.querySelector('video');if(on){wakeFilm(v);if(!prefersStill.matches)v.play?.().catch(()=>{})}else v.pause()})}
let filmsOn=false;
function filmScroll(){
 const r=films.getBoundingClientRect(), room=films.offsetHeight-innerHeight, p=room>10?clamp(-r.top/room):1;
 zip?.set(clamp(p/.70));films.classList.toggle('running',p>.02);
 const f=prefersStill.matches?0:1-smooth((p-.30)/.44);
 films.style.setProperty('--fan',f.toFixed(3));
 const on=r.top<innerHeight*1.2&&r.bottom>0;if(on!==filmsOn){filmsOn=on;playFilms(on)}
}
const cinema=$('#cinema'), screen_=cinema.querySelector('video');
reels.forEach(f=>f.querySelector('.pane').onclick=()=>{const v=f.querySelector('video');wakeFilm(v);screen_.src=v.currentSrc||v.querySelector('source:last-child').dataset.src;screen_.poster=v.poster;cinema.showModal();screen_.play?.().catch(()=>{})});
cinema.addEventListener('close',()=>{screen_.pause();screen_.removeAttribute('src');screen_.load()});

// ---------------------------------------------------------------- one scroll loop
let frame=false;
function sync(){
 frame=false;heroScroll();filmScroll();
 let active=-1;chapters.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.42)active=i});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)active=chapters.length-1;
 links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 $('header').style.setProperty('--read',(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(2)+'%')
}
addEventListener('scroll',()=>{if(!frame){frame=true;requestAnimationFrame(sync)}},{passive:true});
addEventListener('resize',sync);sync();

// ---------------------------------------------------------------- collection
const CLIPS={
 dhaal:{open:'dhaal_open',layers:'dhaal_layers',spin:'dhaal_spin',film:'dhaal'},
 shapla:{open:'shapla_open',layers:'shapla_layers',spin:'shapla_spin',film:'shapla'},
 runner:{open:'run*_unroll',close:'run*_close',film:'table'},
 placemat:{open:'mat*_use',layers:'mat*_layers',film:'table'}
};
const TINT={god:['#AE543C','#efcfbc'],bal:['#9b7a4e','#e7d9bf']};
// where each part sits on the opened-out picture: x%, y%, line length, side, words
const CALL={
 dhaal:[[53.5,17,26,1,'Clip-on handle','খুলে রাখা যায় এমন হাতল'],[70.2,30,22,1,'Guarded zip','আড়াল দেওয়া চেইন'],[80.8,58,14,1,'Open pocket','খোলা পকেট'],[80.8,81.5,14,1,'Woven label','বোনা লেবেল'],[18.6,52,10,-1,'Cotton canvas','সুতির ক্যানভাস'],[21.6,64,26,-1,'4 mm padding','৪ মিমি প্যাড'],[24.5,76,42,-1,'Smooth lining','মসৃণ আস্তরণ']],
 shapla:[[82.6,22,14,1,'Embroidered lid','এমব্রয়ডারি করা ঢাকনা'],[79.6,42,30,1,'One soft tray','একটি নরম ট্রে'],[81.6,53,18,1,'Oxblood trim','অক্সব্লাড পাড়'],[80.2,65,26,1,'Rigid board','শক্ত বোর্ড'],[80.4,79,26,1,'Woven jute','বোনা পাট'],[21,49,12,-1,'Soft lining','নরম আস্তরণ']],
 placemat:[[80.5,43,14,1,'Printed face','ছাপা সামনের দিক'],[80.5,54,14,1,'Cotton tape','সুতির পাড়'],[79.5,64,20,1,'Cotton back','সুতির পেছন']]
};
const loading={};
function load(name){ // one small script per sequence, so the page also works when opened from a folder
 if(!loading[name])loading[name]=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src='assets/frames/'+name+'.js';s.async=true;s.onerror=()=>{delete loading[name];no(new Error(name))};
  s.onload=()=>{const list=PATSHI.packs[name];delete PATSHI.packs[name];if(!list)return no(new Error(name));
   Promise.all(list.map(b=>{const im=new Image();im.src='data:image/webp;base64,'+b;return (im.decode?im.decode():new Promise(r=>im.onload=r)).then(()=>im,()=>im)})).then(ok)};
  document.head.append(s)});
 return loading[name]
}
$$('.piece').forEach(el=>{
 const key=el.dataset.piece, stage=el.querySelector('.stage'), view=el.querySelector('.view'), c=view.getContext('2d'), bar=el.querySelector('.zipbar'), range=bar.querySelector('input'), sizer=el.querySelector('.sizer'), reel=el.querySelector('.reel'), calls=el.querySelector('.callouts');
 let mode='open',design='god',frames=null,at=0,raf=0,seen=false,token=0,spinV=0,near=false;
 const name=m=>CLIPS[key][m].replace('*',design);
 const names=()=>({open:{dhaal:word('Drag to open the zip','টেনে চেইন খুলুন'),shapla:word('Drag to lift the lid','টেনে ঢাকনা তুলুন'),runner:word('Drag to unroll the runner','টেনে রানার বিছান'),placemat:word('Drag to set the place','টেনে জায়গা সাজান')}[key],layers:word('Drag to separate the layers','টেনে স্তরগুলো আলাদা করুন'),spin:word('Drag to turn it around','টেনে ঘুরিয়ে দেখুন'),close:word('Drag to come closer','টেনে কাছে আসুন')});
 function paint(){
  if(!frames?.length)return;const n=frames.length;
  const x=mode==='spin'?((at%1)+1)%1*n:clamp(at)*(n-1), i=Math.floor(x)%n, f=x-Math.floor(x), j=mode==='spin'?(i+1)%n:Math.min(n-1,i+1);
  c.globalAlpha=1;c.clearRect(0,0,view.width,view.height);
  const r=Math.round(x)%n;c.drawImage(frames[r],0,0,view.width,view.height);
  stage.classList.toggle('apart',mode==='layers'&&at>.93);
  if(document.activeElement!==range||!range.matches(':active'))range.value=Math.round((mode==='spin'?((at%1)+1)%1:clamp(at))*1000)
 }
 function glide(to,ms){cancelAnimationFrame(raf);const from=at,t0=performance.now();if(prefersStill.matches){at=to;paint();return}
  const step=now=>{const k=clamp((now-t0)/ms);at=mix(from,to,k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);paint();if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
 async function show(m,auto=true){
  mode=m;stage.dataset.mode=m;const my=++token;cancelAnimationFrame(raf);stage.classList.remove('apart');
  $$('[data-tab]',el).forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===m));
  sizer.hidden=m!=='size';reel.hidden=m!=='film';bar.hidden=m==='size'||m==='film';
  const v=reel.querySelector('video');if(m!=='film')v?.pause();
  if(m==='size'){measure();return}
  if(m==='film'){let vid=v;if(!vid){vid=document.createElement('video');vid.muted=vid.loop=vid.playsInline=true;vid.setAttribute('playsinline','');vid.poster='assets/film/'+CLIPS[key].film+'.jpg';['people-',''].forEach(p=>{const s=document.createElement('source');s.src='assets/film/'+p+CLIPS[key].film+'.mp4';s.type='video/mp4';vid.append(s)});reel.append(vid)}if(prefersStill.matches)vid.controls=true;else vid.play().catch(()=>{vid.controls=true});return}
  range.setAttribute('aria-label',names()[m]);view.setAttribute('aria-label',names()[m]);
  try{const got=await load(name(m));if(my!==token)return;frames=got}catch{return}
  stage.classList.add('live');at=0;paint();
  if(m==='layers')callouts();
  if(auto){if(m==='spin')glide(1,4200);else glide(1,{open:3400,layers:2000,close:2200}[m]||2600)}
 }
 function callouts(){
  const list=(CALL[key]||[]);calls.innerHTML='';list.forEach(([x,y,l,side,en,bd],i)=>{const li=document.createElement('li');li.className=side<0?'left':'';li.style.cssText=`--x:${x}%;--y:${y}%;--l:${l}px;--n:${i}`;const s=document.createElement('span');s.textContent=word(en,bd);li.append(s);calls.append(li)})
 }
 range.addEventListener('input',()=>{cancelAnimationFrame(raf);at=range.value/1000;paint()});
 // drag across the product itself
 let drag=null;
 view.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;drag={x:e.clientX,at};cancelAnimationFrame(raf);if(e.pointerType==='mouse')view.setPointerCapture(e.pointerId)});
 view.addEventListener('pointermove',e=>{if(!drag)return;at=drag.at+(e.clientX-drag.x)/view.clientWidth*(mode==='spin'?-1:1);if(mode!=='spin')at=clamp(at);paint()});
 ['pointerup','pointercancel','lostpointercapture'].forEach(k=>view.addEventListener(k,()=>drag=null));
 view.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();cancelAnimationFrame(raf);at+=d/(mode==='spin'?36:22);if(mode!=='spin')at=clamp(at);paint()});
 $$('[data-tab]',el).forEach(b=>b.onclick=()=>{show(b.dataset.tab);b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
 $$('[data-design]',el).forEach(b=>b.onclick=()=>{design=b.dataset.design;$$('[data-design]',el).forEach(q=>q.setAttribute('aria-pressed',q===b));tint();show(mode)});
 const tint=()=>{el.style.setProperty('--tint',TINT[design][0]);el.style.setProperty('--petal',TINT[design][1])};if(el.querySelector('.designs'))tint();

 // ---- true-scale comparison, all numbers in millimetres
 let pick=1;
 const OPT={
  dhaal:[['13″ laptop','১৩ ইঞ্চি ল্যাপটপ',304,215],['14″ laptop','১৪ ইঞ্চি ল্যাপটপ',320,226],['15.6″ laptop','১৫.৬ ইঞ্চি ল্যাপটপ',360,240],['11″ tablet','১১ ইঞ্চি ট্যাবলেট',248,179],['A4 papers','এ৪ কাগজ',297,210]],
  shapla:[['Bank card','ব্যাংক কার্ড',86,54],['Phone','ফোন',160,76],['A5 notebook','এ৫ খাতা',210,148]],
  runner:[['120 cm table','১২০ সেমি টেবিল',1200,75],['150 cm table','১৫০ সেমি টেবিল',1500,85],['180 cm table','১৮০ সেমি টেবিল',1800,90],['210 cm table','২১০ সেমি টেবিল',2100,95]],
  placemat:[['20 cm plate','২০ সেমি প্লেট',200],['25 cm plate','২৫ সেমি প্লেট',250],['28 cm plate','২৮ সেমি প্লেট',280],['32 cm plate','৩২ সেমি প্লেট',320]]
 };
 const cm=v=>fmt((v/10).toFixed(1).replace('.0',''))+word(' cm',' সেমি');
 function measure(){
  const o=OPT[key][pick], tint=getComputedStyle(el).getPropertyValue('--tint').trim();let svg='',say='';
  const dim=(x1,y1,x2,y2,t,dx,dy,anchor='middle')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#702822" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="${(x1+x2)/2+dx}" y="${(y1+y2)/2+dy}" text-anchor="${anchor}">${t}</text>`;
  if(key==='dhaal'){
   const [,,w,h]=o,fits=w<=340&&h<=250;
   svg=`<svg viewBox="-60 -48 510 390" aria-hidden="true"><rect x="-11" y="-9" width="362" height="268" rx="24" fill="${tint}"/><rect width="340" height="250" rx="17" fill="#f7ecd8"/><rect class="item" x="${(340-w)/2}" y="${250-h}" width="${w}" height="${h}" rx="${pick===4?1:9}" fill="${pick===4?'#fffdf7':'#74777c'}" fill-opacity="${fits?.92:.55}" stroke="${fits?'#321e19':'#a3261b'}" stroke-width="${fits?1:3}" ${fits?'':'stroke-dasharray="9 6"'}/>${dim(0,278,340,278,cm(340),0,22)}${dim(370,0,370,250,cm(250),10,5,'start')}</svg>`;
   say=fits?word(`Fits, with ${cm(340-w)} spare across and ${cm(250-h)} in height. Typical size, so please measure yours.`,`ধরবে। পাশে ${cm(340-w)} আর উচ্চতায় ${cm(250-h)} ফাঁকা থাকে। এটি প্রচলিত মাপ, নিজেরটি মেপে নিন।`):word('Too wide for Dhaal. It is made for laptops up to 34 × 25 cm.','ঢালের জন্য চওড়া। ৩৪ × ২৫ সেমি পর্যন্ত ল্যাপটপের জন্য এটি তৈরি।')
  }else if(key==='shapla'){
   const [,,w,h]=o,g=26;
   svg=`<svg viewBox="-20 -34 ${470} 250" aria-hidden="true"><image href="assets/stills/shapla-top.webp" width="180" height="130" preserveAspectRatio="none"/><rect class="item" x="${180+g}" y="${130-h>0?130-h:0}" width="${w}" height="${h}" rx="${pick===2?3:pick?14:6}" fill="#fffaf0" stroke="#702822" stroke-width="1.6"/>${dim(0,150+(h>130?20:0),180,150+(h>130?20:0),cm(180),0,20)}<text x="${180+g+w/2}" y="${(130-h>0?130-h:0)+h/2+5}" text-anchor="middle">${word(o[0],o[1])}</text></svg>`;
   say=word('18 × 13 cm from above and 7 cm tall when closed.','ওপর থেকে ১৮ × ১৩ সেমি, বন্ধ অবস্থায় উচ্চতা ৭ সেমি।')
  }else if(key==='runner'){
   const L=o[2],D=850,x0=(2300-L)/2,rx=(2300-1830)/2,fr=45,flat=design==='god',hang=(1830-L)/2;
   svg=`<svg viewBox="0 -120 2300 1220" aria-hidden="true"><rect class="item" x="${x0}" y="40" width="${L}" height="${D}" rx="40" fill="#4a2b1b"/><g><rect x="${rx-fr}" y="${40+D/2-150}" width="${1830+2*fr}" height="300" fill="${flat?'#AE543C':'#C3A57F'}" opacity=".55"/><rect x="${rx}" y="${40+D/2-150}" width="1830" height="300" fill="${flat?'#AE543C':'#C3A57F'}"/>${flat?[35,54,1830-45,1830-57].map((q,i)=>`<rect x="${rx+q}" y="${40+D/2-150}" width="${i%2?3:10}" height="300" fill="#F8E9D3"/>`).join(''):`<rect x="${rx}" y="${40+D/2-52}" width="1830" height="104" fill="#F8EED9"/>`}</g>
   <path d="M${x0} 960H${x0+L}" stroke="#702822" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="1150" y="1050" text-anchor="middle" style="font-size:${small.matches?92:66}px">${cm(L)}</text></svg>`;
   say=hang>=0?word(`The cloth hangs about ${cm(hang)} over each end, plus the fringe.`,`দুই প্রান্তে প্রায় ${cm(hang)} করে ঝুলে থাকবে, সঙ্গে ঝালর।`):word(`The cloth stops about ${cm(-hang)} short of each end and lies flat.`,`দুই প্রান্তের প্রায় ${cm(-hang)} আগে শেষ হবে, পুরোটা টেবিলেই থাকবে।`)
  }else{
   const d=o[2],god=design==='god',b=(360-d)/2;
   svg=`<svg viewBox="-60 -14 480 430" aria-hidden="true"><circle cx="180" cy="180" r="180" fill="${god?'#AE543C':'#C3A57F'}"/>${god?'<circle cx="180" cy="180" r="154" fill="none" stroke="#F8E9D3" stroke-width="10"/><circle cx="180" cy="180" r="168.500" fill="none" stroke="#F8E9D3" stroke-width="3"/>':'<circle cx="180" cy="180" r="103" fill="#F8EED9"/><circle cx="180" cy="180" r="114" fill="none" stroke="#F8EED9" stroke-width="4"/>'}<circle class="item" cx="180" cy="180" r="${d/2}" fill="#fffdf8" fill-opacity=".95" stroke="#cdbfa9" stroke-width="2"/><circle class="item" cx="180" cy="180" r="${d/2*.66}" fill="none" stroke="#dccfb9" stroke-width="2"/>${dim(0,382,360,382,cm(360),0,22)}</svg>`;
   say=word(`Leaves a ${cm(b)} border of cloth around the plate.`,`প্লেটের চারপাশে ${cm(b)} কাপড় দেখা যাবে।`)
  }
  sizer.innerHTML=svg+`<div class="bottom"><output>${say}</output><div class="choices" role="group">${OPT[key].map((q,i)=>`<button type="button" aria-pressed="${i===pick}">${word(q[0],q[1])}</button>`).join('')}</div></div>`;
  $$('.choices button',sizer).forEach((b,i)=>b.onclick=()=>{pick=i;measure();$$('.choices button',sizer)[i].focus({preventScroll:true})})
 }
 listeners.push(()=>{if(mode==='size')measure();if(mode==='layers')callouts();const n=names()[mode];if(n){range.setAttribute('aria-label',n);view.setAttribute('aria-label',n)}});
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting&&!near){near=true;load(name('open')).catch(()=>{});o.disconnect()}},{rootMargin:'900px 0px'}).observe(stage);
 new IntersectionObserver(([e])=>{if(e.isIntersecting&&e.intersectionRatio>=.45&&!seen){seen=true;show('open')}if(!e.isIntersecting)reel.querySelector('video')?.pause();else if(mode==='film')reel.querySelector('video')?.play().catch(()=>{})},{threshold:[0,.45]}).observe(stage);
});

// ---------------------------------------------------------------- purpose: loose threads that follow the pointer
(()=>{
 const canvas=$('#threads');if(!canvas)return;const c=canvas.getContext('2d');let W,H,d,raf=0,on=false,px=.7,py=.5,tx=.7,ty=.5;
 const size=()=>{d=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*d;canvas.height=H*d;draw(performance.now())};
 const cols=['#702822','#c79a56','#AE543C','#b68a59','#C3A57F'];
 function draw(now){
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);px+=(tx-px)*.05;py+=(ty-py)*.05;const n=small.matches?34:58,T=now/1000,m=small.matches;
  for(let i=0;i<n;i++){const u=i/(n-1),knot=[W*(m?.5:px*.25+.60),H*(m?.80:py*.35+.32)];
   c.beginPath();c.lineWidth=i%9===4?2.1:1;c.globalAlpha=i%9===4?.95:.42;c.strokeStyle=cols[i%9===4?(i/9|0)%3:3+i%2];
   const y0=H*(m?.66+.32*u:1.06-.17*u)+Math.sin(T*.7+u*5)*9,y1=H*(m?.98-.36*u:.02+.92*u)+Math.cos(T*.6+u*4)*13;
   c.moveTo(-10,y0);c.bezierCurveTo(W*(m?.28:.44),y0+14*Math.sin(T*.5+u*6),knot[0]-W*(m?.16:.12),knot[1]+(u-.5)*H*.10,knot[0],knot[1]+(u-.5)*34);
   c.bezierCurveTo(knot[0]+W*.13,knot[1]-(u-.5)*H*.10,W*.86,y1,W+10,y1);c.stroke()}
  c.globalAlpha=1
 }
 const loop=now=>{raf=0;draw(now);if(on&&!prefersStill.matches)raf=requestAnimationFrame(loop)};
 $('#purpose').addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height});
 new ResizeObserver(size).observe(canvas);new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)raf=requestAnimationFrame(loop)}).observe(canvas)
})();

// ---------------------------------------------------------------- identity
const variants=[["Primary","মূল লোগো","The full Patshi name in our signature red.","পাটশির নিজস্ব গাঢ় লাল রঙে পুরো নাম।","assets/primary.svg"],["Secondary","বিকল্প লোগো","The same wordmark in ivory on deep red.","গাঢ় লাল পটভূমিতে হালকা ক্রিম রঙে একই নাম।","assets/secondary.svg"],["Submark","সংক্ষিপ্ত প্রতীক","The peacock with seven open feathers, and our name beneath it.","সাত পালক মেলা ময়ূর, নিচে আমাদের নাম।","assets/submark.svg"],["Favicon","ফ্যাভিকন","The peacock on its own, for browser tabs and small places.","শুধু ময়ূরটি, ব্রাউজারের ট্যাব আর ছোট জায়গার জন্য।","assets/peacock.svg"]];
const marks=$('.marks'), markbox=$('#markbox');
function trace(manual=false){marks.classList.remove('draw','manual');void marks.offsetWidth;marks.classList.add('draw');if(manual)marks.classList.add('manual')}
observer('.marks',(el,visible,o)=>{if(visible){trace();o?.unobserve(el)}},.27);
$('#replay').onclick=()=>{marks.scrollIntoView({block:'nearest'});trace(true)};
$$('.mark').forEach((e,i)=>e.onclick=()=>{const v=variants[i];$('#logoName').textContent=word(v[0],v[1]);$('#logoDesc').textContent=word(v[2],v[3]);$('.logoDisplay img').src=v[4];$('.logoDisplay').classList.toggle('red',i===1);markbox.showModal()});
for(const d of [markbox,cinema]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})
}

// The family is the peacock: every person is one feather, sewn first and then real.
const kin=(()=>{
 const sec=$('#family'),nest=$('.nest'),plume=$('.plume'),g=plume.getContext('2d'),birdie=$('.birdie');
 const list=$$('.feather5'),plates=$$('.plate'),roster=$('.roster'),bar=$('.kinNav'),status=$('#kinStatus'),N=5;
 const CROP=[[.27,.20,.42],[.10,0,.86],[.385,.085,.25],[.205,.137,.50],[.13,0,.64]],FACEY=[.40,.29,.33,.36,.39],KEYS=['zawad','taha','tafsir','srabon','soaib'],RATIO=.66;
 const still=prefersStill.matches;if(still)sec.classList.add('still');
 // the outline of a feather in the logo, in a box of 1 by 1
 const E=[[0,.36,0,.1584,.2,0,.5,0],[0,0,.8,0,1,.1584,1,.36],[0,0,1,.6928,.76,1,.5,1],[0,0,.24,1,0,.6928,0,.36]];
 const egg=(e,w,h)=>{const x=v=>((.5+(v-.5)*e)*w).toFixed(2),y=v=>((.455+(v-.455)*e)*h).toFixed(2);return 'M'+x(0)+' '+y(.36)+E.map(q=>'C'+x(q[q.length-6])+' '+y(q[q.length-5])+' '+x(q[q.length-4])+' '+y(q[q.length-3])+' '+x(q[q.length-2])+' '+y(q[q.length-1])).join('')+'Z'};
 let W=0,H=0,tall=false,px=0,py=0,fh=0,fw=0,open=0,openTo=0,f=0,w=-1,front=-1,raf=0,near=false,visible=false,t=0,dpr=1,manual=0,born=0,last=0,geo=null;
 const P=list.map((el,i)=>({el,eye:el.querySelector('.eyelet'),face:el.querySelector('.face'),img:el.querySelector('img'),cv:el.querySelector('canvas'),rim:el.querySelectorAll('.rim path'),want:'thread',have:'',i:0,data:null,n:0,pic:null,flip:false,e:.3}));
 P.forEach((p,i)=>{const [l,tp,s]=CROP[i];p.c=p.cv.getContext('2d');p.img.style.width=100/s+'%';p.img.style.left=-l/s*100+'%';
  const place=()=>{const r=p.img.naturalHeight/p.img.naturalWidth||1;p.img.style.top=-tp*r/s*RATIO*100+'%'};p.img.complete?place():0;p.img.addEventListener('load',place)});
 // ---- thread
 function unpack(){if(!PATSHI.threads)return;P.forEach((p,i)=>{if(p.data)return;const s=atob(PATSHI.threads[KEYS[i]]),a=new Uint8Array(s.length);for(let k=0;k<s.length;k++)a[k]=s.charCodeAt(k);p.data=new DataView(a.buffer);p.n=a.length/10});wake()}
 function fetchThreads(){if(near)return;near=true;P.forEach(p=>{p.img.loading='eager'});const s=document.createElement('script');s.src='assets/family/threads.js';s.onload=unpack;s.onerror=()=>P.forEach(p=>p.face.classList.remove('raw'));document.head.append(s)}
 function restart(p,kind){p.have=kind;p.i=0;p.began=performance.now();p.cv.style.opacity=1}
 function photo(p,i){const c=document.createElement('canvas');c.width=p.cv.width;c.height=p.cv.height;const im=p.img,[l,tp,s]=CROP[i],nw=im.naturalWidth,nh=im.naturalHeight;if(!nw)return null;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,l*nw,tp*nh,s*nw,Math.min(nh-tp*nh,s*nw/RATIO),0,0,c.width,c.width/RATIO*Math.min(1,(nh-tp*nh)/(s*nw/RATIO)));return p.c.createPattern(c,'no-repeat')}
 function sew(p,i,now,budget){
  // a bounded number of stitches per frame keeps scrolling smooth
  if(!p.data||p.i>=p.n)return false;
  const c=p.c,cw=p.cv.width,ch=p.cv.height,D=p.data,real=p.have==='photo';if(real&&!p.pic)p.pic=photo(p,i);
  if(real&&!p.pic){p.i=p.n;p.face.classList.remove('raw');p.cv.style.opacity=0;return false}
  const span=real?1150:1900,limit=still?p.n:Math.min(p.n,Math.ceil(p.n*Math.pow(clamp((now-p.began)/span),1.35))+40),t0=performance.now();c.lineCap='round';
  for(;p.i<limit;p.i++){
   if(!still&&(p.i&31)===0&&performance.now()-t0>budget)break;
   const o=p.i*10,x=D.getUint16(o,true)/65535*cw,y=D.getUint16(o+2,true)/65535*ch,a=D.getUint8(o+4)/255*Math.PI,l=D.getUint8(o+5)/5100*cw,wd=D.getUint8(o+6)/5100*cw,dx=Math.cos(a)*l,dy=Math.sin(a)*l;
   if(real){c.strokeStyle=p.pic;c.lineWidth=wd*2.1;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy);c.stroke();continue}
   const r=D.getUint8(o+7),gr=D.getUint8(o+8),b=D.getUint8(o+9),big=wd>cw*.03;
   if(!big&&!tall){c.strokeStyle='rgb('+(r*.78|0)+','+(gr*.74|0)+','+(b*.72|0)+')';c.lineWidth=wd*.8;c.beginPath();c.moveTo(x-dx,y-dy+wd*.42);c.lineTo(x+dx,y+dy+wd*.42);c.stroke()}
   c.strokeStyle='rgb('+r+','+gr+','+b+')';c.lineWidth=wd;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy);c.stroke();
   if(!big){c.strokeStyle='rgba(255,246,226,.17)';c.lineWidth=wd*.34;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy);c.stroke()}
  }
  if(p.i>=p.n){p.face.classList.remove('raw');if(real){p.cv.style.opacity=0;const stamp=p.began;setTimeout(()=>{if(p.have==='photo'&&p.began===stamp)c.clearRect(0,0,cw,ch)},still?0:360)}}
  return p.i<p.n
 }
 // ---- place everything
 function size(){
  W=nest.clientWidth;H=nest.clientHeight;if(!W)return;dpr=Math.min(devicePixelRatio||1,2);tall=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches;
  const nav=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))||70,bar_=still?0:$('header')?.offsetHeight||nav;
  if(tall){
   const head=$('#familyHeading').getBoundingClientRect().bottom-nest.getBoundingClientRect().top+10,low=Math.max(168,Math.min(270,H*.26)),ny=H-low;
   fh=Math.min((ny-head)*.80,W*1.02);px=W/2;const top=head+fh/2;const bird=fh*.40;
   geo={foc:{py:ny-bird*.52-6,R:[0,0,0],s:[1,.42,.33],a:[0,58,96]},grp:{py:Math.min(ny-bird*.52-6,head+(ny-head)*.80),R:0,s:0,a:36}};
   geo.foc.R=[geo.foc.py-top,Math.max(W*.44,fh*.5),W*.43];const gs=Math.min(W*.44,(ny-head)*.42),gr=Math.min(W*.42,(ny-head)*.40),under=bird*.46;geo.grp={R:gr,s:gs/fh,a:35,py:head+Math.max(0,(ny-head-gr-gs/2-under)/2)+gr+gs/2};
   nest.style.setProperty('--bw',bird*.62+'px');nest.style.setProperty('--ny',ny+'px');
   nest.style.setProperty('--ph',Math.max(...plates.map(e=>e.offsetHeight))+'px')
  }else{
   fh=Math.min(H*.585,W*.365,640);px=W*.698;const top=bar_+H*.035+fh/2;const p0=Math.min(H*.915,top+fh*1.02);
   const gs=Math.min(fh*.57,W*.205),gr=gs*.97,under=fh*.20;
   geo={foc:{py:p0,R:[p0-top,Math.min(fh*.76,W*.215),Math.min(fh*.68,W*.245)],s:[1,.52,.40],a:[0,51,88]},grp:{R:gr,s:gs/fh,a:41,py:bar_+(H-bar_-gr-gs/2-under)/2+gr+gs/2}};
   nest.style.setProperty('--bw',fh*.27+'px')
  }
  fw=fh*RATIO;for(const [k,v] of [['--px',px],['--fw',fw],['--fh',fh]])nest.style.setProperty(k,v+'px');
  plume.width=W*dpr;plume.height=H*dpr;
  const cw=Math.round(Math.min(fw*dpr*(tall?.95:1),520));P.forEach((p,i)=>{p.rimBox=null;if(p.cv.width!==cw){p.cv.width=cw;p.cv.height=Math.round(cw/RATIO);p.pic=null;if(p.have){p.i=0;p.began=performance.now()-1e5}}});
  wake()
 }
 const pick=(a,d)=>{const i=Math.floor(d),q=d-i;return mix(a[Math.min(i,2)],i>=2?a[2]*1.12:a[i+1],i>=2?q*2:q)};
 const wrap=d=>((d+2.5)%N+N)%N-2.5;
 function aimAt(){
  // where the page is: together, one by one, together again
  if(still)return;
  const r=sec.getBoundingClientRect();t=clamp(-r.top/Math.max(1,sec.offsetHeight-nest.offsetHeight));
 }
 const A=.09,B=.93;
 function targets(){
  if(still)return {f:manual>=0?1:0,w:manual};
  const u=(t-A)/(B-A)*N,k=clamp(Math.floor(u),0,N-1),q=u-k;
  return {f:smooth((t-.025)/.05)*(1-smooth((t-B)/.045)),w:u<=0?mix(-1,0,smooth((t-.03)/.06)):k+(k<N-1?smooth((q-.72)/.28):0)}
 }
 function goto(i){if(still){manual=i;f=1;w=i;wake();return}
  const to=i<0?0:A+(B-A)*(i+.36)/N;scrollTo({top:sec.getBoundingClientRect().top+scrollY+to*(sec.offsetHeight-nest.offsetHeight),behavior:'smooth'})}
 function paintPlume(now,pyy){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.lineCap='round';const T=now/1000,live=still?0:1;
  // one long thread ties the name to the bird
  if(!tall&&H>560&&f>.02){const x0=px-W*.62,y=pyy+H*.02;g.save();g.setLineDash([11,8]);g.lineDashOffset=-T*9*live;g.lineWidth=2;g.strokeStyle='rgba(255,226,176,'+.42*f+')';g.beginPath();g.moveTo(x0,y+26);g.bezierCurveTo(px-W*.42,y+60*Math.sin(T*.4*live+1),px-W*.24,y-44,px,y);g.stroke();g.setLineDash([]);g.restore()}
  P.forEach((p,i)=>{if(p.o<.02)return;const s=p.s,h=fh*s,ww=fw*s;g.save();g.translate(px,pyy);g.rotate(p.a*Math.PI/180);g.globalAlpha=p.o;
   // quill
   const base=-p.R+h*.47,gr=g.createLinearGradient(0,0,0,base);gr.addColorStop(0,'#e9bd7a');gr.addColorStop(1,'#a8672f');g.strokeStyle=gr;g.lineWidth=tall?2:3;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(6*Math.sin(T*.7*live+i),base*.5,0,base);g.stroke();
   // loose threads around the feather, each closed with a small knot
   const n=tall?34:58,cy=-p.R+h*(.455-.5);
   for(let k=0;k<n;k++){const u=k/n*Math.PI*2,sx=Math.sin(u),c0=-Math.cos(u),low=c0>0,rx=ww*.5*(low?1-.22*c0:1),ry=low?h*.545:h*.455,x=sx*rx*.985,y=cy+c0*ry*.985,len=(12+20*((k*7)%5)/4)*(tall?.62:1)*(.55+.55*s)*(.35+.65*open),sway=Math.sin(T*1.25*live+k*.9+i*2)*3.2,nx=sx*.95,ny=c0*.8-.30;
    const ex=x+nx*len+sway*.6,ey=y+ny*len+sway*.35;g.strokeStyle=k%3?'rgba(239,194,141,.50)':'rgba(255,240,208,.66)';g.lineWidth=k%3?1:1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+nx*len*.55-ny*len*.22,y+ny*len*.35+nx*len*.05,ex,ey);g.stroke();
    g.fillStyle=k%3?'rgba(239,194,141,.85)':'#fff0d0';g.beginPath();g.arc(ex,ey,k%3?1.5:2.1,0,7);g.fill()}
   g.restore()})
 }
 function say(i){
  front=i;plates.forEach((e,k)=>{e.classList.toggle('on',k===i);e.setAttribute('aria-hidden',k!==i)});roster.classList.toggle('on',i<0);roster.toggleAttribute('inert',i>=0);bar.classList.toggle('on',i>=0);bar.toggleAttribute('inert',i<0);
  P.forEach((p,k)=>{p.flip=false;p.el.setAttribute('aria-pressed',k===i)});status.textContent=i<0?'':plates[i].textContent.replace(/\s+/g,' ').trim()
 }
 function frame(now){
  raf=0;if(!W||!geo)return;const dt=Math.min(50,now-(last||now));last=now;aimAt();const go=targets(),k=still?1:1-Math.exp(-dt/110);
  open=still?openTo:open+(openTo-open)*(1-Math.exp(-dt/260));f+=(go.f-f)*k;w+=(go.w-w)*(still?1:1-Math.exp(-dt/150));
  const pyy=mix(geo.grp.py,geo.foc.py,f);let who=f>.5?clamp(Math.round(w),0,N-1):-1;if(who!==front)say(who);
  const met=t>B&&!still;
  P.forEach((p,i)=>{
   const d=wrap(i-w),ad=Math.abs(d),sg=d<0?-1:1,o=smooth((2.5-ad)/.42);
   const late=clamp(open*1.45-.45*ad/2),ov=late>=1?1:1-Math.pow(1-late,2.2);
   p.a=sg*mix(geo.grp.a*ad,pick(geo.foc.a,ad),f)*ov+(still?0:Math.sin(now/1700+i*1.7)*.55);p.R=mix(geo.grp.R,pick(geo.foc.R,ad),f)*mix(.62,1,ov);p.s=mix(geo.grp.s,pick(geo.foc.s,ad),f)*mix(.72,1,ov);p.o=o*smooth(open*3);
   const lead=clamp(1-ad),e=mix(mix(.30,.80,smooth(open*1.6-.5)),mix(.76,.862,lead),f),rad=p.a*Math.PI/180,z=Math.sqrt(Math.cos(rad)**2+(1/RATIO*Math.sin(rad))**2);
   const st=p.el.style;st.transform='rotate('+p.a.toFixed(2)+'deg) translateY('+(-p.R).toFixed(1)+'px) scale('+p.s.toFixed(4)+')';st.opacity=p.o.toFixed(3);st.zIndex=Math.round(8-ad*2);st.visibility=p.o<.02?'hidden':'visible';st.setProperty('--sat',(1.10-.0032*Math.abs(p.a+18)).toFixed(3));st.top=pyy.toFixed(1)+'px';
   const lean=smooth(Math.abs(p.a)/58),zz=z*mix(1.01,1.04,lean);p.face.style.transform='rotate('+(-p.a).toFixed(2)+'deg) translateY('+(zz*(.455-FACEY[i])*fh*lean).toFixed(1)+'px) scale('+zz.toFixed(4)+')';
   if(Math.abs(e-p.e)>.0015||p.rimBox!==fw){p.e=e;p.rimBox=fw;const path=egg(e,fw,fh);p.eye.style.clipPath='path("'+path+'")';p.rim.forEach(r=>r.setAttribute('d',path));p.rim[0].parentNode.setAttribute('viewBox','0 0 '+fw+' '+fh)}
   let want=(i===front&&f>.7&&ad<.09)||met||still?'photo':'thread';if(p.flip&&i===front)want='thread';
   if(openTo&&open>.18&&p.data&&want!==p.have)restart(p,want)
  });
  nest.style.setProperty('--py',pyy.toFixed(1)+'px');nest.style.setProperty('--turn',(-w*16).toFixed(2)+'deg');nest.style.setProperty('--nod',((w-Math.round(w))*-16*f).toFixed(2)+'deg');
  let busy=0;P.forEach((p,i)=>{if(p.have&&p.i<p.n)busy++});P.forEach((p,i)=>{if(p.have&&p.i<p.n)sew(p,i,now,9/busy)});
  paintPlume(now,pyy);if(visible&&!still)wake();else if(still&&P.some(p=>p.have&&p.i<p.n))wake()
 }
 const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 list.forEach((el,i)=>el.onclick=()=>{if(i===front){P[i].flip=!P[i].flip;wake()}else goto(i)});
 $$('button',roster).forEach((b,i)=>b.onclick=()=>goto(i));
 bar.querySelector('.prev').onclick=()=>goto(still?(front+N-1)%N:front-1);
 bar.querySelector('.next').onclick=()=>{if(!still&&front===N-1)scrollTo({top:sec.getBoundingClientRect().top+scrollY+sec.offsetHeight-nest.offsetHeight,behavior:'smooth'});else goto((front+1)%N)};
 let sx=0;nest.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});nest.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>60&&front>=0){const n=front+(d<0?1:-1);if(n>=0&&n<N)goto(n)}},{passive:true});
 if(still)manual=-1;
 new ResizeObserver(size).observe(nest);document.fonts?.ready.then(size);
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){fetchThreads();o.disconnect()}},{rootMargin:'1100px 0px'}).observe(sec);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(e.isIntersecting&&(e.intersectionRatio>.38||sec.getBoundingClientRect().top<0))openTo=1;if(visible){last=0;wake()}},{threshold:[0,.4,.41]}).observe(nest);
 say(-1);listeners.push(()=>{requestAnimationFrame(size)});
 return {goto}
})();

let preferred='en';try{preferred=localStorage.getItem('patshi:language')}catch{}
language(preferred==='bn');
})();
