// The performance: reads FILM (compiled from story.json by studio.py) and draws the frame for any time t.
const GY=FILM.GY,CUR=GY+74,LAMP=CUR+(WIDE?114:248),BASE=FILM.BASE,FPS=FILM.fps;
const PUP={};for(const id in FILM.cast){const c=FILM.cast[id];if(c.puppet)PUP[id]=buildPuppet(c.puppet);if(c.mount)PUP[id].mount=buildAnimal(c.mount)}
const radial=(x,cx,cy,r,st)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);st.forEach(([t,c])=>q.addColorStop(t,c));return q};
const CX=W/2,CY=GY*.66,RAD=Math.hypot(W/2,GY*.7)*1.02;
const cloth=off(W,H,x=>{x.fillStyle=radial(x,CX,CY,RAD,[[0,'#ffeeb6'],[.3,'#ffd98a'],[.62,'#f3a647'],[.85,'#b9581c'],[1,'#6d2a0c']]);x.fillRect(0,0,W,H);
 const c=new OffscreenCanvas(256,256),y=c.getContext('2d'),r=RNG(5);for(let i=0;i<256;i+=2){y.fillStyle=`rgba(90,35,5,${.02+r()*.045})`;y.fillRect(i,0,1,256);y.fillStyle=`rgba(255,250,220,${r()*.06})`;y.fillRect(0,i,256,1)}x.fillStyle=x.createPattern(c,'repeat');x.fillRect(0,0,W,H);
 for(let X=352;X<W-100;X+=379){x.fillStyle='rgba(110,45,8,.22)';x.fillRect(X,0,5,H);x.fillStyle='rgba(255,245,210,.3)';x.fillRect(X+5,0,2,H)}
 for(let i=0;i<9;i++){const X=r()*W,w=60+r()*120,q=x.createLinearGradient(X-w,0,X+w,0);q.addColorStop(0,'rgba(120,45,5,0)');q.addColorStop(.5,'rgba(120,45,5,.09)');q.addColorStop(1,'rgba(120,45,5,0)');x.fillStyle=q;x.fillRect(X-w,0,2*w,H)}});
const MOOD={day:null,night:['#4a6cd8',.86],dusk:['#ff9a86',.62],hell:['#e0502c',.72],forest:['#b9d690',.62],heaven:['#fff6e0',0],storm:['#8a92a8',.72]};
const groundP=part(-20,-20,W+20,80,HO=>{band(HO,[[-20,0],[W+20,0]],22,YEL,RED);for(let i=0;i<W/47+1;i++)J(i*47+10,20,0,()=>{sh(blob([[-22,0],[0,44],[22,0],[0,-8]]),i%2?ORG:GRN,4);HO.push([0,16,4],[0,29,2.4])})});
const topP=part(-20,-20,W+20,110,HO=>{for(let i=0;i<W/61+1;i++)J(i*61+5,30,0,()=>{sh(blob([[-22,-10],[-16,34],[0,70],[16,34],[22,-10]]),i%2?GRN:LEAF,4.5);ln([[0,-4],[0,54]],INK,3);HO.push([-8,20,3],[8,20,3])});band(HO,[[-20,8],[W+20,8]],34,RED,YEL,9);for(let i=0;i<W/122+1;i++)ros(HO,i*122+30,8,22,YEL,ORG,GRN)});
const TOP=WIDE?26:96;
const front=off(W,H,x=>{x.fillStyle='#150604';x.fillRect(0,0,W,TOP);x.fillRect(0,0,30,H);x.fillRect(W-30,0,30,H);
 for(let i=0;i<W/40+1;i++){const X=i*40;x.beginPath();x.moveTo(X,TOP-6);x.lineTo(X+20,TOP+32);x.lineTo(X+40,TOP-6);x.fillStyle=i%2?'#7a1410':'#8d5a14';x.fill()}
 const q=x.createLinearGradient(0,CUR,0,LAMP);q.addColorStop(0,'#5a130c');q.addColorStop(1,'#1d0604');x.fillStyle=q;x.fillRect(0,CUR+4,W,LAMP-CUR+20);
 x.fillStyle='#c98a26';x.fillRect(0,CUR,W,7);for(let i=0;i<W/37+1;i++){x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(i*37+10,(CUR+LAMP)/2+30,9,(LAMP-CUR)*.6,0,0,TAU);x.fill()}x.fillStyle='#0d0403';x.fillRect(0,LAMP-12,W,H)});
