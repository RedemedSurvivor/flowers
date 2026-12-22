/* Afterglow • a small, real-time, perspective flower world. No external runtime.
   A CPU camera feeds batched WebGL botanical billboards (or a Canvas 2D path).
   Lighting passes preserve real petal detail as the sun gives way to the moon. */
(() => {
"use strict";
const film=document.querySelector("#cinema"), ground=film.querySelector(".terrain"), plants=film.querySelector(".flowers"), sparks=film.querySelector(".motes");
const G=ground.getContext("2d",{alpha:false}), S=sparks.getContext("2d"), motion=matchMedia("(prefers-reduced-motion: reduce)");
const TAU=2*Math.PI, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=0x5a211f; const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const color=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t))), rgb=a=>"rgb("+a.join(",")+")", rgba=(a,opacity)=>"rgba("+a.join(",")+","+clamp(opacity)+")";
const dims=() => ({w:film.clientWidth,h:film.clientHeight});
const $=s=>document.getElementById(s);
const TIME=[1,12,25], LENGTH=32, stages=["Golden hour.","Sunset.","Moonrise."], lines=["All these flowers, and I thought of you.","Stay a little. The light is changing.","Even the fireflies saved you a place."];
const names=["Garden rose","Trumpet lily","Marigold","Cosmos","White lily","Ranunculus","Marigold","Velvet rose","Peony","Blush rose","Delphinium","Cosmos"];
const notes=["This one took its time opening. I’m glad I waited.","If I could fold the distance between us, I’d hand you this one.","So many petals, and somehow I still have more things to tell you.","I like the world a little better after hearing about your day.","For the days when a message isn’t quite close enough.","Some flowers take their time. I think that’s part of the good bit.","A little sun, for whatever today brings.","If I only had room for one flower, I’d still save it for you.","I saved the softest one for you. Of course I did.","A rose for the small things I notice about you.","I thought the meadow could use a little piece of the sky.","For all the ordinary days I’d still choose to spend with you."];
let aimX=0,aimY=0,lookX=0,lookY=0,press=null,dragged=false;
let active=false, paused=motion.matches, elapsed=0, frame=0, last=0, lastPaint=-100, selected=-1, W=1,H=1, DPR=1, C=320, atlasD,atlasN, ready=false, total=4;
let gl, prog, vbuf, u, texD, texN, fallback, filmFocus=null, onExit=()=>{}, noticeTimer, currentDraw=[], drawbuf=new Float32Array(9*6*4000), cam=null;
function canvas(w,h=w){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function gradient(ctx,x,y,r,stops){if(r<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);stops.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function initGL(){
  try {
    gl=plants.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:"low-power"});
    if(!gl) return;
    const vert='attribute vec2 pos,uv;attribute float fog,tone;varying vec2 v;varying float f,t;void main(){v=uv;f=fog;t=tone;gl_Position=vec4(pos,0.,1.);}';
    const frag='precision mediump float;uniform sampler2D day,night; uniform float nk;uniform vec3 haze;varying vec2 v;varying float f,t;void main(){vec4 d=texture2D(day,v);if(d.a<.025)discard;vec3 n=texture2D(night,v).rgb;vec3 c=mix(d.rgb,n,nk)*t;c=mix(c,haze,f);gl_FragColor=vec4(c*d.a,d.a);}';
    function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh}
    prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error("No flower shader");
    gl.useProgram(prog);vbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);
    for(const [n,size,offset] of [["pos",2,0],["uv",2,8],["fog",1,16],["tone",1,20]]){let loc=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,24,offset)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0); u={nk:gl.getUniformLocation(prog,"nk"), haze:gl.getUniformLocation(prog,"haze")};
    gl.uniform1i(gl.getUniformLocation(prog,"day"),0);gl.uniform1i(gl.getUniformLocation(prog,"night"),1);
  } catch(_){gl=null}
}
function texture(img,i){const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tx}
const getImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
function grass(ctx,k){ctx.save();ctx.translate(C/2,C-4);for(let i=0;i<100;i++){const bx=(rand()-.5)*C*.65, lean=(rand()-.5)*C*.57, h=C*(.13+rand()*.83),w=1+rand()*3,col=38+Math.floor(rand()*39);ctx.fillStyle='rgb('+col+','+(col+14+Math.floor(rand()*22))+','+(col*.53|0)+')';ctx.beginPath();ctx.moveTo(bx-w,0);ctx.quadraticCurveTo(bx+lean*.38,-h*.45,bx+lean,-h);ctx.quadraticCurveTo(bx+lean*.32,-h*.40,bx+w,0);ctx.fill()}ctx.restore()}
async function loadAtlas(){
  const [img,soil]=await Promise.all([getImage(window.FlowerTexture),getImage(window.FieldGround)]);groundMap=soil; atlasD=canvas(C*4); const ctx=atlasD.getContext("2d",{willReadFrequently:true});
  function stamp(im,i,nx,ny,d){const sw=im.width/nx,sh=im.height/ny;ctx.drawImage(im,(i%nx)*sw,(i/nx|0)*sh,sw,sh,d%4*C+3,(d/4|0)*C+3,C-6,C-6)}
  for(let i=0;i<4;i++)stamp(img,i,2,2,i);
  if(window.FlowerExtras){try{const more=await getImage(window.FlowerExtras);for(let i=0;i<8;i++)stamp(more,i,4,2,i+4);total=12}catch(_){}}
  for(let i=12;i<16;i++){ctx.save();ctx.translate(i%4*C,(i/4|0)*C);ctx.beginPath();ctx.rect(0,0,C,C);ctx.clip();grass(ctx,i);ctx.restore()}
  // Feather roots into the earth, especially where clumps cross in perspective.
  // A hard stamp edge reads as a floating horizontal strip in a close shot.
  ctx.save();ctx.globalCompositeOperation="destination-in";
  for(let row=0;row<4;row++){
    const y=row*C,fade=ctx.createLinearGradient(0,y,0,y+C);
    fade.addColorStop(0,"white");fade.addColorStop(row===3?.52:.76,"white");
    fade.addColorStop(.9,"rgba(255,255,255,.54)");fade.addColorStop(.995,"rgba(255,255,255,0)");
    ctx.save();ctx.beginPath();ctx.rect(0,y,C*4,C);ctx.clip();ctx.fillStyle=fade;ctx.fillRect(0,y,C*4,C);ctx.restore();
  }
  ctx.restore();
  // Bake alternate illumination once. Petal fibres and thin silhouettes glow;
  // leaves stay deep forest green, rather than turning the whole picture pink.
  atlasN=canvas(C*4);const N=atlasN.getContext("2d");const pix=ctx.getImageData(0,0,C*4,C*4),d=pix.data,src=new Uint8ClampedArray(d),stride=C*16;
  for(let i=0;i<d.length;i+=4){if(!src[i+3])continue;
    const r=src[i],g=src[i+1],b=src[i+2], lum=(r*.32+g*.54+b*.14)/255;
    const leaf=g>r*.94 && g>b*1.12 && r+g+b<475;
    if(leaf){d[i]=r*.27+6;d[i+1]=g*.35+10;d[i+2]=b*.35+14;continue}
    const ix=i/4%(C*4),iy=i/4/(C*4)|0, rim=ix>2&&iy>2?(Math.max(0,src[i]-src[i-8])+Math.max(0,src[i+1]-src[i-stride*2+1]))/145:0;
    const edge=clamp((1-lum)*.1+rim+(255-Math.min(src[i-8+3]??255,src[i-stride+3]??255))*.0018);
    const white=Math.min(r,g,b)/255, glow=clamp((lum-.37)*1.36)*.32+edge*.34;
    const shine=clamp((lum-.40)*1.86), dark=.41+shine*.62, edgeLight=clamp(rim*.69+edge*.16), petal=smooth(14,76,r-g), amber=petal*(1-smooth(.44,.94,(b+1)/(g+1)));
    d[i]=r*(dark+.20*petal)+12+edgeLight*138+shine*45;
    d[i+1]=g*(dark*.79)+8+edgeLight*103+shine*22+amber*19;
    d[i+2]=b*(dark+.06+.17*petal)+15+edgeLight*145+shine*43+petal*(1-amber)*10;
  }
  N.putImageData(pix,0,0);if(gl){texD=texture(atlasD,0);texN=texture(atlasN,1)}else fallback=plants.getContext("2d");
  ready=true;film.dataset.ready="true";film.dataset.renderer=gl?"webgl":"canvas2d";if(active)render();
}
const flora=[],flies=[],skyStars=[],hearts=[],sparkTile=canvas(48);
gradient(sparkTile.getContext("2d"),24,24,24,[[0,"#fffdf5"],[.09,"#fff9f1"],[.20,"rgba(255,218,220,.96)"],[.45,"rgba(255,165,173,.26)"],[1,"rgba(255,151,108,0)"]]);
for(let i=0;i<470;i++)skyStars.push([rand(),rand(),rand(),rand()*TAU]);
for(let i=0;i<900;i++)flies.push([rand(),rand(),rand(),rand()*TAU]);
for(const [cx,cy,scale,count] of [[.24,.21,.057,69],[.63,.16,.049,64],[.43,.34,.026,46],[.83,.31,.032,51]]){
 for(let j=0;j<count;j++){const v=TAU*j/count;hearts.push([cx,cy,scale,Math.pow(Math.sin(v),3),-(13*Math.cos(v)-5*Math.cos(2*v)-2*Math.cos(3*v)-Math.cos(4*v))/16,(rand()-.5),rand(),rand()*TAU])}}
