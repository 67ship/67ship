/* 67ship.com - index.js - PLAIN ENGLISH VERSION */
/* This file is the FRONT DOOR. It takes every visit, and sends it to the right place: the page, a picture, a price, Stripe. */
/* Same exact code. Nothing about how it works was changed. Only headings added. */

/* --- 1. TOOLS WE NEED + KEYS - http = web server, fs = read files, path = file paths. Google key lives on Render. --- */
// index.js - 67ship.com
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 3000;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
const { handleStripe } = require('./routes/stripe');
const { getUSPSRetail, getFedExRetail, getWARPQuote, findUSPSRetailFor, findFedExRetailFor } = require('./routes/rates');

/* --- 2. SEND A FILE - Reads a file from the computer and sends it to the visitor. If it's not there, says Not found. --- */
function sendFile(res, filePath, type){
  fs.readFile(filePath, (err, data)=>{
    if(err){ res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type': type});
    res.end(data);
  });
}

/* --- 3. FILE TYPES - Tells the browser what kind of file this is: page, style, code, picture --- */
const types = { '.html':'text/html', '.css':'text/css', '.js':'application/javascript', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.webp':'image/webp' };

/* --- 4. FIND THE PRICE INSIDE WARP'S ANSWER - WARP hides the price in different spots. This digs through all of them until it finds a number. --- */
function extractWarpPrice(o){
  if(o==null) return 0;
  if(typeof o==='number') return o;
  const keys = ['price','total','totalPrice','total_price','total_amount','totalAmount','cost','amount','rate','charge','totalCharge','total_charge','net','netCharge','quote','total_cost','totalCost','shipping_cost','shippingCost','grandTotal','grand_total'];
  for(let k of keys){
    let v = o[k];
    if(v==null) continue;
    if(typeof v==='number' && v>0) return v;
    if(typeof v==='string'){ let n = Number(String(v).replace(/[^0-9.]/g,'')); if(n>0) return n; }
    if(typeof v==='object'){
      for(let kk of ['amount','total','value','price','charge','cost']){
        let vv = v[kk];
        if(typeof vv==='number' && vv>0) return vv;
        if(typeof vv==='string'){ let n = Number(String(vv).replace(/[^0-9.]/g,'')); if(n>0) return n; }
      }
    }
  }
  for(let nest of ['pricing','quote','rateDetail','shipmentRateDetail','rate_detail','priceDetail','price_detail']){
    let nobj = o[nest];
    if(nobj && typeof nobj==='object'){ let r = extractWarpPrice(nobj); if(r>0) return r; }
  }
  return 0;
}

/* --- 5. THE SERVER - Every time someone visits, we run down this list, top to bottom, first match wins --- */
const server = http.createServer(async (req, res)=>{
  try{
    /* --- 5A. STRIPE FIRST - If this is a Stripe address, let the Stripe file handle it and stop here --- */
    let _u = new URL(req.url||'/', 'http://x');
    if(await handleStripe(req, res, _u.pathname)) return;
  }catch(e){}

  /* --- 5B. PICTURES - If they asked for /images/something, send that picture from public/images --- */
  if(req.url && req.url.startsWith('/images/')){
    const safe = path.basename(req.url.split('/images/')[1].split('?')[0]);
    return sendFile(res, path.join(__dirname, 'public', 'images', safe), types[path.extname(safe).toLowerCase()] || 'application/octet-stream');
  }

  /* --- 5C. STYLE + CODE FILES - If they asked for styles.css / app.js / i18n.js / stripe-checkout.js, send that file --- */
  if(req.url && (req.url.startsWith('/styles.css') || req.url.startsWith('/app.js') || req.url.startsWith('/i18n.js') || req.url.startsWith('/stripe-checkout.js'))){
    const name = req.url.split('?')[0].slice(1);
    return sendFile(res, path.join(__dirname, 'public', name), types[path.extname(name)] || 'text/plain');
  }

  /* --- 5D. GOOGLE KEY - The page asks "do we have a Google key?" Send yes/no + the key for address autocomplete --- */
  if(req.url === '/api/config'){
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ googleApiKey: GOOGLE_API_KEY, hasGoogleKey: !!GOOGLE_API_KEY, build: 'PARCEL v20.9.4' }));
    return;
  }

  /* --- 5E. USPS TEST - Just for testing: ask USPS direct, show what it said --- */
  if(req.url && req.url.startsWith('/api/usps-test')){
    let q={}; try{ let u=new URL(req.url,'http://x'); u.searchParams.forEach((v,k)=>q[k]=v); }catch(e){}
    let incoming={ from_zip: q.from||'91401', to_zip: q.to||'76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let usps = await getUSPSRetail(incoming);
    res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({ incoming, usps, build:'PARCEL v20.9.4' })); return;
  }

  /* --- 5F. FEDEX TEST - Just for testing: ask FedEx direct, show what it said --- */
  if(req.url && req.url.startsWith('/api/fedex-test')){
    let q={}; try{ let u=new URL(req.url,'http://x'); u.searchParams.forEach((v,k)=>q[k]=v); }catch(e){}
    let incoming={ from_zip: q.from||'91401', to_zip: q.to||'76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let fedex = await getFedExRetail(incoming);
    res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({ incoming, fedex, build:'PARCEL v20.9.4' })); return;
  }

  /* --- 5G. STATUS CHECK - The page asks "what's turned on?" WARP? USPS? FedEx? --- */
  if(req.url === '/api/status'){
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ configured: !!(process.env.CARRIER_API_URL && process.env.CARRIER_API_KEY), hasWARP: !!(process.env.CARRIER_API_URL && process.env.CARRIER_API_KEY), hasUSPS: !!(process.env.USPS_CLIENT_ID && process.env.USPS_CLIENT_SECRET), hasFedEx: !!(process.env.FEDEX_CLIENT_ID && process.env.FEDEX_CLIENT_SECRET), build:'PARCEL v20.9.4' }));
    return;
  }

  /* --- 5H. GET RATES - This is the big one. The page sends ZIPs + weight + box, we send back all the prices. --- */
  if(req.url === '/api/rates' && req.method === 'POST'){
    let body='';
    req.on('data', c=> body+=c);
    req.on('end', async ()=>{
      try{
        let incoming={}; try{ incoming=JSON.parse(body||'{}'); }catch(e){}

        /* --- 5H-1. ASK ALL 3 AT THE SAME TIME - WARP (cheap) + USPS (retail) + FedEx (retail) --- */
        let [warp, usps, fedex] = await Promise.all([ getWARPQuote(incoming), getUSPSRetail(incoming), getFedExRetail(incoming) ]);
        let uspsList = usps.list || []; let fedexList = fedex.list || [];

        /* --- 5H-2. BUILD THE LIST - For each WARP option, find its real retail price to show next to it --- */
        let rates = (warp.options||[]).map(o=>{
          let carrier = o.carrier || o.carrierName || o.carrier_name || o.carrierCode || 'Parcel';
          let service = o.service || o.serviceName || o.service_name || o.serviceCode || o.name || o.title || 'Parcel';
          let price = extractWarpPrice(o);
          let eta = o.eta || o.deliveryDate || o.estimatedDelivery || '';
          let retail = 0;
          let cl = String(carrier).toLowerCase();
          if(cl.includes('usps')) retail = findUSPSRetailFor(service, uspsList);
          else if(cl.includes('fedex')) retail = findFedExRetailFor(service, fedexList);
          let isPickup = !!(o.isPickup || o.is_pickup || o.pickup || o.isPickupService || (o.pickupType && String(o.pickupType).toLowerCase()!=='dropoff' && String(o.pickupType).toLowerCase()!=='drop_off'));
          if(/pick\s?up/.test(String(o.service||o.serviceName||o.service_name||'').toLowerCase())) isPickup = true;
          if(/pick\s?up/.test(String(o.serviceType||o.service_code||'').toLowerCase())) isPickup = true;
          return { carrier, service, price, retail, eta, isPickup };
        });

        /* --- 5H-3. HIDE FEDEX PICKUP - Don't show FedEx pickup services, only drop-off --- */
        rates = rates.filter(r=>{
          let isFedEx = String(r.carrier||'').toLowerCase().includes('fedex');
          if(!isFedEx) return true;
          if(r.isPickup) return false;
          let svc = String(r.service||'').toLowerCase();
          if(/pick\s?up/.test(svc)) return false;
          return true;
        });

        /* --- 5H-4. REMOVE DUPLICATES - If the same carrier + service shows up twice, keep one. Keep the lowest price, highest retail. --- */
        {
          let byKey = new Map();
          for(let r of rates){
            let key = String(r.carrier||'').toLowerCase().replace(/[^a-z0-9]/g,'') + '|' + String(r.service||'').toLowerCase().replace(/[^a-z0-9]/g,'');
            if(!byKey.has(key)) byKey.set(key, r);
            else {
              let prev = byKey.get(key);
              if(Number(r.price) < Number(prev.price)) prev.price = r.price;
              if(Number(r.retail) > Number(prev.retail||0)) prev.retail = r.retail;
            }
          }
          rates = [...byKey.values()];
        }

        /* --- 5H-5. SEND THE PRICES BACK - Rates + what went wrong, if anything --- */
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ rates, warp_status: warp.status||null, warp_error: warp.error||null, usps_retail_count: uspsList.length, fedex_retail_count: fedexList.length, fedex_status: fedex.status||null, fedex_error: fedex.error||null, usps_error: usps.error||null }));
      }catch(e){
        res.writeHead(500, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ error:e.message, rates:[] }));
      }
    });
    return;
  }

  /* --- 5I. HOMEPAGE - If nothing above matched, just show the homepage --- */
  if(req.url === '/' || req.url.startsWith('/?')){
    return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
  }
  return sendFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
});

/* --- 6. TURN IT ON - Start listening so visitors can get in --- */
server.listen(PORT, ()=> console.log('67ship listening on '+PORT));
