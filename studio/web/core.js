// Drawing toolkit: canvas helpers and the "leather" look (dye, ink line, mottled hide, punched holes).
// window.FILM is set by studio.py before this file runs.
const W=FILM.W,H=FILM.H,WIDE=W>H,TAU=Math.PI*2;
const cv=document.getElementById('c');cv.width=W;cv.height=H;
const g=cv.getContext('2d',{alpha:false});
let ctx=g; // every drawing helper draws on ctx
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const eO=(a,b,t)=>1-Math.pow(1-cl((t-a)/(b-a)),3);
function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const rgb=(c,a=1)=>{c=typeof c=='string'?hx(c):c;return`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`};
const shade=(c,k)=>'#'+hx(c).map(v=>Math.round(cl(v*k,0,255)).toString(16).padStart(2,'0')).join('');
const P=new Uint8Array(512);{const r=RNG(7);for(let i=0;i<256;i++)P[i]=P[i+256]=r()*256}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i&255,b=j&255,h=(p,q)=>P[P[(a+p)&255]+((b+q)&255)]/255;return lerp(lerp(h(0,0),h(1,0),u),lerp(h(0,1),h(1,1),u),v)}
function fbm(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2+17;y=y*2+31;a*=.5}return s/(1-Math.pow(.5,o))}
function off(w,h,f){const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),o=ctx;ctx=x;f(x);ctx=o;return c}
function spline(p,closed=true){const n=p.length,q=[];for(let i=0;i<(closed?n:n-1);i++){const a=p[closed?(i-1+n)%n:Math.max(0,i-1)],b=p[i],c=p[(i+1)%n],d=p[closed?(i+2)%n:Math.min(n-1,i+2)];for(let s=0;s<7;s++){const t=s/7,t2=t*t,t3=t2*t;q.push([0,1].map(m=>.5*(2*b[m]+(-a[m]+c[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(-a[m]+3*b[m]-3*c[m]+d[m])*t3)))}}if(!closed)q.push(p[n-1]);return q}
const trace=(p,q)=>{q.forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath();return p};
const blob=p=>trace(new Path2D(),spline(p)); // smooth closed shape through points
const poly=p=>trace(new Path2D(),p);          // straight-edged closed shape
function glow(x,y,r,c,a=1){const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';const q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgb(c,a));q.addColorStop(.35,rgb(c,a*.38));q.addColorStop(1,rgb(c,0));ctx.fillStyle=q;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalCompositeOperation=o}

// ---- leather ----
const Q=1.7,INK='#1a0a06',RED='#d8261c',GRN='#2f9a45',YEL='#ffc23a',ORG='#f07a1c',BLU='#2c8fd0',BLK='#2a1712',WHT='#fff1cf';
const hideTex=off(512,512,x=>{const d=x.createImageData(512,512);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const a=fbm(i/46,j/46,4),b=fbm(i/7+50,j/9,2),p=(j*512+i)*4;d.data[p]=70;d.data[p+1]=26;d.data[p+2]=6;d.data[p+3]=cl((a-.42)*1.5+(b-.5)*.5,0,.62)*255}x.putImageData(d,0,0)});
// part(): pre-draws one piece of leather. f receives HO, a list of [x,y,radius] holes to punch.
function part(x0,y0,x1,y1,f){const c=new OffscreenCanvas((x1-x0)*Q|0,(y1-y0)*Q|0),x=c.getContext('2d'),o=ctx,HO=[];ctx=x;x.scale(Q,Q);x.translate(-x0,-y0);x.lineJoin=x.lineCap='round';f(HO);
 x.globalCompositeOperation='source-atop';x.fillStyle=x.createPattern(hideTex,'repeat');x.fillRect(x0,y0,x1-x0,y1-y0);
 x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(const[a,b,r]of HO){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}
 ctx=o;c.x0=x0;c.y0=y0;c.w_=x1-x0;c.h_=y1-y0;return c}
const D=c=>ctx.drawImage(c,c.x0,c.y0,c.w_,c.h_);
// J(): a joint. Everything drawn in f hangs from (x,y), rotated by r.
function J(x,y,r,f,sx=1,sy=1){ctx.save();ctx.translate(x,y);ctx.rotate(r);if(sx!=1||sy!=1)ctx.scale(sx,sy);f();ctx.restore()}
const sh=(p,c,lw=6)=>{ctx.fillStyle=c;ctx.fill(p);ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.stroke(p)};
const ln=(pts,c,w,closed)=>{const q=pts.length>2?spline(pts,!!closed):pts;ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(closed)ctx.closePath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
const circ=(x,y,r,c,lw=4)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);sh(p,c,lw)};
const along=(pts,step,f)=>{const q=pts.length>2?spline(pts,false):pts;let L=0,n=step/2;for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c,d]=q[i],l=Math.hypot(c-a,d-b);while(n<=L+l){const t=(n-L)/l;f(lerp(a,c,t),lerp(b,d,t),Math.atan2(d-b,c-a));n+=step}L+=l}};
const holes=(HO,pts,r=2.6,step=12)=>along(pts,step,(x,y)=>HO.push([x,y,r]));
// ornamental ribbon: ink, colour, bright core, holes, optional scalloped edge
function band(HO,pts,w,c1,c2,sc=0){if(sc)along(pts,sc*1.7,(x,y,a)=>circ(x-Math.sin(a)*w*.5,y+Math.cos(a)*w*.5,sc,c2,3.5));ln(pts,INK,w+7);ln(pts,c1,w);ln(pts,c2,w*.42);holes(HO,pts,Math.min(3.4,w*.14),Math.max(9,w*.5))}
function ros(HO,x,y,r,a,b,c,n=8){for(let i=0;i<n;i++)circ(x+Math.cos(i/n*TAU)*r*.72,y+Math.sin(i/n*TAU)*r*.72,r*.32,a,3);circ(x,y,r*.62,b,3.5);circ(x,y,r*.28,c,2.5);for(let i=0;i<n;i++)HO.push([x+Math.cos((i+.5)/n*TAU)*r*.46,y+Math.sin((i+.5)/n*TAU)*r*.46,Math.max(1.5,r*.075)])}
function knot(x,y){circ(x,y,6.5,'#e9c070',3);ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x,y,2.2,0,TAU);ctx.fill()}
