const topRoom=$('top').firstChild,table=$('bottom').firstChild,c=$('view'),pad=$('glass'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const coords=[
[192,270,380,598,'192,270 339,270 351,380 380,436 380,598 192,598'],
[350,275,523,402,'350,275 523,275 523,402 379,402 350,359'],
[524,273,625,466,'524,273 625,273 625,466 524,466'],
[626,255,846,520,'626,255 846,255 846,520 626,520'],
[916,543,1200,793,'905,792 905,691 1000,643 1115,539 1202,552 1140,655 1000,795'],
[1002,500,1340,832,'990,787 1001,712 1140,644 1207,497 1345,508 1272,670 1125,838'],
[1113,531,1490,904,'1114,840 1114,768 1187,718 1285,648 1355,526 1492,544 1477,786 1336,909']]
function el(parent,cls){let d=document.createElement('div');d.className=cls;parent.append(d);return d}
const src=['@0@','@1@','@2@','@3@','@4@','@5@','@6@']
for(let [i,[a,b,r,d,poly]] of coords.entries()){
 let parent=i<4?topRoom:table,mask='polygon('+poly.split(' ').map(p=>p.split(',').join('px ')+'px').join(',')+')'
 if(i<4){
 let p=el(parent,'piece');Object.assign(p.style,{clipPath:mask,transformOrigin:(a+r)/2+'px '+(b+14)+'px',animationDuration:(2+i*.42)+'s',animationDelay:-i*1.85+'s'})
 if(i===2){let pearl=el(p,'');pearl.style.cssText='position:absolute;left:581px;top:404px;width:43px;height:48px;background:var(--room) -534px -409px;border-radius:50%'}
 }
 let empty=el(parent,'empty');empty.style.clipPath=mask
 let img=new Image();img.src=src[i];gifts.push({img,empty,a,b,r,d,parent,poly:poly.split(' ').map(p=>p.split(',').map(Number))})
}
let flower=new Image()
flower.onload=()=>{
 let k=document.createElement('canvas');k.width=850;k.height=567;let ctx=k.getContext('2d');ctx.drawImage(flower,0,0);let j=0
 for(let [x,y,r] of [[210,126,10],[239,95,9],[262,92,10],[333,51,9],[403,21,9],[353,110,8],[315,102,7],[378,61,8],[223,185,7],[192,72,7],[154,150,10],[129,170,7],[260,141,7]]){
 let node=el($('sprig'),'bud');Object.assign(node.style,{background:'var(--branch) center/contain no-repeat',clipPath:'circle('+100*r/361+'% at '+x/4.25+'% '+y/2.835+'%)',transformOrigin:x/4.25+'% '+y/2.835+'%',animationDelay:-(j++%7)*1.8+'s'})
 ctx.clearRect(0,0,0,0);ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(x*2,y*2,r*2-1,0,Math.PI*2);ctx.fill()
 }
 $('sprig').style.backgroundImage='url('+k.toDataURL()+')'
};flower.src=getComputedStyle(document.body).getPropertyValue('--branch').trim().slice(4,-1).replaceAll('"','')
let H,selected=-1,closing=false,u=0,tx=0,ty=0,rx=0,ry=0,z=1,zoom=1,dx=0,dy=0
function layout(){
 W=innerWidth;H=innerHeight;let portrait=W/H<1.25
 function pos(e,x,y,s,t=s){e.box={x,y,s,t};e.style.transform='translate('+x+'px,'+y+'px) scale('+s+','+t+')'}
 if(portrait){
 let s=Math.min(W/710,H/1190),b=Math.min(W/650,H/950)
 pos(topRoom,W*.5-510*s,H*.244-297*s,s)
 pos(table,W*.5-1198*b,H*.776-706*b,b)
 $('top').style.maskImage='linear-gradient(black 0 48%,transparent 57%)'
 topRoom.style.maskImage='none';$('top').style.maskImage='linear-gradient(black '+(H*.244+262*s)+'px,transparent '+(H*.244+361*s)+'px)'
 table.style.maskImage='none'
 }else{
 let s=Math.min(W/1340,Math.max(W/1672,H/941)),t=Math.max(H/941,Math.min(s,H/899))
 pos(topRoom,(W-1672*s)/2,0,s,t);pos(table,0,0,s,t);$('top').style.maskImage=topRoom.style.maskImage=table.style.maskImage='none'
 table.replaceChildren(...gifts.slice(4).map(g=>g.empty));for(let g of gifts.slice(4))topRoom.append(g.empty)
 }
 if(portrait)for(let g of gifts.slice(4))table.append(g.empty)
 for(let [i,g] of gifts.entries()){let {x,y,s,t}=i<4||!portrait?topRoom.box:table.box;g.box={x,y,s,t};g.left=x+(g.a+g.r)*s/2;g.cy=y+(g.b+g.d)*t/2;g.size=(g.r-g.a)*s}
 let ratio=Math.min(2,devicePixelRatio);c.width=W*ratio;c.height=H*ratio
}
layout();onresize=layout
function hit(x,y){return gifts.findLastIndex(g=>{
 let {x:X,y:Y,s,t}=g.box,a=((x-W/2)/1.036+W/2-X-dx)/s,b=((y-H/2)/1.036+H/2-Y-dy)/t,inside=false,prev=g.poly.at(-1)
 for(let [p,q] of g.poly){let [m,n]=prev;if((q>b)!=(n>b)&&a<(m-p)*(b-q)/(n-q)+p)inside=!inside;prev=[p,q]}return inside})}
// Textured relief mesh. Integrate the bend along the length so the knit keeps its length as it opens.
const gl=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
let render
if(gl){
 let program=gl.createProgram()
 function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,`
 attribute vec3 point;
 uniform vec2 screen,center,span,turn;
 uniform float fold,cloth;
 varying vec2 uv;
 varying float light;
 void main(){
 uv=point.xy;
 float y=uv.y-.5;
 float r=.065;
 float a=min(fold,max(0.,y)/r);
 float rest=max(0.,y-r*a);
 float yy=min(y,0.)+r*sin(a)+rest*cos(a);
 float zz=r*(1.-cos(a))+rest*sin(a);
 vec3 p=vec3((uv.x-.5)*span.x,(yy+.20*fold/2.95)*span.y,zz*span.y+point.z*span.x);
 p.xz=mat2(cos(turn.x),-sin(turn.x),sin(turn.x),cos(turn.x))*p.xz;
 p.yz=mat2(cos(turn.y),-sin(turn.y),sin(turn.y),cos(turn.y))*p.yz;
 float w=1.-p.z/(max(screen.x,screen.y)*1.85);
 gl_Position=vec4(((center/screen*2.-1.)*w+p.xy*2./screen)*vec2(1.,-1.),-p.z/max(screen.x,screen.y)*.45,w);
 light=1.-.24*sin(a)-.12*(1.-cos(a))+.13*turn.x*(uv.x-.5);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec2 uv; varying float light;
 uniform sampler2D photo;uniform float alpha,shine;
 void main(){vec4 p=texture2D(photo,uv);if(p.a<.025)discard;
 float h=max(0.,1.-abs(uv.x+uv.y*.23-shine)*10.);
 p.rgb=p.rgb*light+h*h*.24*smoothstep(.58,1.,p.r);
 p.a*=alpha;gl_FragColor=vec4(p.rgb*p.a,p.a);}`)
 gl.linkProgram(program);gl.useProgram(program)
 let N=100,B=N+1,indices=[]
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){let l=i*B+j;indices.push(l,l+1,l+B,l+B,l+1,l+B+1)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(0)
 let loc=k=>gl.getUniformLocation(program,k),one=(k,a)=>gl.uniform1f(loc(k),a),two=(k,a,b)=>gl.uniform2f(loc(k),a,b)
 function prepare(g,i){
 let m=document.createElement('canvas');m.width=m.height=B;let ctx=m.getContext('2d');ctx.drawImage(g.img,0,0,B,B)
 let data=ctx.getImageData(0,0,B,B).data,dist=new Float32Array(B*B),mesh=[]
 for(let l=0;l<dist.length;l++)dist[l]=data[l*4+3]>95?Math.min(dist[l-1]||0,dist[l-B]||0)+1:0
 for(let l=dist.length-1;l>=0;l--)dist[l]=Math.min(dist[l],1+Math.min(dist[l+1]||0,dist[l+B]||0))
 for(let l=0;l<dist.length;l++){let d=dist[l];mesh.push(l%B/N,Math.floor(l/B)/N,(i<4?.047:.11)*Math.sqrt(clamp(d/(i<4?9:29))))}
 g.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW)
 g.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,g.img)
 for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 }
 render=(g,i,x,y,w,h,bend,opacity,time)=>{
 if(!g.tex)prepare(g,i)
 gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.bindBuffer(gl.ARRAY_BUFFER,g.buffer);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindTexture(gl.TEXTURE_2D,g.tex)
 two('screen',W,H);two('center',x,y);two('span',w,h);two('turn',rx,ry)
 one('alpha',opacity);one('fold',bend);one('shine',i<4?(time*.00021+rx*.5)%2.8-.3:-1)
 gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}else{
 render=(g,i,x,y,w,h,bend,opacity)=>{if(!g.img.parentNode){document.body.insertBefore(g.img,pad)}g.img.style.cssText='position:fixed;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+w+'px;opacity:'+opacity+';transform:translate(-50%,-50%) perspective(1300px) rotateY('+rx+'rad) rotateX('+ry+'rad)'}
}
function openGift(i){
 if(selected>=0||i<0)return
 selected=i;closing=false;u=tx=ty=rx=ry=0;z=zoom=1
 document.body.classList.add('open');gifts[i].empty.style.opacity=1;c.style.display='block';pad.style.cursor='grab';fx(i)
}
function back(){if(selected<0||closing)return;closing=true;tx=ty=0;zoom=1;fx(selected,true);document.body.classList.remove('open');gifts[selected].empty.style.opacity=0}
let last=0
function ease(k){k=clamp(k);return k*k*(3-2*k)}
function frame(now){
 requestAnimationFrame(frame);let dt=Math.min(110,now-last);last=now;let a=1-Math.exp(-dt/78)
 dx+=(-mx*6-dx)*a;dy+=(-my*4-dy)*a
 if(!reduce&&selected<0)$('world').style.translate=dx+'px '+dy+'px'
 if(selected<0)return
 let i=selected,g=gifts[i]
 if(!g.img.naturalWidth)return
 u=clamp(u+(reduce?1:dt/(i<4?770:1160))*(closing?-1.34:1))
 if(closing&&u===0){selected=-1;c.style.display='none';g.img.remove();pad.style.cursor='default';return}
 let f=ease(u*(i<4?1:1.28)),arc=sin(Math.PI*f),v=reduce?0:sin(now*.0017)
 rx+=(tx+f*(mx*.12+v*.038)+arc*.22-rx)*a;ry+=(ty+f*my*.09-arc*.13-ry)*a;z+=(zoom-z)*a
 let aspect=g.img.width/g.img.height,w=Math.min(W*.88,H*.78*aspect)*z
 w=g.size*(1-f)+w*f
 render(g,i,g.left*(1-f)+W*.5*f,g.cy*(1-f)+H*.51*f-arc*H*.08+v*f*2,w,w/aspect,i>=4?2.96*(1-ease((u-.19)/.81)):0,ease(u*6),now)
}
requestAnimationFrame(frame)
const points=new Map();let moved=false,distance=()=>{let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
pad.onpointerdown=e=>{
 pad.setPointerCapture(e.pointerId);if(!points.size)moved=false
 points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size>1)moved=true
 if(selected>=0)pad.style.cursor='grabbing'
}
pad.onpointermove=e=>{
 let x=e.clientX,y=e.clientY,p=points.get(e.pointerId)
 if(!motion&&e.pointerType==='mouse'){mx=2*x/W-1;my=2*y/H-1}
 if(!p){pad.style.cursor=selected<0?(hit(x,y)>=0?'pointer':'default'):'grab';return}
 let pinch=points.size===2,dist=pinch?distance():0
 if(selected>=0&&!closing&&!pinch){tx=clamp(tx+(x-p.x)*.004,-.58,.58);ty=clamp(ty-(y-p.y)*.004,-.41,.41)}
 moved=moved||Math.hypot(x-(p.ox??p.x),y-(p.oy??p.y))>6
 points.set(e.pointerId,{x,y,ox:p.ox??p.x,oy:p.oy??p.y})
 if(dist)zoom=clamp(zoom*distance()/dist,.72,2.4)
}
pad.onpointercancel=e=>{points.delete(e.pointerId);moved=true}
pad.onpointerup=e=>{
 points.delete(e.pointerId);if(selected>=0)pad.style.cursor='grab'
 if(moved||points.size)return
 if(selected<0)openGift(hit(e.clientX,e.clientY));else back()
}
pad.onwheel=e=>{e.preventDefault();if(selected>=0)zoom=clamp(zoom*Math.exp(-e.deltaY*.0013),.72,2.4)}
$('close').onclick=back
onkeydown=e=>{if(e.key==='Escape')back();if(/^[1-7]$/.test(e.key))openGift(+e.key-1);if(e.key==='ArrowLeft'||e.key==='ArrowRight')tx=clamp(tx+(e.key==='ArrowLeft'?-.1:.1),-.58,.58)}
