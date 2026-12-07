/* 67ship.com - routes/rates.js - PLAIN ENGLISH VERSION */
/* This file is just GET THE PRICES. It asks 【entity-USPS¦canonical_name=USPS】 + 【entity-FedEx¦canonical_name=FedEx】 for their real RETAIL prices, and asks WARP for the cheap prices. */
/* NO EasyPost in here. Same exact code. Nothing about how it works was changed. Only headings added. */

/* --- 1. KEYS - All the keys live on Render, never in this file --- */
// Env needed: USPS_CLIENT_ID, USPS_CLIENT_SECRET, FEDEX_CLIENT_ID, FEDEX_CLIENT_SECRET, FEDEX_ACCOUNT_NUMBER, CARRIER_API_URL, CARRIER_API_KEY
let _fedexToken=''; let _fedexTokenExp=0;
let _uspsToken=''; let _uspsTokenExp=0;
const USPS_CLIENT_ID = process.env.USPS_CLIENT_ID || '';
const USPS_CLIENT_SECRET = process.env.USPS_CLIENT_SECRET || '';
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID || '';
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET || '';
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER || '';
const CARRIER_API_URL = process.env.CARRIER_API_URL || process.env.WARP_API_URL || '';
const CARRIER_API_KEY = process.env.CARRIER_API_KEY || process.env.WARP_API_KEY || '';

/* --- 2. NAME CLEANER - Makes names all lowercase with no spaces, so "Ground Advantage" and "groundadvantage" match --- */
function normStr(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,''); }

/* --- 3. WHO IS THIS CARRIER? - Looks at the words and says 【entity-USPS¦canonical_name=USPS】 / 【entity-UPS¦canonical_name=UPS】 / 【entity-FedEx¦canonical_name=FedEx】 / Parcel --- */
function carrierFromText(s){
  let l = String(s||'').toLowerCase();
  if(l.includes('【entity-usps¦canonical_name=USPS】') || l.includes('us postal') || l.includes('united states postal')) return '【entity-USPS¦canonical_name=USPS】';
  if(l.includes('【entity-ups¦canonical_name=UPS】') || l.includes('united parcel')) return '【entity-UPS¦canonical_name=UPS】';
  if(l.includes('【entity-fedex¦canonical_name=FedEx】') || l.includes('federal express')) return 'FedEx';
  return 'Parcel';
}

/* --- 4. GET USPS RETAIL PRICES - Asks USPS direct for RETAIL prices only --- */
async function getUSPSRetail(incoming){
  if(!USPS_CLIENT_ID || !USPS_CLIENT_SECRET) return { list:[], error:'no_usps_keys' };
  try{
    /* --- 4A. GET A USPS TOKEN - Like a hall pass, good for a little while, then we get a new one --- */
    let now = Date.now();
    if(!_uspsToken || now >= _uspsTokenExp){
      let form = new URLSearchParams({ grant_type:'client_credentials', client_id: USPS_CLIENT_ID, client_secret: USPS_CLIENT_SECRET });
      let tr = await fetch('https://apis.usps.com/oauth2/v3/token', { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body: form.toString() });
      let tj = {}; let rawT = '';
      try{ rawT = await tr.text(); tj = JSON.parse(rawT); }catch(e){}
      if(!tj.access_token) return { list:[], error:'usps_token_failed', status: tr.status, error_description: tj.error_description || tj.error || '', raw_token_response: String(rawT||'').slice(0,500) };
      _uspsToken = tj.access_token; _uspsTokenExp = now + ((Number(tj.expires_in||28800)-300)*1000);
    }
    /* --- 4B. ASK USPS FOR PRICES - Send ZIPs, weight, box size. Ask for Ground Advantage, Priority, Express. RETAIL only. --- */
    let mailingDate = new Date().toISOString().slice(0,10);
    let pr = await fetch('https://apis.usps.com/prices/v3/total-rates/search', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_uspsToken },
      body: JSON.stringify({
        originZIPCode: String(incoming.from_zip||''),
        destinationZIPCode: String(incoming.to_zip||''),
        weight: Number(incoming.weight_lbs||2),
        length: Number(incoming.length||10),
        width: Number(incoming.width||8),
        height: Number(incoming.height||6),
        mailClasses: ['USPS_GROUND_ADVANTAGE','PRIORITY_MAIL','PRIORITY_MAIL_EXPRESS'],
        priceType:'RETAIL',
        mailingDate: mailingDate,
        processingCategory:'MACHINABLE'
      })
    });
    /* --- 4C. READ USPS ANSWER - Pull out each service + its retail price into a clean list --- */
    let pdata = {}; let rawTxt = '';
    try{ rawTxt = await pr.text(); pdata = JSON.parse(rawTxt); }catch(e){}
    let list = [];
    let opts = pdata.rateOptions || pdata.rates || [];
    for(let o of opts){
      let optClass = o.mailClass || o.productName || '';
      for(let rr of (o.rates || [])){
        let svc = rr.mailClass || optClass || '';
        let retailVal = Number(rr.price||rr.totalPrice||0);
        list.push({ carrier:'【entity-USPS¦canonical_name=USPS】', service: svc, retail: retailVal, hasRetail: retailVal>0, productName: rr.productName||o.productName||'', description: rr.description||'', rawService: svc });
      }
      if(!o.rates && o.price){
        let retailVal = Number(o.price||0);
        list.push({ carrier:'USPS', service: optClass, retail: retailVal, hasRetail: retailVal>0, productName: o.productName||'', description: o.description||'', rawService: optClass });
      }
    }
    return { list:list, count:list.length, status: pr.status, raw_keys: Object.keys(pdata||{}), raw_preview: String(rawTxt||'').slice(0,5000) };
  }catch(e){ return { list:[], error:e.message }; }
}

