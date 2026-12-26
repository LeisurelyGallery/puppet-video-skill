// Jointed puppets. People are built from a recipe (see puppets.json); animals from a kind and a colour.
// Every puppet faces RIGHT. Angles are radians; limbs hang down at 0 and NEGATIVE swings forward.
const COL={blue:'#4fa8e6',deepblue:'#2f6fc0',teal:'#2f8f8a',brown:'#c07a42',tan:'#f2a24e',fair:'#f6c27a',dark:'#8a5230',green:'#5aa04a',red:'#c8402c',grey:'#a79a8c',white:'#fff1cf',yellow:'#ffc23a',orange:'#f07a1c',black:'#2a1712',purple:'#7a4a9a',pink:'#e8729a',gold:'#e8a92c',crimson:'#d8261c',leaf:'#2f9a45',sky:'#2c8fd0',maroon:'#8a1f2a',silver:'#c9c4b8'};
const C=c=>COL[c]||c;
// ---- head ----
function eye(x,y,s,ang,fierce){J(x,y,ang,()=>{const p=new Path2D();p.moveTo(-50,4);p.quadraticCurveTo(-8,-34,46,-4);p.quadraticCurveTo(0,28,-50,4);sh(p,WHT,5);circ(4,-3,13.5,INK,1);ctx.fillStyle=fierce?'#e8301c':'#fff';ctx.beginPath();ctx.arc(8,-7,4,0,TAU);ctx.fill();ln([[-62,8],[-40,-12],[0,-30],[52,-12]],INK,6);ln([[-54,-26],[-20,-48],[20,-50],[58,fierce?-22:-34]],INK,fierce?13:9)},s,s)}
const PROFILE=[[-20,-104],[40,-98],[66,-66],[70,-40],[86,-12],[112,14],[104,24],[84,26],[98,38],[86,46],[96,58],[80,68],[84,88],[62,106],[22,108],[-10,92],[-52,60],[-74,10],[-70,-60]];
function face(col){sh(blob([[-46,30],[22,86],[18,168],[-52,168]]),col);sh(blob(PROFILE),col);ln([[90,47],[74,46],[60,40]],INK,4.5);ln([[96,18],[84,12],[82,2]],INK,3.5);sh(blob([[72,40],[98,38],[88,46],[96,57],[78,57]]),RED,3)}
function crown(HO,c1,c2,c3,h=190){for(let i=0;i<5;i++){const a=i/4,y=-82-a*h*.72,w=78*(1-a*.62),p=new Path2D();p.moveTo(-w,y);p.quadraticCurveTo(0,y+22,w,y);p.lineTo(w*.86,y-h*.2);p.quadraticCurveTo(0,y-h*.2+16,-w*.86,y-h*.2);p.closePath();sh(p,[c1,YEL,c2,YEL,c3][i],5);for(const s of[-1,1])circ(s*w*1.02,y-h*.09,9-i,c1,3);holes(HO,[[-w*.74,y-h*.07],[0,y-h*.07+13],[w*.74,y-h*.07]],3-i*.3,13);if(i%2==0)ros(HO,0,y-h*.075,20-i*2,YEL,c2,WHT,6)}
 const t=-82-h*.96;circ(0,t,20,YEL);circ(0,t-26,12,c1);sh(blob([[-7,t-36],[0,t-66],[7,t-36]]),YEL,4);HO.push([0,t,6]);band(HO,[[-74,-70],[-10,-62],[66,-74]],24,YEL,c1,9)}
