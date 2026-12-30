const headers={'Cache-Control':'no-store','Content-Type':'application/json'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
let schemaReady;
async function onRequestPost({request,env}){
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

// Social thumbnail clock: the studio follows Bangkok time.
// Only public HTML document responses are transformed; all existing assets
// and the Hooman API keep their original behavior.
const SKY_PAGES = new Set([
  '/', '/index', '/index.html',
  '/about', '/about.html', '/about/',
  '/campanion', '/campanion.html', '/campanion/',
  '/contact', '/contact.html', '/contact/'
]);
const BANGKOK_HOUR = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Bangkok', hour: '2-digit', hourCycle: 'h23'
});
function selectSky(now = new Date()) {
  const hour = Number(BANGKOK_HOUR.format(now));
  return hour >= 6 && hour < 18 ? {
    name: 'pink-sky', file: 'odd-hours-social-v1.jpg',
    alt: 'ODD HOURS. Made outside the usual hours. A pixel art studio desk at sunset.'
  } : {
    name: 'midnight-sky', file: 'odd-hours-social-midnight.jpg',
    alt: 'ODD HOURS. Made outside the usual hours. A pixel art studio desk under a midnight sky.'
  };
}
async function serveSkyPage(request, env) {
  // Never return a stale 304 from the static HTML when the sky may have changed.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('if-none-match');
  requestHeaders.delete('if-modified-since');
  requestHeaders.delete('range');
  requestHeaders.delete('if-range');
  const response = await env.ASSETS.fetch(new Request(request, { headers: requestHeaders }));
  if (response.status !== 200 || !response.headers.get('content-type')?.toLowerCase().includes('text/html')) return response;

  const sky = selectSky();
  const image = new URL('/assets/' + sky.file, request.url).href;
  const imageTag = { element(el) { el.setAttribute('content', image); } };
  const altTag = { element(el) { el.setAttribute('content', sky.alt); } };
  const transformed = request.method === 'HEAD' ? response :
    new HTMLRewriter()
      .on('meta[property="og:image"]', imageTag)
      .on('meta[name="twitter:image"]', imageTag)
      .on('meta[property="og:image:alt"]', altTag)
      .on('meta[name="twitter:image:alt"]', altTag)
      .transform(response);
  const headers = new Headers(transformed.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Odd-Hours-Sky', sky.name);
  for (const name of ['etag', 'last-modified', 'content-length', 'expires']) headers.delete(name);
  return new Response(transformed.body, { status: transformed.status, statusText: transformed.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/hooman') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({error:'Method not allowed'}), {
          status:405,headers:{...headers,Allow:'POST'}
        });
      }
      return onRequestPost({request,env});
    }
    if (SKY_PAGES.has(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      return serveSkyPage(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