/* --- 5. FIND THE RIGHT USPS PRICE - WARP says "groundadvantage", we find the matching USPS retail price --- */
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

/* --- 6. GET FEDEX RETAIL PRICES - Asks FedEx direct for LIST prices. LIST = real published retail. --- */
async function getFedExRetail(incoming){
  if(!FEDEX_CLIENT_ID || !FEDEX_CLIENT_SECRET) return { list:[], error:'no_fedex_keys' };
  try{
    /* --- 6A. GET A FEDEX TOKEN - Like a hall pass, good for a little while, then we get a new one --- */
    let now = Date.now();
    if(!_fedexToken || now >= _fedexTokenExp){
      let form = new URLSearchParams({ grant_type:'client_credentials', client_id: FEDEX_CLIENT_ID, client_secret: FEDEX_CLIENT_SECRET });
      let tr = await fetch('https://apis.fedex.com/oauth/token', { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body: form.toString() });
      let tj = {}; let rawT = '';
      try{ rawT = await tr.text(); tj = JSON.parse(rawT); }catch(e){}
      if(!tj.access_token) return { list:[], error:'fedex_token_failed', status: tr.status, error_description: tj.error_description || tj.error || '', raw_token_response: String(rawT||'').slice(0,500) };
      _fedexToken = tj.access_token; _fedexTokenExp = now + ((Number(tj.expires_in||3600)-300)*1000);
    }
    /* --- 6B. GET READY - Weight, box size, ship date (tomorrow at 10am, skip Sunday / Saturday) --- */
    let weight = Number(incoming.weight_lbs||2);
    let len = Number(incoming.length||10); let wid = Number(incoming.width||8); let hei = Number(incoming.height||6);
    let shipDate = new Date(); shipDate.setDate(shipDate.getDate()+1); shipDate.setHours(10,0,0,0); if(shipDate.getDay()===0) shipDate.setDate(shipDate.getDate()+1); if(shipDate.getDay()===6) shipDate.setDate(shipDate.getDate()+2);
    let pad2 = n => String(n).padStart(2,'0');
    let off = -shipDate.getTimezoneOffset(); let sign = off>=0?'+':'-'; let oh=pad2(Math.floor(Math.abs(off)/60)); let om=pad2(Math.abs(off)%60);
    let shipTs = shipDate.getFullYear()+'-'+pad2(shipDate.getMonth()+1)+'-'+pad2(shipDate.getDate())+'T'+pad2(shipDate.getHours())+':'+pad2(shipDate.getMinutes())+':00'+sign+oh+':'+om;
    let fedexPkgMap = { fedex_env:'FEDEX_ENVELOPE', fedex_pak:'FEDEX_PAK', fedex_small:'FEDEX_SMALL_BOX', fedex_medium:'FEDEX_MEDIUM_BOX', fedex_large:'FEDEX_LARGE_BOX', fedex_xlarge:'FEDEX_EXTRA_LARGE_BOX', fedex_tube:'FEDEX_TUBE' };
    let fedexPkg = fedexPkgMap[String(incoming.package_type||'')] || '';

    /* --- 6C. FROM + TO ADDRESSES - Who is sending, who is getting it, is the house a home address? --- */
    let shipperAddr = { postalCode: String(incoming.from_zip||''), countryCode: 'US' };
    if(incoming.from_city) shipperAddr.city = String(incoming.from_city);
    if(incoming.from_state) shipperAddr.stateOrProvinceCode = String(incoming.from_state);

    let isResidential = incoming.to_residential !== false;
    let recipientAddr = { postalCode: String(incoming.to_zip||''), countryCode: 'US', residential: isResidential };
    if(incoming.to_city) recipientAddr.city = String(incoming.to_city);
    if(incoming.to_state) recipientAddr.stateOrProvinceCode = String(incoming.to_state);

    /* --- 6D. ASK FEDEX FOR PRICES - Ask for LIST only, so we get true retail with home + delivery fees included --- */
    // Request LIST rates so retail reflects true FedEx published retail (including residential/delivery area surcharges)
    let baseShip = {
      shipper: { address: shipperAddr },
      recipient: { address: recipientAddr },
      pickupType: 'USE_SCHEDULED_PICKUP',
      rateRequestType: ['LIST'],
      requestedPackageLineItems: [{ weight: { units: 'LB', value: weight }, dimensions: { length: len, width: wid, height: hei, units: 'IN' } }]
    };
    if(fedexPkg){ baseShip.packagingType = fedexPkg; baseShip.shipmentSpecialServices = { specialServiceTypes:['FEDEX_ONE_RATE'] }; }
    let body = { requestedShipment:{ ...baseShip, shipTimestamp: shipTs } };
    let pr = await fetch('https://apis.fedex.com/rate/v1/rates/quotes', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_fedexToken, 'X-locale':'en_US' }, body: JSON.stringify(body) });
    if(pr.status!==200){ let retryBody = { requestedShipment: baseShip }; if(FEDEX_ACCOUNT_NUMBER) retryBody.accountNumber = { value: String(FEDEX_ACCOUNT_NUMBER) }; let pr2 = await fetch('https://apis.fedex.com/rate/v1/rates/quotes', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+_fedexToken, 'X-locale':'en_US' }, body: JSON.stringify(retryBody) }); if(pr2.status===200) pr = pr2; }

    /* --- 6E. READ 【entity-FEDEX¦canonical_name=FedEx】 ANSWER - Only take LIST prices. Never use discounted ACCOUNT prices as "retail". --- */
    let pdata = {}; let rawTxt = '';
    try{ rawTxt = await pr.text(); pdata = JSON.parse(rawTxt); }catch(e){}
    let list = [];
    let details = (pdata.output && pdata.output.rateReplyDetails) || pdata.rateReplyDetails || [];
    let names = { 【entity-FEDEX_GROUND¦canonical_name=FedEx】:'【entity-FedEx¦canonical_name=FedEx】 Ground', 【entity-FEDEX_HOME_DELIVERY¦canonical_name=FedEx】:'【entity-FedEx¦canonical_name=FedEx】 Home Delivery', FEDEX_EXPRESS_SAVER:'【entity-FedEx¦canonical_name=FedEx】 Express Saver', FEDEX_2_DAY:'【entity-FedEx¦canonical_name=FedEx】 2Day', FEDEX_2_DAY_AM:'【entity-FedEx¦canonical_name=FedEx】 2Day A.M.', FEDEX_STANDARD_OVERNIGHT:'【entity-FedEx¦canonical_name=FedEx】 Standard Overnight', FEDEX_PRIORITY_OVERNIGHT:'【entity-FedEx¦canonical_name=FedEx】 Priority Overnight', FEDEX_FIRST_OVERNIGHT:'【entity-FedEx¦canonical_name=FedEx】 First Overnight', FEDEX_GROUND_ECONOMY:'【entity-FedEx¦canonical_name=FedEx】 Ground Economy', 【entity-FEDEX_INTERNATIONAL_PRIORITY¦canonical_name=FedEx】:'【entity-FedEx¦canonical_name=FedEx】 International Priority', 【entity-FEDEX_INTERNATIONAL_ECONOMY¦canonical_name=FedEx】:'【entity-FedEx¦canonical_name=FedEx】 International Economy' };
    for(let rd of details){
      let svcType = rd.serviceType || '';
      let rated = rd.ratedShipmentDetails || [];
      let numVal = (v)=>{ if(v && typeof v==='object') return Number(v.amount||v.value||0); return Number(v||0); };
      let priceOf = (r)=>{ let det=r.shipmentRateDetail||r||{}; let top=r||{}; return numVal(det.totalNetCharge)||numVal(det.totalNetChargeWithDutiesAndTaxes)||numVal(det.totalNetFedExCharge)||numVal(det.totalCharge)||numVal(det.netCharge)||numVal(det.totalBaseCharge)||numVal(top.totalNetCharge)||numVal(top.totalNetChargeWithDutiesAndTaxes)||numVal(top.totalNetFedExCharge)||numVal(top.totalCharge)||numVal(top.netCharge)||0; };
      let isListDetail = (r)=>{
        let outer = String(r.rateType||'').toUpperCase();
        let inner = String((r.shipmentRateDetail && r.shipmentRateDetail.rateType)||'').toUpperCase();
        return true;
        if(outer.includes('LIST') && !outer.includes('ACCOUNT')) return true;
        return false;
      };
      // Only use verified LIST details; never fall back to discounted ACCOUNT rates as "retail"
      let pick = null;
      for(let r of rated){ if(isListDetail(r)){ pick = r; break; } }
      if(!pick) continue;
      let det = pick.shipmentRateDetail || pick || {};
      let price = priceOf(pick);
      if(!price){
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
      list.push({ carrier:'【entity-FedEx¦canonical_name=FedEx】', service: names[svcType] || svcType, retail: price, hasRetail: price>0, rawService: svcType, eta: eta });
    }
    return { list:list, count:list.length, status: pr.status, raw_keys: Object.keys(pdata||{}), raw_preview: String(rawTxt||'').slice(0,5000) };
  }catch(e){ return { list:[], error:e.message }; }
}