const HEADGEAR={
 crown:{back(HO,h){sh(blob([[-60,-70],[-96,-20],[-106,60],[-80,120],[-50,90],[-30,20]]),h);for(let i=0;i<5;i++)HO.push([-88+i*3,-10+i*24,3])},top(HO,h,c,r){crown(HO,...c,r.crownHeight)}},
 tiara:{back(HO,h){HEADGEAR.long.back(HO,h)},top(HO,h,c){HEADGEAR.long.top(HO,h,c);J(0,-22,0,()=>crown(HO,...c,96))}},
 jata:{back(HO,h){sh(blob([[-60,-60],[-120,0],[-140,90],[-116,160],[-96,110],[-76,150],[-60,90],[-36,30]]),h);for(let i=0;i<4;i++)ln([[-74-i*12,-20+i*8],[-88-i*10,50],[-78-i*9,120]],INK,3.4)},
  top(HO,h){sh(blob([[60,-84],[64,-62],[0,-70],[-50,-40],[-78,-30],[-90,-90],[-60,-150],[-50,-210],[0,-262],[46,-214],[52,-150]]),h);for(let i=0;i<4;i++)ln([[-66+i*12,-110-i*38],[0,-96-i*40],[50-i*5,-110-i*36]],INK,4);holes(HO,[[-50,-86],[0,-78],[48,-90]],3.2,13);holes(HO,[[-34,-170],[0,-160],[36,-170]],3,12)}},
 bun:{back(){},top(HO,h,c){sh(blob([[44,-98],[62,-70],[20,-76],[-20,-58],[-40,-10],[-44,40],[-76,20],[-86,-50],[-52,-112],[0,-122]]),h);holes(HO,[[20,-92],[-24,-86],[-60,-46],[-64,4]],2.8,13);circ(-26,-146,34,h);for(let i=0;i<8;i++)HO.push([-26+Math.cos(i*.785)*20,-146+Math.sin(i*.785)*20,2.8]);band(HO,[[-56,-118],[-26,-112],[4,-122]],14,YEL,c[0],5)}},
 short:{back(){},top(HO,h){sh(blob([[52,-100],[66,-70],[24,-78],[-16,-58],[-36,-10],[-42,50],[-78,44],[-92,-30],[-70,-104],[-10,-132]]),h);holes(HO,[[30,-98],[-20,-98],[-64,-50],[-66,20]],2.8,13)}},
 long:{back(HO,h){sh(blob([[-40,-90],[-90,-40],[-112,50],[-118,150],[-86,186],[-52,160],[-30,80],[-20,-20]]),h);for(let i=0;i<3;i++)ln([[-70-i*8,-20],[-84-i*9,60],[-84-i*8,140]],INK,3.2)},
  top(HO,h,c){sh(blob([[50,-100],[66,-68],[20,-78],[-18,-56],[-38,-8],[-40,44],[-80,60],[-96,-20],[-72,-104],[-10,-128]]),h);holes(HO,[[30,-98],[-20,-96],[-62,-50],[-66,24]],2.8,13);ln([[-10,-124],[26,-108],[62,-72]],INK,9);ln([[-10,-124],[26,-108],[62,-72]],YEL,5);circ(66,-66,8,c[0],3);for(let i=0;i<5;i++)circ(-66-i*5,-66+i*22,11,i%2?WHT:c[1],3)}},
 veil:{back(HO,h,c){sh(blob([[-30,-120],[-96,-70],[-128,60],[-150,190],[-70,206],[-30,120],[-20,0]]),c[0]);holes(HO,[[-104,-20],[-122,80],[-134,176]],3.4,17)},
  top(HO,h,c){sh(blob([[56,-96],[62,-72],[20,-78],[-24,-50],[-40,30],[-60,60],[-60,-60],[-10,-112]]),h,4);sh(blob([[58,-112],[46,-92],[-4,-94],[-44,-56],[-56,40],[-64,150],[-120,160],[-110,0],[-86,-100],[-10,-146]]),c[0]);band(HO,[[56,-104],[-4,-104],[-52,-58],[-62,40],[-74,150]],13,YEL,c[1],0)}},
 turban:{back(){},top(HO,h,c){sh(blob([[-30,-70],[-52,20],[-80,30],[-86,-60]]),h,4);sh(blob([[-60,-60],[-130,-10],[-140,80],[-108,96],[-84,30],[-50,-30]]),c[1]);sh(blob([[74,-88],[66,-60],[-10,-58],[-80,-50],[-104,-100],[-70,-160],[0,-186],[62,-156]]),c[0]);for(let i=0;i<4;i++)ln([[-88+i*16,-70-i*26],[-10,-84-i*24],[70-i*8,-78-i*24]],i%2?YEL:INK,i%2?7:4);ros(HO,34,-112,24,YEL,c[1],WHT);sh(blob([[26,-134],[16,-190],[40,-226],[50,-180],[42,-134]]),WHT,4)}},
 helmet:{back(HO,h){sh(blob([[-50,-40],[-92,10],[-96,80],[-56,80],[-34,20]]),h)},top(HO,h,c){sh(blob([[72,-82],[64,-56],[0,-64],[-46,-40],[-60,30],[-92,20],[-98,-70],[-56,-136],[10,-146],[58,-122]]),COL.gold);band(HO,[[70,-72],[0,-78],[-50,-50],[-74,18]],16,c[0],YEL,0);holes(HO,[[-70,-90],[0,-118],[50,-104]],3,14);sh(blob([[-8,-140],[-30,-200],[-90,-210],[-130,-150],[-100,-160],[-60,-150],[-30,-130]]),c[0]);circ(-6,-146,13,YEL)}},
 bald:{back(){},top(HO,h){sh(blob([[-60,-84],[-96,-70],[-116,-20],[-100,30],[-92,-20],[-72,-50]]),h,5)}}};
const BEARD={none(){},
 moustache(HO,h){sh(blob([[96,30],[70,22],[40,34],[10,30],[-6,8],[-14,20],[2,50],[40,52],[74,42]]),h,2)},
 short(HO,h){BEARD.moustache(HO,h);sh(blob([[-46,30],[-20,50],[30,72],[72,66],[92,90],[70,128],[20,126],[-30,96]]),h,4);sh(blob([[72,44],[96,42],[90,56],[76,58]]),RED,2.5);for(let i=0;i<4;i++)ln([[-14+i*22,74+i*4],[-6+i*22,106+i*3]],INK,3)},
 long(HO,h){sh(blob([[-46,30],[-20,50],[30,72],[74,64],[94,96],[96,170],[70,250],[48,276],[24,220],[0,140],[-34,90]]),h,5);for(let i=0;i<4;i++)ln([[-6+i*22,84],[12+i*18,150],[32+i*10,216]],INK,3.2);BEARD.moustache(HO,h);sh(blob([[74,46],[96,44],[90,56],[78,58]]),RED,2.5)}};
