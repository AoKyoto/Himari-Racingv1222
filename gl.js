"use strict";
/* Small WebGL2 renderer: instanced PBR, planar reflections, light cones, bloom, grading. */
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const M={
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 persp(f,as,n,fa){const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])},
 look(e,t){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
  let xx=zz,xz=-zx;l=Math.hypot(xx,xz)||1;xx/=l;xz/=l;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
  return new Float32Array([xx,yx,zx,0,0,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
 /* car transform: heading, pitch and roll around the middle of the hull */
 car(x,y,z,yaw,roll,pitch=0){const s=Math.sin(yaw),c=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sr=Math.sin(roll),cr=Math.cos(roll);
  const Y=new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]),X=new Float32Array([1,0,0,0,0,cp,-sp,0,0,sp,cp,0,0,0,0,1]),Z=new Float32Array([cr,sr,0,0,-sr,cr,0,0,0,0,1,0,0,0,0,1]);
  const m=M.mul(Y,M.mul(X,Z)),h=.45;m[12]=x-m[4]*h;m[13]=y+h-m[5]*h;m[14]=z-m[6]*h;return m}
};

/* ---------- meshes: 14 floats per vertex (pos3 nrm3 uv2 col3 mat3) ---------- */
class Mesh{
 constructor(){this.v=[]}
 vert(p,n,u,c,m){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2],m[0],m[1],m[2])}
 tri(a,b,c,col,mat,n){if(!n){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
   n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l)}
  for(const p of [a,b,c])this.vert(p,n,[p[0],p[2]],col,mat)}
 quad(a,b,c,d,col,mat,n){this.tri(a,b,c,col,mat,n);this.tri(a,c,d,col,mat,n)}
 box(x,y,z,w,h,d,col=[1,1,1],mat=[0,.6,0]){const X=[x-w/2,x+w/2],Y=[y,y+h],Z=[z-d/2,z+d/2],p=(i,j,k)=>[X[i],Y[j],Z[k]];
  this.quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),col,mat,[0,0,1]);this.quad(p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),col,mat,[0,0,-1]);
  this.quad(p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),col,mat,[1,0,0]);this.quad(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),col,mat,[-1,0,0]);
  this.quad(p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),col,mat,[0,1,0]);this.quad(p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),col,mat,[0,-1,0]);return this}
 /* smooth hull from cross sections [z, halfWidth, yLow, yHigh, xOffset] */
 loft(sec,col,mat,pow=.6,seg=24){const ring=s=>Array.from({length:seg},(_,i)=>{const a=i/seg*TAU,c=Math.cos(a),n=Math.sin(a);
    return[(s[4]||0)+Math.sign(c)*Math.abs(c)**pow*s[1],(s[2]+s[3])/2+Math.sign(n)*Math.abs(n)**pow*(s[3]-s[2])/2,s[0]]});
  const R=sec.map(ring),norm=(j,i)=>{const a=R[j][(i+1)%seg],b=R[j][(i+seg-1)%seg],c=R[Math.min(j+1,R.length-1)][i],d=R[Math.max(j-1,0)][i];
    const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],w=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];
    let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const p=R[j][i],o=[p[0]-(sec[j][4]||0),p[1]-(sec[j][2]+sec[j][3])/2];
    const sg=n[0]*o[0]+n[1]*o[1]<0?-1:1,l=Math.hypot(...n)||1;return n.map(q=>q/l*sg)};
  for(let j=0;j<R.length-1;j++)for(let i=0;i<seg;i++){const k=(i+1)%seg;
    for(const [a,b] of [[j,i],[j,k],[j+1,k],[j,i],[j+1,k],[j+1,i]])this.vert(R[a][b],norm(a,b),[b/seg,a],col,mat)}
  for(const [j,dir] of [[0,-1],[R.length-1,1]]){const s=sec[j],m=[s[4]||0,(s[2]+s[3])/2,s[0]];
    for(let i=0;i<seg;i++)this.tri(m,R[j][i],R[j][(i+1)%seg],col,mat,[0,0,dir])}
  return this}
 /* ring lying flat (hover unit) */
 torus(x,y,z,R,r,col,mat,n=28,k=10){const p=(i,j)=>{const a=i/n*TAU,b=j/k*TAU;return[[x+Math.cos(a)*(R+Math.cos(b)*r),y+Math.sin(b)*r,z+Math.sin(a)*(R+Math.cos(b)*r)],[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)]]};
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)for(const [u,v] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const q=p(u,v);this.vert(q[0],q[1],[0,0],col,mat)}return this}
 disc(x,y,z,r,col,mat,n=24){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;this.tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],col,mat,[0,1,0])}return this}
 /* tube along z */
 tube(x,y,z0,z1,r0,r1,col,mat,cap,seg=16){for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,
   p=(t,q,r)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,q];
   this.quad(p(a,z0,r0),p(b,z0,r0),p(b,z1,r1),p(a,z1,r1),col,mat,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);
   if(cap)this.tri([x,y,z0-.01],p(a,z0,r0*.8),p(b,z0,r0*.8),cap,[0,.4,5],[0,0,-1])}return this}
}