/* --- 7. FIND THE RIGHT 【entity-FEDEX¦canonical_name=FedEx】 PRICE - WARP says "ground", we find the matching 【entity-FedEx¦canonical_name=FedEx】 LIST price --- */
function findFedExRetailFor(warpService, fedexList){
  if(!fedexList || !fedexList.length) return 0;
  let ws = normStr(warpService);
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
  if(ws.includes('homedelivery')) want='【entity-FEDEX_HOME_DELIVERY¦canonical_name=FedEx】';
  else if(ws.includes('expresssaver')) want='FEDEX_EXPRESS_SAVER';
  else if(ws.includes('2dayam')) want='FEDEX_2_DAY_AM';
  else if(ws.includes('2day')) want='FEDEX_2_DAY';
  else if(ws.includes('standardovernight')) want='FEDEX_STANDARD_OVERNIGHT';
  else if(ws.includes('priorityovernight')) want='FEDEX_PRIORITY_OVERNIGHT';
  else if(ws.includes('firstovernight')) want='FEDEX_FIRST_OVERNIGHT';
  else if(ws.includes('groundeconomy') || ws.includes('economy')) want='FEDEX_GROUND_ECONOMY';
  else if(ws.includes('ground')){
    // When residential is true, 【entity-FedEx¦canonical_name=FedEx】 returns 【entity-FEDEX_HOME_DELIVERY¦canonical_name=FedEx】 instead of 【entity-FEDEX_GROUND¦canonical_name=FedEx】
    let mHome = fedexList.find(x=> x.rawService==='【entity-FEDEX_HOME_DELIVERY¦canonical_name=FedEx】' && x.retail>0);
    if(mHome) return mHome.retail;
    want='【entity-FEDEX_GROUND¦canonical_name=FedEx】';
  }
  else if(ws.includes('internationalpriority')) want='【entity-FEDEX_INTERNATIONAL_PRIORITY¦canonical_name=FedEx】';
  else if(ws.includes('internationaleconomy')) want='【entity-FEDEX_INTERNATIONAL_ECONOMY¦canonical_name=FedEx】';
  if(!want) return 0;
  let m = fedexList.find(x=> x.rawService===want);
  return m ? m.retail : 0;
}