const vig=off(W,H,x=>{const R=Math.max(W,H);x.fillStyle=radial(x,W/2,H/2,R*.66,[[0,'rgba(0,0,0,0)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(2,3,14,.72)']]);x.fillRect(0,0,W,H)});
const heads=(()=>{const r=RNG(12),o=[],k=WIDE?.6:1;for(let row=0;row<2;row++)for(let i=0;i<W/(165*k)+1;i++)o.push({x:60+(i*165+row*70+(r()-.5)*50)*k-60*k,y:LAMP+(WIDE?52:108)+row*95*k+(r()-.5)*36*k,r:(52+r()*16+row*14)*k,b:r()>.5,p:r()*9,row});return o})();
function lamp(x,y,t,i){const f=1+.12*Math.sin(t*13+i*3)+.08*Math.sin(t*23+i),l=Math.sin(t*7+i*2)*3;ctx.fillStyle='#6b3412';ctx.beginPath();ctx.ellipse(x,y+4,26,12,0,0,TAU);ctx.fill();for(const[c,w,h]of[['#ffb02e',9,46],['#fff3c0',4,27]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x-w-1,y-h*.45*f,x+l*w/9,y-h*f);ctx.quadraticCurveTo(x+w+1,y-h*.45*f,x+w,y);ctx.fill()}glow(x,y-20,90,'#ff9a30',.5)}
function text(s,y,size,col,font='600 '+size+'px Pop',lw=.2){ctx.font=font;const k=Math.min(1,W*.92/ctx.measureText(s).width);if(k<1)ctx.font=font.replace(size+'px',size*k+'px');ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='rgba(8,6,16,.92)';ctx.lineWidth=size*lw;ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=14;ctx.strokeText(s,W/2,y);ctx.shadowBlur=0;ctx.fillStyle=col;ctx.fillText(s,W/2,y)}

