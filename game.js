"use strict";
const $=id=>document.getElementById(id);
const DS=2,CH=25,HALF=13;

/* ---------- original GT race cars ---------- */
const CARS=[
 {id:0,name:'Apex R9',brand:'German rear-engine GT inspiration',cls:'GT3',col:[.78,.8,.84],trim:[.92,.12,.08],top:82,acc:34,han:25,L:5.05,W:2.02,H:.82,can:.08,wing:1.12,metal:.9},
 {id:1,name:'Vanta RS',brand:'German all-wheel-drive GT inspiration',cls:'GT3',col:[.72,.76,.8],trim:[.08,.72,.92],top:83,acc:33,han:26,L:5.1,W:2.04,H:.84,can:.02,wing:1.1,metal:.85},
 {id:2,name:'Kestrel M',brand:'German front-engine inline-six GT inspiration',cls:'GT3',col:[.08,.12,.19],trim:[.92,.76,.18],top:81,acc:35,han:27,L:5.08,W:2.05,H:.86,can:-.02,wing:1.08,metal:.82},
 {id:3,name:'Strada 488',brand:'Italian mid-engine V8 GT inspiration',cls:'GT3',col:[.82,.035,.025],trim:[1,.82,.55],top:85,acc:36,han:24,L:5.0,W:2.03,H:.8,can:.05,wing:1.14,metal:.88},
 {id:4,name:'Veloce HX',brand:'Italian angular V10 GT inspiration',cls:'GT3',col:[.82,.68,.025],trim:[.08,.08,.09],top:84,acc:37,han:23,L:5.12,W:2.06,H:.78,can:-.04,wing:1.2,metal:.9},
 {id:5,name:'Aero 720',brand:'British lightweight mid-engine GT inspiration',cls:'GT3',col:[.08,.48,.42],trim:[.86,.9,.88],top:86,acc:36,han:26,L:5.02,W:2.01,H:.8,can:.03,wing:1.16,metal:.9},
 {id:6,name:'Blackline GT',brand:'German V8 grand-touring GT inspiration',cls:'GT3',col:[.12,.14,.17],trim:[.88,.12,.08],top:83,acc:36,han:24,L:5.12,W:2.07,H:.84,can:-.02,wing:1.18,metal:.92},
 {id:7,name:'Kairo NSX',brand:'Japanese hybrid GT inspiration',cls:'GT3',col:[.9,.9,.88],trim:[.78,.08,.06],top:82,acc:35,han:27,L:5.0,W:2.02,H:.81,can:.02,wing:1.1,metal:.86}
];

/* Sculpted GT silhouette: low wide body, real wheel arches, cockpit,
   splitters, side aero, rear diffuser and a fixed competition wing. */
function carMesh(c){
 const m=new Mesh(),L=c.L/2,W=c.W/2,H=c.H;
 const black=[.012,.018,.025],carbon=[.1,.12,.15],glass=[.018,.045,.062],steel=[.58,.64,.7],rubber=[.012,.016,.021],paint=[c.metal,.24,0];
 /* Each entry changes the actual proportions and body architecture. */
 const P=[
  {cab:.02,front:.49,rear:.48,cw:.43,rise:1.2,nose:.74,tail:.68,wing:1.12,wh:.98,roof:.18,hood:.62,deck:.56,style:0},
  {cab:.1,front:.52,rear:.47,cw:.46,rise:1.13,nose:.78,tail:.74,wing:1.08,wh:.94,roof:.24,hood:.6,deck:.55,style:1},
  {cab:-.13,front:.48,rear:.51,cw:.45,rise:1.16,nose:.82,tail:.7,wing:1.16,wh:.96,roof:.2,hood:.7,deck:.52,style:2},
  {cab:.04,front:.43,rear:.49,cw:.4,rise:1.22,nose:.68,tail:.72,wing:1.2,wh:1.02,roof:.16,hood:.57,deck:.58,style:3},
  {cab:.13,front:.46,rear:.45,cw:.37,rise:1.12,nose:.62,tail:.8,wing:1.24,wh:1.04,roof:.12,hood:.55,deck:.54,style:4},
  {cab:.02,front:.42,rear:.48,cw:.39,rise:1.19,nose:.7,tail:.66,wing:1.18,wh:.99,roof:.15,hood:.59,deck:.57,style:5},
  {cab:-.08,front:.5,rear:.5,cw:.47,rise:1.15,nose:.8,tail:.78,wing:1.1,wh:.92,roof:.22,hood:.68,deck:.61,style:6},
  {cab:.04,front:.45,rear:.46,cw:.41,rise:1.18,nose:.72,tail:.7,wing:1.14,wh:.98,roof:.17,hood:.6,deck:.56,style:7}
 ][c.id] || {cab:0,front:.48,rear:.48,cw:.43,rise:1.16,nose:.74,tail:.7,wing:1.14,wh:.98,roof:.18,hood:.62,deck:.56,style:0};
 const zf=L, zr=-L, cx=P.cab*L;
 const loft=(sec,col,mat,p=.72,seg=40)=>m.loft(sec,col,mat,p,seg);
 /* Individually tapered front, shoulders and rear haunches. */
 loft([
  [zr,W*P.tail,-.02,H*.42],[zr*.78,W*.94,-.01,H*.7],
  [-L*.38,W*(.91+P.rear*.12),0,H*.79],
  [0,W*(.94+P.front*.08),0,H*.73],
  [L*.4,W*(.88+P.front*.1),0,H*.65],
  [L*.78,W*P.nose,-.01,H*.49],[zf,W*.55,-.04,H*.29]
 ],c.col,paint,.7,56);
 loft([[zr*1.01,W*.72,-.14,.08],[0,W*.98,-.14,.08],[zf*1.02,W*.66,-.12,.08]],black,carbon,.42,28);
 /* Cabin position, length, width and roof height differ per car. */
 const a=cx-L*P.front,b=cx+L*P.rear,roof=H*P.rise;
 loft([[a,W*.2,H*.46,H*.57],[a+L*.13,W*P.cw,H*.5,roof*.88],
  [cx,W*P.cw*1.04,H*.51,roof],[b-L*.12,W*P.cw*.9,H*.43,roof*.88],
  [b,W*.18,H*.34,H*.56]],glass,.7? [0.7,.08,0]:[.7,.08,0],.82,40);
 /* Roof panel and central roof spine. */
 loft([[cx-L*.18,W*.2,roof*.91,roof*.98],[cx,W*.24,roof*.94,roof*1.04],[cx+L*.12,W*.18,roof*.9,roof*.98]],c.col,paint,.8,28);
 m.box(0,roof*.91,cx,W*.035,.025,L*.42,black,carbon);
 /* Wheel sets: distinct wheelbase and wider front/rear arches. */
 const frontZ=L*.58, rearZ=-L*.58;
 for(const side of [-1,1]){
  for(const [z,scale] of [[frontZ,.96],[rearZ,1.04]]){
   const x=side*W*.94,r=.31*scale;
   m.torus(x,-.12,z,r,.13,black,rubber);
   m.torus(x,-.12,z,r*.69,.045,steel,[1,.18,0]);
   m.disc(x,-.11,z,r*.58,steel,[1,.15,0]);
   for(let j=0;j<10;j++){const q=j/10*TAU;
    m.box(x+Math.cos(q)*r*.38,-.105,z+Math.sin(q)*r*.38,.043,.043,.22,steel,[.9,.16,0]);
   }
   m.disc(x,-.105,z,r*.16,[.07,.08,.1],carbon);
   /* Raised fender shoulders vary with each model. */
   loft([[z-L*.2,W*.7,H*.23,H*.39,side*W*.94],
    [z-L*.1,W*.91,H*.2,H*(.57+P.roof*.15),side*W*1.02],
    [z+L*.12,W*.9,H*.2,H*(.57+P.roof*.15),side*W*1.02],
    [z+L*.21,W*.7,H*.23,H*.39,side*W*.94]],c.col,paint,.68,32);
   m.tube(side*W*1.0,H*.4,z-L*.25,z+L*.25,.045,.045,c.trim,[0,.45,1.1],null,18);
  }
  /* Side sill, intake and mirror geometry. */
  m.box(side*W*.94,H*.17,0,.1,.12,L*.68,black,carbon);
  m.box(side*W*.91,H*.28,-L*.1,.09,.07,.35,c.trim,[0,.45,1.2]);
  for(let j=0;j<3+(c.id%3);j++)m.box(side*W*.88,H*(.3+j*.055),-L*.25,.045,.025,.15,black,carbon);
  m.box(side*W*.52,H*.74,cx-L*.05,.16,.07,.28,black,carbon);
  m.box(side*W*.61,H*.76,cx-L*.04,.17,.1,.2,c.col,paint);
 }
 /* Model-specific nose architecture: different splitter, grille and lamp signatures. */
 const noseZ=L*1.005;
 m.box(0,H*.18,noseZ,W*(1.08+P.nose*.08),.065,.22,black,carbon);
 if(c.id===0 || c.id===7){
  m.box(0,H*.34,noseZ,W*.56,.13,.06,black,carbon);
  for(let j=-5;j<=5;j++)m.box(j*W*.052,H*.34,noseZ+.035,.018,.065,.025,steel,[.4,.2,0]);
 }else if(c.id===1 || c.id===6){
  m.box(0,H*.32,noseZ,W*.78,.17,.07,black,carbon);
  m.box(0,H*.4,noseZ+.035,W*.68,.035,.025,steel,[.3,.2,0]);
 }else if(c.id===2){
  m.box(0,H*.34,noseZ,W*.5,.12,.06,black,carbon);
  for(const side of [-1,1])m.box(side*W*.42,H*.34,noseZ,W*.22,.12,.07,black,carbon);
 }else if(c.id===3 || c.id===5){
  m.box(0,H*.28,noseZ,W*.9,.055,.2,black,carbon);
  for(const side of [-1,1])m.box(side*W*.38,H*.39,noseZ,W*.24,.06,.05,steel,[.7,.1,1.5]);
 }else{
  m.box(0,H*.3,noseZ,W*.68,.14,.06,black,carbon);
  m.box(0,H*.4,noseZ+.025,W*.34,.045,.03,c.trim,[0,.4,1.8]);
 }
 for(const side of [-1,1]){
  const lampY=H*(c.id===4?.55:.48);
  m.box(side*W*.65,lampY,L*.91,W*.22,.045,.07,[.7,.88,1],[1,.12,2.4]);
  m.box(side*W*.82,H*.32,L*.87,.1,.13,.2,black,carbon);
  m.box(side*W*.83,H*.35,L*.89,.035,.06,.1,c.trim,[0,.4,2]);
  /* Hood creases and vents are placed differently by car. */
  for(let j=0;j<3+(c.id%3);j++)m.box(side*W*(.18+j*.055),H*P.hood,L*.53,.028,.02,.2,black,carbon);
  m.box(side*W*.28,H*.67,L*.48,.022,.022,.7,c.trim,[0,.3,1]);
  m.box(side*W*.96,H*.2,L*.72,.28,.05,.34,black,carbon);
 }
 /* Rear deck, diffuser, lamps and exhaust layout. */
 m.box(0,H*.42,-L*.94,W*P.tail,.06,.18,black,carbon);
 m.box(0,H*.48,-L*.99,W*1.24,.055,.065,[.95,.025,.02],[0,.25,3.4]);
 for(let j=-4;j<=4;j++)m.box(j*W*.13,-.14,-L*1.01,.035,.18,.3,black,carbon);
 const exhaustCount=(c.id===3||c.id===4)?4:2;
 for(let j=0;j<exhaustCount;j++){
  const x=(j-(exhaustCount-1)/2)*W*.28;
  m.tube(x,-.02,-L*1.05,-L*.94,.055,.055,steel,[.8,.2,0],null,12);
 }
 /* Rear wings vary in height, span and support style. */
 const wingZ=-L*(c.id===4?.78:.86),wingY=H*P.wh;
 m.box(0,wingY,wingZ,W*P.wing,.055,.19,black,carbon);
 m.box(0,wingY+.035,wingZ,W*P.wing*.96,.025,.04,c.trim,[0,.4,2.8]);
 for(const side of [-1,1]){
  m.box(side*W*P.wing*.48,wingY+.015,wingZ,.11,.27,.2,c.col,paint);
  m.box(side*W*.46,H*.78,wingZ,.055,H*.4,.08,black,carbon);
 }
 if(c.id===4 || c.id===5){
  /* Tall swan-neck style wing mounts. */
  for(const side of [-1,1])m.box(side*W*.35,H*.92,wingZ,.055,H*.58,.07,black,carbon);
 }
 /* Roof intake, model-specific cooling details and rain light. */
 m.box(0,roof*1.04,cx-L*.04,W*(c.id===6?.38:.26),.09,.32,black,carbon);
 m.box(0,roof*1.09,cx-L*.04,W*.16,.025,.18,c.trim,[0,.35,1.5]);
 m.box(0,H*.29,-L*1.025,.12,.12,.05,[1,.02,.01],[0,.25,3.5]);
 if(c.id===2 || c.id===6){
  for(const side of [-1,1])m.box(side*W*.3,H*.62,-L*.48,.08,.035,.42,black,carbon);
 }
 if(c.id===7){
  /* Hybrid GT signature: additional low front cooling and rear deck vents. */
  for(let j=-2;j<=2;j++)m.box(j*W*.13,H*.22,L*.7,.035,.045,.22,black,carbon);
  for(let j=-2;j<=2;j++)m.box(j*W*.12,H*.56,-L*.58,.025,.02,.18,steel,[.3,.2,0]);
 }
 return m;
}

