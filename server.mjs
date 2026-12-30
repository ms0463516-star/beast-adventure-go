/* Downloadable, standalone private-room server. Node 22.13+ */
import http from 'node:http';
import https from 'node:https';
import {fileURLToPath} from 'node:url';
import {resolve,dirname,join} from 'node:path';
import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,renameSync as rename,existsSync as exists} from 'node:fs';
import {networkInterfaces} from 'node:os';
import {createHash,randomBytes} from 'node:crypto';
import O from './game/office.js';
const root=dirname(fileURLToPath(import.meta.url));
const token=()=>randomBytes(32).toString('hex');
const uid=str=>createHash('sha256').update(str).digest('hex');
export function openRoom(dir){
 mkdir(dir,{recursive:true,mode:0o700});
 const keyFile=join(dir,'owner.key'),file=join(dir,'room.json');
 if(!exists(keyFile)&&exists(file))throw Error('缺少原本的 owner.key，請先還原備份');
 if(!exists(keyFile))write(keyFile,token(),{mode:0o600,flag:'wx'});
 const owner=read(keyFile,'utf8').trim();
 let room=exists(file)?JSON.parse(read(file,'utf8')):O.fresh();
 const save=r=>{write(file+'.tmp',JSON.stringify(r),{mode:0o600,flush:true});rename(file+'.tmp',file);room=r};
 if(!room.users.length){O.operate(room,uid(owner),{kind:'init'});save(room)}
 if(room.users[0].id!==uid(owner))throw Error('GM 登入碼與房間資料不符');
 function send(key,op){
  let issue=false;
  if(!key&&op.kind==='join'){key=token();issue=true}
  if(!/^[a-f0-9]{64}$/.test(key||''))return {join:true};
  const data=O.copy(room),out=O.operate(data,uid(key),op);
  if(out.join&&key&&!issue)throw Error('個人登入碼錯誤，請確認後重試');
  if(issue)out.key=key;
  if(JSON.stringify(room)!==JSON.stringify(data))save(data);
  return out
 }
 return {send,owner}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {owner,send}=openRoom(join(root,'data')),lan=process.argv.includes('--lan');
 const page=read(join(root,'outputs','portable.html'));
 const handle=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page)}
  if(req.method!=='POST'||req.url!=='/api'||!req.headers['content-type']?.includes('application/json')||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);return res.end('')}
  res.setHeader('Content-Type','application/json; charset=utf-8');
  try{
   let raw='';req.setEncoding('utf8');for await(const c of req){raw+=c;if(raw.length>24000)throw Error('資料過長')}
   res.end(JSON.stringify(send(req.headers['x-post-key'],JSON.parse(raw))))
  }catch(e){res.statusCode=e.message.startsWith('進度已')?409:400;res.end(JSON.stringify({error:/^[\u3400-\u9fff]/.test(e.message)?e.message:'暫時無法存檔'}))}
 };
 const tls=process.env.POST_CERT&&process.env.POST_KEY;
 const server=tls?https.createServer({key:read(process.env.POST_KEY),cert:read(process.env.POST_CERT)},handle):http.createServer(handle);
 const port=Number(process.env.PORT)||8787;
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log('GM 專用個人登入碼，僅限自己保管\n'+owner);
  const hosts=['127.0.0.1'];if(lan)hosts.push(...Object.values(networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal).map(x=>x.address));
  for(const h of hosts)console.log((tls?'https':'http')+'://'+h+':'+port+'/');
  if(!tls&&lan)console.log('區網連線未加密，僅供可信私人網路測試。')
 })
}
