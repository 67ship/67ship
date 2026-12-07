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
const { buyWARPLabel } = require('./routes/labels');
const { getUSPSRetail, getFedExRetail, findUSPSRetailFor, findFedExRetailFor, getWARPQuote } = require('./routes/rates');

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
  if(req.url && req.url.startsWith('/api/rates') && req.method === 'POST'){
    let body=''; req.on('data', c=>body+=c); req.on('end', async ()=>{
      try{
        const d = JSON.parse(body||'{}');
        const incoming = { from_zip: String(d.from_zip||''), to_zip: String(d.to_zip||''), weight_lbs: Number(d.weight_lbs||2), length: Number(d.length||10), width: Number(d.width||8), height: Number(d.height||6), from_city: String(d.from_city||''), from_state: String(d.from_state||''), to_city: String(d.to_city||''), to_state: String(d.to_state||''), package_type: String(d.package_type||'custom') };
        const [warpRes, uspsRes, fedexRes] = await Promise.all([ getWARPQuote(incoming), getUSPSRetail(incoming), getFedExRetail(incoming) ]);
        const uspsList = uspsRes.list||[]; const fedexList = fedexRes.list||[];
        let rates = [];
        const warpOpts = warpRes.options||[];
        if(warpOpts.length){
          for(let o of warpOpts){
            const svc = o.service || o.name || o.serviceName || '';
            const carrierTxt = o.carrier || o.carrierName || '';
            let carrier = 'Parcel';
            let ll = String(carrierTxt+' '+svc).toLowerCase();
            if(ll.includes('usps')||ll.includes('postal')) carrier='USPS';
            else if(ll.includes('ups')) carrier='UPS';
            else if(ll.includes('fedex')||ll.includes('federal')) carrier='FedEx';
            let price = Number(o.price||o.total||o.cost||o.amount||0);
            let retail = 0;
            if(carrier==='USPS') retail = findUSPSRetailFor(svc, uspsList);
            else if(carrier==='FedEx') retail = findFedExRetailFor(svc, fedexList);
            if(!retail && o.retail) retail = Number(o.retail||0);
            rates.push({ id: o.id || o.quoteId || '', carrier, service: svc, price, retail, eta: o.eta||o.deliveryDays||o.transit||'' });
          }
        } else {
          for(let u of uspsList){ rates.push({ carrier:'USPS', service: u.service||u.rawService||'', price: Number(u.retail||0), retail: Number(u.retail||0), eta:'' }); }
          for(let f of fedexList){ rates.push({ carrier:'FedEx', service: f.service||f.rawService||'', price: Number(f.retail||0), retail: Number(f.retail||0), eta:'' }); }
        }
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ rates, fedex_status: fedexRes.status||'', fedex_retail_count: fedexList.length, usps_retail_count: uspsList.length, fedex_error: fedexRes.error||'', usps_error: uspsRes.error||'', warp_error: warpRes.error||'', warp_count: warpOpts.length, build:'PARCEL v20.9.4 SPLIT + /api/rates' }));
      }catch(e){ res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({ error: String(e.message||e) })); }
    });
    return;
  }
  // Home page

  if(req.url && req.url.startsWith('/api/buy-label') && req.method === 'POST'){
    let body=''; req.on('data', c=>body+=c); req.on('end', async ()=>{
      try{
        const d = JSON.parse(body||'{}');
        // Optional Stripe verification: if STRIPE_SECRET_KEY is set and paymentIntentId provided, verify it succeeded
        if(d.paymentIntentId && process.env.STRIPE_SECRET_KEY){
          try{
            const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
            const pi = await stripe.paymentIntents.retrieve(String(d.paymentIntentId));
            if(pi.status !== 'succeeded'){
              res.writeHead(402, {'Content-Type':'application/json'});
              res.end(JSON.stringify({ ok:false, error:'payment_not_confirmed', paymentStatus: pi.status }));
              return;
            }
          }catch(e){
            res.writeHead(500, {'Content-Type':'application/json'});
            res.end(JSON.stringify({ ok:false, error:'stripe_verify_failed: '+String(e.message||e) }));
            return;
          }
        }
        const pickupDate = new Date().toISOString().slice(0,10);
        const result = await buyWARPLabel({
          quoteId: d.quoteId || d.id || '',
          pickupDate: pickupDate,
          pickupInfo: d.pickupInfo || { locationName: String(d.fromName||'67ship Sender'), contactName: String(d.fromName||'Sender'), contactPhone: String(d.fromPhone||''), address: { street: String(d.fromStreet||''), city: String(d.fromCity||''), state: String(d.fromState||''), zipcode: String(d.fromZip||'') }, timeWindow: { from: pickupDate+'T16:00:00.000Z', to: pickupDate+'T23:00:00.000Z' } },
          deliveryInfo: d.deliveryInfo || { locationName: String(d.toName||'Receiver'), contactName: String(d.toName||'Receiver'), contactPhone: String(d.toPhone||''), address: { street: String(d.toStreet||''), city: String(d.toCity||''), state: String(d.toState||''), zipcode: String(d.toZip||'') }, timeWindow: { from: pickupDate+'T16:00:00.000Z', to: pickupDate+'T23:00:00.000Z' } },
          items: d.items || [{ name:'Box A', length: Number(d.length||10), width: Number(d.width||8), height: Number(d.height||6), sizeUnit:'IN', totalWeight: Number(d.weight_lbs||d.weight||2), weightUnit:'lbs', quantity:1 }],
        });
        if(!result.ok){
          res.writeHead(400, {'Content-Type':'application/json'});
          res.end(JSON.stringify(result));
          return;
        }
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ ok:true, trackingNumber: result.trackingNumber, orderId: result.orderId, shipmentIds: result.shipmentIds, orderNumber: result.orderNumber, proNumber: result.proNumber, payment: result.payment, raw: result.raw }));
      }catch(e){ res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({ ok:false, error: String(e.message||e) })); }
    });
    return;
  }
  if(req.url === '/' || req.url.startsWith('/?')){
    return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
  }
  // Fallback: serve public/index.html for SPA routes
  return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
});
server.listen(PORT, ()=> console.log('67ship SPLIT STEP 1 listening on '+PORT));