// ---- state of one puppet at time t ----
const voiceAt=(id,t)=>{for(const s of FILM.shots)if(s.who==id&&t>=s.say0&&t<s.say1)return s.env[Math.round((t-s.say0)*FPS)]||0;return 0};
const talking=(id,t)=>{let k=0;for(const s of FILM.shots)if(s.who==id)k=Math.max(k,ss(s.say0-.2,s.say0+.12,t)*(1-ss(s.say1-.05,s.say1+.35,t)));return k};
const keyed=(keys,t,table,d)=>{let v=table[keys[0].v];for(let i=1;i<keys.length&&t>=keys[i].t;i++)v=mixo(v,table[keys[i].v],ss(0,keys[i].d??d,t-keys[i].t));return v};
const last=(keys,t)=>{let v=keys[0];for(const k of keys)if(t>=k.t)v=k;return v};
function state(a,t,T){let x=a.x0,walk=0,dist=0;for(const m of a.moves)if(t>=m.t){const u=cl((t-m.t)/m.d);x=lerp(m.a,m.b,ss(0,1,u)*.35+u*.65);dist+=Math.abs(x-m.a);walk=ss(0,.12,t-m.t)*(1-ss(m.d-.12,m.d,t-m.t))}
 let f=a.face[0].v;for(const k of a.face)if(t>=k.t)f=k.v;let turn=1;for(const k of a.face.slice(1)){const u=Math.abs(t-k.t)/.09;if(u<1)turn=Math.max(.12,u)}
 let al=0,blur=0,scale=1,dy=0,shake=0;for(const v of a.vis)if(t>=v.t){const u=cl((t-v.t)/(v.d||.001));if(v.how=='cut'||v.how=='walk'){al=v.in?1:(u>=1?0:1)}else if(v.how=='light'){al=v.in?ss(0,.5,u):1-ss(.3,1,u);blur=v.in?30*(1-eO(0,1,u)):30*u;scale=v.in?lerp(.55,1,eO(0,1,u)):1}else if(v.how=='rise'){al=1;dy=(v.in?1-eO(0,1,u):u*u)*980;if(!v.in&&u>=1)al=0}else if(v.how=='drop'){al=1;dy=-(v.in?1-eO(0,1,u):u*u)*1500;if(!v.in&&u>=1)al=0}}
 const v=voiceAt(a.id,t),tk=talking(a.id,t),pose=keyed(a.pose,t,POSES,.4),pk=last(a.pose,t),low=(()=>{let l=POSES[a.pose[0].v].low||0;for(let i=1;i<a.pose.length&&t>=a.pose[i].t;i++)l=lerp(l,POSES[a.pose[i].v].low||0,ss(0,.4,t-a.pose[i].t));return l})();
 const p={...pose};if(pk.v=='fall'&&a.pose.length>1){const u=t-pk.t;p.rot=-1.52*Math.pow(cl(u/.75),2)+(u>.75?Math.exp(-(u-.75)*4)*Math.sin((u-.75)*17)*.07:0);p.H=360-250*Math.pow(cl(u/.75),2)}else if(pk.v=='fall'){p.H=110}
 const arms={...keyed(a.arms,t,ARMS,.22)};const ph=dist/62;
 const s={x,f:f*turn,al,blur,scale,dy,pose:p,low,ph,walk,v,tk,wave:Math.sin(T*2.4+a.seed)*.02,hold:last(a.hold,t).v,hold2:last(a.hold2,t).v};
 const an=last(a.arms,t).v;if(/trident|spear|staff|bow$/.test(s.hold||'')&&(an=='rest'||an=='talk'||an=='hold')){arms.fu=-.8;arms.ff=-.5}if(an=='rest'||an=='hold'){const k=tk*(s.hold?.45:.8);for(const n of['fu','ff'])arms[n]=lerp(arms[n],ARMS.talk[n],k)}
 arms.fu-=v*.16;arms.ff+=v*.24*Math.sin(t*9);arms.bf-=v*.14;arms.head+=v*.1*Math.sin(t*11)+s.wave*.8;if(an=='cry'||an=='shiver')arms.head+=Math.sin(t*22)*.03;
 for(const n of a.nods||[])if(t>=n.t&&t<n.t+1.1)arms.head+=(n.no?Math.sin((t-n.t)*17)*.13:Math.abs(Math.sin((t-n.t)*6))*.2);
 if(pk.v=='fall'){const u=cl((t-pk.t)/.75);if(a.pose.length<2||u>0){const k=a.pose.length<2?1:u;arms.bu=lerp(arms.bu,.35,k);arms.fu=lerp(arms.fu,-.5,k);arms.ff=lerp(arms.ff,-.1,k);arms.head=lerp(arms.head,-.12,k)}}
 if(walk>0&&!s.hold&&an=='rest'){arms.fu+=Math.sin(ph)*.35*walk;arms.bu-=Math.sin(ph)*.35*walk}
 if(walk>0){p.l1=lerp(p.l1,Math.sin(ph)*.46,walk);p.k1=lerp(p.k1,Math.max(0,Math.cos(ph))*.75,walk);p.l2=lerp(p.l2,-Math.sin(ph)*.46,walk);p.k2=lerp(p.k2,Math.max(0,-Math.cos(ph))*.75,walk);p.H-=Math.abs(Math.sin(ph))*14*walk}
 p.lean+=v*.03+s.wave*.3;s.arms=arms;return s}