// The last fireflies gather into a hand-lettered gift, sampled locally.
const inscription=[];{
 const cc=canvas(420,125),t=cc.getContext("2d",{willReadFrequently:true});
 t.fillStyle="white";t.font="italic 86px Georgia, serif";t.textAlign="center";t.fillText("for you",210,88);
 const bits=t.getImageData(0,0,420,125).data;
 for(let y=0;y<120;y+=3)for(let x=0;x<420;x+=3)if(bits[(420*y+x)*4+3]>95&&((x*13+y*11)%17)<10)inscription.push([x/420-.5,y/125-.58,(x*37+y*17)%101/101]);
}
const drift=(x,z)=>Math.sin(x*.54+Math.sin(z*.16)*1.5)+Math.cos(z*.48-x*.17)*.85+Math.sin(x*.13+z*.2)*.64;
function plant(x,z,h,k,s,b,flip,tone){flora.push({x,z,h,k,s,b,flip,tone})}
for(let z=.8;z<285;){
 const step=z<32?.44:z<68?.69:z<128?1.1:2.1, xmax=2.05*z+9;
 for(let x=-xmax;x<xmax;x+=step){
  const wx=x+(rand()-.5)*step*1.6,wz=z+(rand()-.5)*step*1.6, v=drift(wx,wz);
  const path=Math.abs(wx-(2.4*Math.sin(wz*.18+.6)-1.05*wz*.03)), inPath=path<.67+Math.sin(wz*.4)*.22;
  if(rand()<(inPath?.91:.27)){if(wz<76&&rand()<.71)plant(wx,wz,.48+rand()*.42,12+(rand()*4|0),1.14,rand()*TAU,rand()>.5,.83+rand()*.2);continue}
  const family=clamp(Math.floor((v+2.6)*1.57),0,7), groups=[[10,10,4],[9,0,8],[5,5,6],[7,7,11],[8,8,9],[2,6,5],[1,4,10],[3,10,11]], group=groups[family];
  const ty=rand()<.93?group[rand()*3|0]:(rand()*12|0), sc=.57+rand()*.69, w=(ty===10?.71:.92)*(.78+rand()*.25);
  plant(wx,wz,sc,ty,w,rand()*TAU,rand()>.5,.82+rand()*.30);
  if(wz<70&&rand()<.32)plant(wx+.18,wz-.12,sc*(.38+rand()*.43),12+(rand()*4|0),1.21,rand()*TAU,rand()>.5,.82+rand()*.19);
 }
 z+=step
}
// Compose a few large, naturally overlapping hero clusters along the camera path.
for(const [x,z,t,h] of [[-.83,11.6,1,1.14],[.68,12.8,0,1.25],[-1.25,14.6,5,1.19],[.95,15.7,6,1.03],[-.65,18.6,8,1.26],[.52,18.1,9,1.27],[-1.9,20.2,1,1.39],[1.73,20.4,7,1.35],[.05,21.6,5,1.12]]){
 plant(x,z,h,t,.95,0,false,1.08)
}
flora.sort((a,b)=>b.z-a.z);
let groundMap=null;
let hues;
function state(){
 const travel=smooth(0,20,elapsed),low=smooth(1,11,elapsed),night=smooth(13,24,elapsed),dusk=smooth(2,12,elapsed)*(1-night);
 const day=[[238,174,117],[255,214,142],[246,205,135]],evening=[[127,88,119],[239,139,128],[255,174,114]],moons=[[22,28,54],[51,49,77],[107,89,108]];
 const pal=day.map((a,i)=>color(color(a,evening[i],dusk),moons[i],night));
 return {x:-.67+Math.sin(travel*3.4)*.92+Math.sin(elapsed*.19)*.10+lookX*.77,z:1+travel*13.3,eye:lerp(10.3,1.38,low),hz:H*lerp(.245,.398,low)+Math.sin(travel*3.7)*H*.012+lookY*H*.043,
 f:H*(.93+.06*low),night,dusk,pal,travel,clock:clamp(elapsed/26),phase:elapsed<8.7?0:elapsed<19.3?1:2};
}
function backdrop(c){
 const hz=c.hz,n=c.night,sky=G.createLinearGradient(0,0,0,hz+4);sky.addColorStop(0,rgb(c.pal[0]));sky.addColorStop(.67,rgb(c.pal[1]));sky.addColorStop(1,rgb(c.pal[2]));G.fillStyle=sky;G.fillRect(0,0,W,H);
 const sx=W*(.25+.28*c.travel),sy=hz-H*(.12-.10*c.travel),sr=Math.max(8,Math.min(W,H)*.031);
 if(n<.995){gradient(G,sx,sy,H*.75,[[0,rgba([255,235,161],.75*(1-n))],[.25,rgba([255,216,130],.30*(1-n))],[1,"rgba(255,208,120,0)"]]);G.globalAlpha=(1-n)*.92;G.fillStyle="#fff1c2";G.beginPath();G.arc(sx,sy,sr,0,TAU);G.fill();G.globalAlpha=1;}
 // Layered atmospheric silhouettes stay very low; the flowers remain the horizon.
 for(let l=0;l<2;l++){G.fillStyle=rgba(color(c.pal[2],n>.6?[54,53,73]:[148,123,102],.30),.29);G.beginPath();G.moveTo(0,hz+3);for(let x=0;x<=W+6;x+=6){let u=x/W;let y=hz-H*(.004+l*.003+(Math.sin(u*13+l*3)+Math.sin(u*33-.1+l)*.55+Math.sin(u*119)*.09)*.0035);G.lineTo(x,y)}G.lineTo(W,hz+5);G.lineTo(0,hz+5);G.fill()}
 const tints=color([47,68,38],[19,32,33],n);G.fillStyle=rgb(tints);G.fillRect(0,hz,W,H-hz);
 // Scan-convert a texture over the actual ground plane, using the same camera
 // as the billboards. Scale and forward parallax are continuous at every depth.
 const unit=768/63,row=H>680?3:2, mm=groundMap?.width||768;
 for(let y=hz+.5;groundMap&&y<H;y+=row){const z=c.eye*c.f/(y-hz), texW=Math.min(2400,W*z/c.f*unit), sy=((c.z+z)*unit%mm+mm)%mm, frow=Math.min(12,Math.max(1,unit*z*row/(y-hz)));let sx=((c.x*unit-texW/2)%mm+mm)%mm,rem=texW,tx=0;
  G.globalAlpha=smooth(10,38,z);while(rem>.1){const take=Math.min(mm-sx,rem);G.drawImage(groundMap,sx,sy,take,Math.min(frow,mm-sy)||1,tx,y,take/texW*W+.4,row+.55);tx+=take/texW*W;sx=0;rem-=take}
 }
 G.globalAlpha=1;
 if(n){G.fillStyle=rgba([12,18,37],n*.79);G.fillRect(0,hz,W,H-hz)}
 const fog=G.createLinearGradient(0,hz,0,Math.min(H,hz+H*(.125+.15*(1-c.travel))));fog.addColorStop(0,rgba(c.pal[2],.98));fog.addColorStop(.19,rgba(c.pal[2],.59));fog.addColorStop(1,rgba(c.pal[2],0));G.fillStyle=fog;G.fillRect(0,hz,W,H-hz);
 if(n>.005){const mx=W*(.83-.04*n),my=hz-H*(.02+.235*n),mr=Math.min(W,H)*.025,lum=[255,246,233];gradient(G,mx,my,mr*7,[[0,rgba(lum,.45*n)],[.16,rgba(lum,.22*n)],[.5,rgba([207,201,235],.065*n)],[1,rgba(lum,0)]]);G.fillStyle=rgba(lum,n);G.beginPath();G.arc(mx,my,mr,0,TAU);G.fill();
  for(const [x,y,a,p] of skyStars){const rad=Math.max(.45,Math.min(W,H)*(.0007+a*.00085));G.fillStyle=rgba([255,244,229],n*(.21+.65*a)*(.82+.18*Math.sin(p+elapsed)));G.beginPath();G.arc(x*W,y*hz*.94,rad,0,TAU);G.fill()}
 }
}
function resize(){const d=dims();W=Math.max(1,d.w);H=Math.max(1,d.h);DPR=Math.min(window.devicePixelRatio||1,1.6,Math.sqrt(1750000/(W*H)));for(const layer of [ground,plants,sparks]){layer.width=Math.round(W*DPR);layer.height=Math.round(H*DPR)}for(const ctx of [G,S])ctx.setTransform(DPR,0,0,DPR,0,0);if(gl)gl.viewport(0,0,plants.width,plants.height);if(fallback)fallback.setTransform(DPR,0,0,DPR,0,0)}
const baseTypes=[0,1,2,3,1,0,2,0,0,0,3,3];
function renderFlowers(c){
 let size=0;currentDraw=[]; const ctx=fallback, night=c.night;
 if(gl){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u.nk,night);gl.uniform3fv(u.haze,c.pal[2].map(k=>k/255))}
 else if(ctx){ctx.clearRect(0,0,W,H)}
 for(const p of flora){const z=p.z-c.z;if(z<.38 || z>212 || (z>112&&p.b>1.1) || (z>76&&p.b>2.1) || (z>48&&p.b>4.1))continue;const persp=c.f/z,py=c.hz+c.eye*persp,h=p.h*persp, sy=py-h, wx=p.x-c.x,px=W*.5+wx*persp,w=h*p.s;
   if(px+w*.65<0||px-w*.65>W||sy>H+2||py<0||h<1.5)continue;
   const k=p.k>=12?p.k:total===4?baseTypes[p.k]:p.k, u0=(k%4+.008)/4, u1=(k%4+.992)/4,v0=((k/4|0)+.008)/4,v1=((k/4|0)+.992)/4;
   const bend=(Math.sin(elapsed*.69+p.b+wx*.3)*.025+Math.sin(elapsed*.4+p.z*.34)*.012)*h;
   const x0=px-w*.5,x1=px+w*.5, haze=clamp(.018+smooth(6,170,z)*.91+smooth(30,220,z)*.055),tone=p.tone*(1-.09*night);
   if(h>22&&k<12)currentDraw.push([px+bend,sy+h*.33,w,h,k]);
   if(gl){if(size+36>drawbuf.length){const a=new Float32Array(drawbuf.length*2);a.set(drawbuf);drawbuf=a}
    const lx=x0/W*2-1,rx=x1/W*2-1,bx=bend/W*2,ty=1-sy/H*2,by=1-py/H*2;const ua=p.flip?u1:u0,ub=p.flip?u0:u1;
    for(let j=0;j<6;j++){const left=j===0||j===3||j===5,top=j===0||j===1||j===3;drawbuf[size++]=(left?lx:rx)+(top?bx:0);drawbuf[size++]=top?ty:by;drawbuf[size++]=left?ua:ub;drawbuf[size++]=top?v0:v1;drawbuf[size++]=haze;drawbuf[size++]=tone}
   }else if(ctx){const sx=k%4*C,ty=(k/4|0)*C;ctx.globalAlpha=1-haze*.78;ctx.drawImage(night>.5?atlasN:atlasD,sx,ty,C,C,x0+bend*.6,sy,w,h)}
 }
 if(gl&&size){gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);gl.bufferData(gl.ARRAY_BUFFER,drawbuf.subarray(0,size),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,size/6)}else if(ctx)ctx.globalAlpha=1;
}
function particles(c){S.clearRect(0,0,W,H);const n=c.night,fac=Math.min(W,H);S.globalCompositeOperation="lighter";
  for(const [x,y,a,p] of flies){const glow=(.30+.70*Math.pow(.5+.5*Math.sin(elapsed*.86+p),2))*(.03+.97*n);if(glow<.04)continue;
   const px=(x+.025*Math.sin(elapsed*.21+p))*W,py=c.hz-H*.098+(2*y-1)*Math.abs(2*y-1)*H*.51+Math.sin(elapsed*.45+p)*fac*.023;const s=(.0046+a*a*.018)*fac;S.globalAlpha=glow;S.drawImage(sparkTile,px-s/2,py-s/2,s,s)}
 const formed=smooth(19.5,26,elapsed);
 if(formed>0){for(const [cx,cy,a,x,y,j,k,p] of hearts){const phase=clamp((formed-k*.14)/.86),f=smooth(0,1,phase);
 const px=(cx+a*x*fac/W)*W+j*(1-f)*W*.32,py=cy*H+a*y*fac+(1-f)*(k-.25)*H*.49;
 const sz=fac*(.007+.007*k);S.globalAlpha=f*(.80+.19*Math.sin(p+elapsed*.74));S.drawImage(sparkTile,px-sz*.5,py-sz*.5,sz,sz)}}
 const script=smooth(26,31,elapsed);
 if(script>0){const textW=Math.min(W*.45,fac*.62),textH=textW*.2976;
  for(const [x,y,v] of inscription){const q=smooth(v*.24,1,script),sz=fac*(.0038+.0028*v),px=W*.48+x*textW+(1-q)*Math.sin(v*29)*W*.24,py=H*.22+y*textH+(1-q)*(v-.5)*H*.37;S.globalAlpha=q*(.68+.26*Math.sin(v*TAU+elapsed*.71));S.drawImage(sparkTile,px-sz/2,py-sz/2,sz,sz)}}
 S.globalAlpha=1;S.globalCompositeOperation="source-over";
}
function label(c){if(selected!==c.phase){selected=c.phase;$("film-title").textContent=stages[selected];$("film-line").textContent=lines[selected];$("film-plate").textContent="FIELD STUDY 0"+(selected+1)+" / 03";film.querySelectorAll("[data-light]").forEach((a,i)=>a.setAttribute("aria-pressed",String(i===selected)));}
 const m=Math.round(17*60+42+c.clock*211);$("sky-time").textContent=(Math.floor(m/60)+"").padStart(2,"0")+":"+(m%60+"").padStart(2,"0");$("sky-symbol").textContent=c.night>.5?"☾":"☼"}