/* ---------- tracks ---------- */
const col=(r,g,b)=>[r,g,b];
const TRACKS=[
 {name:'Tokyo',seed:11,R:400,w:[[3,.13],[5,.04]],a:col(1,.12,.52),b:col(.05,.78,1),top:col(.004,.008,.035),low:col(.13,.035,.2),fog:col(.055,.025,.12),wet:.85,tint:col(1.04,.98,1.1),sh:col(0,.005,.03),dens:1.25,tall:1.25},
 {name:'Osaka',seed:23,R:330,w:[[2,.16],[4,.07]],a:col(1,.48,.08),b:col(.95,.08,.38),top:col(.018,.006,.025),low:col(.22,.055,.075),fog:col(.1,.03,.055),wet:1,tint:col(1.1,.99,.92),sh:col(.01,0,.025),dens:1.4,tall:.8},
 {name:'Sapporo',seed:37,R:520,w:[[3,.09],[2,.08]],a:col(.12,.62,1),b:col(.18,1,.78),top:col(.004,.018,.045),low:col(.025,.12,.2),fog:col(.018,.06,.1),wet:.45,tint:col(.94,1.06,1.12),sh:col(0,.012,.025),dens:.9,tall:.95},
 {name:'Nagasaki',seed:53,R:390,w:[[3,.11],[6,.025]],a:col(.95,.48,.18),b:col(.32,.66,.88),top:col(.34,.58,.78),low:col(.68,.77,.84),fog:col(.48,.59,.68),wet:.08,tint:col(1.04,1.02,.96),sh:col(.08,.09,.12),dens:.95,tall:.62,torii:true,traditional:true,day:true,daySky:0,sun:col(.55,.72,.95)},
 {name:'Kyoto',seed:67,R:450,w:[[5,.065],[3,.05]],a:col(.95,.48,.18),b:col(.32,.58,.78),top:col(.38,.62,.82),low:col(.72,.8,.86),fog:col(.52,.62,.69),wet:.04,tint:col(1.05,1.03,.98),sh:col(.08,.09,.12),dens:1.05,tall:.58,torii:true,traditional:true,day:true,daySky:1,sun:col(.52,.7,.96)}];
const SUN=(()=>{const v=[.35,.27,.9],l=Math.hypot(...v);return v.map(x=>x/l)})();

/* Hand-authored circuit centerlines, traced from the supplied layout sketches.
   Coordinates are normalized; each route is scaled by its track's R value. */
