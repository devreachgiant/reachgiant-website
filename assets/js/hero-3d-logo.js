/* ===== 3D R: exact Slit R geometry (true circular corners, rounded 1u edge), solid Energy Red, one slow turn, drag to turn ===== */
/* ReachGiant 3D R. Clean extrusion of the Slit R: fine curve sampling, smooth normals,
   a bevel that narrows where corners tighten (never folds), MSAA + supersampling. */
function mountR(stage,cv,G,opt){
opt=opt||{};const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CX=612.5,CY=397.5,S=1/62,DEPTH=.38,BEV=1.0*S;
const inTri=(p,a,b,c)=>{const s=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return s(a,b,p)>0&&s(b,c,p)>0&&s(c,a,p)>0;};
function tri(P){let idx=P.map((_,i)=>i);const out=[];let guard=0;
  while(idx.length>3&&guard++<20000){let best=-1,bq=-1;
    for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length],A=P[a],B=P[b],C=P[c];
      const cr=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(cr<=1e-12)continue;
      if(idx.some(j=>j!==a&&j!==b&&j!==c&&inTri(P[j],A,B,C)))continue;
      /* prefer the fattest ear: no slivers */
      const l=Math.hypot(B[0]-A[0],B[1]-A[1])**2+Math.hypot(C[0]-B[0],C[1]-B[1])**2+Math.hypot(A[0]-C[0],A[1]-C[1])**2,q=cr/l;
      if(q>bq){bq=q;best=i;}}
    if(best<0)break;const i=best;out.push(idx[(i+idx.length-1)%idx.length],idx[i],idx[(i+1)%idx.length]);idx.splice(i,1);}
  if(idx.length===3)out.push(...idx);return out;}
/* G: one list per shape of [x, y, r] corners in mark units (SVG space). Corners are true circular fillets. */
function outline(C){
  let P=C.map(([x,y,r])=>[(x-CX)*S,-(y-CY)*S,r*S]);
  let A=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];}
  if(A<0)P.reverse();
  const n=P.length,pts=[],nrm=[];let minR=1e9;
  for(let i=0;i<n;i++){const p=P[(i+n-1)%n],c=P[i],q=P[(i+1)%n],r=c[2];minR=Math.min(minR,r);
    const v1=[p[0]-c[0],p[1]-c[1]],v2=[q[0]-c[0],q[1]-c[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2),u1=[v1[0]/l1,v1[1]/l1],u2=[v2[0]/l2,v2[1]/l2];
    const ang=Math.acos(Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1]))),t=r/Math.tan(ang/2);
    const a=[c[0]+u1[0]*t,c[1]+u1[1]*t],b=[c[0]+u2[0]*t,c[1]+u2[1]*t];
    let bi=[u1[0]+u2[0],u1[1]+u2[1]];const bl=Math.hypot(...bi);bi=[bi[0]/bl,bi[1]/bl];
    const O=[c[0]+bi[0]*r/Math.sin(ang/2),c[1]+bi[1]*r/Math.sin(ang/2)];
    const convex=(-u1[0])*u2[1]-(-u1[1])*u2[0]>0;/* turn left = convex for CCW */
    const fa=Math.atan2(a[1]-O[1],a[0]-O[0]),fb=Math.atan2(b[1]-O[1],b[0]-O[0]);
    let dl=fb-fa;while(dl>Math.PI)dl-=2*Math.PI;while(dl<-Math.PI)dl+=2*Math.PI;
    const m=Math.max(2,Math.ceil(Math.abs(dl)/.045));
    for(let k=0;k<=m;k++){const f=fa+dl*k/m,x=O[0]+r*Math.cos(f),y=O[1]+r*Math.sin(f);
      pts.push([x,y]);nrm.push(convex?[Math.cos(f),Math.sin(f)]:[-Math.cos(f),-Math.sin(f)]);}}
  return {pts,nrm,minR};}