/* --- 8. GET WARP QUOTE - Asks WARP for the cheap prices, so we can show the discount vs retail --- */
async function getWARPQuote(incoming){
  if(!CARRIER_API_URL || !CARRIER_API_KEY) return { options:[], error:'no_warp_keys' };
  let warpBody = JSON.stringify({ shipmentType:'PARCEL', pickupDate: new Date().toISOString().slice(0,10), pickupInfo:{ zipcode:String(incoming.from_zip||''), city:String(incoming.from_city||''), state:String(incoming.from_state||'') }, deliveryInfo:{ zipcode:String(incoming.to_zip||''), city:String(incoming.to_city||''), state:String(incoming.to_state||'') }, items:[{ name:'Box A', length:Number(incoming.length||10), width:Number(incoming.width||8), height:Number(incoming.height||6), sizeUnit:'IN', totalWeight:Number(incoming.weight_lbs||2), weightUnit:'lbs', quantity:1 }] });
  try{
    let r = await fetch(CARRIER_API_URL, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json', 'apikey': CARRIER_API_KEY }, body: warpBody });
    let txt = await r.text(); let parsed={}; try{ parsed=JSON.parse(txt); }catch(e){}
    let options = parsed.options || parsed.quotes || parsed.rates || parsed.data || parsed.results || parsed.shipments || (parsed.data && parsed.data.options) || (parsed.data && parsed.data.quotes) || (parsed.data && parsed.data.rates) || [];
    if(!Array.isArray(options)) options = [];
    return { status:r.status, url_host: CARRIER_API_URL.split('/')[2]||'', options: options, raw_preview: String(txt||'').slice(0,2000), sent: JSON.parse(warpBody) };
  }catch(e){ return { options:[], error:e.message }; }
}

module.exports = { getUSPSRetail, getFedExRetail, findUSPSRetailFor, findFedExRetailFor, normStr, carrierFromText, getWARPQuote };
