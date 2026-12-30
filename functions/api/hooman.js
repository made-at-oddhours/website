const headers={'Cache-Control':'no-store','Content-Type':'application/json'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
let schemaReady;
export async function onRequestPost({request,env}){
 if(!env.HOOMAN_DB)return json({error:'Counter not configured'},503);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid request'},415);
 try{
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return json({error:'Forbidden'},403);
  const raw=await request.text();if(raw.length>160)return json({error:'Invalid request'},400);
  const {token}=JSON.parse(raw);
  if(typeof token!=='string'||!(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(token)))return json({error:'Invalid token'},400);
  const db=env.HOOMAN_DB;
  if(!schemaReady)schemaReady=db.prepare('CREATE TABLE IF NOT EXISTS hooman_visitors (id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE)').run().catch(err=>{schemaReady=null;throw err});
  await schemaReady;
  const [,result]=await db.batch([
   db.prepare('INSERT INTO hooman_visitors(token) VALUES (?) ON CONFLICT(token) DO NOTHING').bind(token),
   db.prepare('SELECT id FROM hooman_visitors WHERE token=?').bind(token)
  ]);
  return json({id:result.results[0].id});
 }catch{return json({error:'Counter unavailable'},503)}
}