const CIRCUITS={
 Tokyo:[
  /* New purpose-built circuit: the first section is the long start/finish
     straight, followed by a tight eastern complex, a fast upper sweep and
     a broad western hairpin. It is not a street-road trace. */
  [-.62,.38],[-.32,.38],[-.02,.38],[.28,.38],[.58,.38],
  [.76,.34],[.88,.20],[.88,.02],[.76,-.08],[.62,-.05],
  [.53,.06],[.42,.08],[.32,0],[.34,-.14],[.48,-.22],
  [.68,-.23],[.82,-.31],[.82,-.47],[.68,-.55],[.50,-.50],
  [.32,-.40],[.10,-.33],[-.12,-.28],[-.34,-.20],
  [-.48,-.08],[-.52,.10],[-.44,.26],[-.28,.34]
 ],
 Kyoto:[
  [0,0],[-.20,-.17],[-.28,-.36],[-.20,-.54],[-.02,-.58],[.08,-.48],[.04,-.34],[.20,-.32],[.43,-.36],[.60,-.30],[.68,-.14],[.56,-.02],[.62,.12],[.76,.25],[.78,.48],[.65,.62],[.48,.65],[.35,.52],[.22,.42],[.02,.43],[-.18,.49],[-.40,.43],[-.53,.26],[-.52,.06],[-.40,-.02],[-.26,.02],[-.12,.08],[-.02,.03]
 ],
 Osaka:[
  [0,0],[-.12,-.10],[-.02,-.23],[-.16,-.37],[-.38,-.32],[-.48,-.12],[-.44,.10],[-.30,.24],[-.40,.40],[-.60,.46],[-.72,.34],[-.66,.18],[-.48,.12],[-.34,.18],[-.18,.16],[-.08,.26],[.04,.28],[.14,.17],[.22,.31],[.32,.18],[.40,.30],[.50,.22],[.65,.10],[.80,.08],[.90,.20],[.88,.38],[.72,.48],[.52,.42],[.36,.48],[.22,.58],[.04,.54],[-.08,.42],[-.22,.50],[-.38,.55],[-.52,.50],[-.56,.35],[-.42,.25],[-.24,.30],[-.10,.18]
 ],
 Sapporo:[
  [0,0],[-.22,-.08],[-.40,-.18],[-.52,-.35],[-.50,-.58],[-.34,-.70],[-.14,-.66],[-.08,-.48],[-.20,-.38],[-.10,-.28],[.08,-.34],[.26,-.42],[.42,-.40],[.48,-.22],[.52,.02],[.68,.20],[.82,.22],[.88,.08],[.78,-.02],[.72,-.18],[.76,-.42],[.68,-.62],[.48,-.70],[.32,-.62],[.20,-.50],[.02,-.48],[-.12,-.54],[-.22,-.42],[-.12,-.28],[.08,-.22],[.28,-.18],[.40,-.04],[.32,.14],[.12,.20],[-.08,.18],[-.22,.12],[-.30,.02]
 ],
 Nagasaki:[
  [0,0],[-.18,-.18],[-.16,-.42],[-.02,-.62],[.20,-.68],[.40,-.62],[.52,-.45],[.50,-.24],[.62,-.08],[.78,.08],[.82,.30],[.68,.42],[.48,.38],[.32,.28],[.18,.34],[.22,.56],[.36,.72],[.20,.82],[-.02,.82],[-.26,.72],[-.42,.54],[-.20,.36],[.02,.18],[.20,.08],[.34,.02],[.50,-.02],[.56,-.18],[.40,-.30],[.18,-.28],[-.02,-.20],[-.18,-.08]
 ]
};
function buildPath(t){
 const route=CIRCUITS[t.name],fine=[];
 if(route){
  /* Centripetal Catmull-Rom avoids the loops and cusps caused by uniform
     splines when neighboring control points are close together. */
  const n=route.length,dist=(a,b)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]));
  const sample=(p0,p1,p2,p3,u)=>{
   const d0=Math.max(.0001,dist(p0,p1)),d1=Math.max(.0001,dist(p1,p2)),d2=Math.max(.0001,dist(p2,p3));
   const t0=0,t1=d0,t2=d0+d1,t3=d0+d1+d2,t=t1+u*d1;
   const mix=(a,b,ta,tb)=>a.map((v,i)=>v+(b[i]-v)*(t-ta)/(tb-ta));
   const a1=mix(p0,p1,t0,t1),a2=mix(p1,p2,t1,t2),a3=mix(p2,p3,t2,t3);
   const b1=mix(a1,a2,t0,t2),b2=mix(a2,a3,t1,t3);
   return mix(b1,b2,t1,t2);
  };
  for(let i=0;i<3000;i++){
   const q=i/3000*n,j=Math.floor(q),u=q-j;
   const p=sample(route[(j-1+n)%n],route[j%n],route[(j+1)%n],route[(j+2)%n],u);
   fine.push([p[0]*t.R,p[1]*t.R]);
  }
 }else{
  const R0=rng(t.seed),ph=t.w.map(()=>R0()*TAU);
  for(let i=0;i<3000;i++){const th=i/3000*TAU;let r=1;t.w.forEach(([k,a],j)=>r+=a*Math.sin(k*th+ph[j]));fine.push([Math.cos(th)*r*t.R,Math.sin(th)*r*t.R])}
 }
 fine.push(fine[0]);
 const acc=[0];for(let i=1;i<fine.length;i++)acc.push(acc[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]));
 const total=acc[acc.length-1],N=Math.round(total/DS/CH)*CH,step=total/N,pts=[];
 for(let i=0,j=0;i<N;i++){const s=i*step;while(j<acc.length-2&&acc[j+1]<s)j++;const f=(s-acc[j])/(acc[j+1]-acc[j]);
  pts.push({x:lerp(fine[j][0],fine[j+1][0],f),z:lerp(fine[j][1],fine[j+1][1],f)})}
 pts.forEach((p,i)=>{const a=pts[(i+N-2)%N],b=pts[(i+2)%N],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;p.tx=dx/l;p.tz=dz/l;p.yaw=Math.atan2(p.tx,p.tz)});
 pts.forEach((p,i)=>{const b=pts[(i+3)%N];p.k=(b.tx*-p.tz+b.tz*p.tx)/(3*step)});
 /* Put the timing line at the center of the longest-feeling straight section.
    The score checks curvature on both sides so the grid is not placed just
    before a corner or on a short straight fragment. */
 let start=0,bestScore=Infinity;
 /* Tokyo's control points deliberately begin on its long main straight.
    Keep that exact start/finish location; other circuits still auto-select
    their safest long straight. */
 if(t.name!=='Tokyo'){
  const radius=Math.max(4,Math.round(55/step)),stride=2;
  for(let i=0;i<N;i++){
   let totalK=0,peakK=0,count=0;
   for(let o=-radius;o<=radius;o+=stride){
    const k=Math.abs(pts[(i+o+N)%N].k);
    totalK+=k;peakK=Math.max(peakK,k);count++;
   }
   const score=totalK/count+peakK*.22;
   if(score<bestScore){bestScore=score;start=i}
  }
 }
 const ordered=pts.slice(start).concat(pts.slice(0,start));
 return{pts:ordered,N,step,len:total,start}}


/* world position of distance s and lateral offset x (positive = right) */
function at(path,s,x){const{pts,N,step}=path;let f=s/step;f=((f%N)+N)%N;const i=Math.floor(f),u=f-i,a=pts[i%N],b=pts[(i+1)%N];
 let tx=lerp(a.tx,b.tx,u),tz=lerp(a.tz,b.tz,u);const l=Math.hypot(tx,tz);tx/=l;tz/=l;
 return{x:lerp(a.x,b.x,u)-tz*x,z:lerp(a.z,b.z,u)+tx*x,tx,tz,yaw:Math.atan2(tx,tz),k:lerp(a.k,b.k,u)}}

/* ---------- renderer and shared geometry ---------- */
let R,GEO,carBatches,world=null,garage=null;
function initGeo(){
 const box=new Mesh().box(0,0,0,1,1,1),cone=new Mesh();
 for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU,p=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];
  for(const [t,r,y] of [[a,.06,1],[a,1,0],[b,1,0],[a,.06,1],[b,1,0],[b,.06,1]])cone.vert(p(t,r,y),[Math.cos(t),.4,Math.sin(t)],[0,0],[1,1,1],[0,1,0])}
 const cyl=new Mesh(),N=20;
 for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,p=(t,y)=>[Math.sin(t)*.5,y,Math.cos(t)*.5],n=t=>[Math.sin(t),0,Math.cos(t)];
  for(const [t,y] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]])cyl.vert(p(t,y),n(t),[0,0],[1,1,1],[0,.6,0]);cyl.tri([0,1,0],p(a,1),p(b,1),[1,1,1],[0,.6,0],[0,1,0])}
 const bottle=new Mesh();bottle.tube(0,0,-.55,.35,.36,.36,[1,1,1],[0,.3,0],null,16).tube(0,0,.35,.62,.36,.12,[1,1,1],[0,.3,0],null,16).tube(0,0,.62,.8,.13,.13,[1,1,1],[0,.3,0],[1,1,1],16).tube(0,0,-.66,-.55,.2,.36,[1,1,1],[0,.3,0],[1,1,1],16);
 GEO={box:R.geo(box),cone:R.geo(cone),cyl:R.geo(cyl),bottle:R.geo(bottle)};
 carBatches=CARS.map(c=>R.batch(R.geo(carMesh(c)),[[0,0,0,1,1,1,0,1,1,1,4,0,0,0]]));
}
const item=(p,y,s,yaw,c,type,seed=0,power=0,round=0)=>[p.x,y,p.z,s[0],s[1],s[2],yaw,c[0],c[1],c[2],type,seed,power,round];

/* ---------- track features ---------- */
const DECK=8.5,RAMP=11;
function layout(path){return{splits:[],ramps:[],nitro:[]}}
const inSplit=(z,s,L)=>{const m=((s%L)+L)%L;return z.find(q=>m>=q.a&&m<q.b)};
function deckY(z,s,L){if(!z)return 0;const m=((s%L)+L)%L,u=clamp(Math.min(m-z.a,z.b-m)/64,0,1);return DECK*u*u*(3-2*u)}
/* a wedge in world space; tilted ramps are the barrel-roll kind */
function rampMesh(path,r,base){const m=new Mesh(),w=r.barrel?5:6.5,c=r.barrel?[1,.1,.6]:[.1,.85,1],n=8;
 const P=(u,side,low)=>{const q=at(path,r.s+u*RAMP,r.x+side*w/2),h=r.barrel?2.6*(1+side*r.barrel*.6)/1.6:2.1;return[q.x,base+(low?.02:.06+u*u*h),q.z]};
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;
  m.quad(P(a,-1),P(a,1),P(b,1),P(b,-1),[.06,.07,.11],[.7,.35,0]);
  for(const s of [-1,1]){m.quad(P(a,s,1),P(b,s,1),P(b,s),P(a,s),[.1,.11,.17],[.6,.4,0]);
   const e=(u,dx)=>{const q=P(u,s*dx);return[q[0],q[1]+.05,q[2]]};m.quad(e(a,1),e(b,1),e(b,.84),e(a,.84),c,[0,.4,3.5])}
  if(i%2)m.quad(...[[a,-.35],[a,.35],[a+.07,0],[a+.07,0]].map(([u,sd])=>{const q=P(u,sd);return[q[0],q[1]+.07,q[2]]}),c,[0,.4,3])}
 m.quad(P(1,-1,1),P(1,1,1),P(1,1),P(1,-1),[.08,.09,.14],[.6,.4,0]);
 return m}
