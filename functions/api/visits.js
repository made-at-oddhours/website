const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function onRequest({request,env}){
 const method=request.method;
 if(method!=='GET'&&method!=='POST')return reply({error:'method_not_allowed'},405);
 if(!env.VISITOR_DB)return reply({error:'counter_not_configured'},503);
 if(method==='POST'){
  const origin=request.headers.get('Origin');
  if(origin&&origin!==new URL(request.url).origin)return reply({error:'origin_not_allowed'},403);
 }
 try{
  const db=env.VISITOR_DB;
  await db.prepare('CREATE TABLE IF NOT EXISTS site_visits (id INTEGER PRIMARY KEY CHECK(id=1), visits INTEGER NOT NULL DEFAULT 0)').run();
  if(method==='POST'){
   const row=await db.prepare('INSERT INTO site_visits(id,visits) VALUES(1,1) ON CONFLICT(id) DO UPDATE SET visits=visits+1 RETURNING visits').first();
   return reply({visits:row.visits});
  }
  const row=await db.prepare('SELECT visits FROM site_visits WHERE id=1').first();
  return reply({visits:row?.visits??0});
 }catch{return reply({error:'counter_unavailable'},503);}
}