const MARK={none(){},shaiva(){for(const y of[-68,-60,-52])ln([[36,y],[66,y+3]],WHT,4)},vaishnava(){ln([[50,-70],[48,-46],[60,-44],[66,-66]],WHT,5);ln([[58,-66],[55,-48]],RED,4)},dot(){circ(62,-52,8,RED,2.5)}};
function extras(HO,list,on,anchor){for(const s of list||[]){if((s.on||'head')!=on)continue;const w=s.line??6;if(s.circle)circ(s.circle[0],s.circle[1],s.circle[2],C(s.color),w);else if(s.stroke)(ln(s.points,INK,s.stroke+6),ln(s.points,C(s.color),s.stroke));else sh(s.sharp?poly(s.points):blob(s.points),C(s.color),w);if(s.holes)holes(HO,s.holes,3,13)}}
function earring(HO,x,y,r=22){circ(x,y-r-8,7,YEL,3);ros(HO,x,y,r,YEL,RED,GRN);circ(x,y+r+6,7,RED,3)}
// ---- limbs ----
function hand(col,fist){if(fist){sh(blob([[-14,-6],[14,-8],[24,10],[18,32],[-12,34],[-22,14]]),col,5);for(const y of[6,16,26])ln([[2,y],[20,y-2]],INK,3)}else{sh(blob([[-13,-8],[13,-8],[20,14],[14,40],[10,72],[2,74],[-2,46],[-8,68],[-16,64],[-14,40],[-28,34],[-34,22],[-20,14]]),col,5);ln([[4,38],[5,62]],INK,2.6)}}
const upperArm=(col,c1,w,sleeve)=>part(-60,-50,60,152,HO=>{const L=112;sh(blob([[-w,-8],[-w*.7,-w],[w*.7,-w],[w,-8],[w*.86,L*.5],[w*.72,L+8],[0,L+18],[-w*.72,L+8],[-w*.9,L*.5]]),col);if(sleeve)sh(blob([[-w-3,-8],[-w*.7,-w-3],[w*.7,-w-3],[w+3,-8],[w+2,L*.42],[-w-2,L*.42]]),sleeve);band(HO,[[-w,L*.42],[0,L*.47],[w,L*.42]],18,YEL,c1,7);if(!sleeve)circ(0,L*.32,12,c1,4);HO.push([0,L*.32,4]);holes(HO,[[-w*.5,2],[-w*.45,L*.3]],2,10);knot(0,0)});
const foreArm=(col,c1,w,fist)=>part(-60,-40,60,200,HO=>{const L=98;sh(blob([[-w,-4],[0,-w],[w,-4],[w*.8,L*.5],[w*.62,L],[-w*.62,L],[-w*.95,L*.45]]),col);J(0,L+6,0,()=>hand(col,fist));band(HO,[[-w*.9,L-14],[w*.9,L-14]],15,YEL,c1);band(HO,[[-w*.9,L-34],[w*.9,L-34]],10,c1,YEL);knot(0,0)});
const halo=(r,c1,c2)=>part(-r-30,-r-30,r+30,r+30,HO=>{for(let i=0;i<26;i++){const a=i/26*TAU;J(Math.cos(a)*r,Math.sin(a)*r,a,()=>sh(blob([[-14,-14],[22,0],[-14,14]]),i%2?c1:YEL,4))}circ(0,0,r,c1,6);circ(0,0,r*.8,YEL,4);circ(0,0,r*.68,c2,4);for(let i=0;i<30;i++){const a=i/30*TAU;HO.push([Math.cos(a)*r*.9,Math.sin(a)*r*.9,4.2]);HO.push([Math.cos(a)*r*.74,Math.sin(a)*r*.74,2.6])}});
// ---- things to hold (grip at 0,0; "up" is -y) ----
const stickItem=(len,c)=>{sh(poly([[-8,-len],[8,-len],[8,len*.72],[-8,len*.72]]),c);for(let i=0;i<len/18;i++)ln([[-7,-len+16+i*30],[7,-len+26+i*30]],INK,3.4)};
const ITEM_ART={
 mace:[80,330,150,HO=>{sh(poly([[-10,-160],[10,-160],[10,130],[-10,130]]),ORG);for(let i=0;i<9;i++)ln([[-9,-140+i*30],[9,-128+i*30]],INK,4);circ(0,136,13,YEL);circ(0,-220,62,YEL,7);for(let i=-2;i<3;i++)ln([[i*20,-276+Math.abs(i)*8],[i*30,-220],[i*20,-164-Math.abs(i)*8]],i%2?RED:INK,4);band(HO,[[-58,-220],[0,-210],[58,-220]],18,RED,YEL);circ(0,-294,14,RED)}],
 trident:[100,430,240,HO=>{stickItem(270,YEL);sh(blob([[-10,-250],[-66,-270],[-78,-330],[-70,-392],[-56,-330],[-44,-298],[-14,-286],[-14,-340],[0,-410],[14,-340],[14,-286],[44,-298],[56,-330],[70,-392],[78,-330],[66,-270],[10,-250]]),YEL);circ(0,-262,15,RED);holes(HO,[[0,-370],[0,-290]],2.6,14);sh(blob([[8,-236],[70,-226],[40,-210],[74,-190],[8,-196]]),RED,4)}],
 spear:[60,430,240,HO=>{stickItem(300,ORG);sh(blob([[0,-420],[30,-350],[10,-300],[-10,-300],[-30,-350]]),COL.silver);HO.push([0,-345,5]);band(HO,[[-14,-292],[14,-292]],14,RED,YEL)}],
 staff:[60,300,240,HO=>{stickItem(270,'#a8641f');circ(0,-274,16,YEL)}],
 sword:[70,330,70,HO=>{sh(blob([[-13,-40],[-16,-180],[4,-300],[24,-250],[17,-140],[13,-40]]),COL.silver);holes(HO,[[0,-70],[0,-220]],3,18);sh(blob([[-46,-36],[0,-24],[46,-36],[40,-16],[-40,-16]]),YEL);sh(poly([[-9,-18],[9,-18],[9,40],[-9,40]]),RED);circ(0,46,14,YEL)}],
 bow:[120,260,260,HO=>{const b=[[-70,-230],[-20,-190],[20,-90],[8,0],[20,90],[-20,190],[-70,230]];ln([[-70,-230],[-70,230]],INK,4);ln(b,INK,24);ln(b,ORG,16);along(b,30,(x,y)=>circ(x,y,5,YEL,2.5));band(HO,[[8,-26],[8,26]],20,RED,YEL)}],
 lotus:[80,170,90,HO=>{ln([[0,-60],[6,0],[-4,80]],INK,15);ln([[0,-60],[6,0],[-4,80]],GRN,8);for(const[a,c]of[[-.9,COL.pink],[.9,COL.pink],[-.45,'#f4a0bc'],[.45,'#f4a0bc'],[0,COL.pink]])J(0,-60,a,()=>sh(blob([[-20,-10],[-20,-54],[0,-94],[20,-54],[20,-10]]),c,4));HO.push([0,-100,4])}],
 book:[80,60,60,HO=>{for(let i=0;i<4;i++)sh(poly([[-66,-34+i*15],[66,-40+i*15],[66,-26+i*15],[-66,-20+i*15]]),i%2?'#e8c88a':'#d8a860',4);band(HO,[[-20,-36],[-20,30]],9,RED,YEL)}],
 pot:[80,90,80,HO=>{sh(blob([[-26,-56],[26,-56],[20,-40],[56,0],[44,50],[0,64],[-44,50],[-56,0],[-20,-40]]),COL.gold);band(HO,[[-54,4],[0,14],[54,4]],16,RED,YEL);holes(HO,[[-34,38],[34,38]],3,14)}],
 torch:[70,230,130,HO=>{stickItem(130,'#a8641f');sh(blob([[-26,-126],[26,-126],[18,-96],[-18,-96]]),YEL);sh(blob([[-28,-128],[-34,-164],[-8,-184],[4,-222],[20,-176],[34,-156],[24,-128]]),ORG,4);sh(blob([[-12,-130],[-12,-160],[4,-180],[14,-150],[10,-130]]),YEL,2)}],
 drum:[60,50,60,HO=>{sh(poly([[-46,-32],[46,32],[46,-32],[-46,32]]),RED);circ(0,0,8,YEL);HO.push([-34,0,3],[34,0,3]);ln([[0,0],[14,40]],INK,3.5)}],
 conch:[70,60,60,HO=>{sh(blob([[-56,-6],[-30,-36],[10,-40],[44,-20],[58,14],[20,34],[-20,24]]),WHT);for(let i=0;i<3;i++)ln([[-24+i*20,-32],[-14+i*20,-4],[-22+i*20,20]],INK,3)}],
 discus:[90,90,90,HO=>{for(let i=0;i<14;i++)J(0,0,i/14*TAU,()=>sh(poly([[-13,-58],[0,-82],[13,-58]]),RED,3.5));circ(0,0,60,YEL);circ(0,0,34,ORG);circ(0,0,14,RED);for(let i=0;i<12;i++)HO.push([Math.cos(i/12*TAU)*47,Math.sin(i/12*TAU)*47,4])}],
 flute:[220,30,30,HO=>{sh(poly([[-90,-9],[200,-9],[200,9],[-90,9]]),'#d8a03c',5);holes(HO,[[-40,0],[140,0]],4,24);band(HO,[[180,-8],[180,8]],12,RED,YEL)}],
 noose:[90,40,180,HO=>{for(const[c,w]of[[INK,17],[ORG,10]])ln([[0,-6],[46,30],[52,90],[0,140],[-52,90],[-46,30]],c,w,1);along([[0,-6],[46,30],[52,90],[0,140],[-52,90],[-46,30],[0,-6]],18,(x,y)=>circ(x,y,2.6,WHT,.1))}]};