function building(out,rand,t,x,z,yaw,w,d,h,row){
 const {main,detail}=out,q={x,z},seed=rand(),tone=.09+rand()*.2,warm=rand()<.4,c=warm?[tone*1.25,tone,tone*.95]:[tone,tone*1.08,tone*1.3],trim=[tone*1.7,tone*1.75,tone*2];
 const neon=rand()<.5?t.a:t.b,round=rand()<.13;
 if(round){const D=Math.min(w,d);out.round.push(item(q,0,[D,h,D],yaw,c,0,seed,row?0:1,1));
  for(let y=14;y<h;y+=14)out.round.push(item(q,y,[D+.7,.45,D+.7],yaw,trim,1,seed,.3));
  out.round.push(item(q,h,[D*.7,3,D*.7],yaw,trim,1,seed,.6));out.round.push(item(q,h+3,[D*.74,.3,D*.74],yaw,neon,2,seed,3))}
 else{const tiers=h>45?3:h>24?2:1;let y=0,a=w,b=d;
  for(let k=0;k<tiers;k++){const th=tiers===1?h:h*[.55,.3,.15][k]*(tiers===2?1.18:1);
   main.push(item(q,y,[a,th,b],yaw,c,0,seed,!row&&!k?1:0));y+=th;
   detail.push(item(q,y,[a+.8,.5,b+.8],yaw,trim,1,seed,.3));detail.push(item(q,y+.5,[a*.96,.7,b*.96],yaw,c,1,seed,.2));
   a*=.76;b*=.76}
  if(!row)for(let f=11;f<h*.55;f+=11)detail.push(item(q,f,[w+.45,.28,d+.45],yaw,trim,1,seed,.4));
  if(seed<.4){const sn=Math.sin(yaw),cs=Math.cos(yaw);for(const i of [-1,1])for(const j of [-1,1]){const px=i*(w/2),pz=j*(d/2);
    detail.push(item({x:x+cs*px+sn*pz,z:z-sn*px+cs*pz},0,[.7,h*(tiers===1?1:.55),.7],yaw,seed<.15?neon:trim,seed<.15?2:1,seed,seed<.15?2:.4))}}
  /* rooftop machinery */
  for(let i=0;i<3;i++){const px=(rand()-.5)*a,pz=(rand()-.5)*b,at2={x:x+Math.cos(yaw)*px+Math.sin(yaw)*pz,z:z-Math.sin(yaw)*px+Math.cos(yaw)*pz};
   detail.push(item(at2,y+1,[1.5+rand()*2,1+rand()*1.5,1.5+rand()*2],yaw,trim,1,rand(),.7));
   if(i===0&&rand()<.45)out.round.push(item(at2,y+2,[2.6,3,2.6],yaw,[.2,.17,.15],1,rand(),.4,1))}
  if(rand()<.4){const m=6+rand()*12;detail.push(item(q,y,[.3,m,.3],yaw,trim,1,0,.8));detail.push(item(q,y+m,[.55,.55,.55],yaw,[1,.05,.05],2,seed,5))}
 }
 if(t.traditional){
  /* compact timber-and-tile roof silhouettes around the old-town districts */
  const roof=[.28,.22,.16],baseH=Math.max(10,h*.42),levels=3;
  for(let k=0;k<levels;k++){
   const yy=baseH+k*4.2,ww=w*(1-k*.17)+3,dd=d*(1-k*.17)+3;
   detail.push(item(q,yy,[ww,.55,dd],yaw,[.24,.075,.045],1,seed,.55));
   detail.push(item(q,yy+.58,[ww*.92,.22,dd*.92],yaw,[.48,.29,.13],1,seed,.7));
  }
  if(!row&&rand()<.45){
   for(const side of [-1,1])detail.push(item({x:x+Math.cos(yaw)*side*(w*.34),z:z-Math.sin(yaw)*side*(w*.34)},0,[.34,baseH,.34],yaw,[.27,.12,.07],1,seed,.35));
  }
 }
}
/* the track is split into blocks of CH points; only nearby blocks are drawn */
function buildWorld(ti){
 if(world){if(world.ti===ti)return;for(const c of world.chunks){for(const b of c.all)R.free(b);for(const g of c.geos)R.gl.deleteBuffer(g.buf)}}
 const t=TRACKS[ti],path=buildPath(t),rand=rng(t.seed*97),{pts,N,step}=path,L=N*step,chunks=[],pads=[],F=layout(path);
 const nearRamp=(s,m)=>F.ramps.some(r=>s>r.s-m&&s<r.s+m);
 for(let i=40;i<N-30;i+=70){const s=i*step;if(!inSplit(F.splits,s,L)&&!nearRamp(s,50))pads.push({s,x:(rand()*2-1)*7})}
 const clear=(x,z,r)=>pts.every(p=>(p.x-x)**2+(p.z-z)**2>(r+HALF+5)**2),placed=[];
 const free=(x,z,r)=>clear(x,z,r)&&placed.every(q=>(q[0]-x)**2+(q[1]-z)**2>(q[2]+r)**2*.6);
 for(let c=0;c<N/CH;c++){
  const solids=[],detail=[],round=[],cones=[],road=[],deckRoad=[],geos=[],extra=new Mesh(),out={main:solids,detail,round};
  for(let i=c*CH;i<c*CH+CH;i++){
   const p=pts[i],s=i*step,zone=inSplit(F.splits,s,L);
   const A=at(path,s,-17),B=at(path,s,17),C=at(path,s+step,17),D=at(path,s+step,-17);
   for(const [q,u,v] of [[A,-17,s],[B,17,s],[C,17,s+step],[A,-17,s],[C,17,s+step],[D,-17,s+step]])road.push(q.x,0,q.z,u,v);
   if(zone){
    const y0=deckY(zone,s,L),y1=deckY(zone,Math.min(s+step,zone.b-.01),L),P=(ds,x,y)=>{const q=at(path,s+ds,x);return[q.x,y,q.z]};
    if(y0>.01||y1>.01){
     for(const [ds,x,y] of [[0,.7,y0],[0,HALF+.4,y0],[step,HALF+.4,y1],[0,.7,y0],[step,HALF+.4,y1],[step,.7,y1]]){const q=P(ds,x,y+.04);deckRoad.push(q[0],q[1],q[2],x-6.8,s+ds)}
     const th0=Math.min(.7,y0),th1=Math.min(.7,y1);
     extra.quad(P(0,.7,y0-th0),P(step,.7,y1-th1),P(step,HALF+.4,y1-th1),P(0,HALF+.4,y0-th0),[.08,.09,.15],[.7,.45,0]);
     for(const x of [.7,HALF+.4]){extra.quad(P(0,x,y0-th0),P(step,x,y1-th1),P(step,x,y1),P(0,x,y0),[.14,.16,.25],[.8,.35,0]);
      extra.quad(P(0,x,y0+.95),P(step,x,y1+.95),P(step,x,y1+1.12),P(0,x,y0+1.12),x<2?t.a:t.b,[0,.4,3.2]);
      if(i%2===0)extra.quad(P(0,x,y0),P(.25,x,y0),P(.25,x,y0+.95),P(0,x,y0+.95),[.2,.22,.3],[.8,.35,0])}
     if(i%7===3&&y0>3)for(const x of [1.8,HALF-.8])round.push(item(at(path,s,x),0,[.9,y0-.6,.9],p.yaw,[.16,.18,.26],1,0,.8,1));
    }
    solids.push(item(at(path,s+step/2,0),0,[1,1.1,step*1.1],p.yaw,[.1,.11,.17],1,0,.7));
    solids.push(item(at(path,s+step/2,0),1.1,[.24,.16,step*.8],p.yaw,[1,.8,.05],2,i*.3,3.5));
    if(!inSplit(F.splits,s-step,L)){solids.push(item(p,0,[2.6,2.2,1.4],p.yaw,[1,.75,.02],2,0,1.6));
     for(const x of [-HALF-3,0,HALF+3])round.push(item(at(path,s,x),0,[.7,14,.7],p.yaw,[.2,.22,.3],1,0,.8,1));
     solids.push(item(p,13.4,[HALF*2+7,.6,.8],p.yaw,[.2,.22,.3],1,0,.9));
     for(const [x,cl] of [[-7,t.b],[7,t.a]])solids.push(item(at(path,s,x),10.6,[9,2.7,.3],p.yaw,cl,3,x<0?4:1,1.9))}
   }
   for(const side of [-1,1]){
    const q=at(path,s+step/2,side*(HALF+1.8));
    solids.push(item(q,0,[.7,1,step*1.12],q.yaw,[.13,.14,.18],1,0,.3));
    detail.push(item(q,1,[.9,.12,step*1.1],q.yaw,[.3,.32,.4],1,0,.9));
    solids.push(item(q,1.12,[.14,.12,step*.85],q.yaw,side<0?t.a:t.b,2,i*.1,3.5));
    detail.push(item(at(path,s+step/2,side*(HALF+6.5)),-.1,[8,.35,step*1.15],q.yaw,[.09,.09,.12],1,0,.1));
    for(const [row,off] of [[0,39],[1,78]]){if(i%(row?5:3)||rand()>.82*t.dens)continue;
     const w=10+rand()*13,d=10+rand()*13,h=(14+rand()*rand()*(row?115:70))*t.tall,o=off+rand()*12,x=p.x-p.tz*o*side,z=p.z+p.tx*o*side,r=Math.hypot(w,d)/2;
     if(!free(x,z,r))continue;placed.push([x,z,r]);building(out,rand,t,x,z,p.yaw,w,d,h,row);
     if(!row){
      if(rand()<.4){const n={x:x+p.tz*(r*.9)*side,z:z-p.tx*(r*.9)*side};if(clear(n.x,n.z,0))solids.push(item(n,7+rand()*Math.max(1,h*.35),[11,3.4,.3],p.yaw,rand()<.5?t.a:[1,1,1],3,Math.floor(rand()*8),1.7))}
      if(rand()<.6){const n={x:x+p.tz*(w/2+1.6)*side,z:z-p.tx*(w/2+1.6)*side};if(clear(n.x,n.z,0))solids.push(item(n,5+rand()*6,[2.2,9,.35],p.yaw,rand()<.5?t.a:t.b,5,Math.floor(rand()*8),1.8))}
     }
    }
   }
   if(i%9===0){const side=i%18?1:-1;if(!(zone&&side>0)){const q=at(path,s,side*(HALF+3)),head=at(path,s,side*(HALF-3)),lc=i%18?t.b:t.a;
    round.push(item(q,0,[.4,11,.4],q.yaw,[.25,.27,.35],1,0,.8,1));
    const arm=at(path,s,side*HALF);solids.push(item(arm,11,[6.4,.2,.28],q.yaw,[.25,.27,.35],1,0,.8));
    detail.push(item(head,10.95,[1.9,.12,1.1],q.yaw,[.15,.17,.22],1,0,.8));solids.push(item(head,10.75,[1.6,.2,.9],q.yaw,lc,2,i,5));
    cones.push(item(head,0,[5.5,10.8,5.5],0,lc,0))}}
   const open=!zone&&!inSplit(F.splits,s+40,L)&&!nearRamp(s,90);
   if(t.torii&&i%25===12&&open){for(const x of [-HALF-3,HALF+3])round.push(item(at(path,s,x),0,[1.4,13,1.4],p.yaw,[.6,.02,.03],1,0,.1,1));
    solids.push(item(p,12.4,[HALF*2+13,1.1,1.8],p.yaw,[.65,.02,.03],1,0,.1));solids.push(item(p,10,[HALF*2+8,.7,1],p.yaw,[.55,.02,.03],1,0,.1))}
   else if(i%62===30&&open){for(const x of [-HALF-3,HALF+3])round.push(item(at(path,s,x),0,[.9,12,.9],p.yaw,[.2,.22,.3],1,0,.9,1));
    solids.push(item(p,11.6,[HALF*2+7,.5,.8],p.yaw,[.15,.17,.25],1,0,.9));solids.push(item(p,8.8,[14,2.8,.3],p.yaw,[1,1,1],3,Math.floor(rand()*8),1.6))}
   if(i===0){for(let k=0;k<16;k++)solids.push(item(at(path,0,-HALF+(k+.5)*HALF/8),.02,[HALF/8,.05,2.5],p.yaw,k%2?[1,1,1]:[.02,.02,.02],2,0,1.2));
    for(const x of [-HALF-3,HALF+3])solids.push(item(at(path,0,x),0,[1.5,14,1.5],p.yaw,t.a,2,0,1.5));solids.push(item(p,13,[HALF*2+8,1.2,1],p.yaw,t.b,2,0,3))}
  }
  const mine=s=>Math.floor(s/step/CH)===c;
  for(const pd of pads)if(mine(pd.s))for(let k=0;k<3;k++)for(const side of [-1,1]){
   const q=at(path,pd.s+k*2.4,pd.x+side*.9);solids.push(item(q,.03,[2.3,.04,.6],q.yaw+side*.6,[.1,1,.85],2,k,3.2))}
  for(const r of F.ramps)if(mine(r.s)){const z=r.up&&inSplit(F.splits,r.s,L);
   const rm=rampMesh(path,r,z?deckY(z,r.s,L):0);for(const v of rm.v)extra.v.push(v)}
  const gp=at(path,(c+.5)*CH*step,0);
  solids.push(item(gp,-1.2-(c%3)*.08,[260,1,CH*step+30],gp.yaw,[.015,.018,.03],1,0,.2));
  const ex=R.geo(extra);geos.push(ex);
  const k={solids:R.batch(GEO.box,solids),detail:R.batch(GEO.box,detail),round:R.batch(GEO.cyl,round),cones:R.batch(GEO.cone,cones),road:R.road(road),deck:R.road(deckRoad),
   extra:R.batch(ex,[[0,0,0,1,1,1,0,1,1,1,4,0,0,0]])};
  k.all=Object.values(k);k.geos=geos;chunks.push(k);
 }
 world={ti,t,path,chunks,pads,...F};
}
function buildGarage(){
 const s=[],p={x:0,z:0};
 s.push(item(p,-.62,[10,.5,10],Math.PI/4,[.1,.12,.2],1,0,.9));
 for(let i=0;i<48;i++){const a=i/48*TAU;s.push(item({x:Math.cos(a)*7.4,z:Math.sin(a)*7.4},0,[1,.08,.14],-a+Math.PI/2,i%2?[1,.1,.55]:[.1,.8,1],2,i,3))}
 const r=rng(5);for(let i=0;i<40;i++){const a=i/40*TAU,d=34+r()*30;s.push(item({x:Math.cos(a)*d,z:Math.sin(a)*d},0,[5+r()*4,6+r()*24,5+r()*4],a,[.14,.14,.22],0,r()))}
 const floor=[];for(const [x,z] of [[-60,-60],[60,-60],[60,60],[-60,-60],[60,60],[-60,60]])floor.push(x,-.64,z,x+200,z);
 garage={solids:R.batch(GEO.box,s),road:R.road(floor)};
}

