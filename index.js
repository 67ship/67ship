// index.js - 67ship.com - BUILD: PARCEL v20.9.4 SPLIT STEP 1 - FIXED PATHS - Thin server, routes/ + public/
// Backend: routes/stripe.js + routes/rates.js
// Frontend: public/index.html + public/style.css + public/i18n.js + public/app.js + public/stripe-checkout.js
// Images: images/67app.png (at root, like your GitHub), ups.png, fedex.png, usps.png
// DO NOT put API keys here - keys live ONLY in Render Environment
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 3000;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
const { handleStripe } = require('./routes/stripe');
const { getUSPSRetail, getFedExRetail } = require('./routes/rates');

function sendFile(res, filePath, type){
  fs.readFile(filePath, (err, data)=>{
    if(err){ res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type': type});
    res.end(data);
  });
}
const types = { '.html':'text/html', '.css':'text/css', '.js':'application/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp' };

const server = http.createServer(async (req, res)=>{
  try{
    let _u = new URL(req.url||'/', 'http://x');
    if(await handleStripe(req, res, _u.pathname)) return;
  }catch(e){}
  // Images: /images/67app.png -> public/images/67app.png
  if(req.url && req.url.startsWith('/images/')){
    const safe = path.basename(req.url.split('/images/')[1].split('?')[0]);
    return sendFile(res, path.join(__dirname, 'images', safe), types[path.extname(safe).toLowerCase()] || 'application/octet-stream');
  }
  // Public static: /styles.css, /app.js, /i18n.js, /stripe-checkout.js
  if(req.url && (req.url.startsWith('/style.css') || req.url.startsWith('/styles.css') || req.url.startsWith('/app.js') || req.url.startsWith('/i18n.js') || req.url.startsWith('/stripe-checkout.js'))){
    const name = req.url.split('?')[0].slice(1);
    return sendFile(res, path.join(__dirname, 'public', name), types[path.extname(name)] || 'text/plain');
  }
  if(req.url === '/api/config'){
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ googleApiKey: GOOGLE_API_KEY, hasGoogleKey: !!GOOGLE_API_KEY, build: 'PARCEL v20.9.4 SPLIT STEP 1 - FIXED PATHS' }));
    return;
  }
  if(req.url && req.url.startsWith('/api/usps-test')){
    let q={}; try{ let u=new URL(req.url,'http://x'); u.searchParams.forEach((v,k)=>q[k]=v); }catch(e){}
    let incoming={ from_zip: q.from||'91401', to_zip: q.to||'76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let usps = await getUSPSRetail(incoming);
    res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({ incoming, usps, build:'PARCEL v20.9.4 SPLIT' })); return;
  }
  if(req.url && req.url.startsWith('/api/fedex-test')){
    let q={}; try{ let u=new URL(req.url,'http://x'); u.searchParams.forEach((v,k)=>q[k]=v); }catch(e){}
    let incoming={ from_zip: q.from||'91401', to_zip: q.to||'76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let fedex = await getFedExRetail(incoming);
    res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({ incoming, fedex, build:'PARCEL v20.9.4 SPLIT' })); return;
  }
  // NOTE: /api/rates (WARP + retail merge) still lives in the old single-file build.
  // Step 1 keeps it in index.js in the next split - for now, if you need /api/rates, keep the old index.js live until Step 1b.
  // Home page
  if(req.url === '/' || req.url.startsWith('/?')){
    return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
  }
  // Fallback: serve public/index.html for SPA routes
  return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
});
server.listen(PORT, ()=> console.log('67ship SPLIT STEP 1 listening on '+PORT));
