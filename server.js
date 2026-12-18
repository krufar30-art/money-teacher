// เซิร์ฟเวอร์บัญชีกิจกรรม เครือข่าย 6 — ไม่ต้องติดตั้งแพ็กเกจเพิ่ม (Node 18+)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,DIR=process.env.DATA_DIR||path.join(__dirname,'data');
const USER=process.env.APP_USER||'666666',PASS=process.env.APP_PASS||'666666';
if(!process.env.APP_PASS)console.warn('คำเตือน: ยังไม่ได้ตั้ง APP_PASS ใช้รหัสเริ่มต้น กรุณาตั้งค่าใน Environment');
const SL=path.join(DIR,'slips'),DB=path.join(DIR,'data.json');
fs.mkdirSync(SL,{recursive:true});
let D={schools:{},expenses:{},settings:{}};
try{D={...D,...JSON.parse(fs.readFileSync(DB,'utf8'))}}catch(e){}
const save=()=>{fs.writeFileSync(DB+'.tmp',JSON.stringify(D));fs.renameSync(DB+'.tmp',DB)};
const sha=x=>crypto.createHash('sha256').update(String(x)).digest();
const same=(a,b)=>crypto.timingSafeEqual(sha(a),sha(b));
const sessions=new Set(),tries=new Map();
const MIME={jpg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'},EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
const send=(res,code,obj,h={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store',...h});res.end(JSON.stringify(obj))};
const body=(req,max)=>new Promise((ok,no)=>{const c=[];let n=0;req.on('data',d=>{n+=d.length;if(n>max){no(new Error('big'));req.destroy()}else c.push(d)});req.on('end',()=>ok(Buffer.concat(c)));req.on('error',no)});
const authed=req=>{const m=(req.headers.cookie||'').match(/n6=([a-f0-9]{48})/);return !!m&&sessions.has(m[1])};
const int=v=>Number.isInteger(v)&&v>=0&&v<1e6,money=v=>typeof v==='number'&&v>=0&&v<1e9;
const clean={
 schools:d=>{if(typeof d.name!=='string'||!d.name.trim()||d.name.length>200||!int(d.teachers)||!int(d.net))return null;
  const o={name:d.name.trim(),teachers:d.teachers,net:d.net};
  if(d.part!==undefined){if(!money(d.part))return null;if(d.part>0)o.part=d.part}
  if(d.slip!==undefined){if(!/^[a-f0-9]{32}$/.test(d.slip)||!money(d.paid||0))return null;o.slip=d.slip;o.paid=d.paid||0}return o},
 expenses:d=>typeof d.item==='string'&&d.item.trim()&&d.item.length<=200&&money(d.amount)&&d.amount>0?{item:d.item.trim(),amount:d.amount}:null,
 settings:d=>money(d.a)&&money(d.f)?{a:d.a,f:d.f}:null};
const list=c=>Object.entries(D[c]).map(([id,v])=>({...v,id})).sort((a,b)=>a.id<b.id?-1:1);
http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://x'),p=u.pathname,ip=req.headers['x-forwarded-for']||req.socket.remoteAddress;
  if(req.method==='GET'&&(p==='/'||p==='/index.html')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(fs.readFileSync(path.join(__dirname,'public','index.html')))}
  if(p==='/api/login'&&req.method==='POST'){
    const t=tries.get(ip)||{n:0,at:Date.now()};if(Date.now()-t.at>3e5){t.n=0;t.at=Date.now()}
    if(t.n>=10)return send(res,429,{error:'too many'});
    const b=JSON.parse((await body(req,2e3)).toString()||'{}');
    if(same(String(b.u||'').replace(/\s/g,'').toLowerCase(),USER.toLowerCase())&same(b.p||'',PASS)){
      const tk=crypto.randomBytes(24).toString('hex');sessions.add(tk);
      const sec=req.headers['x-forwarded-proto']==='https'?'; Secure':'';
      return send(res,200,{ok:1},{'Set-Cookie':`n6=${tk}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${sec}`})}
    t.n++;tries.set(ip,t);return send(res,401,{error:'bad'})}
  if(p==='/api/logout'&&req.method==='POST'){const m=(req.headers.cookie||'').match(/n6=([a-f0-9]{48})/);if(m)sessions.delete(m[1]);return send(res,200,{ok:1},{'Set-Cookie':'n6=; Max-Age=0; Path=/'})}
  if(!authed(req))return send(res,401,{error:'login'});
  if(p==='/api/me')return send(res,200,{ok:1});
  if(p==='/api/all'&&req.method==='GET')return send(res,200,{schools:list('schools'),expenses:list('expenses'),rates:D.settings.rates||null});
  let m=p.match(/^\/api\/(schools|expenses|settings)\/([\w-]{1,40})$/);
  if(m&&req.method==='PUT'){const d=clean[m[1]](JSON.parse((await body(req,1e4)).toString()));if(!d)return send(res,400,{error:'invalid'});D[m[1]][m[2]]=d;save();return send(res,200,{ok:1})}
  if(m&&req.method==='DELETE'){delete D[m[1]][m[2]];save();return send(res,200,{ok:1})}
  if(p==='/api/slip'&&req.method==='POST'){
    const ext=EXT[(req.headers['content-type']||'').split(';')[0]];if(!ext)return send(res,415,{error:'type'});
    const buf=await body(req,10*1024*1024),id=crypto.randomBytes(16).toString('hex');
    fs.writeFileSync(path.join(SL,id+'.'+ext),buf);return send(res,200,{id})}
  m=p.match(/^\/_blob\/([a-f0-9]{32})$/);
  if(m&&req.method==='GET'){const f=fs.readdirSync(SL).find(x=>x.startsWith(m[1]+'.'));if(!f)return send(res,404,{error:'none'});
    res.writeHead(200,{'Content-Type':MIME[f.split('.')[1]],'X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=3600'});return res.end(fs.readFileSync(path.join(SL,f)))}
  send(res,404,{error:'none'});
 }catch(e){send(res,400,{error:'bad request'})}
}).listen(PORT,()=>console.log('พร้อมใช้งานที่พอร์ต '+PORT));