/* ---------- settings and saved data ---------- */
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('skyway-'+k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem('skyway-'+k,JSON.stringify(v))}catch(e){}}};
const PRESETS={low:{res:.65,dist:4,reflections:false,bloom:false,volumetric:false,grading:true},
 medium:{res:.8,dist:5,reflections:false,bloom:true,volumetric:true,grading:true},
 high:{res:.85,dist:7,reflections:false,bloom:true,volumetric:true,grading:true},
 ultra:{res:.88,dist:8,reflections:true,bloom:true,volumetric:true,grading:true}};
const OPTIMIZED={res:.5,dist:3,reflections:false,bloom:false,volumetric:false,grading:false};
const nav=(navigator.language||'en').slice(0,2);
const cfg=Object.assign({lang:STR[nav]?nav:'en',quality:'high',optimize:false,showFps:false,sound:true,car:0,track:0,laps:2},PRESETS.high,store.get('cfg',{}));
if(!STR[cfg.lang])cfg.lang='en';
cfg.car=clamp(cfg.car|0,0,CARS.length-1);cfg.track=clamp(cfg.track|0,0,4);cfg.laps=clamp(cfg.laps|0,1,6);
const fx=()=>cfg.optimize?OPTIMIZED:cfg;
const T=k=>STR[cfg.lang]?.[k]??STR.en[k]??k;
const save=()=>store.set('cfg',cfg);

/* ---------- audio ---------- */
let ac=null,hum=null,humGain=null;
function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();hum=ac.createOscillator();humGain=ac.createGain();const f=ac.createBiquadFilter();
  f.type='lowpass';f.frequency.value=420;hum.type='sawtooth';humGain.gain.value=0;hum.connect(f).connect(humGain).connect(ac.destination);hum.start()}
 if(ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){ac=null}}
function beep(f,d,v=.08){if(!ac||!cfg.sound)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}

