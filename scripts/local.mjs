import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {handle,emptyBoard} from '../lib/board.mjs';

const project=fileURLToPath(new URL('../',import.meta.url));
const dataDir=path.join(project,'.data'),file=path.join(dataDir,'board.json');
fs.mkdirSync(dataDir,{recursive:true});
let state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):emptyBoard();
const store={async read(){return {state:structuredClone(state),etag:state.seq}},
 async save(next,etag){if(etag!==state.seq)return false;fs.writeFileSync(file+'.new',JSON.stringify(next));fs.renameSync(file+'.new',file);state=next;return true}};
const port=Number(process.env.PORT||4178);
const assets=path.join(project,'public','campus');
const types={'.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.html':'text/html; charset=utf-8'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://'+req.headers.host);
  if(url.pathname.startsWith('/api/')){
   let body='';for await(const part of req){body+=part;if(body.length>4096){res.writeHead(413);return res.end()}}
   const result=await handle(new Request(url,{method:req.method,headers:req.headers,...(body?{body}:{})}),store);
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return;
  }
  const name=url.pathname==='/'?'index.html':url.pathname.replace(/^\/campus\//,'');
  const assetDir=name==='identity-client.mjs'?path.join(project,'dist','web','campus'):assets;
  if(!/^[\w.-]+$/.test(name)||!Object.hasOwn(types,path.extname(name))||!fs.existsSync(path.join(assetDir,name))){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':types[path.extname(name)],'Cache-Control':'no-store'});fs.createReadStream(path.join(assetDir,name)).pipe(res);
 }catch{res.writeHead(500);res.end('Server unavailable')}
}).listen(port,'127.0.0.1',()=>console.log('JomCampus http://127.0.0.1:'+port));
