// routes/rates.js - USPS + FedEx RETAIL direct only - NO EasyPost
// Env needed: USPS_CLIENT_ID, USPS_CLIENT_SECRET, FEDEX_CLIENT_ID, FEDEX_CLIENT_SECRET, FEDEX_ACCOUNT_NUMBER, CARRIER_API_URL, CARRIER_API_KEY
let _fedexToken=''; let _fedexTokenExp=0;
let _uspsToken=''; let _uspsTokenExp=0;
const USPS_CLIENT_ID = process.env.USPS_CLIENT_ID || '';
const USPS_CLIENT_SECRET = process.env.USPS_CLIENT_SECRET || '';
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID || '';
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET || '';
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER || '';

function normStr(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,''); }
function carrierFromText(s){
  let l = String(s||'').toLowerCase();
  if(l.includes('usps') || l.includes('us postal') || l.includes('united states postal')) return 'USPS';
  if(l.includes('ups') || l.includes('united parcel')) return 'UPS';
  if(l.includes('fedex') || l.includes('federal express')) return 'FedEx';
  return 'Parcel';
}
async function getUSPSRetail(incoming){
  if(!USPS_CLIENT_ID || !USPS_CLIENT_SECRET) return { list:[], error:'no_usps_keys' };
  try{
    let now = Date.now();
    if(!_uspsToken || now >= _uspsTokenExp){
      let form = new URLSearchParams({ grant_type:'client_credentials', client_id: USPS_CLIENT_ID, client_secret: USPS_CLIENT_SECRET });
      let tr = await fetch('https://apis.usps.com/oauth2/v3/token', { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body: form.toString() });
      let tj = {}; let rawT = '';
      try{ rawT = await tr.text(); tj = JSON.parse(rawT); }catch(e){}
      if(!tj.access_token) return { list:[], error:'usps_token_failed', status: tr.status, error_description: tj.error_description || tj.error || '', raw_token_response: String(rawT||'').slice(0,500) };
      _uspsToken = tj.access_token; _uspsTokenExp = now + ((Number(tj.expires_in||28800)-300)*1000);
    }
    let mailingDate = new Date().toISOString().slice(0,10);
    let pr = await fetch('https://apis.usps.com/prices/v3/total-rates/search', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_uspsToken }, body: JSON.stringify({ originZIPCode: String(incoming.from_zip||''), destinationZIPCode: String(incoming.to_zip||''), weight: Number(incoming.weight_lbs||2), length: Number(incoming.length||10), width: Number(incoming.width||8), height: Number(incoming.height||6), mailClasses: ['USPS_GROUND_ADVANTAGE','PRIORITY_MAIL','PRIORITY_MAIL_EXPRESS'], priceType:'RETAIL', mailingDate: mailingDate, processingCategory:'MACHINABLE' }) });
    let pdata = {}; let rawTxt = '';
    try{ rawTxt = await pr.text(); pdata = JSON.parse(rawTxt); }catch(e){}
    let list = [];
    let opts = pdata.rateOptions || pdata.rates || [];
    for(let o of opts){
      let optClass = o.mailClass || o.productName || '';
      for(let rr of (o.rates || [])){
        let svc = rr.mailClass || optClass || '';
        list.push({ carrier:'USPS', service: svc, retail: Number(rr.price||rr.totalPrice||0), hasRetail: Number(rr.price||rr.totalPrice||0)>0, productName: rr.productName||o.productName||'', description: rr.description||'', rawService: svc });
      }
      if(!o.rates && o.price){ list.push({ carrier:'USPS', service: optClass, retail: Number(o.price||0), hasRetail: Number(o.price||0)>0, productName: o.productName||'', description: o.description||'', rawService: optClass }); }
    }
    let sample = '';
    try{ let first = details[0]; sample = JSON.stringify((first && first.ratedShipmentDetails && first.ratedShipmentDetails[0]) || first || {}).slice(0,2000); }catch(e){}
    return { list:list, count:list.length, status: pr.status, raw_keys: Object.keys(pdata||{}), raw_preview: String(rawTxt||'').slice(0,500), sample_first_rated: sample };
  }catch(e){ return { list:[], error:e.message }; }
}
function findUSPSRetailFor(warpService, uspsList){
  if(!uspsList || !uspsList.length) return 0;
  let ws = normStr(warpService); let want = '';
  if(ws.includes('groundadvantage')) want='USPS_GROUND_ADVANTAGE';
  else if(ws.includes('priorityexpress') || ws.includes('express')) want='PRIORITY_MAIL_EXPRESS';
  else if(ws.includes('priority')) want='PRIORITY_MAIL';
  else if(ws.includes('ground')) want='USPS_GROUND_ADVANTAGE';
  else if(ws.includes('parcelselect')) want='PARCEL_SELECT';
  if(!want) return 0;
  let m = uspsList.find(x=> normStr(x.service)===normStr(want));
  return m ? m.retail : 0;
}