const ITEMS={};const item=n=>ITEMS[n]||(ITEMS[n]=part(-ITEM_ART[n][0],-ITEM_ART[n][1],ITEM_ART[n][0]+ (n=='flute'?10:0),ITEM_ART[n][2],ITEM_ART[n][3]));

// ---- people ----
function buildPerson(r){const skin=C(r.skin||'brown'),c=(r.colors||['red','green','orange']).map(C);while(c.length<3)c.push(YEL);const hair=C(r.hair||'black'),fem=!!r.woman,w=r.width||(fem?.78:.98),aw=fem?19:24,gear=HEADGEAR[r.head||'short'],long=/skirt|sari|robe/.test(r.clothes||'dhoti'),top=/sari|robe/.test(r.clothes||'')||fem;
 const orn=r.ornaments||'royal',b={r,long,arms4:r.arms==4,w};
 if(r.halo)b.halo=halo(r.crownHalo||140,c[0],c[1]);
 b.head=part(-190,-380,190,300,HO=>{gear.back(HO,hair,c);extras(HO,r.shapes,'behind');face(skin);eye(30,-23,.92,r.fierce?.12:0,r.fierce);BEARD[r.beard||'none'](HO,hair);
  if(r.fangs){sh(poly([[72,56],[82,56],[79,80]]),WHT,2.5);sh(poly([[60,54],[69,56],[65,74]]),WHT,2.5)}
  gear.top(HO,hair,c,r);MARK[r.mark||'none']();
  if(r.crescent){const m=new Path2D();m.arc(30,-226,40,-.5,2.9);m.quadraticCurveTo(34,-206,30+40*Math.cos(-.5),-226+40*Math.sin(-.5));m.closePath();sh(m,WHT,5)}
  if(r.thirdEye)J(62,-56,1.35,()=>{const p=new Path2D();p.moveTo(-46,0);p.quadraticCurveTo(0,-34,46,0);p.quadraticCurveTo(0,30,-46,0);sh(p,YEL,9);circ(0,0,13,RED,3)},.36,.36);
  if(r.horns)for(const s of[0,1])sh(blob([[28-s*70,-96],[44-s*80,-150],[80-s*116,-190],[84-s*140,-214],[40-s*100,-196],[6-s*70,-150],[-2-s*66,-100]]),WHT,5);
  if(r.nosering){ctx.strokeStyle=INK;circ(92,28,9,YEL,3)}
  if(orn!='none')earring(HO,-32,54,orn=='royal'?24:16);extras(HO,r.shapes,'head')});
 b.torso=part(-150,-210,150,130,HO=>{sh(blob([[-64*w,-150],[-92*w,-128],[-88*w,-90],[-62*w,-40],[-56*w,14],[56*w,14],[60*w,-40],[86*w,-90],[92*w,-128],[62*w,-150],[0,-160]]),skin);
  if(top){const lo=/robe/.test(r.clothes)?14:-62;sh(blob([[-60*w,-150],[-92*w,-128],[-88*w,-90],[-66*w,lo-6],[-50*w,lo+6],[50*w,lo+6],[66*w,lo-6],[88*w,-90],[92*w,-128],[60*w,-150],[0,-120]]),c[1]);holes(HO,[[-60*w,-100],[0,-84],[60*w,-100]],3,15)}else ln([[-44*w,-62],[-12,-50],[0,-66],[14,-50],[46*w,-62]],INK,3.5);
  if(!/robe/.test(r.clothes||''))HO.push([0,-22,3.6]);
  if(r.thread){const q=[[-60*w,-140],[-6,-70],[52*w,4]];ln(q,INK,9);ln(q,WHT,4.5)}
  if(/sari/.test(r.clothes||'')){const q=[[-74*w,-136],[-20,-80],[50*w,0]];ln(q,INK,46);ln(q,c[0],39);ln([[-60*w,-146],[-2,-86],[64*w,-10]],YEL,7);holes(HO,q,3.4,16)}
  if(orn=='royal'){band(HO,[[-50*w,-146],[-26,-112],[0,-102],[26,-112],[50*w,-146]],20,YEL,c[0],8);band(HO,[[-70*w,-140],[-40*w,-70],[0,-44],[40*w,-70],[70*w,-140]],13,c[1]==skin?RED:c[1],YEL,6);ros(HO,0,-44,19,YEL,c[0],WHT);for(const s of[-1,1])ros(HO,s*92*w,-128,24,YEL,c[0],c[1])}
  if(orn=='beads')along([[-54*w,-142],[-28,-84],[0,-64],[28,-84],[54*w,-142]],18,(x,y)=>circ(x,y,9,'#a8431c',3.2));
  if(orn=='simple')band(HO,[[-46*w,-146],[0,-112],[46*w,-146]],15,YEL,c[0],5);
  if(r.snake){const q=[[-54,-150],[-74,-108],[-20,-92],[44,-110],[66,-86],[60,-58]];ln(q,INK,19);ln(q,GRN,12);circ(60,-54,12,GRN,4)}
  extras(HO,r.shapes,'torso');
  if(!long){const p=blob([[-64*w,-6],[64*w,-6],[80*w,70],[30,104],[0,86],[-34,104],[-80*w,66]]);sh(p,c[0]);if(r.tiger){const q=RNG(3);for(let i=0;i<20;i++){const x=(q()-.5)*120,y=18+q()*62;ln([[x-7,y],[x,y+6],[x+9,y]],INK,5)}}else for(let i=-3;i<4;i++)ln([[i*12,10],[i*19,78]],INK,3)}
  band(HO,[[-62*w,0],[0,10],[62*w,0]],22,YEL,c[1],8)});
 const cloth=long||r.clothes=='dhoti'||!r.clothes;
 b.thigh=part(-60,-50,60,190,HO=>{sh(blob([[-40,-20],[0,-38],[40,-20],[36,70],[24,146],[-22,146],[-36,70]]),cloth&&!r.tiger?c[0]:skin);if(cloth&&!r.tiger)for(let i=0;i<5;i++)ln([[-34,2+i*26],[0,12+i*26],[34,2+i*26]],i%2?YEL:INK,3.4);band(HO,[[-30,132],[0,138],[30,132]],16,YEL,c[1],6);knot(0,0)});
 b.shin=part(-50,-40,120,200,HO=>{sh(blob([[-24,-10],[0,-26],[24,-10],[24,50],[14,132],[-14,132],[-24,50]]),skin);sh(blob([[-20,126],[14,122],[54,142],[88,150],[82,164],[-20,164]]),skin,5);band(HO,[[-20,112],[20,112]],15,YEL,c[0],7);knot(0,0)});
 b.tuck=part(-50,-40,60,230,HO=>{sh(blob([[-24,-10],[0,-26],[24,-10],[24,50],[16,130],[24,164],[14,206],[-6,212],[-18,160],[-16,120],[-24,50]]),skin);ln([[4,190],[8,208]],INK,3);band(HO,[[-20,112],[20,112]],15,YEL,c[0],7);knot(0,0)});
 if(long){b.skirt=part(-150,-20,150,350,HO=>{sh(blob([[-58*w,-6],[58*w,-6],[84,120],[112,268],[56,286],[0,276],[-56,286],[-112,268],[-84,120]]),c[0]);for(let i=-3;i<4;i++)ln([[i*11,16],[i*20,130],[i*30,256]],i%2?YEL:INK,3.4);band(HO,[[-104,250],[-54,266],[0,256],[54,266],[104,250]],22,YEL,c[1],9);band(HO,[[-92,196],[0,206],[92,196]],11,c[1],YEL,0);for(let i=-2;i<3;i++)HO.push([i*32,160,4]);band(HO,[[-60*w,0],[0,10],[60*w,0]],22,YEL,c[1],8)});
  b.fold=part(-170,-80,200,130,HO=>{sh(blob([[-140,38],[-108,38],[-104,84],[-134,96],[-150,70]]),skin,5);sh(blob([[-60*w,-40],[60*w,-40],[130,16],[150,60],[110,92],[-60,92],[-128,84],[-110,40]]),c[0]);for(let i=0;i<7;i++)ln([[-40+i*18,-30+i*3],[-40+i*24,20+i*3],[-60+i*28,74]],i%2?YEL:INK,3.4);band(HO,[[-116,76],[0,84],[128,72]],16,YEL,c[1],7);holes(HO,[[-60,30],[100,36]],3.2,20)})}
 const sl=top?c[1]:0;b.ua=upperArm(skin,c[0],aw,sl);b.fa=foreArm(skin,c[0],aw*.82,false);b.ff=foreArm(skin,c[0],aw*.82,true);return b}