/* ---------- race ---------- */
let screen='menu',tab='car',race=null,keys={},time=0,camS=null;
let started=false;
function newRace(){
 buildWorld(cfg.track);
 const opponents=CARS.filter(c=>c.id!==cfg.car).map(c=>c.id);
 for(let i=opponents.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opponents[i],opponents[j]]=[opponents[j],opponents[i]]}
 /* Eight selectable cars, six starters: five rivals are drawn for each race.
    The two-row grid stays complete and every driver gets a valid slot. */
 const grid=[{s:-6,x:0},{s:-6,x:-8},{s:-6,x:8},{s:-15,x:-8},{s:-15,x:0},{s:-15,x:8}];
 const ids=[cfg.car,...opponents.slice(0,5)];
 const racers=ids.map((id,i)=>{
  const slot=grid[i],ai=i===0?null:{
   homeLane:slot.x,
   pace:1.015+Math.random()*.045,
   accel:1.08+Math.random()*.12,
   corner:1.04+Math.random()*.12,
   aggression:.72+Math.random()*.62
  };
  return{id,s:slot.s,x:slot.x,vx:0,v:0,y:0,vy:0,air:false,airT:0,dur:1,barrel:0,roll:0,route:0,split:false,boost:0,done:0,lane:slot.x,ai};
 });
 race={t:-3.2,racers,nitro:.34,drift:false,finished:false,said:4,taken:{},wave:0,waveAt:null,pop:'',popT:0,laps:cfg.laps};camS=null;
}
const popup=k=>{race.pop=k;race.popT=1.6};
function step(dt){
 const w=world,L=w.path.len,path=w.path;
 race.t+=dt;
 const n=Math.ceil(-race.t);if(race.t<0&&n<=3&&n<race.said){race.said=n;beep(440,.2)}
 if(race.t>=0&&race.said>0){race.said=0;beep(880,.5)}
 if(race.t<0)return;

 const chooseAiLane=r=>{
  const candidates=[-8,0,8];let choice=r.lane,best=Infinity;
  const cornerAhead=Math.abs(at(path,r.s+42,0).k);
  for(const lane of candidates){
   let score=Math.abs(lane-r.ai.homeLane)*.12+Math.abs(lane-r.lane)*.22;
   /* Avoid abrupt lane swaps in fast corners; settle the car before turn-in. */
   score+=Math.abs(lane-r.x)*cornerAhead*2.2;
   for(const other of race.racers){
    if(other===r||other.done)continue;
    const gap=((other.s-r.s)%L+L)%L;
    const lateral=Math.abs(other.x-lane);
    if(lateral<4.4){
     if(gap<52)score+=(52-gap)*1.35;
     else if(gap>L-16)score+=(16-(L-gap))*.9;
    }
   }
   if(score<best){best=score;choice=lane}
  }
  return choice;
 };

 race.racers.forEach((r,i)=>{
  if(r.done)return;
  const c=CARS[r.id],here=at(path,r.s,0),player=i===0;
  let steer=0,throttle=0,brake=0;

  /* AI drivers look for a clear lane instead of following a fixed rail.
     This lets them defend, move around traffic and make their own passes. */
  if(player){
   steer=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
   throttle=keys.KeyW||keys.ArrowUp?1:0;
   brake=keys.KeyS||keys.ArrowDown?1:0;
  }else{
   const wanted=chooseAiLane(r);
   r.lane+=(wanted-r.lane)*Math.min(1,dt*(1.25+r.ai.aggression*.55));
   steer=clamp((r.lane-r.x)*.2,-1,1);
  }

  /* A longer braking horizon calculates the speed needed for each upcoming
     corner, then works backward using braking distance. Straights stay fast;
     braking begins only when the next corner actually requires it. */
  let maxSpeed=c.top*(player?1:r.ai.pace),drafting=false;
  for(const other of race.racers){
   if(other===r||other.done)continue;
   const gap=((other.s-r.s)%L+L)%L;
   if(gap>7&&gap<34&&Math.abs(other.x-r.x)<5.2){drafting=true;break}
  }
  if(drafting)maxSpeed*=1.035;
  const lateralAccel=player?31*(c.han/24):39*(c.han/24)*r.ai.corner;
  const brakingPower=player?64:74*r.ai.accel;
  let targetSpeed=maxSpeed;
  /* Sample the full approach to a bend. A wider look-ahead and a small
     safety margin stop the AI from arriving at the apex too hot. */
  for(let ahead=0;ahead<=270;ahead+=9){
   const q=at(path,r.s+ahead,0),curvature=Math.abs(q.k);
   const curveSpeed=Math.sqrt(lateralAccel/Math.max(curvature,.00006));
   const distance=Math.max(0,ahead-5);
   const reachable=Math.sqrt(curveSpeed*curveSpeed+2*brakingPower*distance);
   targetSpeed=Math.min(targetSpeed,reachable);
  }

  if(!player){
   const speedError=targetSpeed-r.v;
   throttle=speedError>-.4?1:0;
   brake=speedError< -1.5?1:0;
  }else if(brake){
   throttle=0;
  }
  /* AI now brakes progressively before the corner and accelerates promptly
     on exit, while the player's throttle remains fully manual. */
  const automaticBrake=!player&&brake;
  const braking=!!brake;
  const engine=throttle?c.acc*(player?1.12:r.ai.accel)*(drafting?1.1:1):0;
  const engineDrag=throttle?0:(brake?0:1.0);
  const brakeRate=braking?c.acc*(player?2.15:1.9):0;
  r.v=clamp(r.v+(engine-engineDrag-brakeRate)*dt,0,maxSpeed);

  /* Keep the car tracking a smooth racing line. The curvature feed-forward
     balances the lateral velocity needed to follow the bend instead of
     letting the car drift outward at every turn. */
  const grip=clamp((c.han/(1+r.v*.014))*(player?1:r.ai.corner),.52,1.3);
  const lateralDemand=steer*grip*18-here.k*r.v*r.v*.055;
  const lateralLimit=clamp(25/(1+r.v*.008),9,25);
  const want=clamp(lateralDemand,-lateralLimit,lateralLimit);
  r.vx+=(want-r.vx)*(1-Math.exp(-(braking?5.8:4.4)*dt));r.x+=r.vx*dt;
  const lo=-HALF+1.6,hi=HALF-1.6;
  if(r.x<lo||r.x>hi){const to=clamp(r.x,lo,hi);r.v*=Math.abs(r.vx)>2?1-.45*dt:1;r.x+=(to-r.x)*Math.min(1,dt*9);r.vx=0}
  r.s+=r.v*dt;r.y=0;r.air=false;r.roll=0;
  if(!r.done&&r.s>=L*race.laps){r.done=race.t;if(player)finish()}
 });

 /* Light contact only: small bumps should not kill a car's entire run.
    AI lane selection above is responsible for avoiding most close traffic. */
 for(let i=0;i<race.racers.length;i++)for(let j=i+1;j<race.racers.length;j++){
  const a=race.racers[i],b=race.racers[j],dx=a.x-b.x,d=(((a.s-b.s)%L)+L*1.5)%L-L/2;
  if(Math.abs(d)<7&&Math.abs(dx)<3.2){
   const push=(3.2-Math.abs(dx))*(dx>=0?1:-1)*Math.min(1,dt*3.5);
   a.x=clamp(a.x+push/2,-HALF+1.6,HALF-1.6);b.x=clamp(b.x-push/2,-HALF+1.6,HALF-1.6);
   const back=d<0?a:b;back.v=Math.max(0,back.v-.65*dt)
  }
 }
}
function rank(){const m=race.racers[0];return 1+race.racers.slice(1).filter(r=>r.done?(!m.done||r.done<m.done):(!m.done&&r.s>m.s)).length}
const fmt=t=>`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;
function finish(){
 race.finished=true;const key=`${cfg.track}`,bests=store.get('best',{}),t=race.racers[0].done;
 race.record=!bests[key]||t<bests[key];if(race.record){bests[key]=t;store.set('best',bests)}
 race.place=rank();race.bestTime=bests[key];}

/* ---------- interface ---------- */
function ui(){
 $('menu').hidden=screen!=='menu';$('hud').hidden=screen==='menu';
 $('modal').hidden=!['pause','finish','settings','psettings'].includes(screen);
 $('touch').hidden=!(screen==='race'&&matchMedia('(pointer:coarse)').matches);
 document.documentElement.lang=cfg.lang;
 for(const e of document.querySelectorAll('[data-t]'))e.textContent=T(e.dataset.t);
 $('opt').textContent=(cfg.optimize?'✓ ':'')+T('optimize');$('opt').classList.toggle('on',cfg.optimize);$('lang').value=cfg.lang;
 if(screen==='menu')menuUI();
 const p=$('panel'),btn=(a,k,cls='btn')=>`<button class="${cls} slant it" data-a="${a}">${T(k)}</button>`;
 if(screen==='pause')p.innerHTML=`<h2 class="it">${T('paused')}</h2><div class="row">${btn('resume','resume','go')}${btn('restart','restart')}${btn('psettings','settings')}${btn('garage','garage')}</div><p class="hint">${T('controls')}</p>`;
 if(screen==='finish'){const list=race.racers.map((r,i)=>({r,i})).sort((a,b)=>a.r.done&&b.r.done?a.r.done-b.r.done:a.r.done?-1:b.r.done?1:b.r.s-a.r.s);
  p.innerHTML=`<h2 class="it">${T('results')} · ${T('position')} ${race.place}/6</h2><table>${list.map((e,n)=>`<tr class="${e.i?'':'me'}"><td>${n+1}</td><td>${CARS[e.r.id].name}</td><td>${e.r.done?fmt(e.r.done):'—'}</td></tr>`).join('')}</table>
  <p class="hint">${race.record?T('newBest')+' · ':''}${T('best')} ${fmt(race.bestTime)}</p><div class="row">${btn('restart','restart','go')}${btn('garage','garage')}</div>`}
 if(screen==='settings'||screen==='psettings'){
  const chk=(k,l)=>`<label class="set"><span>${T(l)}</span><input type="checkbox" data-k="${k}" ${cfg[k]?'checked':''}></label>`;
  const sel=(k,l,o)=>`<label class="set"><span>${T(l)}</span><select data-k="${k}">${o.map(([v,n])=>`<option value="${v}" ${String(cfg[k])===String(v)?'selected':''}>${n}</option>`).join('')}</select></label>`;
  p.innerHTML=`<h2 class="it">${T('settings')}</h2>${sel('lang','language',Object.entries(LANGS))}${chk('optimize','optimize')}<p class="hint">${T('optHint')}</p>`+
  (cfg.optimize?'':sel('quality','quality',['low','medium','high','ultra'].map(q=>[q,T(q)]))+chk('reflections','reflections')+chk('bloom','bloom')+chk('volumetric','volumetric')+chk('grading','grading')+
  sel('res','resolution',[[.5,'50%'],[.65,'65%'],[.8,'80%'],[1,'100%']])+sel('dist','distance',[3,4,5,7,10].map(d=>[d,d*100+' m'])))+
  chk('showFps','showFps')+chk('sound','sound')+`<div class="row" style="margin-top:12px">${btn('closeSet','close','go')}</div>`}
}
function mapPath(ctx,path,w,h,pad){const xs=path.pts.map(p=>p.x),zs=path.pts.map(p=>p.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),
  k=Math.min((w-pad*2)/(x1-x0),(h-pad*2)/(z1-z0)),f=(x,z)=>[w/2-(x-(x0+x1)/2)*k,h/2-(z-(z0+z1)/2)*k];
 ctx.beginPath();path.pts.forEach((p,i)=>i?ctx.lineTo(...f(p.x,p.z)):ctx.moveTo(...f(p.x,p.z)));ctx.closePath();return f}
const paths=TRACKS.map(buildPath),css=c=>`rgb(${c.map(v=>Math.round(Math.pow(v,.45)*255))})`;
function menuUI(){
 const onTrack=tab==='track',c=CARS[cfg.car],track=TRACKS[cfg.track],bests=store.get('best',{});
 $('stepCar').innerHTML=`<i>01</i><b>${T('cars').toUpperCase()}</b>`;
 $('stepTrack').innerHTML=`<i>02</i><b>${T('tracks').toUpperCase()}</b>`;
 $('stepCar').classList.toggle('active',!onTrack);
 $('stepTrack').classList.toggle('active',onTrack);
 $('stepTrack').classList.toggle('visited',onTrack);
 $('menu').classList.toggle('track-step',onTrack);
 $('menuEyebrow').textContent=onTrack?'02 / CIRCUIT':'01 / GARAGE';
 $('menuTitle').textContent=T(onTrack?'selectTrack':'selectCar');
 $('menuSubtitle').textContent=T(onTrack?'trackHint':'carHint');
 $('selectionLabel').textContent=T(onTrack?'chooseTrack':'chooseCar');
 $('selectionCount').textContent=onTrack?'05 '+T('tracks').toUpperCase():String(CARS.length).padStart(2,'0')+' '+T('cars').toUpperCase();
 $('stepPrompt').textContent=T(onTrack?'trackReady':'tapCar');
 $('backStep').hidden=!onTrack;
 $('backStep').textContent=T('backCars');
 $('race').hidden=!onTrack;
 $('race').textContent=T('race');
 const stat=(k,v,max)=>`<div class="spec-row"><div class="spec-head"><span>${T(k)}</span><b>${Math.round(v/max*100)}%</b></div><div class="meter"><i style="width:${clamp(v/max*100,0,100)}%"></i></div></div>`;
 if(!onTrack){
  $('info').innerHTML=`<div class="selection-kicker">${T('garageLabel')} / 0${cfg.car+1}</div>
   <div class="cls">${T('classLabel')} ${c.cls}</div><h2>${c.name}</h2>
   <p class="info-note">${T('carDetails')}</p>
   <div class="garage-specs">
    <div class="garage-spec"><strong>${Math.round(c.top*4)}</strong><span>KM/H</span></div>
    <div class="garage-spec"><strong>${c.acc}</strong><span>${T('accel')}</span></div>
    <div class="garage-spec"><strong>${c.han}</strong><span>${T('handling')}</span></div>
   </div>
   ${stat('topSpeed',c.top,100)}${stat('accel',c.acc,40)}${stat('handling',c.han,30)}`;
 }else{
  $('info').innerHTML=`<div class="selection-kicker">${T('circuitLabel')} / 0${cfg.track+1}</div>
   <div class="cls">${cfg.laps} LAPS · ${(paths[cfg.track].len*cfg.laps/1000).toFixed(1)} KM</div>
   <h2>${track.name}</h2><p class="info-note">${T('trackDetails')}</p><label class="lap-choice"><span>RACE DISTANCE</span><select id="lapSelect" aria-label="Number of laps">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${cfg.laps===n?'selected':''}>${n} ${n===1?'LAP':'LAPS'}</option>`).join('')}</select></label>
   <div class="record-line"><span>${T('best')}</span><b>${bests[cfg.track]?fmt(bests[cfg.track]):'—'}</b></div>
   <div class="record-line"><span>${T('selectedCar')}</span><b>${c.name}</b></div>`;
 }
 const list=$('list'),keep=list.scrollLeft;list.innerHTML='';
 (onTrack?TRACKS:CARS).forEach((o,i)=>{
  const b=document.createElement('button'),selected=i===(onTrack?cfg.track:cfg.car);
  b.className='card'+(selected?' on':'')+' stage-in';b.setAttribute('aria-pressed',selected);
  if(onTrack){
   b.innerHTML=`<span class="card-no">${T('circuitLabel').toUpperCase()} 0${i+1}</span><canvas width="200" height="76"></canvas><b>${o.name}</b><span>${(paths[i].len*cfg.laps/1000).toFixed(1)} KM · ${cfg.laps} LAPS</span>`;
   const x=b.querySelector('canvas').getContext('2d');mapPath(x,paths[i],200,76,5);
   x.strokeStyle=css(o.a);x.lineWidth=5;x.lineCap='round';x.lineJoin='round';x.stroke();
   x.strokeStyle='rgba(235,248,255,.6)';x.lineWidth=1.2;x.stroke();
  }else{
   b.innerHTML=`<span class="card-no">${T('cars').toUpperCase()} 0${i+1}</span><b>${o.name}</b><span>CLASS ${o.cls} · ${Math.round(o.top*4)} KM/H</span>`;
  }
  if(selected){const mark=document.createElement('span');mark.className='card-selected';mark.textContent=T('selectedMark');b.appendChild(mark)}
  b.onclick=()=>{
   if(onTrack){cfg.track=i;save();ui()}
   else{cfg.car=i;save();tab='track';ui()}
  };
  list.appendChild(b);
 });
 list.scrollLeft=keep;
}
function setScreen(s){screen=s;keys={};ui()}
function go(){audio();newRace();setScreen('race')}
 $('info').addEventListener('change',e=>{if(e.target.id==='lapSelect'){cfg.laps=clamp(+e.target.value,1,6);save();menuUI()}});