function drawActor(a,s,M){const b=PUP[a.id],S=BASE*a.size*s.scale,y=(a.y??GY)+s.dy;if(!(b.r&&s.pose.rot<-.2))stick(s.x,y-260*S,s.x-18*s.f,CUR+20);
 J(s.x,y,s.wave*.2,()=>{if(b.k)return J(0,0,0,()=>drawAnimal(b,{...s,rot:0,head:s.arms.head},null),b.s,b.s);
  const ext={hold:s.hold,hold2:s.hold2,wave:s.wave,low:s.low,rec:m=>{const q=M.inverse().multiply(new DOMMatrix([m.a,m.b,m.c,m.d,m.e,m.f])).transformPoint({x:0,y:110});HAND[a.id]=[q.x,q.y]}};
  if(b.mount){const k=b.mount.s;J(0,0,0,()=>drawAnimal(b.mount,{walk:s.walk,ph:s.ph,wave:s.wave,head:s.wave+Math.sin(s.ph)*.05*s.walk},()=>{J(0,0,0,()=>drawPerson(b,{...POSES.ride,lean:s.pose.lean},s.arms,{...ext,rider:1,low:0}),1/k,1/k)}),k,k)}
  else drawPerson(b,s.pose,s.arms,ext)},s.f*S,S)}
