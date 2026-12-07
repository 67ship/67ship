/* 67ship.com - routes/labels.js - PLAIN ENGLISH VERSION */
/* This file is just BUY THE LABEL. After Stripe says PAID, this file asks WARP to make the real label + tracking. */
/* Same exact code. Nothing about how it works was changed. Only headings added. */

/* --- 1. KEYS - Where WARP lives + your WARP key. Both live on Render, never in this file. --- */
// Env: CARRIER_API_URL (full freight-quote URL), CARRIER_API_KEY, STRIPE_SECRET_KEY
const CARRIER_API_URL = process.env.CARRIER_API_URL || process.env.WARP_API_URL || process.env.WARP_URL || '';
const CARRIER_API_KEY = process.env.CARRIER_API_KEY || process.env.WARP_API_KEY || process.env.WARP_KEY || '';

/* --- 2. BOOK ADDRESS - Takes your quote address and turns it into a book address. Quote -> Book. --- */
function bookUrl(){
  if(!CARRIER_API_URL) return '';
  if(CARRIER_API_URL.includes('/freights/freight-quote')) return CARRIER_API_URL.replace('/freights/freight-quote', '/freights/book');
  if(CARRIER_API_URL.includes('/freights/quote')) return CARRIER_API_URL.replace('/freights/quote', '/freights/book');
  // Fallback: base + /freights/book
  try{
    let u = new URL(CARRIER_API_URL);
    return u.origin + '/api/v1/freights/book';
  }catch(e){ return ''; }
}

/* --- 3. BUY THE LABEL - Sends the picked rate + pickup + delivery + box to WARP, gets back tracking --- */
async function buyWARPLabel(input){
  /* --- 3A. CHECKS FIRST - No keys? No book address? No quote picked? Stop. --- */
  if(!CARRIER_API_URL || !CARRIER_API_KEY) return { ok:false, error:'no_warp_keys' };
  const url = bookUrl();
  if(!url) return { ok:false, error:'no_book_url' };
  const quoteId = String(input.quoteId || input.id || '');
  if(!quoteId) return { ok:false, error:'missing_quoteId - pick a rate again, then Buy Label' };

  /* --- 3B. WHAT WE SEND TO WARP --- */
  // pickupInfo / deliveryInfo need: locationName, contactName, contactPhone, address {street,city,state,zipcode}, timeWindow
  // items: [{name,length,width,height,sizeUnit,totalWeight,weightUnit,quantity}]
  const body = {
    quoteId: quoteId,
    pickupInfo: input.pickupInfo,
    deliveryInfo: input.deliveryInfo,
    items: input.items,
  };
  // Include pickupDate if provided (WARP parcel book accepts it in some versions)
  if(input.pickupDate) body.pickupDate = input.pickupDate;

  /* --- 3C. ASK WARP + READ THE ANSWER --- */
  try{
    let r = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json', 'apikey': CARRIER_API_KEY }, body: JSON.stringify(body) });
    let txt = await r.text();
    let parsed = {}; try{ parsed = JSON.parse(txt); }catch(e){}
    if(r.status !== 200 && r.status !== 201){
      return { ok:false, error: parsed.message || parsed.error || ('warp_book_failed_status_'+r.status), status: r.status, raw_preview: String(txt||'').slice(0,2000) };
    }
    /* --- 3D. IT WORKED - Send back tracking, order number, etc. --- */
    return { ok:true, status: r.status, trackingNumber: parsed.trackingNumber || parsed.tracking_number || '', orderId: parsed.orderId || parsed.order_id || '', shipmentIds: parsed.shipmentIds || parsed.shipment_ids || [], proNumber: parsed.proNumber || '', orderNumber: parsed.orderNumber || '', shipmentNumber: parsed.shipmentNumber || '', payment: parsed.payment || null, raw: parsed };
  }catch(e){ return { ok:false, error: String(e.message||e) }; }
}

module.exports = { buyWARPLabel, bookUrl };