const acts={resume:()=>{audio();setScreen('race')},restart:go,garage:()=>{race=null;tab='car';setScreen('menu')},psettings:()=>setScreen('psettings'),
 closeSet:()=>setScreen(screen==='psettings'?'pause':'menu')};
$('panel').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a)acts[a.dataset.a]()});
$('panel').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const el=e.target;
 let v=el.type==='checkbox'?el.checked:el.value;if(k==='res'||k==='dist')v=+v;cfg[k]=v;
 if(k==='quality')Object.assign(cfg,PRESETS[v]);save();ui()});
for(const [k,n] of Object.entries(LANGS))$('lang').add(new Option(n,k));
$('lang').onchange=e=>{cfg.lang=e.target.value;save();ui()};
$('opt').onclick=()=>{cfg.optimize=!cfg.optimize;save();ui()};
$('openSet').onclick=()=>setScreen('settings');
$('backStep').onclick=()=>{tab='car';ui()};
$('enter').onclick=()=>{if(started)return;started=true;$('intro').hidden=true;setScreen('menu')};
$('race').onclick=go;$('pause').onclick=()=>{if(screen==='race')setScreen('pause')};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 
 if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){if(screen==='race')setScreen('pause');else if(screen==='pause')acts.resume();else if(screen.endsWith('settings'))acts.closeSet();return}
 if(screen==='race')keys[e.code]=true});
addEventListener('keyup',e=>{keys[e.code]=false});
const away=()=>{keys={};if(screen==='race')setScreen('pause')};
addEventListener('blur',away);document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
$('nos').hidden=true;
for(const [id,k] of [['tl','KeyA'],['tr','KeyD'],['ts','KeyS'],['tg','KeyW']]){const b=$(id);
 b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}keys[k]=true});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys[k]=false)}