function build(C){const {pts,nrm,minR}=outline(C),n=pts.length;
  const d=Math.min(BEV,minR*.94),z=DEPTH/2,K=7,rings=[];
  for(let k=0;k<=K;k++){const f=Math.PI/2*k/K,co=Math.cos(f),si=Math.sin(f);
    rings.push(pts.map((p,i)=>({x:p[0]-nrm[i][0]*d*(1-co),y:p[1]-nrm[i][1]*d*(1-co),z:z-d+d*si,nx:nrm[i][0]*co,ny:nrm[i][1]*co,nz:si})));}
  const v=[],nn=[];const put=(q,sz)=>{v.push(q.x,q.y,q.z*sz);nn.push(q.nx,q.ny,q.nz*sz);};
  const face=rings[K];
  /* front and back faces: triangulate the inner ring, dropping coincident points */
  const F=[];for(const q of face){const l=F[F.length-1];if(!l||Math.hypot(q.x-l.x,q.y-l.y)>1e-6)F.push(q);}
  if(Math.hypot(F[0].x-F[F.length-1].x,F[0].y-F[F.length-1].y)<1e-6)F.pop();
  const T=tri(F.map(q=>[q.x,q.y]));
  for(let i=0;i<T.length;i+=3){for(const k of [T[i],T[i+1],T[i+2]])put(F[k],1);for(const k of [T[i+2],T[i+1],T[i]])put(F[k],-1);}
  const quad=(a,b,c,e,sz)=>{for(const q of (sz>0?[a,b,c,a,c,e]:[a,c,b,a,e,c]))put(q,sz);};
  for(let i=0;i<n;i++){const j=(i+1)%n;
    if(Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1])<1e-9)continue;
    /* side wall */
    const s0=rings[0][i],s1=rings[0][j];
    quad(s0,s1,{...s1,z:-s1.z,nz:0},{...s0,z:-s0.z,nz:0},1);
    /* rounded edge, front and back */
    for(let k=0;k<K;k++){const a=rings[k][i],b=rings[k][j],c=rings[k+1][j],e=rings[k+1][i];quad(a,b,c,e,1);quad(a,b,c,e,-1);}}
  return {v:new Float32Array(v),n:new Float32Array(nn),c:v.length/3};}
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qax=(ax,an)=>{const l=Math.hypot(...ax)||1,s=Math.sin(an/2);return [ax[0]/l*s,ax[1]/l*s,ax[2]/l*s,Math.cos(an/2)];};
const qnorm=q=>{const l=Math.hypot(...q);return q.map(x=>x/l);};
const qmat=(q,tx,ty,tz)=>{const [x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,tx,ty,tz,1]);};
const persp=(f,asp,n,fa)=>{const m=new Float32Array(16),t=1/Math.tan(f/2);m[0]=t/asp;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m;};
const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
if(!gl)return false;
const VS=`attribute vec3 p;attribute vec3 n;uniform mat4 uP,uM;uniform float uZ;uniform vec3 uO;varying vec3 vW,vN,vO;
void main(){vec4 w=uM*vec4(p+uO,1.);w.z-=uZ;vW=w.xyz;vN=(uM*vec4(n,0.)).xyz;vO=n;gl_Position=uP*w;}`;
const FS=`precision highp float;varying vec3 vW,vN,vO;uniform vec3 uC;
void main(){vec3 N=normalize(vN),V=normalize(-vW);
vec3 L=normalize(vec3(-.35,.5,1.)),F=normalize(vec3(.8,-.2,.6));
float face=smoothstep(.97,.999,abs(normalize(vO).z));
float d=max(dot(N,L),0.),f=max(dot(N,F),0.);
float shade=mix(.42+.5*d+.14*f,.86+.14*d,face);
vec3 col=uC*shade;
float sp=pow(max(dot(N,normalize(L+V)),0.),36.)*(1.-face);
col+=vec3(1.,.82,.76)*sp*.16;
gl_FragColor=vec4(min(col,1.),1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);
gl.useProgram(pr);
const U={};for(const k of ['uP','uM','uZ','uC','uO'])U[k]=gl.getUniformLocation(pr,k);
gl.uniform3f(U.uC,.851,.122,.059);
const aP=gl.getAttribLocation(pr,'p'),aN=gl.getAttribLocation(pr,'n');
const meshes=G.map(C=>{const m=build(C),bv=gl.createBuffer(),bn=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bv);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bn);gl.bufferData(gl.ARRAY_BUFFER,m.n,gl.STATIC_DRAW);return {bv,bn,c:m.c};});
gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
stage.classList.add('gl');
let W=0,H=0,P,camZ=5;const fit=opt.fit||4.9;
function size(){const ss=Math.min(2.5,Math.max(devicePixelRatio||1,1.5)),r=cv.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;
  cv.width=Math.round(W*ss);cv.height=Math.round(H*ss);gl.viewport(0,0,cv.width,cv.height);
  const asp=W/H,sr=stage.getBoundingClientRect(),sa=(sr.width&&sr.height)?sr.width/sr.height:asp;camZ=fit*Math.max(1,.95/sa)*(sr.width<600?1.2:1);P=persp(30*Math.PI/180,asp,.1,50);}
new ResizeObserver(size).observe(cv);size();
let yaw=opt.yaw==null?-.5:opt.yaw,vel=0,drag=false,lx=0,lt=0,tx=0,ty=0,px=0,py=0;
const BASE=reduce?0:.21;/* one turn about every 30 s */
/* assembly: bolt and R glide together along the 53.13° line, meet at the slit, then the turn begins */
const ASM=(reduce||opt.assemble===false)?0:(opt.assembleTime||1.5),ASD=opt.assembleDelay==null?.35:opt.assembleDelay,AD=opt.spread||.42,DX=.6*AD,DY=.8*AD;
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),4);
stage.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;lt=performance.now();vel=0;stage.classList.add('drag','used');stage.setPointerCapture(e.pointerId);});
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.45)*2;
  if(!drag)return;const now=performance.now(),dx=e.clientX-lx,dt=Math.max(.008,(now-lt)/1000),d=dx*.009;
  yaw+=d;vel=vel*.6+(d/dt)*.4;lx=e.clientX;lt=now;});
const end=()=>{if(!drag)return;drag=false;stage.classList.remove('drag');if(performance.now()-lt>80)vel=0;vel=Math.max(-2.5,Math.min(2.5,vel));};
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('pointerleave',()=>{tx=0;ty=0;});
stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){yaw-=.3;stage.classList.add('used');}if(e.key==='ArrowRight'){yaw+=.3;stage.classList.add('used');}});
let T0=null,last=performance.now();
function frame(now){if(T0===null)T0=now;const dt=Math.min(.033,(now-last)/1000);last=now;const t=(now-T0)/1000;
  const ak=ASM?ease((t-ASD)/ASM):1;
  if(!drag){const tgt=ak<.85?0:BASE;vel+=(tgt-vel)*Math.min(1,dt*1.1);yaw+=vel*dt;}
  if(!reduce){px+=(tx-px)*Math.min(1,dt*2.5);py+=(ty-py)*Math.min(1,dt*2.5);}
  const pitch=.07+py*.06,roll=-px*.03,bob=reduce?0:Math.sin(t*.9)*.03;
  const q=qnorm(qmul(qax([0,0,1],roll),qmul(qax([1,0,0],pitch),qax([0,1,0],yaw))));
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(U.uP,false,P);gl.uniform1f(U.uZ,camZ);
  gl.uniformMatrix4fv(U.uM,false,qmat(q,opt.tx||0,.12+bob,0));
  meshes.forEach((m,mi)=>{const s=(1-ak)*(mi===0?-(opt.boltShare||1):(opt.rShare||1));gl.uniform3f(U.uO,s*DX,s*DY,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.bv);gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.bn);gl.enableVertexAttribArray(aN);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,m.c);});
  if(running)requestAnimationFrame(frame);}
let running=false;const go=on=>{if(on&&!running){running=true;last=performance.now();requestAnimationFrame(frame);}if(!on)running=false;};
new IntersectionObserver(es=>go(es[0].isIntersecting&&!document.hidden)).observe(stage);
document.addEventListener('visibilitychange',()=>go(!document.hidden&&stage.getBoundingClientRect().bottom>0));
go(true);return true;}

try{mountR(document.getElementById("stage"),document.getElementById("gl"),[[[552.41, 323.95, 2.6], [615.4399999999999, 407.99, 1.0], [592.06, 407.99, 2.6], [592.06, 470.87, 2.6], [527.2149999999999, 384.41, 2.6], [552.41, 384.41, 2.6]], [[576.36, 342.55, 2.6], [649.51, 342.55, 2.6], [696.3475, 405.0, 2.6], [659.6725, 405.0, 2.6], [700.8100000000001, 459.85, 2.6], [658.71, 459.85, 2.6], [617.5725, 405.0, 1.0], [653.8774999999999, 405.0, 2.6], [631.8499999999999, 375.63, 2.6], [601.17, 375.63, 2.6]]],{yaw:-.12,spread:.6,boltShare:1.25,rShare:.35,tx:.27,assembleTime:2.0,assembleDelay:.45});}catch(e){console.warn(e);}
