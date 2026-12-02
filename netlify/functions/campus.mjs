import {getStore} from '@netlify/blobs';
import {handle,emptyBoard} from '../../lib/board.mjs';

export default async function(request){
 const db=getStore({name:'jomcampus-pilot',consistency:'strong'}),key='utm-jb/board-v1';
 const store={
  async read(){const data=await db.getWithMetadata(key,{type:'json'});return {state:data?.data||emptyBoard(),etag:data?.etag||null}},
  async save(state,etag){const r=await db.setJSON(key,state,etag?{onlyIfMatch:etag}:{onlyIfNew:true});return r.modified}
 };
 try{return await handle(request,store)}catch{ return Response.json({error:'The live board is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}}) }
}
export const config={path:['/api/board','/api/report']};