/* ---------- drawing ---------- */
function frame3d(dt){
 const q=fx();
 if(!race){
  const a=time*.25+.7,asp=innerWidth/innerHeight,d=asp<1?17:11;
  R.render({cam:[Math.sin(a)*d,asp<1?5:3.6,Math.cos(a)*d],look:[0,asp<1?-.4:0,0],fov:.85,time,scale:q.res,speed:0,
   sky:sky(TRACKS[cfg.track]),fogD:.008,solids:[garage.solids],reflSolids:[garage.solids],roads:[garage.road],cones:[],
   cars:[{batch:carBatches[cfg.car],model:M.car(0,.55+Math.sin(time*2)*.1,0,0,Math.sin(time*1.3)*.02)}],
   reflect:q.reflections,bloom:q.bloom,rays:false,grade:q.grading,wet:1,half:6});
  return}
 const w=world,me=race.racers[0],N=w.chunks.length,clen=CH*w.path.step;
 const here=Math.floor((((me.s%w.path.len)+w.path.len)%w.path.len)/clen)%N;
 const near=(a,b,key)=>{const o=[];for(let i=-a;i<=b;i++)o.push(w.chunks[((here+i)%N+N)%N][key]);return o};
 const speed=clamp(me.v/CARS[me.id].top,0,1.4);
 const back=at(w.path,me.s-11,me.x*.82),fwd=at(w.path,me.s+14,me.x*.7);
 const L=w.path.len,up=me.split&&me.route===1,floor=up?deckY(inSplit(w.splits,me.s,L),me.s,L):0,jump=me.y-floor;
 const want=[back.x,4.4+floor+jump*.55,back.z,fwd.x,1.3+floor+jump*.8,fwd.z];
 if(!camS)camS=want.slice();else{const k=1-Math.exp(-10*dt);camS=camS.map((v,i)=>v+(want[i]-v)*k)}
 const hover=i=>.95+Math.sin(time*3+i*1.7)*.08;
 const cars=race.racers.map((r,i)=>{const p=at(w.path,r.s,r.x),slide=(i===0&&race.drift?2.4:1);
  return{batch:carBatches[r.id],model:M.car(p.x,hover(i)+r.y,p.z,p.yaw-r.vx*.011*slide,clamp(r.vx*.013,-.35,.35)+r.roll,r.air?clamp(r.vy*.014,-.22,.22):0)}});
 const moving=race.racers.map((r,i)=>{const c=CARS[r.id],p=at(w.path,r.s-c.L/2-.9,r.x),len=(r.boost>0?3.2:.5)*(.85+.3*Math.random())*clamp(r.v/30,.3,1);
  return item(at(w.path,r.s-c.L/2-.5-len/2,r.x),r.y+hover(i)+.14,[r.boost>0?.55:.28,.18,len],p.yaw,i===0&&race.wave>0?[1,.25,.9]:c.trim,2,0,r.boost>0?7:3)});
 /* shockwave ring */
 if(race.waveAt){const a=race.waveAt,rad=4+a.t*55,o=at(w.path,me.s,me.x);for(let i=0;i<56;i++){const g=i/56*TAU;
   moving.push(item({x:o.x+Math.sin(g)*rad,z:o.z+Math.cos(g)*rad},me.y+.5,[rad*.115,.3*(1-a.t),.4],g,i%2?[.2,.8,1]:[1,.1,.7],2,i,3.5*(1-a.t)))}}
 /* nitro bottles */
 const bottles=[];w.nitro.forEach((b,j)=>{const m=((b.s-me.s)%L+L)%L;if(m<q.dist*100&&!(race.taken[j]>race.t)){
   bottles.push(item(at(w.path,b.s,b.x),1.5+Math.sin(time*3+j)*.2,[1.9,1.9,1.9],time*2.5+j,[.04,.4,1],2,j,1.9))}});
 const fl=R.batch(GEO.box,moving),bt=R.batch(GEO.bottle,bottles);
 const d=q.dist,fine=!cfg.optimize&&cfg.quality!=='low';
 const solids=[...near(1,d,'solids'),...near(1,d,'round'),...near(1,d,'extra'),...(fine?near(1,Math.min(d,6),'detail'):[]),fl,bt],rd=Math.max(2,d-2);
 R.render({cam:camS.slice(0,3),look:camS.slice(3),fov:clamp(1.02+speed*.16+(me.boost>0?.14:0),1,1.45)*(innerWidth<innerHeight?1.2:1),time,scale:q.res,speed:me.boost>0?(race.wave>0?1:.7):speed*.3,
  sky:sky(w.t),fogD:1.9/(d*clen),solids,reflSolids:[...near(1,rd,'solids'),...near(1,rd,'round'),...near(1,rd,'extra'),fl,bt],roads:near(1,d,'road'),decks:near(1,d,'deck'),deckHalf:6.4,
  cones:q.volumetric?near(1,d,'cones'):[],cars,reflect:q.reflections,bloom:q.bloom,rays:q.volumetric&&q.bloom,grade:q.grading,wet:w.t.wet,half:HALF});
 R.free(fl);R.free(bt);
}
const sky=t=>({top:t.top,low:t.low,a:t.a,b:t.b,fog:t.fog,sun:t.sun||SUN,tint:t.tint,shadow:t.sh,daySky:Number.isInteger(t.daySky)?t.daySky:-1});
function hud(){
 const me=race.racers[0],c=CARS[me.id],L=world.path.len;
 $('pos').innerHTML=`${race.finished?race.place:rank()}<small>/6</small>`;
 $('lap').innerHTML=`${T('lap')} ${clamp(Math.floor(me.s/L)+1,1,race.laps)}/${race.laps} · ${fmt(Math.max(0,me.done||race.t))}`;
 $('spd').innerHTML=`${Math.round(me.v*4)} <small>${T('speedUnit')}</small>`;
 $('nos').hidden=true;
 $('popup').textContent=race.popT>0?T(race.pop):'';
 $('big').textContent=race.t<0?Math.min(3,Math.ceil(-race.t)):race.t<1?T('go'):'';
 const x=$('map').getContext('2d');x.clearRect(0,0,260,260);const f=mapPath(x,world.path,260,260,16);
 x.strokeStyle='#0009';x.lineWidth=14;x.stroke();x.strokeStyle='#cfe';x.lineWidth=4;x.stroke();
 for(let i=5;i>=0;i--){const r=race.racers[i],p=at(world.path,r.s,0);x.beginPath();x.arc(...f(p.x,p.z),i?6:10,0,TAU);x.fillStyle=i?css(CARS[r.id].trim):'#ffe21f';x.fill()}
}
let toastT=0;
function toast(s){$('toast').textContent=s;$('toast').hidden=false;toastT=4}

/* show the real message if something breaks, so it can be reported */
addEventListener('error',e=>{const b=$('err');if(!b.hidden)return;b.hidden=false;b.style.cssText='inset:auto 10px 10px;background:#300c;padding:10px;z-index:20';
 b.textContent=`Error: ${e.message} (${(e.filename||'').split('/').pop()}:${e.lineno})`});
function boot(data){
 try{R=new Renderer($('gl'));initGeo();buildGarage()}
 catch(e){$('err').hidden=false;$('err').textContent=T('noWebgl')+' ['+String(e.message||e).slice(0,400)+']';console.error(e);return}
 if(data&&data.race&&data.screen&&data.race.taken){cfg.car=data.car;cfg.track=data.track;race=data.race;buildWorld(cfg.track);screen=race.finished?'finish':'pause'}
 ui();
 let last=performance.now(),frames=0,acc=0,slow=0,autoDone=false,physics=0;
 function loop(now){
  const raw=Math.min((now-last)/1000,.1),dt=Math.min(raw,.033);last=now;
  if(screen!=='pause'&&screen!=='psettings')time+=dt;
  if(race&&(screen==='race'||screen==='finish')){physics=Math.min(physics+raw,.1);let ticks=0;while(physics>=1/60&&ticks<5){step(1/60);physics-=1/60;ticks++}}else physics=0;
  if(screen==='race'&&race.finished&&race.t-race.racers[0].done>1.2)setScreen('finish');
  if(humGain){const on=cfg.sound&&screen==='race'&&race;humGain.gain.value=on?.025:0;if(on)hum.frequency.value=55+race.racers[0].v*1.7}
  if(race&&world.ti!==cfg.track)buildWorld(cfg.track);
  frame3d(dt);if(race)hud();
  if(toastT>0&&(toastT-=dt)<=0)$('toast').hidden=true;
  frames++;acc+=raw;
  if(acc>=1){const fps=frames/acc;$('fps').textContent=cfg.showFps?`${Math.round(fps)} ${T('fpsUnit')} · ${R.w}×${R.h}`:'';
   slow=screen==='race'&&fps<24?slow+1:0;
   if(slow>=4&&!cfg.optimize&&!autoDone){autoDone=true;cfg.optimize=true;save();toast(T('autoOpt'));ui()}
   frames=0;acc=0}
  requestAnimationFrame(loop)}
 requestAnimationFrame(loop);
}
$('enter').addEventListener('click',()=>{audio();$('intro').hidden=true;beep(660,.12,.05)});
setTimeout(()=>{$('studioSplash').hidden=true},4000);
$('gl').addEventListener('webglcontextlost',e=>e.preventDefault());
$('gl').addEventListener('webglcontextrestored',()=>location.reload());
window.claude?.hot?.snapshot(()=>({screen,race,car:cfg.car,track:cfg.track}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