// body positions: H = hip height above the ground; [l1,k1] far leg hip/knee; [l2,k2] near leg; rot = whole body; lean = upper body
const POSES={stand:{H:360,l1:-.1,k1:.05,l2:.1,k2:.05,rot:0,lean:0},kneel:{H:138,l1:-1.15,k1:2.65,l2:-1.3,k2:2.8,rot:0,lean:.04,low:1},sit:{H:248,l1:-1.35,k1:1.35,l2:-1.48,k2:1.5,rot:0,lean:0,low:1},lotus:{H:120,l1:1.3,k1:-2.75,l2:-1.3,k2:2.75,rot:0,lean:0,low:1},bow:{H:345,l1:-.25,k1:.3,l2:.12,k2:.1,rot:0,lean:.75},stride:{H:325,l1:-.6,k1:.35,l2:.5,k2:.12,rot:0,lean:.08},ride:{H:0,l1:-1.3,k1:1.3,l2:-1.3,k2:1.3,rot:0,lean:0},fall:{H:360,l1:-.2,k1:.3,l2:.1,k2:.15,rot:-1.52,lean:0}};
// arm gestures: bu/bf = back arm shoulder/elbow, fu/ff = front arm, head tilt, item = tilt of the thing held
const ARMS={rest:{bu:.22,bf:-.3,fu:-.12,ff:-.35,head:0,item:0},talk:{bu:.2,bf:-.45,fu:-.6,ff:-1.15,head:0,item:.1},point:{bu:.25,bf:-.5,fu:-1.5,ff:-.06,head:-.03,item:1.2},raise:{bu:2.5,bf:.35,fu:-2.5,ff:-.35,head:-.14,item:0},pray:{bu:-1.2,bf:-.37,fu:.25,ff:-2.4,head:.06,item:0},bless:{bu:.2,bf:-.4,fu:-1.0,ff:-1.75,head:.03,item:0},reach:{bu:-1.25,bf:-.2,fu:-1.2,ff:-.3,head:0,item:.4},hold:{bu:.2,bf:-.4,fu:-.55,ff:-.95,head:0,item:0},hips:{bu:.75,bf:-1.5,fu:-.75,ff:1.5,head:-.04,item:0},cry:{bu:.1,bf:-.3,fu:-.55,ff:-2.35,head:.3,item:0},strike:{bu:.5,bf:-.6,fu:-1.75,ff:-.25,head:.05,item:1.25},windup:{bu:-.9,bf:-.4,fu:-2.9,ff:-.5,head:-.08,item:-.6},aim:{bu:-1.1,bf:-2.0,fu:-1.55,ff:-.03,head:.02,item:0},flute:{bu:-1.0,bf:-1.35,fu:-.35,ff:-2.1,head:.08,item:0}};
const mixo=(a,b,k)=>{const o={};for(const n in b)o[n]=lerp(a[n]??0,b[n]??0,k);return o};
const inv=new DOMMatrix();let HAND={};
function armDraw(u,f,x,y,a,b,it,tilt,rec){J(x,y,a,()=>{J(0,112,b,()=>{if(it)J(0,122,-(a+b)+tilt,()=>D(item(it)));D(f);if(rec)rec(ctx.getTransform())});D(u)})}
// p: pose numbers, a: arm numbers, s: extras {hold,hold2,rider,wave,rec}
function drawPerson(b,p,a,s){J(0,0,p.rot,()=>{ctx.translate(0,-p.H);const w=b.w,r=b.r;
 J(0,0,p.lean,()=>{if(b.arms4){const bh=r.backHolds||[];armDraw(b.ua,b.fa,-78*w,-136,.85+s.wave,1.9+s.wave*2,bh[0],0);armDraw(b.ua,b.ff,78*w,-136,-2.0-s.wave,-.5+s.wave,bh[1],0)}
  armDraw(b.ua,s.hold2?b.ff:b.fa,-84*w,-124,a.bu,a.bf,s.hold2,0)});
 const leg=(x,h,k)=>J(x,60,h,()=>{J(0,136,k,()=>D(Math.abs(h+k)>.9?b.tuck:b.shin));D(b.thigh)});
 if(s.rider)J(6,20,p.l2,()=>{J(0,136,p.k2,()=>D(b.shin));D(b.thigh)});
 else if(b.long&&s.low>.5)J(0,38,0,()=>D(b.fold));
 else{const k=b.long?.55:1;leg(-26,p.l1*k,p.k1*k);leg(28,p.l2*k,p.k2*k);if(b.long)J(0,4,(p.l1+p.l2)*.1,()=>D(b.skirt))}
 J(0,0,p.lean,()=>{if(b.halo)J(4,-250,a.head*.5,()=>D(b.halo));D(b.torso);if(b.long&&!s.rider&&s.low<=.5);J(2,-138,a.head,()=>J(6,-114,0,()=>D(b.head)));armDraw(b.ua,s.hold?b.ff:b.fa,84*w,-122,a.fu,a.ff,s.hold,a.item,s.rec)})})}

