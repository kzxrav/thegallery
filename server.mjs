// Single-process shared gallery. Run behind HTTPS when accessing over a network.
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,renameSync,existsSync,rmSync,createReadStream} from 'node:fs';
import {resolve,join} from 'node:path';
import {timingSafeEqual} from 'node:crypto';
const env=process.env,dir=resolve(process.argv[2]||'site'),credentials={owner:env.OWNER_PASSWORD,guest:env.GUEST_PASSWORD};
if(Object.values(credentials).some(x=>!x||x.length<12)||credentials.owner===credentials.guest)throw Error('Choose two different passwords of at least 12 characters in OWNER_PASSWORD and GUEST_PASSWORD.');
const main=join(dir,'index.html'),db=join(dir,'.gallery.json'),marker=/\/\*START\*\/([\s\S]*?)\/\*END\*\//;
let page=readFileSync(main,'utf8'),list;
try{list=JSON.parse(page.match(marker)[1])}catch{throw Error('Extract the My-Gallery.zip made with U into the site folder first.')}
if(!list.every(p=>/^photos\/\d+\.jpg$/.test(p.image)&&/^thumbs\/\d+\.jpg$/.test(p.thumb)&&/^[a-z0-9-]+$/.test(p.id)))throw Error('Use an unmodified gallery export.');
let state=existsSync(db)?JSON.parse(readFileSync(db,'utf8')):{records:{},trash:{}};
const atomic=(f,v)=>{writeFileSync(f+'.tmp',v);renameSync(f+'.tmp',f)};
function persist(){atomic(db,JSON.stringify(state))}
function rebuild(){
 page=page.replace(marker,()=> '/*START*/'+JSON.stringify(list).replace(/</g,'\\u003c')+'/*END*/');
 atomic(main,page)
}
function purge(){
 let dirty=false;
 for(let [id,until] of Object.entries(state.trash))if(until&&Date.now()>=until){
  for(let p of list.filter(p=>p.id===id))for(let file of [p.image,p.thumb])rmSync(join(dir,file),{force:true});
  list=list.filter(p=>p.id!==id);delete state.records[id];state.trash[id]=0;dirty=true
 }
 if(dirty){rebuild();persist()}
}
purge();setInterval(purge,1000).unref();
const safe=(a,b)=>{let x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
const validPoints=(points,count)=>Array.isArray(points)&&points.length<=100000&&points.every(v=>Array.isArray(v)&&v.length>=2&&v.length<=count&&v.every(Number.isFinite));
const inkOK=v=>Array.isArray(v)&&v.length<=10000&&v.every(a=>a.type==='clear'||(['pen','brush','eraser','nib'].includes(a.type)&&/^#[a-f0-9]{6}$/i.test(a.color)&&Number.isFinite(a.opacity)&&Number.isFinite(a.radius)&&validPoints(a.points,3)&&a.points.length));
let count=0;setInterval(()=>count=0,60000).unref();
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 const end=(code,obj={},type='application/json')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(typeof obj==='string'?obj:JSON.stringify(obj))};
 try{
  let auth=Buffer.from((req.headers.authorization||'').replace(/^Basic /i,''),'base64').toString();
  let admin=safe(auth,'owner:'+credentials.owner);
  if(!admin&&!safe(auth,'guest:'+credentials.guest)){
   if(count>=24)return end(429);if(auth)count++;
   res.setHeader('WWW-Authenticate','Basic realm="Moments", charset="UTF-8"');return end(401)
  }
  let name=req.url.slice(1).split('?')[0];
  if(req.method==='GET'){
   if(!name||name==='index.html')return end(200,page.replace('const connected=/*HOST*/false','const connected=/*HOST*/true'),'text/html');
   if(name==='_gallery/state'){
    const records=Object.fromEntries(Object.entries(state.records).filter(([k])=>!(k in state.trash)));
    return end(200,{admin,records,deleted:Object.keys(state.trash)})
   }
   if(!list.some(p=>!(p.id in state.trash)&&(name===p.image||name===p.thumb)))return end(404);
   res.setHeader('Content-Type','image/jpeg');return createReadStream(join(dir,name)).on('error',()=>res.destroy()).pipe(res)
  }
  if(req.method!=='POST'||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host||req.headers['content-type']!=='application/json')return end(403);
  if(!admin&&name!=='_gallery/ink')return end(403);
  let chunks=[],size=0;for await(let b of req){size+=b.length;if(size>4000000)return end(413);chunks.push(b)}
  let {id,note,ink}=JSON.parse(Buffer.concat(chunks).toString());
  if(!list.some(p=>p.id===id))return end(404);
  if(name==='_gallery/undo'){
   if(!(state.trash[id]>Date.now()))return end(410);
   delete state.trash[id];persist();return end(200)
  }
  if(id in state.trash)return end(410);
  if(name==='_gallery/remove'){state.trash[id]=Date.now()+12000;persist();return end(200)}
  let rec=state.records[id]??={};
  if(name==='_gallery/ink'&&inkOK(ink)){rec.ink=ink;rec.rev=(rec.rev||0)+1}
  else if(name==='_gallery/note'&&typeof note.text==='string'&&note.text.length<=500&&Array.isArray(note.paths)&&note.paths.every(v=>validPoints(v,2)))rec.note=note;
  else return end(400);
  persist();end(200,{rev:rec.rev})
 }catch{if(!res.headersSent)end(500);else res.destroy()}
}).listen(+env.PORT||8090,env.HOST||'127.0.0.1',()=>console.log('Moments listening on port '+(env.PORT||8090)));