function render(){if(!active)return;const step=paused||motion.matches?1:.12;lookX=lerp(lookX,aimX,step);lookY=lerp(lookY,aimY,step);cam=state();backdrop(cam);if(ready)renderFlowers(cam);particles(cam);label(cam)}
function updatePause(){const b=$("film-pause"),what=paused?"Play journey":"Pause journey";b.setAttribute("aria-label",what);b.title=what;b.querySelector("path").setAttribute("d",paused?"m6 3 10 7-10 7z":"M7 4v12m6-12v12")}
function tick(now){if(!active||paused||document.hidden){last=0;return}
 if(!last)last=now;elapsed+=Math.min(.45,(now-last)/1000);last=now;
 // At the end, linger in moonlight: particles and foliage keep breathing.
 if(now-lastPaint>1000/(W<720?26:30)){render();lastPaint=now}
 frame=requestAnimationFrame(tick)}
function run(){cancelAnimationFrame(frame);last=0;lastPaint=-100;if(active&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)}
function jump(i){elapsed=TIME[i];if(!paused)last=performance.now();render()}
function pause(){if(paused&&elapsed>LENGTH)elapsed=0;paused=!paused;updatePause();render();run()}
function showNote(k){const n=$("film-pick");n.querySelector("b").textContent=names[k];n.querySelector("span").textContent=notes[k];n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,4800)}
const indexButton=$("film-index"), indexPanel=$("flower-index");
function toggleIndex(show){indexPanel.hidden=!show;indexButton.setAttribute("aria-expanded",String(show));}
indexButton.addEventListener("click",()=>toggleIndex(indexPanel.hidden));
[0,1,2,3,5,7,8,9,10].forEach(k=>{const b=document.createElement("button");b.type="button";b.textContent=names[k];b.addEventListener("click",()=>{showNote(k);toggleIndex(false);indexButton.focus({preventScroll:true})});indexPanel.querySelector("div").appendChild(b)});
function open(returnHandler,returnName){toggleIndex(false);filmFocus=document.activeElement;onExit=returnHandler;film.hidden=false;film.tabIndex=-1;active=true;
 document.querySelector(".folio").inert=true;document.body.classList.add("in-cinema");$("film-return").firstChild.nodeValue=returnName+" ";
 elapsed=0;aimX=aimY=lookX=lookY=0;paused=motion.matches;selected=-1;updatePause();resize();render();run();film.focus({preventScroll:true})}