// ---- animals ----
const ANIMALS={buffalo:{col:'#6a5a86'},bull:{col:'#efe0c0'},horse:{col:'#c98a4a'},deer:{col:'#d8923c',s:.62},lion:{col:'#e8a53a',s:.8},elephant:{col:'#9a94a8',s:1.12}};
const ANIMAL_HEAD={
 bovine(HO,B,k){sh(blob([[-90,-70],[0,-96],[80,-80],[110,0],[60,70],[-60,110],[-104,40]]),B);for(let i=0;i<4;i++)ln([[-66+i*30,-66],[-54+i*30,0],[-70+i*30,70]],INK,3);band(HO,[[-10,-88],[34,0],[-10,92]],22,YEL,RED,9);sh(blob([[60,-84],[130,-86],[190,-26],[250,52],[256,92],[220,112],[180,100],[120,60],[60,34],[40,-30]]),B);
  if(k=='bull')sh(blob([[80,-84],[66,-120],[84,-168],[100,-170],[96,-126],[106,-88]]),WHT);else{sh(blob([[70,-84],[30,-128],[-30,-150],[-92,-128],[-116,-92],[-60,-112],[-14,-106],[30,-70],[72,-56]]),WHT)}
  sh(blob([[60,-50],[20,-46],[-16,-20],[10,-14],[56,-26]]),ORG,5);eye(134,-28,.72,.5,k=='buffalo');circ(232,72,8,BLK,2);ln([[248,98],[214,90],[190,84]],INK,4.5);band(HO,[[178,-40],[172,20],[150,74]],12,RED,YEL)},
 buffalo(HO,B){this.bovine(HO,B,'buffalo')},bull(HO,B){this.bovine(HO,B,'bull')},
 horse(HO,B){sh(blob([[-110,-40],[-20,-150],[40,-210],[110,-190],[96,-110],[60,0],[-20,110],[-110,60]]),B);sh(blob([[30,-226],[110,-226],[170,-150],[214,-80],[206,-46],[168,-44],[110,-100],[50,-130]]),B);sh(blob([[56,-220],[56,-270],[80,-262],[88,-222]]),B,5);sh(blob([[60,-240],[10,-220],[-60,-120],[-110,-30],[-130,-60],[-90,-150],[-30,-230],[30,-262]]),BLK);eye(112,-166,.6,.55,0);circ(194,-66,6,BLK,2);band(HO,[[152,-170],[140,-120],[124,-92]],11,RED,YEL);band(HO,[[-20,-110],[40,-40],[-10,80]],18,YEL,RED,8)},
 deer(HO,B){sh(blob([[-100,-20],[-30,-120],[20,-190],[70,-170],[60,-90],[20,10],[-40,90],[-110,60]]),B);sh(blob([[10,-206],[70,-206],[130,-150],[160,-112],[146,-92],[90,-104],[30,-130]]),B);sh(blob([[20,-196],[-30,-226],[-50,-206],[-10,-176]]),B,5);for(const s of[0,1]){const q=[[30+s*24,-204],[10+s*30,-270],[30+s*40,-330]];ln(q,INK,16);ln(q,WHT,9);const z=[[14+s*30,-262],[60+s*36,-290]];ln(z,INK,14);ln(z,WHT,7)}eye(82,-160,.58,.4,0);circ(150,-108,7,BLK,2);for(let i=0;i<5;i++)circ(-60+i*18,20-i*26,6,WHT,2)},
 lion(HO,B){for(let i=0;i<16;i++){const a=i/16*TAU;J(40+Math.cos(a)*110,-60+Math.sin(a)*110,a,()=>sh(blob([[-40,-30],[40,-8],[58,0],[40,14],[-40,30]]),i%2?'#a8501c':ORG,5))}circ(40,-60,108,'#a8501c',6);sh(blob([[0,-130],[80,-136],[130,-90],[170,-50],[172,-16],[120,20],[50,20],[-10,-30]]),B);eye(96,-82,.66,.2,1);circ(166,-46,10,BLK,2);ln([[166,-14],[136,-6],[112,-16]],INK,5);sh(poly([[136,-8],[146,-8],[142,14]]),WHT,2.5);circ(16,-134,20,B,5)},
 elephant(HO,B){sh(blob([[-70,-110],[40,-170],[130,-130],[160,-40],[170,60],[178,160],[210,196],[190,222],[140,196],[124,110],[96,50],[0,70],[-80,20]]),B);for(let i=0;i<6;i++)ln([[136-i,40+i*26],[166+i*1,34+i*26]],INK,3.4);sh(blob([[92,44],[150,84],[210,70],[206,86],[150,106],[88,74]]),WHT);sh(blob([[-60,-110],[20,-90],[30,0],[-10,70],[-70,50],[-100,-30]]),shade(B,.86));holes(HO,[[-60,-70],[-6,-60],[-6,20]],3.2,15);eye(92,-54,.62,.1,0);band(HO,[[30,-164],[90,-120],[140,-110]],24,RED,YEL,10);ros(HO,96,-122,22,YEL,RED,WHT)}};