const stick=(x0,y0,x1,y1)=>{ctx.save();ctx.globalAlpha*=.5;ctx.strokeStyle='#3a1a0a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore()};
function rope(pts,closed){const q=spline(pts,!!closed);for(const[c,w,d]of[[INK,17,0],[ORG,10,0],[WHT,5,1]]){ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(closed)ctx.closePath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(d?[9,13]:[]);ctx.stroke()}ctx.setLineDash([])}
// height of a puppet's middle and head above ground, in stage pixels
const tall=a=>{const b=PUP[a.id],S=BASE*a.size;if(b.k)return{mid:300*S*b.s,head:380*S*b.s,x:200*S*b.s};if(b.mount)return{mid:480*S,head:690*S,x:0};return{mid:400*S,head:640*S,x:0}};
const aim=(sc,id,t,T)=>{const a=sc.actors[id];if(a){const s=state(a,t,T),h=tall(a),k=s.pose.H/360;return[s.x,(a.y??GY)-(h.mid-(1-(PUP[id].k||PUP[id].mount?1:k))*300*BASE*a.size)]}const p=sc.props.find(p=>p.id==id);return p?[p.x,(p.y??GY-130*p.size)]:[W/2,GY-300]};
function camAt(sc,shot,t,T){const u=cl((t-shot.t0)/shot.D),c=shot.camera,ids=c.on.filter(i=>sc.actors[i]||sc.props.find(p=>p.id==i));if(c.kind=='wide'||!ids.length)return[W/2,H/2,lerp(1,1.045,u)];
 const pt=ids.map(i=>{const a=sc.actors[i];if(!a){const q=aim(sc,i,t,T);return[q[0],q[1]-60,380]}const s=state(a,t,T),h=tall(a),k=PUP[i].k||PUP[i].mount?1:s.pose.rot<-.8?.12:s.pose.H/360;return[s.x+h.x*Math.sign(s.f),(a.y??GY)+Math.max(-1200,Math.min(0,s.dy))*.0-(h.head-(1-k)*360*BASE*a.size),(PUP[i].k||PUP[i].mount?760:430)*a.size]});
 const xs=pt.map(p=>p[0]),lo=Math.min(...pt.map(p=>p[0]-p[2]/2)),hi=Math.max(...pt.map(p=>p[0]+p[2]/2)),big=c.kind=='close';
 const z0=cl(Math.min(big?(WIDE?1.75:1.85):1.5,W/(hi-lo+(WIDE?300:60)*(big?0:1))),1,2.3),z=z0*lerp(1,1.06,u);return[(lo+hi)/2,pt.reduce((s,p)=>s+p[1],0)/pt.length+ (big?70:120),z]}
const pb=new OffscreenCanvas(W,H),pg=pb.getContext('2d'),pb2=new OffscreenCanvas(W,H),pg2=pb2.getContext('2d');
const ev=(sc,k)=>sc.fx.filter(e=>e.fx==k);

window.TOTAL=FILM.total;
window.renderAt=function(t){t=Math.min(t,TOTAL-1e-4);const sc=FILM.scenes.filter(s=>t>=s.t0-1e-6).pop(),shot=FILM.shots.filter(s=>t>=s.t0-1e-6).pop();
 // the idle clock T stops during a "freeze"
 let T=t,cold=0;for(const s of FILM.scenes)for(const e of ev(s,'freeze'))if(t>e.t){T-=Math.min(t-e.t,e.d);if(t<e.t+e.d)cold=ss(0,.12,t-e.t)*(1-ss(e.d-.15,e.d,t-e.t))}
 let[fx,fy,z]=camAt(sc,shot,t,T);const hw=W/2/z,hh=H/2/z;fx=cl(fx,hw,W-hw);fy=cl(fy,hh,H-hh);if(shot.camera.kind!='wide')fy=Math.max(hh,Math.min(fy,GY-(WIDE?.3:.24)*H/z)); // keep the lamps out from behind the captions

 let shk=0;for(const e of ev(sc,'shake'))if(t>=e.t&&t<e.t+e.d)shk=9*(1-(t-e.t)/e.d);const M=new DOMMatrix([z,0,0,z,W/2-fx*z+Math.sin(t*47)*shk,H/2-fy*z+Math.cos(t*53)*shk]);
 ctx=g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#0d0403';g.fillRect(0,0,W,H);g.setTransform(M);g.drawImage(cloth,0,0);
 const md=MOOD[sc.mood];if(md){g.globalCompositeOperation='multiply';g.globalAlpha=md[1];g.fillStyle=md[0];g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(sc.mood=='heaven')glow(CX,CY,RAD*.9,'#fff2cc',.5);
 if(sc.mood=='night'){const r=RNG(8);for(let i=0;i<46;i++){const x=r()*W,y=TOP+60+r()*GY*.55;g.fillStyle=`rgba(255,246,210,${.45+.4*Math.sin(T*2+i)})`;g.beginPath();g.arc(x,y,2+r()*3,0,TAU);g.fill()}}
 for(const e of ev(sc,'rays'))if(t>=e.t){const a=ss(0,.6,t-e.t),q=aim(sc,e.on,t,T);g.save();g.translate(q[0],q[1]);g.rotate(T*.12);for(let i=0;i<18;i++){g.rotate(TAU/18);g.fillStyle=`rgba(255,255,235,${.26*a})`;g.beginPath();g.moveTo(0,0);g.lineTo(W*1.4,-60-30*Math.sin(i*5+T*3));g.lineTo(W*1.4,60);g.fill()}g.restore();glow(q[0],q[1],560,'#fff6d8',a*.7)}
 // ---- puppets on their own layer, then dyed onto the cloth ----
 const S={};for(const id in sc.actors)S[id]=state(sc.actors[id],t,T);HAND={};
 pg.setTransform(1,0,0,1,0,0);pg.globalAlpha=1;pg.clearRect(0,0,W,H);pg.setTransform(M);ctx=pg;
 const props=f=>{for(const p of sc.props){if(!!p.front!=f)continue;const h=p.hide!=null&&t>=p.hide,s=p.show!=null&&t<p.show;if(h||s)continue;const br=p.brk!=null?t-p.brk:-1;if(br<0)drawProp(p,T,GY);else if(br<1.6){const op=ss(0,.8,br),fly=eO(.9,1.6,br);ctx.globalAlpha=1-fly;for(const k of[-1,1]){ctx.save();const q=p.x+Math.sin(t*61)*4*(1-fly);ctx.translate(q+k*(op*16+fly*230)-p.x,-fly*120);ctx.translate(p.x,GY);ctx.rotate(k*(op*.06+fly*.8));ctx.translate(-p.x,-GY);const z=[[6,-900],[6,-420],[-14,-330],[14,-250],[-12,-170],[12,-90],[-6,80]];ctx.clip(poly([...z.map(v=>[p.x+v[0]*p.size,GY+v[1]]),[p.x+k*600,GY+80],[p.x+k*600,GY-900]]));drawProp(p,T,GY);ctx.restore()}ctx.globalAlpha=1}}};
 props(false);J(0,GY+8,0,()=>D(groundP));J(0,TOP+16,0,()=>D(topP));
 for(const id of sc.order){const a=sc.actors[id],s=S[id];if(s.al<=0)continue;if(s.al>=1&&s.blur<.6)drawActor(a,s,M);else{pg2.setTransform(1,0,0,1,0,0);pg2.globalAlpha=1;pg2.clearRect(0,0,W,H);pg2.setTransform(M);ctx=pg2;drawActor(a,s,M);ctx=pg;pg.save();pg.setTransform(1,0,0,1,0,0);pg.globalAlpha=s.al;if(s.blur>.6)pg.filter=`blur(${s.blur|0}px)`;pg.drawImage(pb2,0,0);pg.restore()}}
 for(const e of sc.links){if(t<e.t||t>e.t+e.d)continue;const h=HAND[e.from]||aim(sc,e.from,t,T),q=aim(sc,e.to,t,T),u=t-e.t;
  if(e.kind=='noose'){const a=cl((u-.15)/.5),k=ss(.6,.95,u),x=lerp(h[0],q[0],a),y=lerp(h[1],q[1]+20,a)-Math.sin(a*Math.PI)*260,rx=lerp(60,lerp(170,96,k),a),ry=lerp(60,lerp(80,34,k),a),tw=Math.sin(t*40)*3*k*(1-ss(1,1.5,u)),d=x>h[0]?-1:1;rope([0,1,2,3,4,5,6,7].map(i=>[x+Math.cos(i/8*TAU)*rx,y+Math.sin(i/8*TAU)*ry+tw]),1);rope([h,[lerp(h[0],x+d*rx,.5),lerp(h[1],y,.5)+(1-k)*70+tw*2],[x+d*rx,y]])}
  if(e.kind=='shoot'&&u<.4){const a=u/.4,x=lerp(h[0],q[0],a),y=lerp(h[1],q[1],a)-Math.sin(a*Math.PI)*60,r=Math.atan2(q[1]-h[1]-Math.cos(a*Math.PI)*190,q[0]-h[0]);J(x,y,r,()=>{ln([[-130,0],[20,0]],INK,13);ln([[-130,0],[20,0]],YEL,7);sh(poly([[14,-15],[56,0],[14,15]]),COL.silver,4);sh(poly([[-140,-14],[-100,0],[-140,14]]),RED,3)})}}
 if(sc.props.some(p=>p.front))props(true);
 ctx=g;g.save();g.setTransform(1,0,0,1,0,0);
 // a mask of the puppets on bare cloth keeps their own colours, while the light still shines through them
 g.globalCompositeOperation='multiply';g.globalAlpha=.16;g.drawImage(pb,13,9);g.globalAlpha=1;g.drawImage(pb,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.3;g.drawImage(pb,0,0);g.restore();
 g.setTransform(M);for(const p of sc.props)if(p.kind=='fire'&&!(p.hide!=null&&t>=p.hide)&&!(p.show!=null&&t<p.show))glow(p.x,GY-100*p.size,330*p.size,'#ff8a2a',.5+.1*Math.sin(T*13));
 for(const p of sc.props)if(p.brk!=null&&t>p.brk&&t<p.brk+1.8){const a=ss(0,.9,t-p.brk)*(1-ss(1.2,1.8,t-p.brk));glow(p.x,GY-190*p.size,190,'#ffffff',a);glow(p.x,GY-190*p.size,520,'#ffe9b0',a*.6)}
 for(const e of sc.links)if(e.kind=='beam'&&t>=e.t&&t<e.t+e.d){const h=HAND[e.from]||aim(sc,e.from,t,T),q=aim(sc,e.to,t,T),a=ss(0,.15,t-e.t)*(1-ss(e.d-.3,e.d,t-e.t));g.save();g.globalCompositeOperation='lighter';g.lineCap='round';for(const[w,c]of[[70,'rgba(255,170,60,.25)'],[34,'rgba(255,210,120,.5)'],[12,'rgba(255,255,240,.95)']]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w*(1+.2*Math.sin(t*40));g.beginPath();g.moveTo(...h);g.lineTo(...q);g.stroke()}g.restore();glow(q[0],q[1],240,'#ffe0a0',a)}
 const fl=.5+.22*Math.sin(T*9.1)+.16*Math.sin(T*15.7+1)+.12*Math.sin(T*27);g.globalCompositeOperation='multiply';g.fillStyle=radial(g,CX+Math.sin(T*3.3)*30,CY+Math.sin(T*2.7)*24,RAD*.96,[[0,`rgba(255,240,200,${fl*.12})`],[.6,`rgba(214,120,40,${.10+fl*.2})`],[1,`rgba(70,20,6,${.35+fl*.2})`]]);g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 if(ev(sc,'rain').some(e=>t>=e.t)){g.strokeStyle='rgba(225,235,255,.5)';g.lineWidth=3;g.beginPath();const r=RNG(3);for(let i=0;i<150;i++){const x=r()*W*1.2,y=(r()*GY+t*1500*(.8+r()*.4))%GY;g.moveTo(x-y*.12,y);g.lineTo(x-y*.12-7,y+56)}g.stroke()}
 g.drawImage(front,0,0);const nL=Math.round(W/150);for(let i=0;i<nL;i++)lamp((i+.5)*W/nL,LAMP,T,i);
 for(const h of heads){const x=h.x+Math.sin(T*.9+h.p)*5,y=h.y;g.fillStyle=h.row?'#050201':'#0b0403';g.beginPath();g.arc(x,y,h.r,0,TAU);if(h.b)g.arc(x-h.r*.75,y+h.r*.3,h.r*.42,0,TAU);g.ellipse(x,y+h.r*2.1,h.r*1.9,h.r*1.35,0,0,TAU);g.fill();g.strokeStyle='rgba(255,150,50,.35)';g.lineWidth=3;g.beginPath();g.arc(x,y,h.r-1,-2.6,-.55);g.stroke()}
 g.setTransform(1,0,0,1,0,0);
 if(cold){g.globalCompositeOperation='color';g.fillStyle=`rgba(110,140,190,${.5*cold})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
 for(const k of['flash','lightning'])for(const e of ev(sc,k))if(t>=e.t&&t<e.t+.5){const u=t-e.t,a=k=='flash'?.9*(1-ss(0,.35,u)):(u<.07||(u>.13&&u<.2)?.7:.25*(1-ss(.2,.5,u)));g.fillStyle=`rgba(255,250,232,${a})`;g.fillRect(0,0,W,H)}
 g.globalAlpha=.85;g.drawImage(vig,0,0);g.globalAlpha=1;
 const cut=Math.min(sc.t0>0?ss(0,.25,t-sc.t0):1,1-ss(.25,0,sc.t1-t)*(sc.t1<TOTAL?1:0),1-ss(TOTAL-.35,TOTAL,t));if(cut<1){g.fillStyle=`rgba(0,0,0,${1-cut})`;g.fillRect(0,0,W,H)}
 if(shot.card){const n=shot.card.length,sz=Math.round((WIDE?92:86)*1);g.globalAlpha=ss(.1,.45,t-shot.t0)*cut;shot.card.forEach((s,i)=>text(s,(WIDE?190:330)+i*sz*1.16,sz,'#ffe9a8','700 '+sz+'px Cin',.18));g.globalAlpha=1}
 for(const[a,b,s]of shot.cues)if(t>=a&&t<b){const big=WIDE?48:58,y=WIDE?H-80:1540;if(shot.label)text(shot.label,y-big*1.07,Math.round(big*.72),shot.color);text(s,y,big,'#ffffff')}
 return cv};