function leave(mode){if(!active)return;active=false;cancelAnimationFrame(frame);clearTimeout(noticeTimer);$("film-pick").hidden=true;film.hidden=true;document.querySelector(".folio").inert=false;document.body.classList.remove("in-cinema");onExit(mode);if(filmFocus&&filmFocus.isConnected&&filmFocus.offsetParent!==null)filmFocus.focus({preventScroll:true});else $("next").focus({preventScroll:true});}
plants.addEventListener("pointerdown",e=>{press={x:e.clientX,y:e.clientY,ax:aimX,ay:aimY};dragged=false;plants.setPointerCapture?.(e.pointerId)});
plants.addEventListener("pointermove",e=>{if(!active)return;if(press){let dx=(e.clientX-press.x)/W,dy=(e.clientY-press.y)/H;if(Math.abs(dx)+Math.abs(dy)>.025)dragged=true;if(dragged){aimX=clamp(press.ax-dx*2.9,-1,1);aimY=clamp(press.ay+dy*2.5,-1,1);if(paused)render()}}else if(!paused&&!motion.matches&&e.pointerType==="mouse"){aimX=clamp((e.clientX/W-.5)*1.25,-1,1);aimY=clamp((e.clientY/H-.5)*.68,-1,1)}});
plants.addEventListener("pointerup",()=>press=null);plants.addEventListener("pointercancel",()=>{press=null;dragged=true});
plants.addEventListener("click",e=>{if(!ready||dragged){dragged=false;return}const bounds=plants.getBoundingClientRect(),x=e.clientX-bounds.left,y=e.clientY-bounds.top;for(let i=currentDraw.length-1;i>=0;i--){const [px,py,w,h,k]=currentDraw[i];if(Math.abs(x-px)<w*.40&&Math.abs(y-py)<h*.33){showNote(k);return}}});
$("film-pause").addEventListener("click",pause);$("film-return").addEventListener("click",()=>leave("letter"));$("film-map").addEventListener("click",()=>leave("map"));film.querySelectorAll("[data-light]").forEach(b=>b.addEventListener("click",()=>jump(+b.dataset.light)));
window.addEventListener("resize",()=>{if(active){resize();render()}});document.addEventListener("visibilitychange",run);motion.addEventListener("change",()=>{if(active&&motion.matches){paused=true;updatePause();run();render()}});
film.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!indexPanel.hidden){toggleIndex(false);indexButton.focus()}else leave("letter");return}if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();jump((selected+(e.key==="ArrowRight"?1:2))%3);return}if(e.code==="Space"&&e.target===film){e.preventDefault();pause();return}
 if(e.key==="Tab"){const list=Array.from(film.querySelectorAll("button:not([hidden])")).filter(b=>b.offsetParent!==null),first=list[0],end=list.at(-1);if(e.shiftKey&&(e.target===first||e.target===film)){e.preventDefault();end.focus()}else if(!e.shiftKey&&e.target===end){e.preventDefault();first.focus()}}});
initGL();loadAtlas().catch(()=>{film.dataset.error="art-unavailable";$("film-line").textContent="The flowering field could not load. The bouquet is still yours to open."});window.Afterglow={open,isOpen:()=>active};
})();