/* ---------- shaders ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;
`;
const ENV=`
uniform vec3 uSkyTop,uSkyLow,uNeonA,uNeonB,uFog,uSun,uCam;uniform float uFogD;
vec3 env(vec3 d,float rough){
 float h=clamp(d.y,0.,1.);vec3 c=mix(uSkyLow,uSkyTop,sqrt(h));
 float sharp=mix(30.,2.,rough);
 c+=uNeonA*exp(-abs(d.y-.12)*sharp)*max(0.,d.x*.7+.5)*.7;
 c+=uNeonB*exp(-abs(d.y-.3)*sharp)*max(0.,-d.x*.7+.5)*.7;
 c+=vec3(.9,.95,1.)*exp(-abs(d.y-.75)*sharp*.6)*.35;
 return d.y<0.?c*.25:c;}
vec3 fogit(vec3 c,vec3 p){float d=length(p-uCam)*uFogD;return mix(uFog,c,exp(-d*d));}
vec3 pbr(vec3 N,vec3 V,vec3 alb,float metal,float rough){
 rough=clamp(rough,.08,1.);vec3 F0=mix(vec3(.04),alb,metal),out_=vec3(0);
 vec3 Ls[3]=vec3[3](uSun,normalize(vec3(.8,.35,.3)),normalize(vec3(-.8,.45,-.2)));
 vec3 Cs[3]=vec3[3](vec3(.92,.9,.84),uNeonA*.62,uNeonB*.62);
 float NV=max(dot(N,V),.001),a=rough*rough,a2=a*a,k=(rough+1.)*(rough+1.)/8.;
 for(int i=0;i<3;i++){vec3 L=Ls[i],H=normalize(L+V);float NL=max(dot(N,L),0.),NH=max(dot(N,H),0.),VH=max(dot(V,H),0.);
  float q=NH*NH*(a2-1.)+1.,D=a2/(3.14159*q*q),G=NV/(NV*(1.-k)+k)*NL/(NL*(1.-k)+k);
  vec3 F=F0+(1.-F0)*pow(1.-VH,5.);
  out_+=((1.-F)*(1.-metal)*alb/3.14159+D*G*F/(4.*NV*max(NL,.001)))*Cs[i]*NL*2.;}
 vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-NV,5.);
 out_+=env(reflect(-V,N),rough)*F+env(N,1.)*alb*(1.-metal)*.42;
 return out_;}
`;
const VS=HEAD+`
layout(location=0)in vec3 aPos;layout(location=1)in vec3 aNrm;layout(location=2)in vec2 aUV;layout(location=3)in vec3 aCol;layout(location=4)in vec3 aMat;
layout(location=5)in vec3 iPos;layout(location=6)in vec3 iScale;layout(location=7)in float iYaw;layout(location=8)in vec3 iCol;layout(location=9)in vec4 iPar;
uniform mat4 uVP,uModel;
out vec3 vW,vN,vL,vLN,vCol,vMat,vS;out vec4 vPar;out vec2 vUV;
void main(){
 float c=cos(iYaw),s=sin(iYaw);vec3 p=aPos*iScale,n=normalize(aNrm/iScale);
 vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iPos;
 vec4 w=uModel*vec4(q,1);vW=w.xyz;vN=mat3(uModel)*vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
 vL=p;vLN=aNrm;vS=iScale;vCol=aCol*iCol;vMat=aMat;vPar=iPar;vUV=aUV;gl_Position=uVP*w;}`;
const FS=HEAD+ENV+`
in vec3 vW,vN,vL,vLN,vCol,vMat,vS;in vec4 vPar;in vec2 vUV;
uniform sampler2D uPanel,uSigns,uVSigns;uniform float uMirror,uTime;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 if(uMirror>.5&&vW.y<0.)discard;
 vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;
 int t=int(vPar.x+.5);vec3 alb=vCol,emit=vec3(0);float metal=vMat.x,rough=vMat.y;
 bool side=abs(vLN.y)<.5,round_=vPar.w>.5;vec2 fuv=vec2(round_?atan(vL.x,vL.z)*vS.x*.5:abs(vLN.x)>.5?vL.z:vL.x,vL.y);
 vec4 tx=texture(uPanel,(side?fuv:vL.xz)/9.);
 if(t==0){ /* facades: glass curtain wall, punched concrete or ribbon windows */
  float style=floor(fract(vPar.y*5.37)*3.);
  alb=vCol*(.35+tx.r*.8);metal=.15;rough=.55+tx.g*.3;
  if(side){
   vec2 cell=style<.5?vec2(1.9,3.5):style<1.5?vec2(3.1,3.3):vec2(5.2,3.6);
   vec2 g=fuv/cell,id=floor(g),f=fract(g),fw=fwidth(g);
   vec4 frame=style<.5?vec4(.05,.95,.1,.96):style<1.5?vec4(.24,.76,.3,.82):vec4(.015,.985,.38,.86);
   float win=smoothstep(frame.x-fw.x,frame.x+fw.x,f.x)*(1.-smoothstep(frame.y-fw.x,frame.y+fw.x,f.x))*smoothstep(frame.z-fw.y,frame.z+fw.y,f.y)*(1.-smoothstep(frame.w-fw.y,frame.w+fw.y,f.y));
   float floorLit=hash(vec2(id.y,vPar.y*31.)),r=hash(id+vPar.y*7.31+vLN.x*3.+vLN.z*5.);
   float lit=step(.68-step(.75,floorLit)*.35,r);
   vec3 wc=mix(vec3(1.,.68,.38),vec3(.65,.82,1.),step(.55,hash(vec2(vPar.y,floorLit))));
   if(r>.975)wc=uNeonA;
   float room=.45+.55*smoothstep(frame.z,frame.w,f.y),blind=step(frame.w-hash(id.yx)*.35,f.y);
   float far=clamp(max(fw.x,fw.y)*1.4-.2,0.,1.);
   emit=wc*mix(win*lit*room*(1.-blind*.7)*(.55+hash(id.yx+vPar.y)*.9),.1,far);
   alb=mix(alb,vec3(.015,.025,.045),win);metal=mix(metal,.85,win);rough=mix(rough,.07,win);
   /* floor slabs */
   alb*=1.-step(.94,f.y)*.5*(1.-far);
   if(vL.y<4.5&&vPar.z>.5){float sx=fuv.x/4.4;float bay=step(.06,fract(sx))*step(fract(sx),.94)*step(.4,vL.y)*step(vL.y,3.4);
    vec3 sc=hash(vec2(floor(sx),vPar.y))>.5?vec3(1.,.75,.45):hash(vec2(vPar.y,floor(sx)))>.5?uNeonA:uNeonB;
    emit=sc*bay*(.5+.5*step(.5,fract(fuv.x*1.3)))*.9+sc*step(3.6,vL.y)*step(vL.y,3.9)*1.3;emit*=.75;}
  }else{alb=vCol*.5*(.5+tx.r);rough=.8;}
 }else if(t==1){alb=vCol*(.4+tx.r);rough=clamp(.25+tx.g*.6,0.,1.);metal=vPar.z;}
 else if(t==2){emit=vCol*vPar.z*(.92+.08*sin(uTime*3.+vPar.y*40.));alb=vec3(0);rough=.5;}
 else if(t==3){ /* sign */
  vec2 uv=vec2(vLN.z<0.?.5-vL.x/vS.x:vL.x/vS.x+.5,1.-vL.y/vS.y);
  if(abs(vLN.z)>.5){vec3 s=texture(uSigns,vec2(uv.x,(uv.y+floor(vPar.y))/8.)).rgb;emit=s*vCol*vPar.z;}
  alb=vec3(.02);rough=.3;metal=.5;}
 else if(t==5){ /* vertical blade sign */
  vec2 uv=vec2(vL.x/vS.x+.5,1.-vL.y/vS.y);if(vLN.z<0.)uv.x=1.-uv.x;
  if(abs(vLN.z)>.5)emit=texture(uVSigns,vec2((uv.x+floor(vPar.y))/8.,uv.y)).rgb*vCol*vPar.z;
  alb=vec3(.02);rough=.3;metal=.5;}
 else{emit=vCol*vMat.z;} /* vehicles and ramps */
 vec3 c=pbr(N,V,alb,metal,rough)+emit;
 /* Clear-coat lacquer on GT bodywork: a separate dielectric specular lobe
    above the metallic paint, with a tight highlight and grazing Fresnel. */
 if(t==4){
  float nv=max(dot(N,V),0.),coatF=.04+.96*pow(1.-nv,5.);
  vec3 Hc=normalize(normalize(uSun)+V);
  float nh=max(dot(N,Hc),0.),vh=max(dot(V,Hc),0.);
  float cr=.075,ca=cr*cr,ca2=ca*ca;
  float den=nh*nh*(ca2-1.)+1.;
  float D=ca2/(3.14159*den*den);
  float G=(nv/(nv*(1.-cr*.5)+cr*.5))*(max(dot(N,normalize(uSun)),0.)/(max(dot(N,normalize(uSun)),0.)*(1.-cr*.5)+cr*.5));
  vec3 coat=vec3(.04)+(1.-vec3(.04))*pow(1.-vh,5.);
  c+=coat*(D*G/(4.*max(nv,.001)*max(dot(N,normalize(uSun)),.001)))*vec3(1.0,.91,.78)*1.6;
  c*=1.-coatF*.045;
 }
 o=vec4(fogit(c,vW),1);}`;
const ROAD_VS=HEAD+`layout(location=0)in vec3 aPos;layout(location=2)in vec2 aUV;uniform mat4 uVP;out vec3 vW;out vec2 vUV;
void main(){vW=aPos;vUV=aUV;gl_Position=uVP*vec4(aPos,1);}`;
const ROAD_FS=HEAD+ENV+`
in vec3 vW;in vec2 vUV;uniform sampler2D uAsphalt,uAsphaltN,uRefl;uniform vec2 uRes;uniform float uHasRefl,uWet,uHalf;out vec4 o;
void main(){
 vec2 tuv=vUV/7.;vec4 m=texture(uAsphalt,tuv);vec3 nm=texture(uAsphaltN,tuv).xyz*2.-1.;
 vec3 N=normalize(vec3(nm.x*.5,1.,nm.y*.5)),V=normalize(uCam-vW);
 float x=vUV.x,aa=fwidth(x)+.01;
 float puddle=smoothstep(.45,.75,texture(uAsphalt,vUV/61.).b)*uWet;
 float rough=mix(clamp(m.g,0.,1.),.06,puddle);
 vec3 alb=vec3(m.r*.12)*(1.-puddle*.5);
 float lane=(1.-smoothstep(.12,.12+aa,abs(abs(x)-uHalf/3.)))*step(fract(vUV.y/9.),.5);
 float edge=1.-smoothstep(.18,.18+aa,abs(abs(x)-uHalf+.6));
 alb=mix(alb,vec3(.55),lane);
 vec3 c=pbr(N,V,alb,0.,max(rough,.3));
 float F=.05+.95*pow(1.-max(V.y,0.),4.);
 if(uHasRefl>.5){vec2 uv=gl_FragCoord.xy/uRes+nm.xy*rough*.06;
  c+=textureLod(uRefl,clamp(uv,vec2(.002),vec2(.998)),rough*5.).rgb*(F*.42+puddle*.16+.04)*(1.-lane*.7);}
 else c+=env(reflect(-V,N),rough)*F*.5;
 c+=(x<0.?uNeonA:uNeonB)*edge*2.6;
 o=vec4(fogit(c,vW),1);}`;
const CONE_FS=HEAD+ENV+`
in vec3 vW,vN,vL,vCol,vS;uniform float uMirror;out vec4 o;
void main(){if(uMirror>.5&&vW.y<0.)discard;vec3 V=normalize(uCam-vW);
 float f=pow(abs(dot(normalize(vN),V)),2.5),h=vL.y/vS.y;
 float d=length(vW-uCam),fade=smoothstep(4.,22.,d)*exp(-d*uFogD*d*uFogD);
 o=vec4(vCol*f*h*h*.22*fade,1);}`;
const QUAD_VS=HEAD+`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1);}`;
const SKY_FS=HEAD+ENV+`in vec2 uv;uniform vec3 uF,uR,uU;uniform sampler2D uDaySky;uniform float uUseDaySky;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){vec2 p=uv*2.-1.;vec3 d=normalize(uF+uR*p.x+uU*p.y);
 vec3 c=mix(uFog,mix(uSkyLow,uSkyTop,sqrt(clamp(d.y,0.,1.))),smoothstep(0.,.18,d.y));
 vec2 g=vec2(atan(d.x,d.z)*160.,d.y*190.);c+=step(.996,hash(floor(g)))*smoothstep(.1,.4,d.y)*.7;
 float a=atan(d.x,d.z)*38.,b=.03+.11*hash(vec2(floor(a),3.));
 if(d.y<b&&d.y>-.02){c=uFog*.7;c+=vec3(1.,.6,.4)*step(.86,hash(floor(vec2(a*6.,d.y*260.))))*.35;}
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.95)*smoothstep(.9990,.9993,s)*2.0+uNeonA*pow(s,60.)*.5;
 if(uUseDaySky>.5){vec2 suv=vec2(atan(d.x,d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);vec3 photo=texture(uDaySky,suv).rgb;float blend=smoothstep(-.18,.08,d.y);c=mix(c,photo,blend);}
 o=vec4(c,1);}`;
const DOWN_FS=HEAD+`in vec2 uv;uniform sampler2D uT;uniform vec2 uPx;uniform float uCut;out vec4 o;
void main(){vec3 c=(texture(uT,uv+uPx*vec2(-1,-1)).rgb+texture(uT,uv+uPx*vec2(1,-1)).rgb+texture(uT,uv+uPx*vec2(-1,1)).rgb+texture(uT,uv+uPx).rgb)*.25;
 float l=max(c.r,max(c.g,c.b));if(uCut>0.)c*=max(l-uCut,0.)/max(l,.001);o=vec4(min(c,vec3(12)),1);}`;
const UP_FS=HEAD+`in vec2 uv;uniform sampler2D uT;uniform vec2 uPx;out vec4 o;
void main(){vec3 c=texture(uT,uv).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=texture(uT,uv+d*uPx).rgb;}o=vec4(c/8.,1);}`;
const FINAL_FS=HEAD+`in vec2 uv;uniform sampler2D uT,uBloom;uniform vec2 uPx,uSunUV;uniform float uBloomK,uRays,uGrade,uSpeed,uScale;uniform vec3 uTint,uShadow;out vec4 o;
vec3 tm(vec3 x){x*=uScale;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=uv-.5;float r2=dot(q,q);
 vec2 ca=q*r2*uSpeed*.03;
 vec3 c=vec3(texture(uT,uv-ca).r,texture(uT,uv).g,texture(uT,uv+ca).b);
 /* light edge smoothing */
 vec3 n=texture(uT,uv+vec2(uPx.x,0)).rgb+texture(uT,uv-vec2(uPx.x,0)).rgb+texture(uT,uv+vec2(0,uPx.y)).rgb+texture(uT,uv-vec2(0,uPx.y)).rgb;
 float e=clamp(length(tm(n*.25)-tm(c))*2.,0.,.6);c=mix(c,n*.25,e);
 if(uBloomK>0.)c+=texture(uBloom,uv).rgb*uBloomK;
 if(uRays>0.){vec2 p=uv,d=(uSunUV-uv)/28.;vec3 s=vec3(0);float w=1.;for(int i=0;i<28;i++){p+=d;vec3 t=texture(uBloom,p).rgb;s+=t*w;w*=.93;}c+=s*uRays*.045;}
 c+=texture(uT,uv-q*.035*uSpeed).rgb*uSpeed*r2*.6;c/=1.+uSpeed*r2*.6;
 c=tm(c);
 if(uGrade>.5){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.18);
  float sh=1.-smoothstep(.08,.62,l),hi=smoothstep(.48,.96,l);
  /* Cinematic split tone: cool blue in the lows, restrained amber in highlights. */
  c=mix(c,c+vec3(-.018,.006,.035)*sh,.72);
  c=mix(c,c+vec3(.055,.024,-.018)*hi,.62);
  c+=uShadow*sh*.22;
  c*=mix(vec3(1),uTint,smoothstep(.35,1.,l));
  c=mix(c,c*c*(3.-2.*c),.24);
  c*=1.-r2*.48;}
 o=vec4(pow(c,vec3(1./2.2)),1);}`;

class Renderer{
 constructor(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('nowebgl');
  this.gl=gl;this.canvas=canvas;this.hdr=!!gl.getExtension('EXT_color_buffer_float');
  this.p={main:this.prog(VS,FS),road:this.prog(ROAD_VS,ROAD_FS),cone:this.prog(VS,CONE_FS),sky:this.prog(QUAD_VS,SKY_FS),
   down:this.prog(QUAD_VS,DOWN_FS),up:this.prog(QUAD_VS,UP_FS),final:this.prog(QUAD_VS,FINAL_FS)};
  this.empty=gl.createVertexArray();this.targets=null;this.textures();this.daySkies=[];this.loadDaySkies(['assets/sky-sunset.jpg','assets/sky-blue.jpg']);
 }
 prog(v,f){const gl=this.gl,p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
  return{p,u}}
 use(P,vals){const gl=this.gl;gl.useProgram(P.p);let unit=0;
  for(const k in vals){const l=P.u[k],v=vals[k];if(l==null||v==null)continue;
   if(v instanceof WebGLTexture){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(l,unit++)}
   else if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);
   else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform2fv(l,v)}}
 texture(src){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
 loadDaySkies(sources){const gl=this.gl;sources.forEach((src,i)=>{const img=new Image();img.onload=()=>{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);const tex=this.texture(img);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);this.daySkies[i]=tex};img.src=src})}
 /* procedural PBR maps: R = albedo, G = roughness, B = puddle mask, plus a normal map */
 textures(){
  const S=256,R=rng(7),make=fn=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),d=x.createImageData(S,S);
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4,v=fn(i,j);d.data[k]=v[0];d.data[k+1]=v[1];d.data[k+2]=v[2];d.data[k+3]=255}x.putImageData(d,0,0);return c};
  const grid=Array.from({length:64},R),noise=(i,j)=>{const x=i/32,y=j/32,a=x|0,b=y|0,f=x-a,g=y-b,at=(p,q)=>grid[(q%8)*8+p%8];
    return lerp(lerp(at(a,b),at(a+1,b),f),lerp(at(a,b+1),at(a+1,b+1),f),g)};
  const h=Float32Array.from({length:S*S},R),H=(i,j)=>h[((j+S)%S)*S+(i+S)%S];
  this.asphalt=this.texture(make((i,j)=>[90+H(i,j)*130,140+H(j,i)*90,noise(i,j)*255]));
  this.asphaltN=this.texture(make((i,j)=>[128+(H(i-1,j)-H(i+1,j))*80,128+(H(i,j-1)-H(i,j+1))*80,255]));
  this.panel=this.texture(make((i,j)=>{const seam=i%64<2||j%85<2;return[seam?40:125+noise(i,j)*70+H(i,j)*30,seam?220:50+noise(j,i)*120,0]}));
  const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');
  ['ラーメン 24H','ネオン街 ★','電脳市場','ホテル 星','NEO-OSAKA','寿司 SUSHI','浮遊車 修理','東の空 2099'].forEach((w,i)=>{
    x.fillStyle=['#2a0630','#06213a','#2b1302','#05261c'][i%4];x.fillRect(0,i*128,512,128);
    x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(10,i*128+10,492,108);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
    x.font='900 68px system-ui,sans-serif';x.fillText(w,256,i*128+66,460)});
  this.signs=this.texture(c);
  const v=document.createElement('canvas');v.width=v.height=512;const y=v.getContext('2d');
  ['ラーメン','カラオケ','電脳商会','ホテル星','寿司処','喫茶月光','薬と健康','浮遊整備'].forEach((w,i)=>{y.fillStyle=['#2a0630','#06213a','#2b1302','#05261c'][i%4];y.fillRect(i*64,0,64,512);
    y.strokeStyle='#fff';y.lineWidth=3;y.strokeRect(i*64+5,8,54,496);y.fillStyle='#fff';y.textAlign='center';y.textBaseline='middle';y.font='900 46px system-ui,sans-serif';
    [...w].forEach((ch,j)=>y.fillText(ch,i*64+32,256+(j-(w.length-1)/2)*96))});
  this.vsigns=this.texture(v);
 }
 /* geometry */
 geo(mesh){const gl=this.gl,buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);const a=new Float32Array(mesh.v);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return{buf,n:a.length/14}}
 /* instanced batch: items are [x,y,z, sx,sy,sz, yaw, r,g,b, type,seed,power,0] */
 batch(geo,items){const gl=this.gl,vao=gl.createVertexArray(),ib=gl.createBuffer();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,geo.buf);let off=0;
  [3,3,2,3,3].forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,56,off);off+=s*4});
  gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(items.flat()),gl.STATIC_DRAW);off=0;
  [3,3,1,3,4].forEach((s,i)=>{const a=5+i;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,s,gl.FLOAT,false,56,off);gl.vertexAttribDivisor(a,1);off+=s*4});
  gl.bindVertexArray(null);return{vao,ib,n:geo.n,count:items.length}}
 road(verts){const gl=this.gl,vao=gl.createVertexArray(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ib);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,20,12);
  gl.bindVertexArray(null);return{vao,ib,n:verts.length/5}}
 free(b){if(b){this.gl.deleteVertexArray(b.vao);this.gl.deleteBuffer(b.ib)}}
 draw(b){if(!b||!b.n||b.count===0)return;const gl=this.gl;gl.bindVertexArray(b.vao);
  if(b.count===undefined)gl.drawArrays(gl.TRIANGLES,0,b.n);else gl.drawArraysInstanced(gl.TRIANGLES,0,b.n,b.count)}
 target(w,h,depth,mips){const gl=this.gl,tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);
  const levels=mips?Math.floor(Math.log2(Math.max(w,h)))+1:1;
  gl.texStorage2D(gl.TEXTURE_2D,levels,this.hdr?gl.RGBA16F:gl.RGBA8,w,h);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  let rb=null;if(depth){rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)}
  return{tex,fb,rb,w,h,mips}}
 size(scale){const gl=this.gl,dpr=Math.min(devicePixelRatio||1,1.25),
   w=Math.max(64,Math.round(innerWidth*dpr*scale)),h=Math.max(64,Math.round(innerHeight*dpr*scale));
  if(this.targets&&this.w===w&&this.h===h)return;
  if(this.targets)for(const t of this.targets){gl.deleteTexture(t.tex);gl.deleteFramebuffer(t.fb);if(t.rb)gl.deleteRenderbuffer(t.rb)}
  this.w=w;this.h=h;this.canvas.width=w;this.canvas.height=h;
  this.scene=this.target(w,h,true);this.refl=this.target(w>>1,h>>1,true,true);
  this.chain=[];let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.chain.push(this.target(a,b))}
  this.targets=[this.scene,this.refl,...this.chain]}
 /* frame: {cam,look,fov,sky,solids:[batch], cars:[{batch,model}], roads:[], cones:[], fx settings} */
 render(f){
  const gl=this.gl;this.size(f.scale);
  const P=M.persp(f.fov,this.w/this.h,.6,1600),V=M.look(f.cam,f.look),VP=M.mul(P,V);
  const flip=M.id();flip[5]=-1;const MVP=M.mul(VP,flip);
  const s=f.sky,daySky=s.daySky>=0?this.daySkies[s.daySky]:null,env={uSkyTop:s.top,uSkyLow:s.low,uNeonA:s.a,uNeonB:s.b,uFog:s.fog,uSun:s.sun,uCam:f.cam,uFogD:f.fogD,uDaySky:daySky,uUseDaySky:daySky?1:0};
  const th=Math.tan(f.fov/2),F=[-V[2],-V[6],-V[10]],R=[V[0]*th*this.w/this.h,V[4]*th*this.w/this.h,V[8]*th*this.w/this.h],U=[V[1]*th,V[5]*th,V[9]*th];
  const scene=(t,vp,mirror,solids,cones)=>{
   gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.viewport(0,0,t.w,t.h);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(this.empty);
   this.use(this.p.sky,{...env,uF:F,uR:R,uU:mirror?U.map(x=>-x):U});
   /* mirrored view sees the sky flipped about the horizon */
   if(mirror)this.use(this.p.sky,{uF:[F[0],-F[1],F[2]],uR:[R[0],-R[1],R[2]],uU:[U[0],-U[1],U[2]]});
   gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
   const cam=mirror?[f.cam[0],-f.cam[1],f.cam[2]]:f.cam;
   this.use(this.p.main,{...env,uCam:cam,uVP:vp,uModel:M.id(),uMirror:mirror?1:0,uTime:f.time,uPanel:this.panel,uSigns:this.signs,uVSigns:this.vsigns});
   /* for mirrored pass the fragment lighting stays in world space */
   for(const b of solids)this.draw(b);
   for(const c of f.cars){gl.uniformMatrix4fv(this.p.main.u.uModel,false,c.model);this.draw(c.batch)}
   return{cam,cones:()=>{if(!cones.length)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
     this.use(this.p.cone,{...env,uCam:cam,uVP:vp,uModel:M.id(),uMirror:mirror?1:0});for(const b of cones)this.draw(b);
     gl.depthMask(true);gl.disable(gl.BLEND)}}};
  if(f.reflect){const r=scene(this.refl,MVP,true,f.reflSolids,f.cones);r.cones();
   gl.bindTexture(gl.TEXTURE_2D,this.refl.tex);gl.generateMipmap(gl.TEXTURE_2D)}
  const main=scene(this.scene,VP,false,f.solids,f.cones);
  gl.activeTexture(gl.TEXTURE0+2);gl.bindTexture(gl.TEXTURE_2D,null);
  this.use(this.p.road,{...env,uVP:VP,uRes:[this.w,this.h],uHasRefl:f.reflect?1:0,uWet:f.wet,uHalf:f.half,uAsphalt:this.asphalt,uAsphaltN:this.asphaltN,uRefl:f.reflect?this.refl.tex:this.asphalt});
  for(const b of f.roads)this.draw(b);
  /* raised decks: same road surface, no floor reflection */
  if(f.decks&&f.decks.length){gl.uniform1f(this.p.road.u.uHasRefl,0);gl.uniform1f(this.p.road.u.uHalf,f.deckHalf);for(const b of f.decks)this.draw(b)}
  main.cones();
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.empty);
  const need=f.bloom||f.rays;
  const pass=(prog,dst,src,vals)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.fb:null);gl.viewport(0,0,dst?dst.w:this.w,dst?dst.h:this.h);
    this.use(prog,{uT:src.tex,uPx:[1/src.w,1/src.h],...vals});gl.drawArrays(gl.TRIANGLES,0,3)};
  if(need){let src=this.scene;this.chain.forEach((t,i)=>{pass(this.p.down,t,src,{uCut:i?0:(this.hdr?1:.7)});src=t});
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   for(let i=this.chain.length-1;i>0;i--)pass(this.p.up,this.chain[i-1],this.chain[i],{});
   gl.disable(gl.BLEND)}
  /* sun position on screen for light shafts */
  const q=[f.cam[0]+s.sun[0]*500,f.cam[1]+s.sun[1]*500,f.cam[2]+s.sun[2]*500],
   cl=[0,1,2,3].map(r=>VP[r]*q[0]+VP[4+r]*q[1]+VP[8+r]*q[2]+VP[12+r]),vis=cl[3]>0;
  const sunUV=vis?[cl[0]/cl[3]*.5+.5,cl[1]/cl[3]*.5+.5]:[.5,.5];
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);
  this.use(this.p.final,{uT:this.scene.tex,uBloom:this.chain[0].tex,uPx:[1/this.w,1/this.h],uSunUV:sunUV,
   uBloomK:f.bloom?.12:0,uRays:f.rays&&vis?1:0,uGrade:f.grade?1:0,uSpeed:f.speed,uScale:this.hdr?.68:1.0,uTint:s.tint,uShadow:s.shadow});
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
}