async function getFedExRetail(incoming){
  if(!FEDEX_CLIENT_ID || !FEDEX_CLIENT_SECRET) return { list:[], error:'no_fedex_keys' };
  try{
    let now = Date.now();
    if(!_fedexToken || now >= _fedexTokenExp){
      let form = new URLSearchParams({ grant_type:'client_credentials', client_id: FEDEX_CLIENT_ID, client_secret: FEDEX_CLIENT_SECRET });
      let tr = await fetch('https://apis.fedex.com/oauth/token', { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body: form.toString() });
      let tj = {}; let rawT = '';
      try{ rawT = await tr.text(); tj = JSON.parse(rawT); }catch(e){}
      if(!tj.access_token) return { list:[], error:'fedex_token_failed', status: tr.status, error_description: tj.error_description || tj.error || '', raw_token_response: String(rawT||'').slice(0,500) };
      _fedexToken = tj.access_token; _fedexTokenExp = now + ((Number(tj.expires_in||3600)-300)*1000);
    }
    let weight = Number(incoming.weight_lbs||2);
    let len = Number(incoming.length||10); let wid = Number(incoming.width||8); let hei = Number(incoming.height||6);
    // v20.9.3 - v20.9.2 broke FedEx: DROPOFF + pickupDetail was rejected, so no retail at all. Revert to working USE_SCHEDULED_PICKUP.
    // Try with tomorrow 10am shipTimestamp first (so Priority Overnight cutoff doesn't kill it), fallback to no timestamp if FedEx rejects it.
    let shipDate = new Date(); shipDate.setDate(shipDate.getDate()+1); shipDate.setHours(10,0,0,0); if(shipDate.getDay()===0) shipDate.setDate(shipDate.getDate()+1); if(shipDate.getDay()===6) shipDate.setDate(shipDate.getDate()+2);
    let pad2 = n => String(n).padStart(2,'0');
    let off = -shipDate.getTimezoneOffset(); let sign = off>=0?'+':'-'; let oh=pad2(Math.floor(Math.abs(off)/60)); let om=pad2(Math.abs(off)%60);
    let shipTs = shipDate.getFullYear()+'-'+pad2(shipDate.getMonth()+1)+'-'+pad2(shipDate.getDate())+'T'+pad2(shipDate.getHours())+':'+pad2(shipDate.getMinutes())+':00'+sign+oh+':'+om;
    // FIX: If user picked a FedEx box (FedEx Large Box, etc.), tell FedEx the packaging + One Rate flag.
    // Old code never sent packagingType, so FedEx always returned weight-based rates even for One Rate boxes.
    let fedexPkgMap = { fedex_env:'FEDEX_ENVELOPE', fedex_pak:'FEDEX_PAK', fedex_small:'FEDEX_SMALL_BOX', fedex_medium:'FEDEX_MEDIUM_BOX', fedex_large:'FEDEX_LARGE_BOX', fedex_xlarge:'FEDEX_EXTRA_LARGE_BOX', fedex_tube:'FEDEX_TUBE' };
    let fedexPkg = fedexPkgMap[String(incoming.package_type||'')] || '';
    let baseShip = { shipper:{ address:{ postalCode:String(incoming.from_zip||''), countryCode:'US' } }, recipient:{ address:{ postalCode:String(incoming.to_zip||''), countryCode:'US' } }, pickupType:'USE_SCHEDULED_PICKUP', rateRequestType:['LIST','ACCOUNT'], requestedPackageLineItems:[{ weight:{ units:'LB', value: weight }, dimensions:{ length: len, width: wid, height: hei, units:'IN' } }] };
    if(fedexPkg){ baseShip.packagingType = fedexPkg; baseShip.shipmentSpecialServices = { specialServiceTypes:['FEDEX_ONE_RATE'] }; }
    let body = { requestedShipment:{ ...baseShip, shipTimestamp: shipTs } };
    if(FEDEX_ACCOUNT_NUMBER) body.accountNumber = { value: String(FEDEX_ACCOUNT_NUMBER) };
    let pr = await fetch('https://apis.fedex.com/rate/v1/rates/quotes', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_fedexToken, 'X-locale':'en_US' }, body: JSON.stringify(body) });
    // Fallback: if FedEx rejects the shipTimestamp, retry without it - never return zero retail because of timestamp format
    if(pr.status!==200){ let retryBody = { requestedShipment: baseShip }; if(FEDEX_ACCOUNT_NUMBER) retryBody.accountNumber = { value: String(FEDEX_ACCOUNT_NUMBER) }; let pr2 = await fetch('https://apis.fedex.com/rate/v1/rates/quotes', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_fedexToken, 'X-locale':'en_US' }, body: JSON.stringify(retryBody) }); if(pr2.status===200) pr = pr2; }
    let pdata = {}; let rawTxt = '';
    try{ rawTxt = await pr.text(); pdata = JSON.parse(rawTxt); }catch(e){}
    let list = [];
    let details = (pdata.output && pdata.output.rateReplyDetails) || pdata.rateReplyDetails || [];
    let names = { FEDEX_GROUND:'FedEx Ground', FEDEX_HOME_DELIVERY:'FedEx Home Delivery', FEDEX_EXPRESS_SAVER:'FedEx Express Saver', FEDEX_2_DAY:'FedEx 2Day', FEDEX_2_DAY_AM:'FedEx 2Day A.M.', FEDEX_STANDARD_OVERNIGHT:'FedEx Standard Overnight', FEDEX_PRIORITY_OVERNIGHT:'FedEx Priority Overnight', FEDEX_FIRST_OVERNIGHT:'FedEx First Overnight', FEDEX_GROUND_ECONOMY:'FedEx Ground Economy', FEDEX_INTERNATIONAL_PRIORITY:'FedEx International Priority', FEDEX_INTERNATIONAL_ECONOMY:'FedEx International Economy' };
    for(let rd of details){
      let svcType = rd.serviceType || '';
      let rated = rd.ratedShipmentDetails || [];
      // v20.9.4 - old code picked first LIST detail even if its charge was $0, so retail became $0. Pick first LIST with price>0, else first ANY with price>0.
      let priceOf = (r)=>{ let det=r.shipmentRateDetail||r||{}; return Number(det.totalNetCharge||det.totalNetChargeWithDutiesAndTaxes||det.totalNetFedExCharge||det.totalCharge||det.netCharge||det.totalBaseCharge||0); };
      let pick = null;
      // FIX: FedEx returns BOTH ACCOUNT and LIST details when you ask for LIST.
      // Old code picked the first detail whose shipmentRateDetail.rateType contained LIST,
      // even if the outer rateType was ACCOUNT - so it could pull the discounted account rate ($56.44) as 'retail'.
      // Now: require BOTH outer and inner rateType to be LIST, and reject any ACCOUNT.
      let isListDetail = (r)=>{
        let outer = String(r.rateType||'').toUpperCase();
        let inner = String((r.shipmentRateDetail && r.shipmentRateDetail.rateType)||'').toUpperCase();
        let combined = outer + ' ' + inner;
        if(combined.includes('ACCOUNT')) return false;
        return combined.includes('LIST');
      };
      for(let r of rated){ if(isListDetail(r) && priceOf(r)>0){ pick = r; break; } }
      // Fallback: if FedEx only returned one detail with no rateType labels, use it only if it is the ONLY detail
      if(!pick && rated.length===1 && priceOf(rated[0])>0){ pick = rated[0]; }
      if(!pick) for(let r of rated){ if(priceOf(r)>0){ pick = r; break; } }
      if(!pick) pick = rated[0] || null;
      if(!pick) continue;
      let det = pick.shipmentRateDetail || pick || {};
      // FedEx nests the charge in different fields by service - search all of them
      let price = Number(det.totalNetCharge || det.totalNetChargeWithDutiesAndTaxes || det.totalNetFedExCharge || det.totalCharge || det.netCharge || 0);
      if(!price){
        // recursive fallback: find any totalNet* key inside this rated detail
        let stack = [pick];
        let seen = new Set();
        while(stack.length && !price){
          let cur = stack.pop();
          if(!cur || typeof cur !== 'object' || seen.has(cur)) continue;
          seen.add(cur);
          for(let k of Object.keys(cur)){
            let lk = k.toLowerCase();
            if((lk.includes('totalnetcharge') || lk.includes('totalnetfedexcharge') || lk==='totalcharge' || lk==='netcharge' || lk.includes('totalbasecharge') || lk.includes('totalnetchargewith')) && Number(cur[k])>0){ price = Number(cur[k]); break; }
            if(cur[k] && typeof cur[k]==='object') stack.push(cur[k]);
          }
        }
      }
      let eta = '';
      if(rd.commitDetails && rd.commitDetails[0] && rd.commitDetails[0].commitTimestamp) eta = 'Arrives ' + String(rd.commitDetails[0].commitTimestamp).slice(0,10);
      else if(rd.deliveryTimestamp) eta = 'Arrives ' + String(rd.deliveryTimestamp).slice(0,10);
      list.push({ carrier:'FedEx', service: names[svcType] || svcType, retail: price, hasRetail: price>0, rawService: svcType, eta: eta });
    }
    let sample = '';
    try{ let first = details[0]; sample = JSON.stringify((first && first.ratedShipmentDetails && first.ratedShipmentDetails[0]) || first || {}).slice(0,2000); }catch(e){}
    return { list:list, count:list.length, status: pr.status, raw_keys: Object.keys(pdata||{}), raw_preview: String(rawTxt||'').slice(0,500), sample_first_rated: sample };
  }catch(e){ return { list:[], error:e.message }; }
}
function findFedExRetailFor(warpService, fedexList){
  if(!fedexList || !fedexList.length) return 0;
  let ws = normStr(warpService);
  // FIX: One Rate must use the ACTUAL service's LIST retail, not a fallback.
  // Old code returned Express Saver / 2Day retail for EVERY One Rate box,
  // so 2Day AM One Rate, Priority Overnight One Rate, etc. all showed the same $56.44.
  // Now: parse the real service first, then fall back only if that service is missing.
  if(ws.includes('onerate')){
    let wantOne = '';
    if(ws.includes('2dayam')) wantOne='FEDEX_2_DAY_AM';
    else if(ws.includes('2day')) wantOne='FEDEX_2_DAY';
    else if(ws.includes('expresssaver')) wantOne='FEDEX_EXPRESS_SAVER';
    else if(ws.includes('priorityovernight')) wantOne='FEDEX_PRIORITY_OVERNIGHT';
    else if(ws.includes('standardovernight')) wantOne='FEDEX_STANDARD_OVERNIGHT';
    else if(ws.includes('firstovernight')) wantOne='FEDEX_FIRST_OVERNIGHT';
    if(wantOne){ let m1 = fedexList.find(x=> x.rawService===wantOne); if(m1 && m1.retail>0) return m1.retail; }
    let m2 = fedexList.find(x=> x.rawService==='FEDEX_EXPRESS_SAVER' || x.rawService==='FEDEX_2_DAY'); if(m2 && m2.retail>0) return m2.retail; return 0;
  }
  let want = '';
  if(ws.includes('homedelivery')) want='FEDEX_HOME_DELIVERY';
  else if(ws.includes('expresssaver')) want='FEDEX_EXPRESS_SAVER';
  else if(ws.includes('2dayam')) want='FEDEX_2_DAY_AM';
  else if(ws.includes('2day')) want='FEDEX_2_DAY';
  else if(ws.includes('standardovernight')) want='FEDEX_STANDARD_OVERNIGHT';
  else if(ws.includes('priorityovernight')) want='FEDEX_PRIORITY_OVERNIGHT';
  else if(ws.includes('firstovernight')) want='FEDEX_FIRST_OVERNIGHT';
  else if(ws.includes('groundeconomy') || ws.includes('economy')) want='FEDEX_GROUND_ECONOMY';
  else if(ws.includes('ground')) want='FEDEX_GROUND';
  else if(ws.includes('internationalpriority')) want='FEDEX_INTERNATIONAL_PRIORITY';
  else if(ws.includes('internationaleconomy')) want='FEDEX_INTERNATIONAL_ECONOMY';
  if(!want) return 0;
  let m = fedexList.find(x=> x.rawService===want);
  return m ? m.retail : 0;
}
async function getWARPQuote(incoming){
  if(!CARRIER_API_URL || !CARRIER_API_KEY) return { options:[], error:'no_warp_keys' };
  let warpBody = JSON.stringify({ shipmentType:'PARCEL', pickupDate: new Date().toISOString().slice(0,10), pickupInfo:{ zipcode:String(incoming.from_zip||''), city:String(incoming.from_city||''), state:String(incoming.from_state||'') }, deliveryInfo:{ zipcode:String(incoming.to_zip||''), city:String(incoming.to_city||''), state:String(incoming.to_state||'') }, items:[{ name:'Box A', length:Number(incoming.length||10), width:Number(incoming.width||8), height:Number(incoming.height||6), sizeUnit:'IN', totalWeight:Number(incoming.weight_lbs||2), weightUnit:'lbs', quantity:1 }] });
  try{
    let r = await fetch(CARRIER_API_URL, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json', 'apikey': CARRIER_API_KEY }, body: warpBody });
    let txt = await r.text(); let parsed={}; try{ parsed=JSON.parse(txt); }catch(e){}
    let options = parsed.options || parsed.quotes || [];
    return { status:r.status, url_host: CARRIER_API_URL.split('/')[2]||'', options: options, raw_preview: String(txt||'').slice(0,2000), sent: JSON.parse(warpBody) };
  }catch(e){ return { options:[], error:e.message }; }
}


// --- SPLIT FIX: $2.37 / $0 bug ---
// WARP sometimes sends price as {amount} not rate. Old code only read o.rate, so cost became 0,
// then customer price became floor (0+2.30)/0.971 = $2.37 for EVERY service, owner became $0.
// This helper reads ALL forms and drops $0-cost options - never show fake $2.37 / $0.
function warpCostOf(o){
  if(!o) return 0;
  let v = (o.rate !== undefined && o.rate !== null) ? o.rate : (o.price !== undefined && o.price !== null ? (typeof o.price === 'object' ? (o.price.amount ?? o.price.total ?? o.price.value ?? 0) : o.price) : (o.total ?? o.amount ?? 0));
  let n = Number(v || 0);
  return (isFinite(n) && n > 0) ? n : 0;
}
function warpServiceOf(o){ return o.serviceLevel || o.name || o.service || 'Parcel'; }
function warpEtaOf(o){ return o.estimatedDeliveryDate ? 'Arrives ' + String(o.estimatedDeliveryDate).slice(0,10) : (o.eta || o.deliveryDays || o.transit || ''); }
async function handleRates(req, res, pathname){
  if(pathname !== '/api/rates') return false;
  if(req.method !== 'POST'){ res.writeHead(405, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'POST only'})); return true; }
  let body=''; req.on('data', c=>body+=c); req.on('end', async ()=>{
    try{
      const d = JSON.parse(body||'{}');
      const incoming = { from_zip: String(d.from_zip||d.fromZip||''), to_zip: String(d.to_zip||d.toZip||''), from_city: String(d.from_city||d.fromCity||''), from_state: String(d.from_state||d.fromState||''), to_city: String(d.to_city||d.toCity||''), to_state: String(d.to_state||d.toState||''), weight_lbs: Number(d.weight_lbs||d.weight||2), length: Number(d.length||10), width: Number(d.width||8), height: Number(d.height||6), package_type: String(d.package_type||d.packageType||'') };
      // Retail lists (direct USPS + FedEx, for Member/Guest % off math in app.js)
      let uspsList = [], fedexList = [];
      try{ let u = await getUSPSRetail(incoming); uspsList = u.list || []; }catch(e){}
      try{ let f = await getFedExRetail(incoming); fedexList = f.list || []; }catch(e){}
      let w = await getWARPQuote(incoming);
      let options = w.options || [];
      let rates = [];
      for(let o of options){
        let cost = warpCostOf(o);
        if(cost <= 0) continue; // DROP $0 - never turn it into $2.37 / $0
        let svc = warpServiceOf(o);
        let carrier = carrierFromText(svc);
        let retail = 0;
        if(carrier === 'USPS') retail = findUSPSRetailFor(svc, uspsList);
        else if(carrier === 'FedEx') retail = findFedExRetailFor(svc, fedexList);
        rates.push({ id: o.id || o.quoteId || '', carrier: carrier, service: svc, price: cost, retail: retail, eta: warpEtaOf(o), has_true_retail: retail > 0 });
      }
      res.writeHead(200, {'Content-Type':'application/json'});
      if(rates.length){ res.end(JSON.stringify({ rates: rates, warp_status: w.status || 200 })); }
      else { res.end(JSON.stringify({ rates: [], warp_status: w.status || 200, error: 'no_live_rates', warp_raw_preview: (w.raw_preview||'').slice(0,500), hint: 'WARP returned no priced options - no fake $2.37 shown' })); }
    }catch(e){ res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({ error: String(e.message||e) })); }
  });
  return true;
}

module.exports = { getUSPSRetail, getFedExRetail, findUSPSRetailFor, findFedExRetailFor, normStr, carrierFromText, getWARPQuote, warpCostOf, handleRates };