function buildAnimal(r){const k=r.animal,d=ANIMALS[k],B=C(r.color||d.col),sad=r.saddle!==false&&!/deer|lion/.test(k),b={k,s:d.s||1};const lw=k=='elephant'?46:/deer|horse/.test(k)?27:34;
 const leg=(L,w)=>part(-70,-60,70,L+40,HO=>{sh(blob([[-w,-10],[0,-w],[w,-10],[w*.7,L*.6],[w*.52,L+6],[-w*.52,L+6],[-w*.8,L*.5]]),B);holes(HO,[[0,18],[0,L-14]],2.8,14);knot(0,0)});
 b.th=leg(108,lw);b.sn=part(-70,-40,70,150,HO=>{const L=94,w=lw*.58;sh(blob([[-w,-8],[0,-w],[w,-8],[w*.62,L*.5],[w*.8,L],[-w*.8,L],[-w*.66,L*.5]]),B);sh(poly([[-w*.95,L-4],[w*.95,L-4],[w*1.3,L+26],[-w*1.1,L+26]]),k=='lion'?B:BLK);if(sad)band(HO,[[-w*.8,L-16],[w*.8,L-16]],13,YEL,RED);knot(0,0)});
 const thin=/deer|horse|lion/.test(k)?.8:1;
 b.body=part(-330,-190,330,190,HO=>{ctx.scale(1,thin);sh(blob([[-290,-90],[-200,-138],[-60,-120],[80,-138],[210,-150],[286,-90],[296,0],[250,86],[120,120],[-60,132],[-210,112],[-288,50],[-306,-20]]),B,7);ln([[230,-110],[196,-30],[214,60]],INK,4.5);ln([[-214,-104],[-176,-20],[-204,66]],INK,4.5);
  if(k=='deer'){const q=RNG(4);for(let i=0;i<26;i++)circ((q()-.5)*460,(q()-.6)*150,9,WHT,2.5)}
  if(sad){for(const x of[-250,250])ros(HO,x,-20,30,ORG,YEL,RED);sh(blob([[-150,-134],[130,-140],[150,40],[80,74],[0,84],[-90,74],[-164,36]]),RED);band(HO,[[-150,24],[-80,58],[0,68],[80,58],[140,26]],24,YEL,GRN,11);band(HO,[[-142,-24],[0,8],[138,-26]],13,GRN,YEL,6);for(const[x,y]of[[-96,-34],[0,-20],[96,-36]])ros(HO,x,y,26,YEL,ORG,GRN)}else holes(HO,[[-240,-40],[-60,-70],[120,-70],[240,-60]],3.2,18);
  holes(HO,[[-280,60],[-200,96],[-60,116],[120,104],[250,66]],3,16)});
 b.head=part(-170,-350,310,240,HO=>ANIMAL_HEAD[k](HO,B));
 b.tail=part(-60,-30,60,230,HO=>{const q=[[0,0],[-16,60],[-6,130],[-14,160]];ln(q,INK,20);ln(q,B,11);sh(blob([[-20,150],[2,150],[12,200],[-12,224],[-32,196]]),k=='lion'?ORG:BLK)});return b}
// origin: on the ground under the body
function drawAnimal(b,s,rider){const L=(x,y,ph)=>{const h=Math.sin(ph)*.34*s.walk,k=Math.max(0,Math.cos(ph))*.6*s.walk;J(x,y,h,()=>{J(0,108,k,()=>D(b.sn));D(b.th)})};
 J(0,-310,s.rot||0,()=>{J(-290,-60,.25+s.wave*6,()=>D(b.tail));L(-150,86,s.ph+4.7);L(222,80,s.ph+1.57);D(b.body);L(-222,80,s.ph);L(150,86,s.ph+Math.PI);J(b.k=='lion'?250:272,-60,s.head,()=>J(8,-10,0,()=>D(b.head)));if(rider)J(-34,-112,0,rider)})}
const buildPuppet=r=>r.animal?buildAnimal(r):buildPerson(r);
