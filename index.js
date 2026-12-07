// index.js - 67ship.com - BUILD: PARCEL v20.9.4 + STRIPE + FEDEX-RETAIL-FIX + SIDEBAR-BIG67 + REAL-LOGO-ALIGN-ENGLISH - NO EasyPost - USPS + FedEx Retail - CHEAPEST=Lowest Price, BEST=Biggest Discount - Cheapest First - Cheapest To Most Expensive
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 3000;
const CARRIER_API_URL = process.env.CARRIER_API_URL || '';
const CARRIER_API_KEY = process.env.CARRIER_API_KEY || '';
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
const USPS_CLIENT_ID = process.env.USPS_CLIENT_ID || '';
const USPS_CLIENT_SECRET = process.env.USPS_CLIENT_SECRET || '';
const FEDEX_CLIENT_ID = process.env.FEDEX_CLIENT_ID || '';
const FEDEX_CLIENT_SECRET = process.env.FEDEX_CLIENT_SECRET || '';
const FEDEX_ACCOUNT_NUMBER = process.env.FEDEX_ACCOUNT_NUMBER || '';
let _fedexToken=''; let _fedexTokenExp=0;
let _uspsToken=''; let _uspsTokenExp=0;
// ---- STRIPE v21.1 - REQUIRES: npm install stripe in package.json, else stripeClient stays null and checkout shows 'not configured'
// ---- STRIPE v21.1 - Card -> Stripe -> Chase ----
// Keys live ONLY in Render Environment: STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY. Never in this file.
let stripeClient = null;
try { if (process.env.STRIPE_SECRET_KEY) { stripeClient = require('stripe')(process.env.STRIPE_SECRET_KEY); } } catch(e) {}
async function handleStripe(req, res, pathname) {
  if (pathname === '/api/stripe-config') {
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '', hasStripe: !!process.env.STRIPE_SECRET_KEY }));
    return true;
  }
  if (pathname === '/api/create-payment-intent' && req.method === 'POST') {
    let body=''; req.on('data', c=>body+=c); req.on('end', async ()=>{
      try {
        const d = JSON.parse(body||'{}');
        const amountCents = Math.round(Number(d.amount||0)*100);
        if (!stripeClient) { res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'Stripe not configured - add STRIPE_SECRET_KEY in Render'})); return; }
        if (!amountCents || amountCents < 50) { res.writeHead(400, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'Invalid amount'})); return; }
        // AVS + billing ZIP are collected by Stripe.js card element. Stripe returns avs result on the PaymentIntent.
        // NO PREPAID: client checks card.funding before confirm. If a prepaid slips through, refund it - do NOT create label.
        const pi = await stripeClient.paymentIntents.create({
          amount: amountCents,
          currency: 'usd',
          description: '67ship label - ' + (d.service||'shipping'),
          metadata: { service: String(d.service||''), fromZip: String(d.fromZip||''), toZip: String(d.toZip||''), weight: String(d.weight||'') },
          automatic_payment_methods: { enabled: true, allow_redirects: 'never' }
        });
        res.writeHead(200, {'Content-Type':'application/json'});
        res.end(JSON.stringify({ clientSecret: pi.client_secret, id: pi.id }));
      } catch(e) { res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({error: String(e.message||e)})); }
    });
    return true;
  }
  return false;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>67ship.com - Cheap shipping, without the hassle.</title>
<style>
*{box-sizing:border-box} body{margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#fff;color:#0f172a}
a{color:inherit}
.lang-bar{background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:6px 0}
.lang-inner{max-width:1100px;margin:auto;display:flex;align-items:center;justify-content:flex-start;gap:8px;font-size:13px;font-weight:700;color:#334155;padding:0 16px;box-sizing:border-box}
.lang-btn{border:1.5px solid #0f172a;background:#fff;padding:4px 14px;border-radius:999px;font-weight:800;cursor:pointer;font-size:13px;color:#0f172a}
.lang-btn.active{background:#0f172a;color:#fff}
header{border-bottom:1px solid #e2e8f0;background:#fff;position:sticky;top:0;z-index:30;box-shadow:0 1px 0 rgba(226,232,240,.6)}
.top{max-width:1100px;margin:auto;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;min-height:108px;gap:12px;box-sizing:border-box}
.logo{display:flex;align-items:center;gap:0.5px;text-decoration:none;cursor:pointer;flex-shrink:0}
.logo-mark{width:78px;height:72px;background:linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%);color:#fff;display:flex;align-items:center;justify-content:center;border-radius:21px;font-weight:900;font-size:39px;letter-spacing:-1.5px;box-shadow:0 6px 18px rgba(249,115,22,.35),inset 0 1.5px 0 rgba(255,255,255,.6),inset 0 -3px 6px rgba(0,0,0,.15);text-shadow:0 1.5px 3px rgba(0,0,0,.20);position:relative;overflow:hidden;flex-shrink:0}
.logo-mark::after{content:'';position:absolute;top:5px;left:8px;right:8px;height:21px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));border-radius:15px 15px 30px 30px}
.logo-mark span{position:relative;z-index:1}
.logo-word{font-weight:900;font-size:45px;color:#2563eb;letter-spacing:0.75px;line-height:1;margin-left:0px}.logo-word small{font-size:20px;color:#64748b;letter-spacing:0;font-weight:700}
.nav{display:flex;gap:20px;font-weight:600;color:#475569;font-size:15px;align-items:center}
.nav a{text-decoration:none;color:#475569}
.nav a:hover{color:#0f172a}
.btn{background:#2563eb;color:#fff;padding:10px 18px;border-radius:999px;font-weight:700;text-decoration:none;border:0;cursor:pointer;transition:background .15s,box-shadow .15s;box-shadow:0 2px 8px rgba(37,99,235,.25)}
.btn:hover{background:#1d4ed8}
.btn2{border:2px solid #0f172a;color:#0f172a;padding:9px 16px;border-radius:999px;font-weight:700;text-decoration:none;background:#fff;cursor:pointer;transition:background .15s}
.btn2:hover{background:#f8fafc}
.btn-small{padding:8px 14px;font-size:13px}
.btn-outline-blue{border:2px solid #2563eb;color:#2563eb;background:#fff;padding:9px 16px;border-radius:999px;font-weight:800;cursor:pointer;font-size:15px}
.btn-outline-blue:hover{background:#eff6ff}
.user-area{display:flex;align-items:center;gap:10px}
.user-line{display:flex;align-items:center;gap:6px;font-weight:800;font-size:14px;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.owner-toggle{border:1.5px solid #0f172a;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;line-height:1}
.owner-toggle.on{background:#0f172a;color:#fff}
.owner-toggle.off{background:#fff;color:#0f172a}
.user-actions{display:flex;gap:8px}
main{max-width:1100px;margin:auto;padding:0 16px}
.auth-hero{max-width:460px;margin:36px auto 0;text-align:center}
.auth-hero h1{font-size:38px;letter-spacing:-1px;margin:8px 0 4px;line-height:1.1;font-weight:900;color:#0f172a}
.auth-hero h1 .orange{color:#f97316}
.auth-hero h1 .blue{color:#2563eb}
.auth-hero p{color:#475569;font-size:16px;margin:0 0 20px;line-height:1.5}
.auth-card{border:2px solid #0f172a;border-radius:24px;padding:28px;text-align:left;box-shadow:0 12px 40px rgba(15,23,42,.08);background:#fff}
.auth-card label{display:block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#334155;margin:16px 0 8px}
.auth-card label:first-of-type{margin-top:0}
.auth-input-wrap{position:relative;margin-bottom:0}
.auth-input-wrap input{width:100%;height:48px;border:2px solid #0f172a;border-radius:12px;padding:0 14px 0 42px;font-size:16px;font-weight:600;background:#fff;color:#0f172a}
.auth-input-wrap input:focus{border-color:#2563eb;outline:none;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
.auth-input-wrap input.plain{padding-left:14px}
.auth-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:18px;color:#64748b}
.auth-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:18px;color:#64748b;cursor:pointer;background:none;border:0}
.stay-row{display:flex;align-items:center;gap:8px;margin:14px 0 0;font-size:14px;font-weight:600;color:#334155;text-transform:none;letter-spacing:0}
.stay-row input{width:18px;height:18px;accent-color:#2563eb;margin:0}
.auth-big-btn{width:100%;height:56px;border:0;border-radius:16px;background:#2563eb;color:#fff;font-size:18px;font-weight:800;cursor:pointer;margin-top:20px;box-shadow:0 4px 14px rgba(37,99,235,.3)}
.auth-big-btn:hover{background:#1d4ed8}
.auth-big-btn.orange{background:#f97316;box-shadow:0 4px 14px rgba(249,115,22,.35)}
.auth-big-btn.orange:hover{background:#ea580c}
.divider{display:flex;align-items:center;gap:12px;color:#94a3b8;font-size:13px;font-weight:700;margin:20px 0}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:#e2e8f0}
.google-btn{width:100%;height:48px;border:2px solid #0f172a;border-radius:12px;background:#fff;font-size:16px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;color:#0f172a}
.google-btn:hover{background:#f8fafc}
.login-links{text-align:center;margin-top:16px;font-size:14px;color:#475569;line-height:1.8}
.login-links a{color:#2563eb;font-weight:700;text-decoration:none}
.login-links a:hover{text-decoration:underline}
.guest-box{margin-top:20px;text-align:center;background:#fff7ed;border:2px solid #f97316;border-radius:16px;padding:16px}
.guest-box b{font-size:17px}
.guest-box p{color:#475569;font-size:14px;margin:6px 0 12px;line-height:1.5}
.signup-sub{color:#475569;font-size:15px;margin:0 0 20px;line-height:1.5}
.signup-terms{font-size:13px;color:#64748b;line-height:1.5;margin-top:12px;text-align:center}
.signup-terms a{color:#2563eb;text-decoration:none;font-weight:700}
.two-col{display:flex;gap:10px}
.two-col > div{flex:1}
.hero{ text-align:center;max-width:800px;margin:48px auto 0}
.hero h1{font-size:clamp(44px,7vw,76px);line-height:.94;letter-spacing:-3px;margin:16px 0}
.hero h1 .blue{color:#2563eb}.hero h1 .orange{color:#f97316}
.pill{display:inline-flex;gap:8px;border:2px solid #0f172a;background:#fff7ed;padding:6px 14px;border-radius:999px;font-weight:700;font-size:13px}
.hero-btns{display:flex;gap:12px;justify-content:center;margin-top:28px;flex-wrap:wrap}
.trust{display:flex;gap:24px;justify-content:center;margin-top:28px;color:#64748b;font-weight:600;font-size:14px;flex-wrap:wrap}
.section{padding:48px 0;border-top:1px solid #f1f5f9}
.section h2{font-size:34px;letter-spacing:-1.5px;margin:0 0 8px;text-align:center}
.sub{text-align:center;color:#475569;font-size:17px;max-width:600px;margin:0 auto 28px;line-height:1.6}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
.card{border:2px solid #e2e8f0;border-radius:20px;padding:24px;background:#fff}
.card b{font-size:19px}
.card p{color:#475569;line-height:1.6;margin:8px 0 0}
.box{max-width:640px;margin:40px auto;border:2px solid #0f172a;border-radius:24px;padding:28px;box-shadow:0 12px 40px rgba(15,23,42,.08);background:#fff}
.ship-box{border:0;padding:0;box-shadow:none;background:transparent;border-radius:0;max-width:720px}
label{display:block;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#334155;margin:16px 0 8px}
input,select,textarea{width:100%;height:48px;border:2px solid #0f172a;border-radius:12px;padding:0 14px;font-size:16px;font-weight:600;background:#fff}
input:focus,select:focus,textarea:focus{border-color:#2563eb;outline:none;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
input:disabled{background:#f1f5f9;color:#64748b}
textarea{height:120px;padding:12px 14px;font-family:monospace;font-size:13px}
.row{display:flex;gap:10px}
.big-btn{width:100%;height:56px;border:0;border-radius:16px;background:#2563eb;color:#fff;font-size:18px;font-weight:800;cursor:pointer;margin-top:20px;box-shadow:0 4px 14px rgba(37,99,235,.3)}
.big-btn:hover{background:#1d4ed8}
.big-btn:disabled{opacity:.6;cursor:wait}
.small{color:#64748b;font-size:14px;text-align:center;margin-top:14px}
.ship-row{border:2px solid #e2e8f0;border-radius:16px;padding:16px;margin-top:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center}
pre{background:#0f172a;color:#a7f3d0;border-radius:12px;padding:16px;overflow:auto;font-size:12px;white-space:pre-wrap}
.badge{display:inline-block;background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800}
.badge-off{background:#fee2e2;color:#991b1b}
.badge-gold{background:#fef3c7;color:#92400e}
.live-dot{display:inline-block;width:8px;height:8px;background:#22c55e;border-radius:50%;margin-right:6px}
.spinner{width:18px;height:18px;border:3px solid #e2e8f0;border-top-color:#2563eb;border-radius:50%;display:inline-block;animation:spin 0.8s linear infinite;vertical-align:middle;margin-right:8px}
@keyframes spin{to{transform:rotate(360deg)}}
.carrierlogo{display:inline-flex;align-items:center;justify-content:center;height:24px;min-width:28px;padding:0 6px;border-radius:6px;font-weight:900;font-size:13px;letter-spacing:-0.2px;line-height:1;flex-shrink:0;background:#0f172a;color:#fff}
.carrier-img{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;height:24px;width:auto}
.carrier-img img{display:block;object-fit:contain;height:24px;width:auto}
.carrier-img.c1{width:24px}
.carrier-img.c1 img{height:24px;width:auto;max-width:24px}
.carrier-img.c2{width:68px}
.carrier-img.c2 img{height:24px;width:auto;max-width:68px}
.carrier-img.c3{width:38px}
.carrier-img.c3 img{height:24px;width:auto;max-width:38px}
.pickup-tag{background:#dcfce7;color:#166534;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap}
.ship-left{display:flex;gap:12px;align-items:flex-start;flex:1}
.ps-choose{font-size:22px;font-weight:700;color:#000;margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.ps-wrap{border:2px solid #2aa5ff;border-radius:4px;overflow:hidden;margin-top:12px}
.ps-sort{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;white-space:nowrap;font-size:16px;font-weight:400;margin:12px 0 0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;overflow-x:auto}
.ps-sort b{font-weight:700;color:#000}
.ps-sort button{background:none;border:0;color:#1a8cff;font-weight:400;cursor:pointer;font-size:16px;padding:0;text-decoration:underline;white-space:nowrap}
.ps-sort button.active{color:#1a8cff;text-decoration:underline}
.ps-sort span{color:#000;font-weight:400}
.ps-card{padding:12px 14px;background:#fff;border-bottom:1px solid #d9e8f5;cursor:pointer;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.ps-card:last-child{border-bottom:0}
.ps-card.selected{background:#e0f2ff}
.ps-top{display:flex;align-items:center;gap:8px;font-size:21px;font-weight:400;line-height:1.2;color:#000;letter-spacing:0}
.ps-top b{font-weight:400}
.ps-top .carrier-img{align-self:center}
.ps-arrow{margin-left:auto;font-size:12px;color:#000;flex-shrink:0}
.ps-meta{margin-top:8px;font-size:16px;line-height:1.45;color:#8a8a8a}
.ps-meta a{color:#1a8cff;text-decoration:none;font-size:16px}
.ps-meta b{color:#000;font-weight:700}
.ps-badge{display:inline-block;padding:4px 7px;font-size:13px;font-weight:800;letter-spacing:.02em;color:#fff;margin-right:8px;vertical-align:middle;border-radius:2px;line-height:1.2}
.ps-badge.best{background:#16a34a}
.ps-badge.cheapest{background:#000}
.ps-save{margin-top:26px;color:#8a8a8a;font-size:15px;line-height:1.4}
.ps-retail{margin-top:10px;color:#8a8a8a;font-size:15px;text-decoration:line-through;line-height:1.4}
.ps-price{font-size:40px;font-weight:900;letter-spacing:-1px;line-height:1.1;margin-top:2px;color:#000}
.ps-buy-small{margin-top:10px}
.ps-buy-link{background:none;border:0;color:#2563eb;font-size:15px;font-weight:700;cursor:pointer;padding:0}
.co-summary{background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:16px 0;line-height:1.6}
.co-summary b{font-size:18px}
.co-total{display:flex;justify-content:space-between;align-items:center;border-top:1px dashed #cbd5e1;margin-top:12px;padding-top:12px;font-size:18px;font-weight:800}
.secure-line{display:flex;align-items:center;justify-content:center;gap:6px;color:#64748b;font-size:13px;font-weight:600;margin-top:10px}
.addr-title{font-size:18px;font-weight:800;margin:24px 0 0;padding-top:20px;border-top:2px solid #f1f5f9}
.addr-sub{color:#64748b;font-size:13px;margin:4px 0 0}
.addr-autocomplete-wrap{position:relative}
.autocomplete-dropdown{position:absolute;top:100%;left:0;right:0;background:#fff;border:2px solid #0f172a;border-top:0;border-radius:0 0 12px 12px;z-index:50;max-height:260px;overflow:auto;box-shadow:0 12px 24px rgba(0,0,0,.12);text-align:left}
.autocomplete-item{padding:12px 14px;cursor:pointer;font-size:15px;border-bottom:1px solid #f1f5f9;text-align:left;line-height:1.3}
.autocomplete-item:last-child{border-bottom:0}
.autocomplete-item:hover{background:#eff6ff}
.autocomplete-item b{font-weight:700;font-size:15px;color:#0f172a}
.autocomplete-item small{color:#64748b;display:block;font-size:12px;margin-top:2px}
footer{border-top:1px solid #e2e8f0;padding:32px 0;color:#64748b;text-align:center;font-size:14px}
.hidden{display:none}
@media(max-width:640px){
header{position:relative}
.grid3{grid-template-columns:1fr}.nav{display:none}
.top{height:auto;min-height:108px;padding:10px 16px;align-items:flex-start}
.logo-mark{width:115px !important;height:115px !important;font-size:36px}
.logo-word{font-size:41px;letter-spacing:0.75px;margin-left:0px}
.user-area{flex-direction:column;align-items:flex-end;gap:6px}
.user-line{max-width:220px;font-size:13px;justify-content:flex-end}
.user-actions{gap:6px}
.btn-small{padding:7px 12px;font-size:12px}
.hero{margin-top:28px}
.owner-toggle{font-size:11px;padding:3px 8px}
.ship-box{padding:0}
.ps-top{font-size:21px}
.ps-price{font-size:40px}
.ps-card{padding:12px 14px}
.ps-sort{font-size:16px}
.lang-inner{justify-content:flex-start}
.auth-hero{margin-top:24px;padding:0 4px}
.auth-card{padding:20px}
.two-col{flex-direction:column}
}

/* ---- SIDEBAR DASH - like Pirate Ship screenshot, with 67 logo ---- */
#sidebar{display:none;position:fixed;left:0;top:0;bottom:0;width:232px;background:#fff;border-right:1px solid #e2e8f0;z-index:50;flex-direction:column;padding:14px 10px 12px;box-sizing:border-box}
body.has-sidebar #sidebar{display:flex}
body.has-sidebar header{display:none}
body.has-sidebar main{margin-left:232px}
body.sidebar-collapsed #sidebar{width:68px;padding:14px 6px 12px}
body.sidebar-collapsed main{margin-left:68px}
.side-logo{display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;cursor:pointer;padding:10px 8px 16px;border-bottom:1px solid #e2e8f0;margin-bottom:10px}
.side-logo-mark{width:92px;height:80px;background:linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%);color:#fff;display:flex;align-items:center;justify-content:center;border-radius:18px;font-weight:900;font-size:46px;letter-spacing:-2px;box-shadow:0 6px 18px rgba(249,115,22,.35),inset 0 1.5px 0 rgba(255,255,255,.6);flex-shrink:0}
body.sidebar-collapsed .side-logo{justify-content:center;padding:6px 0 14px}
.side-nav{display:flex;flex-direction:column;gap:4px;flex:1}
.side-link{display:flex;align-items:center;gap:12px;padding:12px 12px;border-radius:12px;cursor:pointer;font-weight:700;font-size:15px;color:#334155;background:transparent;border:0;text-align:left;width:100%;box-sizing:border-box}
.side-link:hover{background:#f8fafc}
.side-link.active{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}
.side-link .ico{font-size:20px;width:28px;text-align:center;flex-shrink:0}
.side-link .lbl{white-space:nowrap;overflow:hidden}
body.sidebar-collapsed .side-link{justify-content:center;padding:12px 0}
body.sidebar-collapsed .side-link .lbl{display:none}
.side-collapse{margin-top:10px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:999px;border:1.5px solid #e2e8f0;background:#f8fafc;cursor:pointer;font-weight:800;font-size:13px;color:#334155;width:100%;box-sizing:border-box;justify-content:center}
/* Collapsed look from your screenshot: narrow strip, icons only, -> Expand at bottom */
body.sidebar-collapsed #sidebar{width:64px;padding:14px 6px 10px}
body.sidebar-collapsed main{margin-left:64px}
body.sidebar-collapsed .side-logo{justify-content:center;padding:6px 0 14px}
body.sidebar-collapsed .side-logo-mark{width:42px !important;height:42px !important;font-size:22px;border-radius:12px}
body.sidebar-collapsed .side-link{justify-content:center;padding:11px 0}
body.sidebar-collapsed .side-link .lbl{display:none}
body.sidebar-collapsed .side-collapse{padding:8px 2px;gap:2px;font-size:10px;border:0;background:transparent;justify-content:center}
body.sidebar-collapsed .side-collapse .lbl{display:inline}
body.sidebar-collapsed .side-collapse .arrow{font-size:13px}
.side-bottom{margin-top:10px;display:flex;flex-direction:column;gap:10px;align-items:center}
.side-help{width:42px;height:42px;border-radius:50%;background:#2563eb;color:#fff;border:0;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(37,99,235,.35)}
.side-help:hover{background:#1d4ed8}

/* LANG BAR: when sidebar is on, shift right so English / Español is not cut off behind the sidebar */
body.has-sidebar .lang-bar{margin-left:232px}
body.sidebar-collapsed .lang-bar{margin-left:64px}
@media(max-width:820px){ body.has-sidebar .lang-bar{margin-left:64px} }
@media(max-width:820px){
  body.has-sidebar main{margin-left:68px}
  body.has-sidebar #sidebar{width:68px;padding:14px 6px 12px}
  body.has-sidebar .side-link{justify-content:center;padding:12px 0}
  body.has-sidebar .side-link .lbl{display:none}
  body.has-sidebar .side-collapse .lbl{display:inline;font-size:10px}
  body.has-sidebar .side-collapse{padding:8px 2px;gap:2px}
  body.has-sidebar .side-logo{justify-content:center;padding:6px 0 14px}
}

/* ---- MOBILE TOP BAR - like Pirate Ship phone screenshot ---- */
#mobile-top{display:none}
#mobile-backdrop{display:none}
@media(max-width:820px){
  body.has-sidebar #mobile-top{display:flex;align-items:center;justify-content:space-between;background:#000;color:#fff;padding:10px 16px;position:sticky;top:0;z-index:60}
  body.has-sidebar .m-67{width:52px;height:44px;background:linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%);color:#fff;display:flex;align-items:center;justify-content:center;border-radius:12px;font-weight:900;font-size:26px;letter-spacing:-1px}
  body.has-sidebar .m-hamburger{background:none;border:0;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:8px}
  body.has-sidebar .m-hamburger span{display:block;width:30px;height:3px;background:#fff;border-radius:2px}
  /* Sidebar becomes a slide-in drawer on phones, not a fixed strip */
  body.has-sidebar #sidebar{transform:translateX(-110%);transition:transform .25s ease;width:232px;padding:14px 10px 12px;box-shadow:0 0 30px rgba(0,0,0,.25)}
  body.has-sidebar.mobile-menu-open #sidebar{transform:translateX(0)}
  body.has-sidebar main{margin-left:0}
  body.has-sidebar .lang-bar{margin-left:0}
  body.has-sidebar #mobile-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:45;display:none}
  body.has-sidebar.mobile-menu-open #mobile-backdrop{display:block}
  /* In drawer, show full labels again */
  body.has-sidebar #sidebar .side-link{justify-content:flex-start;padding:12px 12px}
  body.has-sidebar #sidebar .side-link .lbl{display:inline}
  body.has-sidebar #sidebar .side-collapse{padding:10px 12px;gap:10px;font-size:13px;border:1.5px solid #e2e8f0;background:#f8fafc;justify-content:center}
  body.has-sidebar #sidebar .side-collapse .lbl{display:inline;font-size:13px}
  body.has-sidebar #sidebar .side-logo{justify-content:center}
  body.has-sidebar #sidebar .side-logo-mark{width:92px;height:80px;font-size:46px;border-radius:18px}
}

.header-tagline{display:flex;flex-direction:column;align-items:center;text-align:center;flex:1;padding:0 12px}
.header-tagline h1{font-size:38px;letter-spacing:-1px;margin:8px 0 4px;line-height:1.1;font-weight:900;color:#0f172a}
.header-tagline p{color:#475569;font-size:16px;margin:0;line-height:1.5}
@media(max-width:820px){ .header-tagline h1{font-size:21px;letter-spacing:-0.5px;margin:4px 0 2px} .header-tagline p{font-size:11px;line-height:1.3} }

/* REAL LOGO - glossy 67app.png, same height as old 67 box, square so no crop/stretch */
.logo-mark img, .side-logo-mark img, .m-67 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}
.logo-mark, .side-logo-mark, .m-67{position:relative;overflow:hidden;background:transparent !important;box-shadow:none !important;text-shadow:none !important}
.logo-mark{width:150px !important;height:150px !important}
.side-logo-mark{width:80px !important;height:80px !important}
.m-67{width:44px !important;height:44px !important}
.logo-mark span, .side-logo-mark{position:relative;z-index:0}
.logo-mark img, .side-logo-mark img, .m-67 img{z-index:1}

/* ALIGN: English left edge = 67 left edge - header shifts same as lang-bar when sidebar is on */
body.has-sidebar header{margin-left:232px}
body.sidebar-collapsed header{margin-left:64px}
@media(max-width:820px){ body.has-sidebar header{margin-left:64px} }
@media(max-width:640px){ body.has-sidebar header{margin-left:0} }
.lang-inner, .top{max-width:1100px;margin-left:auto;margin-right:auto;padding-left:16px !important;padding-right:16px !important;box-sizing:border-box}
.logo{margin-left:0 !important}
.lang-btn:first-child{margin-left:0 !important}
</style>
</head>
<body>
<div id="sidebar">
  <div class="side-logo" onclick="go('dash')">
    <div class="side-logo-mark"><img src="/images/67app.png?v=67" alt="67" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%)';this.parentElement.style.boxShadow='0 6px 18px rgba(249,115,22,.35)'">67</div>
  </div>
  <div class="side-nav">
    <button class="side-link" data-side="ship" onclick="sidebarGo('ship')"><span class="ico">📦</span><span class="lbl">Ship</span></button>
    <button class="side-link" data-side="rates" onclick="sidebarGo('rates')"><span class="ico">💲</span><span class="lbl">Rates</span></button>
    <button class="side-link" data-side="shipments" onclick="sidebarGo('shipments')"><span class="ico">📊</span><span class="lbl">Reports</span></button>
    <button class="side-link" data-side="settings" onclick="sidebarGo('settings')"><span class="ico">⚙️</span><span class="lbl">Settings</span></button>
    <button class="side-link" data-side="support" onclick="sidebarGo('support')"><span class="ico">🛟</span><span class="lbl">Support</span></button>
    <button class="side-link" data-side="logout" onclick="logout()"><span class="ico">🚪</span><span class="lbl">Logout</span></button>
  </div>
  <button class="side-collapse" onclick="toggleSidebar()"><span class="arrow">◀</span><span class="lbl">Collapse</span></button>
  <div class="side-bottom"><button class="side-help" onclick="go('support')" title="Support">💬</button></div>
</div>

<div id="mobile-top"><div class="m-top-logo" onclick="go('dash')"><span class="m-67"><img src="/images/67app.png?v=67" alt="67" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%)';this.parentElement.style.boxShadow='0 6px 18px rgba(249,115,22,.35)'">67</span></div><button class="m-hamburger" onclick="toggleMobileMenu()" aria-label="Menu"><span></span><span></span><span></span></button></div>
<div id="mobile-backdrop" onclick="toggleMobileMenu()"></div>
<div class="lang-bar"><div class="lang-inner"><button id="langEnBtn" class="lang-btn active" onclick="setLang('en')">English</button><button id="langEsBtn" class="lang-btn" onclick="setLang('es')">Español</button></div></div>
<header><div class="top"><a class="logo" onclick="go('home')"><span class="logo-mark"><img src="/images/67app.png?v=67" alt="67" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(180deg,#ffab2e 0%,#f97316 55%,#ea580c 100%)';this.parentElement.style.boxShadow='0 6px 18px rgba(249,115,22,.35)'"><span>67</span></span><span class="logo-word">ship<small>.com</small></span></a><span id="topBtns"><button class="btn2" onclick="go('login')" data-i18n="login_btn">Log In</button> <button class="btn-outline-blue" onclick="go('signup')" data-i18n="signup_btn">Create a FREE account</button></span></div></header>
<main>
<div id="page-home">
<div class="auth-hero">
<h1 data-i18n="welcome_title">Ship Smart with <span class="orange">67ship</span></h1>
<p data-i18n="welcome_sub">Log in to get your best deal price. Member = 31% off retail.</p>
<div class="auth-card">
<label data-i18n="label_email">Email</label>
<div class="auth-input-wrap"><span class="auth-icon">✉️</span><input id="homeEmail" placeholder="you@email.com" data-i18n-ph="ph_email"></div>
<label data-i18n="label_pass">Password</label>
<div class="auth-input-wrap"><span class="auth-icon">🔒</span><input id="homePass" type="password" placeholder="Password" data-i18n-ph="ph_pass2"><button class="auth-eye" onclick="toggleEye('homePass')">👁️</button></div>
<label class="stay-row"><input type="checkbox" id="homeStay" checked> <span data-i18n="stay">Stay signed in</span></label>
<button class="auth-big-btn" onclick="loginFromHome()" data-i18n="login_btn2">Log In →</button>
<p id="homeLoginMsg" class="small" style="color:#991b1b"></p>
<div class="divider"><span data-i18n="or_divider">or</span></div>
<button class="google-btn" onclick="googleLogin()"><span style="font-size:20px;font-weight:900"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span> <span data-i18n="google_login">Log in with Google</span></button>
<div class="login-links">
<a href="#" onclick="forgotPass();return false" data-i18n="trouble">Trouble logging in?</a> • <a href="#" onclick="forgotPass();return false" data-i18n="forgot">Forgot password?</a><br>
<span data-i18n="no_account">No account?</span> <a href="#" onclick="go('signup');return false" data-i18n="signup_link">Create free account</a>
</div>
</div>
<div class="guest-box">
<b data-i18n="guest_title">Just need one label?</b>
<p data-i18n="guest_box_sub">No account needed. Guest = 10% off retail.</p>
<button class="btn2" style="width:100%;font-size:16px;padding:12px" onclick="go('ship')" data-i18n="guest_ship_btn">Ship a Package as Guest →</button>
</div>
<div class="trust"><span data-i18n="trust1">✓ No hidden fees</span><span data-i18n="trust2">✓ All major carriers</span><span data-i18n="trust3">✓ Live API rates</span></div>
</div>
<div class="section"><h2 data-i18n="how_title">How it works</h2><p class="sub" data-i18n="how_sub">Three steps, done in minutes.</p><div class="grid3"><div class="card"><b data-i18n="how1_title">1. Create free account</b><p data-i18n="how1_text">Name, email, password. No card to start.</p></div><div class="card"><b data-i18n="how2_title">2. Enter your package</b><p data-i18n="how2_text">From, to, weight, box size. Rates come from the live API.</p></div><div class="card"><b data-i18n="how3_title">3. Buy & print label</b><p data-i18n="how3_text">Pick a carrier. Print, stick, drop off.</p></div></div></div>
</div>
<div id="page-signup" class="hidden"><div class="auth-hero"><h1 data-i18n="signup_title">Create a <span class="blue">FREE</span> <span class="orange">account</span></h1><p class="signup-sub" data-i18n="signup_sub">Join 67ship in under a minute. Member = 31% off retail.</p><div class="auth-card"><div class="two-col"><div><label data-i18n="label_first">First Name</label><div class="auth-input-wrap"><input id="suFirst" class="plain" placeholder="First" data-i18n-ph="ph_first"></div></div><div><label data-i18n="label_last">Last Name</label><div class="auth-input-wrap"><input id="suLast" class="plain" placeholder="Last" data-i18n-ph="ph_last"></div></div></div><label data-i18n="label_email">Email</label><div class="auth-input-wrap"><span class="auth-icon">✉️</span><input id="suEmail" placeholder="you@email.com" data-i18n-ph="ph_email"></div><label data-i18n="label_pass">Password</label><div class="auth-input-wrap"><span class="auth-icon">🔒</span><input id="suPass" type="password" placeholder="Create password" data-i18n-ph="ph_pass"><button class="auth-eye" onclick="toggleEye('suPass')">👁️</button></div><button class="auth-big-btn orange" onclick="signup()" data-i18n="signup_btn2">Create Free Account →</button><p id="suMsg" class="small" style="color:#991b1b"></p><div class="divider"><span data-i18n="or_divider">or</span></div><button class="google-btn" onclick="googleSignup()"><span style="font-size:20px;font-weight:900"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span> <span data-i18n="google_signup">Sign up with Google</span></button><p class="signup-terms"><span data-i18n="terms1">By creating an account you agree to our</span> <a href="#" onclick="return false">Terms</a> <span data-i18n="terms2">and</span> <a href="#" onclick="return false">Privacy Policy</a>.</p><div class="login-links"><span data-i18n="have_account">Already have an account?</span> <a href="#" onclick="go('login');return false"><b data-i18n="login_link">Log in</b></a></div></div></div></div>
<div id="page-login" class="hidden"><div class="auth-hero"><h1 data-i18n="login_title2">Welcome Back to <span class="orange">67ship</span></h1><p data-i18n="login_sub">Welcome back to 67ship.</p><div class="auth-card"><label data-i18n="label_email">Email</label><div class="auth-input-wrap"><span class="auth-icon">✉️</span><input id="liEmail" placeholder="you@email.com" data-i18n-ph="ph_email"></div><label data-i18n="label_pass">Password</label><div class="auth-input-wrap"><span class="auth-icon">🔒</span><input id="liPass" type="password" placeholder="Password" data-i18n-ph="ph_pass2"><button class="auth-eye" onclick="toggleEye('liPass')">👁️</button></div><label class="stay-row"><input type="checkbox" id="liStay" checked> <span data-i18n="stay">Stay signed in</span></label><button class="auth-big-btn" onclick="login()" data-i18n="login_btn2">Log In →</button><div class="divider"><span data-i18n="or_divider">or</span></div><button class="google-btn" onclick="googleLogin()"><span style="font-size:20px;font-weight:900"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></span> <span data-i18n="google_login">Log in with Google</span></button><div class="login-links"><a href="#" onclick="forgotPass();return false" data-i18n="trouble">Trouble logging in?</a> • <a href="#" onclick="forgotPass();return false" data-i18n="forgot">Forgot password?</a></div><p class="small"><span data-i18n="no_account">No account?</span> <a href="#" onclick="go('signup');return false"><b data-i18n="signup_link">Create free account</b></a></p><p id="liMsg" class="small"></p></div></div></div>
<div id="page-dash" class="hidden"><div style="max-width:800px;margin:40px auto"><h2 style="font-size:32px;margin:0"><span data-i18n="hi">Hi,</span> <span id="dashName">there</span> <span id="dashBadge"></span></h2><p style="color:#475569" data-i18n="dash_sub">This is your dashboard.</p><div class="grid3"><div class="card"><b data-i18n="dash_ship_title">Ship a package</b><p data-i18n="dash_ship_text">Start a new label.</p><button class="btn" style="margin-top:12px" onclick="go('ship')" data-i18n="dash_ship_btn">New Shipment →</button></div><div class="card"><b data-i18n="dash_shipments_title">Your shipments</b><p id="shipCount">0 shipments yet</p><button class="btn2" style="margin-top:12px" onclick="go('shipments')" data-i18n="view_all">View All</button></div><div class="card"><b data-i18n="dash_api_title">API Test</b><p id="apiStatus">Checking server API…</p><button class="btn2" style="margin-top:12px" onclick="go('api')" data-i18n="test_api_btn">Test API →</button></div></div></div></div>
<div id="page-ship" class="hidden"><div class="box ship-box" style="max-width:720px"><h2 style="margin:0;font-size:32px" data-i18n="ship_title">Ship a package</h2><p style="color:#475569"><span data-i18n="ship_sub">Rates come from the live API via the server.</span> <span id="rateSource" class="badge badge-off">Checking…</span> <span id="priceTierBadge" class="badge badge-gold">GUEST - 10% Off</span></p><div id="ownerTestWrap" class="hidden" style="background:#fff;border:2px solid #0f172a;border-radius:16px;padding:10px;margin:16px 0;text-align:center"><button id="ownerTestBtn" onclick="toggleOwnerView()" style="height:36px;padding:0 14px;border-radius:999px;background:#fff;color:#0f172a;font-size:13px;font-weight:800;cursor:pointer;border:1.5px solid #0f172a">Owner</button><div class="small" style="margin-top:6px;font-size:12px">Black = ON • White = OFF</div></div><div id="ownerBanner" class="hidden" style="background:#0f172a;color:#fff;border-radius:16px;padding:14px;margin:16px 0;text-align:center"><b data-i18n="owner_on">Owner ON - My Cost</b></div><div id="customerBanner" class="hidden" style="background:#fff7ed;border:2px solid #f97316;border-radius:16px;padding:14px;margin:16px 0;text-align:center"><b data-i18n="owner_off">Owner OFF - Customer Prices</b></div><div id="normalBanner" style="background:#fff7ed;border:2px solid #f97316;border-radius:16px;padding:14px;margin:16px 0;text-align:center"><b id="priceToggleText">Showing GUEST prices - 10% off retail.</b><br><button id="priceToggleBtn" class="btn2" style="margin-top:8px" onclick="togglePrice()" data-i18n="show_member">Show Member Prices Instead</button></div><p class="small" style="text-align:left;margin:12px 0 0" data-i18n="guest_note">Guest checkout works. No account needed. You just need a sender address for the label.</p><div class="addr-title" data-i18n="sender_title">Sender Address</div><p class="addr-sub" data-i18n="sender_sub">This goes on the label as the return address. Plain typing. No popup. No Google cost.</p><label data-i18n="sender_name">Sender Full Name</label><input id="fromName" placeholder="Your full name" data-i18n-ph="ph_name"><label data-i18n="sender_street">Sender Street Address</label><div class="addr-autocomplete-wrap"><input id="fromAddr" placeholder="Street address" autocomplete="off" data-i18n-ph="ph_street"><div id="fromAddrDropdown" class="autocomplete-dropdown hidden"></div></div><div class="row"><div style="flex:1"><label data-i18n="sender_apt">Apt / Suite (Optional)</label><input id="fromApt" placeholder="Apt / Suite" data-i18n-ph="ph_apt"></div><div style="flex:1"><label data-i18n="sender_city">Sender City</label><input id="fromCity" value="Van Nuys" placeholder="City" data-i18n-ph="ph_city"></div></div><div class="row"><div style="flex:1"><label data-i18n="sender_state">Sender State</label><input id="fromState" value="CA" placeholder="CA" data-i18n-ph="ph_state"></div><div style="flex:1"><label data-i18n="sender_zip">Sender ZIP</label><input id="fromZip" value="91401" placeholder="91401" data-i18n-ph="ph_zip"></div></div><div class="addr-title" data-i18n="receiver_title">Receiver Address</div><p class="addr-sub" data-i18n="receiver_sub">Where is it going? Type street + city, e.g. 338 Sycamore Brookville. Tap a suggestion to use it, or press Tab / Enter to keep what you typed - still 1 token for this address.</p><label data-i18n="receiver_name">Receiver Full Name</label><input id="toName" placeholder="Who is it going to?" data-i18n-ph="ph_to_name"><label data-i18n="receiver_street">Receiver Street Address</label><div class="addr-autocomplete-wrap"><input id="toAddr" placeholder="Type street + city - e.g. 338 Sycamore Brookville" autocomplete="off" data-i18n-ph="ph_street_autocomplete"><div id="toAddrDropdown" class="autocomplete-dropdown hidden"></div></div><div class="row"><div style="flex:1"><label data-i18n="receiver_city">Receiver City</label><input id="toCity" value="Granbury" placeholder="City" data-i18n-ph="ph_city"></div><div style="flex:1"><label data-i18n="receiver_state">Receiver State</label><input id="toState" value="TX" placeholder="TX" data-i18n-ph="ph_state"></div></div><label data-i18n="receiver_zip">Receiver ZIP</label><input id="toZip" value="76049" placeholder="76049" data-i18n-ph="ph_zip"><label data-i18n="weight_label">Weight</label><div class="row"><input id="lbs" type="number" value="5" placeholder="lbs"><input id="oz" type="number" value="0" placeholder="oz"></div><label>Package Type</label><select id="pkgType" onchange="applyPkgType()"><optgroup label="Custom"><option value="custom">Box or Rigid Packaging</option><option value="envelope">Envelope, Padded Envelope, Poly Bag, Soft Pack, or Box in a Bag</option><option value="tube">Tube or Irregular Packaging</option></optgroup><optgroup label="USPS"><option value="usps_small">USPS Priority Small Flat Rate Box</option><option value="usps_medium">USPS Priority Medium Flat Rate Box</option><option value="usps_large">USPS Priority Large Flat Rate Box</option><option value="usps_env">USPS Priority Flat Rate Envelope</option><option value="usps_legal">USPS Priority Legal Flat Rate Envelope</option><option value="usps_padded">USPS Priority Padded Flat Rate Envelope</option><option value="usps_exp_env">USPS Priority Express Flat Rate Envelope</option><option value="usps_exp_legal">USPS Priority Express Legal Flat Rate Envelope</option><option value="usps_exp_padded">USPS Priority Express Padded Flat Rate Envelope</option></optgroup><optgroup label="UPS"><option value="ups_env">UPS Express Envelope</option><option value="ups_small">UPS Small Express Box</option><option value="ups_medium">UPS Medium Express Box</option><option value="ups_large">UPS Large Express Box</option><option value="ups_tube">UPS Express Tube</option><option value="ups_pak">UPS Express Pak</option></optgroup><optgroup label="FedEx"><option value="fedex_env">FedEx Envelope</option><option value="fedex_pak">FedEx Pak</option><option value="fedex_small">FedEx Small Box</option><option value="fedex_medium">FedEx Medium Box</option><option value="fedex_large">FedEx Large Box</option><option value="fedex_xlarge">FedEx Extra Large Box</option><option value="fedex_tube">FedEx Tube</option></optgroup></select><p id="pkgNote" class="small" style="text-align:left;margin:6px 0 0"></p><label data-i18n="box_label">Box Size (in)</label><div class="row"><input id="len" type="number" value="12" oninput="renderWeight()"><input id="wid" type="number" value="10" oninput="renderWeight()"><input id="hei" type="number" value="6" oninput="renderWeight()"></div><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-top:20px"><span class="live-dot"></span><b data-i18n="live_title">Live price update when you change box size</b> - <span data-i18n="live_sub">watch the price change live.</span><br><span data-i18n="billable">Billable:</span> <b id="billable">-</b> • <span data-i18n="dim_label">Dim:</span> <span id="dim">-</span> • <span data-i18n="starting_label">Starting at</span> <b id="starting" style="font-size:22px">-</b><br><span id="liveStatus" class="small">Type a new box size to update rates instantly.</span></div><div id="rateList"></div><p id="shipMsg" class="small" style="color:#991b1b"></p><button class="big-btn" id="ratesBtn" onclick="showRates()" data-i18n="get_rates">Get Live Rates →</button></div></div>
<div id="page-checkout" class="hidden"><div class="box" style="max-width:520px"><h2 style="margin:0;font-size:32px" data-i18n="checkout_title">Checkout</h2><p style="color:#475569;margin:8px 0 0" data-i18n="checkout_sub">Enter your card to buy this label. Guest checkout works.</p><div id="coSummary" class="co-summary"></div><div id="guestEmailWrap"><label data-i18n="email_label">Email For Label</label><input id="coEmail" placeholder="you@email.com - we send your label here" data-i18n-ph="ph_email_label"></div><label data-i18n="card_name">Cardholder Name</label><input id="coCardName" placeholder="Name on card" autocomplete="cc-name" data-i18n-ph="ph_card_name"><label>Card — via Stripe</label><div id="checkout-card-element" style="border:2px solid #0f172a;border-radius:12px;padding:14px;background:#fff"></div><div id="checkout-card-errors" style="color:#dc2626;font-size:13px;margin-top:6px"></div><div class="small" style="text-align:left;margin-top:6px;color:#991b1b;font-weight:700">No prepaid cards accepted. Credit / debit only.</div><label data-i18n="billing_zip">Billing ZIP</label><input id="coZip" placeholder="91401" inputmode="numeric" autocomplete="postal-code"><button class="big-btn" id="payBtn" onclick="processPayment()" data-i18n="pay_btn">Pay →</button><div class="secure-line" data-i18n="secure">🔒 Secure checkout • Card info is not saved on this device</div><p id="coMsg" class="small" style="color:#991b1b"></p><p class="small" data-i18n="test_note">Live mode - real card is charged via Stripe. Payout goes to Chase. Billing ZIP must match card.</p><button class="btn2" style="width:100%;margin-top:12px" onclick="go('ship')" data-i18n="back_rates">← Back to Rates</button></div></div>
<div id="page-shipments" class="hidden"><div style="max-width:800px;margin:40px auto"><h2 style="font-size:32px;margin:0" data-i18n="shipments_title">Your shipments</h2><p style="color:#475569" data-i18n="shipments_sub">All your labels in one place.</p><div id="shipList"></div><button class="btn2" style="margin-top:20px" onclick="go('dash')" data-i18n="back_dash">← Back to Dashboard</button></div></div>
<div id="page-settings" class="hidden"><div style="max-width:720px;margin:40px auto"><h2 style="font-size:32px;margin:0">Settings</h2><p style="color:#475569">Your 67ship account.</p><div class="card"><b>Account</b><p class="small" id="settingsAccount">Not logged in</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn2" onclick="go('ship')">Back to Ship →</button></div></div><div class="card" style="margin-top:16px"><b>Language</b><p class="small">English / Spanish is at the very top of the site.</p><div style="display:flex;gap:10px;margin-top:10px"><button class="btn2" onclick="setLang('en')">English</button><button class="btn2" onclick="setLang('es')">Español</button></div></div><div class="card" style="margin-top:16px"><b>Owner View</b><p class="small" id="settingsOwner">Owner view shows My Cost. Customer view shows Guest / Member prices.</p><button class="btn2" style="margin-top:10px" onclick="toggleOwnerView()">Toggle Owner View</button></div></div></div>
<div id="page-support" class="hidden"><div style="max-width:720px;margin:40px auto"><h2 style="font-size:32px;margin:0">Support</h2><p style="color:#475569">Need help with a label?</p><div class="card"><b>Contact 67ship</b><p>Email: sales@67ship.com<br>We reply from Wesley Claggett.</p><p class="small" style="margin-top:10px">Tell us: your tracking / shipment date, the From ZIP and To ZIP, and what the rate page showed. We will check the live carrier rate.</p><button class="btn2" style="margin-top:12px" onclick="go('ship')">Back to Ship →</button></div><div class="card" style="margin-top:16px"><b>Quick help</b><p class="small">• Rates come from the live carrier API via the server.<br>• Guest = 10% off retail. Member = 31% off retail.<br>• No prepaid cards. Credit / debit only.<br>• Billing ZIP must match the card.</p></div></div></div>
<div id="page-api" class="hidden"><div class="box" style="max-width:720px"><h2 style="margin:0;font-size:32px" data-i18n="api_title">API Test</h2><p style="color:#475569" data-i18n="api_sub">This page does NOT ask for your key. The key lives on the server in Render Environment Variables. This page just asks the server "is the API connected?" and shows the server's answer. No key ever appears in the browser or in index.js.</p><button class="big-btn" onclick="testApi()" data-i18n="api_btn">Test API On Server →</button><p id="apiMsg" class="small"></p><h3>Response:</h3><pre id="apiOut">Click Test API. Server will use CARRIER_API_URL + CARRIER_API_KEY from its Environment Variables.</pre><p class="small" data-i18n="api_note">To set the key: Render > Your Service > Environment > Add CARRIER_API_URL and CARRIER_API_KEY > Save > Redeploy. For address autocomplete add GOOGLE_API_KEY the same way.</p></div></div>
</main>
<footer><b style="color:#0f172a">67ship.com</b> - <span data-i18n="footer_tag">Cheap shipping, without the hassle.</span><br><span data-i18n="footer_sub">Simple, transparent 67ship rates.</span> <a href="#" onclick="go('api');return false" data-i18n="nav_api">API Test</a><br><small style="color:#94a3b8">BUILD: PARCEL v20.9.4 - NO EasyPost - USPS + FedEx Retail - CHEAPEST=Lowest Price, BEST=Biggest Discount - Cheapest First - Cheapest To Most Expensive</small></footer>
<script>
let K1 = String.fromCharCode(85,80,83);
let K2 = String.fromCharCode(70,101,100,69,120);
let K3 = String.fromCharCode(85,83,80,83);
let currentLang = localStorage.getItem('lang67') || 'en';
const I18N = {
en: {
welcome_title:'Ship Smart with 67ship', welcome_sub:'Log in to get your best deal price. Member = 31% off retail.', stay:'Stay signed in', or_divider:'or', google_login:'Log in with Google', google_signup:'Sign up with Google', trouble:'Trouble logging in?', forgot:'Forgot password?', guest_title:'Just need one label?', guest_box_sub:'No account needed. Guest = 10% off retail.', guest_ship_btn:'Ship a Package as Guest →',
nav_api:'API Test', login_btn:'Log In', signup_btn:'Create a FREE account', hero_pill:'SIMPLE SHIPPING - BEST DEAL PRICE', hero_title:'Cheap shipping,', hero_title_blue:'without', hero_title_orange:'the hassle.', hero_sub:'The lowest / best deal price for your package. Create a free account, buy your label in minutes, drop it off, done.', hero_create:'Create Free Account →', hero_ship:'Ship a Package', trust1:'✓ No hidden fees', trust2:'✓ All major carriers', trust3:'✓ Live API rates', how_title:'How it works', how_sub:'Three steps, done in minutes.', how1_title:'1. Create free account', how1_text:'Name, email, password. No card to start.', how2_title:'2. Enter your package', how2_text:'From, to, weight, box size. Rates come from the live API.', how3_title:'3. Buy & print label', how3_text:'Pick a carrier. Print, stick, drop off.', signup_title:'Create a FREE account', signup_sub:'Join 67ship in under a minute. Member = 31% off retail.', label_name:'Full Name', label_first:'First Name', label_last:'Last Name', label_email:'Email', label_pass:'Password', signup_btn2:'Create Free Account →', have_account:'Already have an account?', login_link:'Log in', login_title:'Log in', login_title2:'Welcome Back to 67ship', login_sub:'Welcome back to 67ship.', login_btn2:'Log In →', no_account:'No account?', signup_link:'Create free account', terms1:'By creating an account you agree to our', terms2:'and', hi:'Hi,', dash_sub:'This is your dashboard.', dash_ship_title:'Ship a package', dash_ship_text:'Start a new label.', dash_ship_btn:'New Shipment →', dash_shipments_title:'Your shipments', view_all:'View All', dash_api_title:'API Test', test_api_btn:'Test API →', ship_title:'Ship a package', ship_sub:'Rates come from the live API via the server.', owner_on:'Owner ON - My Cost', owner_off:'Owner OFF - Customer Prices', show_member:'Show Member Prices Instead', show_guest:'Show Guest Prices Instead', guest_note:'Guest checkout works. No account needed. You just need a sender address for the label.', sender_title:'Sender Address', sender_sub:'This goes on the label as the return address. Plain typing. No popup. No Google cost.', sender_name:'Sender Full Name', sender_street:'Sender Street Address', sender_apt:'Apt / Suite (Optional)', sender_city:'Sender City', sender_state:'Sender State', sender_zip:'Sender ZIP', receiver_title:'Receiver Address', receiver_sub:'Where is it going? Type street + city, e.g. 338 Sycamore Brookville. Tap a suggestion to use it, or press Tab / Enter to keep what you typed - still 1 token for this address.', receiver_name:'Receiver Full Name', receiver_street:'Receiver Street Address', receiver_city:'Receiver City', receiver_state:'Receiver State', receiver_zip:'Receiver ZIP', weight_label:'Weight', box_label:'Box Size (in)', live_title:'Live price update when you change box size', live_sub:'watch the price change live.', billable:'Billable:', dim_label:'Dim:', starting_label:'Starting at', get_rates:'Get Live Rates →', checkout_title:'Checkout', checkout_sub:'Enter your card to buy this label. Guest checkout works.', email_label:'Email For Label', card_name:'Cardholder Name', card_num:'Card Number', expiry:'Expiry', cvc:'CVC', billing_zip:'Billing ZIP', pay_btn:'Pay →', secure:'🔒 Secure checkout • Card info is not saved on this device', test_note:'Live mode - real card is charged via Stripe. Payout goes to Chase. Billing ZIP must match card.', back_rates:'← Back to Rates', shipments_title:'Your shipments', shipments_sub:'All your labels in one place.', back_dash:'← Back to Dashboard', api_title:'API Test', api_sub:'This page does NOT ask for your key. The key lives on the server in Render Environment Variables. This page just asks the server "is the API connected?" and shows the server\\'s answer. No key ever appears in the browser or in index.js.', api_btn:'Test API On Server →', api_note:'To set the key: Render > Your Service > Environment > Add CARRIER_API_URL and CARRIER_API_KEY > Save > Redeploy. For address autocomplete add GOOGLE_API_KEY the same way.', footer_tag:'Cheap shipping, without the hassle.', footer_sub:'Simple, transparent 67ship rates.', choose_service:'Choose a Service', sort_by:'Sort by:', sort_best:'Best', sort_cheapest:'Cheapest', buy_label:'Buy Label →', save_line:'Save', deepest:'Deepest discount available', owner_only:'Owner ON - My Cost', from_label:'From:', to_label:'To:', total_label:'Total', guest_prices:'Showing GUEST prices - 10% off retail. Create free account to save more.', member_prices:'Showing MEMBER prices - 31% off retail. Create free account to get these prices.', shipments_empty:'No shipments yet.', ph_name:'Your full name', ph_first:'First', ph_last:'Last', ph_email:'you@email.com', ph_pass:'Create password', ph_pass2:'Password', ph_street:'Street address', ph_street_autocomplete:'Type street + city - e.g. 338 Sycamore Brookville', ph_apt:'Apt / Suite', ph_city:'City', ph_state:'CA', ph_zip:'91401', ph_to_name:'Who is it going to?', ph_email_label:'you@email.com - we send your label here', ph_card_name:'Name on card'
},
es: {
welcome_title:'Envía Inteligente con 67ship', welcome_sub:'Inicia sesión para obtener tu mejor precio. Miembro = 31% de descuento.', stay:'Mantener sesión iniciada', or_divider:'o', google_login:'Iniciar sesión con Google', google_signup:'Registrarse con Google', trouble:'¿Problemas para iniciar sesión?', forgot:'¿Olvidaste tu contraseña?', guest_title:'¿Solo necesitas una etiqueta?', guest_box_sub:'No necesitas cuenta. Invitado = 10% de descuento.', guest_ship_btn:'Enviar paquete como invitado →',
nav_api:'Prueba API', login_btn:'Iniciar sesión', signup_btn:'Crear cuenta gratis', hero_pill:'ENVÍO SIMPLE - MEJOR PRECIO', hero_title:'Envío barato,', hero_title_blue:'sin', hero_title_orange:'complicaciones.', hero_sub:'El precio más bajo / mejor oferta para tu paquete. Crea una cuenta gratis, compra tu etiqueta en minutos, entrégala y listo.', hero_create:'Crear cuenta gratis →', hero_ship:'Enviar un paquete', trust1:'✓ Sin cargos ocultos', trust2:'✓ Todas las paqueterías', trust3:'✓ Tarifas en vivo', how_title:'Cómo funciona', how_sub:'Tres pasos, listo en minutos.', how1_title:'1. Crea cuenta gratis', how1_text:'Nombre, correo, contraseña. Sin tarjeta para empezar.', how2_title:'2. Ingresa tu paquete', how2_text:'De, para, peso, tamaño de caja. Tarifas en vivo de la API.', how3_title:'3. Compra e imprime etiqueta', how3_text:'Elige paquetería. Imprime, pega, entrega.', signup_title:'Crear cuenta gratis', signup_sub:'Únete a 67ship en menos de un minuto. Miembro = 31% de descuento.', label_name:'Nombre completo', label_first:'Nombre', label_last:'Apellido', label_email:'Correo', label_pass:'Contraseña', signup_btn2:'Crear cuenta gratis →', have_account:'¿Ya tienes cuenta?', login_link:'Iniciar sesión', login_title:'Iniciar sesión', login_title2:'Bienvenido de nuevo a 67ship', login_sub:'Bienvenido de nuevo a 67ship.', login_btn2:'Iniciar sesión →', no_account:'¿No tienes cuenta?', signup_link:'Crear cuenta gratis', terms1:'Al crear una cuenta aceptas nuestros', terms2:'y', hi:'Hola,', dash_sub:'Este es tu panel.', dash_ship_title:'Enviar un paquete', dash_ship_text:'Empieza una etiqueta nueva.', dash_ship_btn:'Nuevo envío →', dash_shipments_title:'Tus envíos', view_all:'Ver todos', dash_api_title:'Prueba API', test_api_btn:'Probar API →', ship_title:'Enviar un paquete', ship_sub:'Las tarifas vienen de la API en vivo por el servidor.', owner_on:'Propietario ON - Mi costo', owner_off:'Propietario OFF - Precios de cliente', show_member:'Mostrar precios de miembro', show_guest:'Mostrar precios de invitado', guest_note:'El pago como invitado funciona. No necesitas cuenta. Solo necesitas dirección del remitente para la etiqueta.', sender_title:'Dirección del remitente', sender_sub:'Esto va en la etiqueta como dirección de retorno. Escritura normal. Sin ventana emergente. Sin costo de Google.', sender_name:'Nombre completo del remitente', sender_street:'Dirección del remitente', sender_apt:'Apt / Suite (Opcional)', sender_city:'Ciudad del remitente', sender_state:'Estado del remitente', sender_zip:'Código postal del remitente', receiver_title:'Dirección del destinatario', receiver_sub:'¿A dónde va? Escribe calle + ciudad, ej. 338 Sycamore Brookville. Toca una sugerencia para usarla, o pulsa Tab / Enter para quedarte con lo que escribiste.', receiver_name:'Nombre completo del destinatario', receiver_street:'Dirección del destinatario', receiver_city:'Ciudad del destinatario', receiver_state:'Estado del destinatario', receiver_zip:'Código postal del destinatario', weight_label:'Peso', box_label:'Tamaño de caja (pulg)', live_title:'Precio en vivo cuando cambias el tamaño de caja', live_sub:'mira cómo cambia el precio en vivo.', billable:'Facturable:', dim_label:'Dim:', starting_label:'Desde', get_rates:'Ver tarifas en vivo →', checkout_title:'Pago', checkout_sub:'Ingresa tu tarjeta para comprar esta etiqueta. El pago como invitado funciona.', email_label:'Correo para la etiqueta', card_name:'Nombre en la tarjeta', card_num:'Número de tarjeta', expiry:'Vencimiento', cvc:'CVC', billing_zip:'Código postal de facturación', pay_btn:'Pagar →', secure:'🔒 Pago seguro • La tarjeta no se guarda en este dispositivo', test_note:'Modo prueba - usa tarjeta de prueba 4242 4242 4242 4242, cualquier fecha futura, cualquier CVC. No se cobra ninguna tarjeta real en esta versión.', back_rates:'← Volver a tarifas', shipments_title:'Tus envíos', shipments_sub:'Todas tus etiquetas en un lugar.', back_dash:'← Volver al panel', api_title:'Prueba API', api_sub:'Esta página NO pide tu clave. La clave vive en el servidor en Variables de Entorno de Render. Esta página solo pregunta al servidor "¿está conectada la API?" y muestra la respuesta del servidor. Nunca aparece ninguna clave en el navegador ni en index.js.', api_btn:'Probar API en servidor →', api_note:'Para poner la clave: Render > Tu servicio > Environment > Agrega CARRIER_API_URL y CARRIER_API_KEY > Guardar > Redeploy. Para autocompletar agrega GOOGLE_API_KEY igual.', footer_tag:'Envío barato, sin complicaciones.', footer_sub:'Tarifas simples y transparentes de 67ship.', choose_service:'Elige un servicio', sort_by:'Ordenar por:', sort_best:'Mejor', sort_cheapest:'Más barato', buy_label:'Comprar etiqueta →', save_line:'Ahorra', deepest:'Mejor descuento disponible', owner_only:'Propietario ON - Mi costo', from_label:'De:', to_label:'Para:', total_label:'Total', guest_prices:'Mostrando precios de INVITADO - 10% de descuento. Crea cuenta gratis para ahorrar más.', member_prices:'Mostrando precios de MIEMBRO - 31% de descuento. Crea cuenta gratis para obtener estos precios.', shipments_empty:'Aún no hay envíos.', ph_name:'Tu nombre completo', ph_first:'Nombre', ph_last:'Apellido', ph_email:'tu@correo.com', ph_pass:'Crea contraseña', ph_pass2:'Contraseña', ph_street:'Dirección', ph_street_autocomplete:'Escribe calle + ciudad - ej. 338 Sycamore Brookville', ph_apt:'Apt / Suite', ph_city:'Ciudad', ph_state:'CA', ph_zip:'91401', ph_to_name:'¿Para quién es?', ph_email_label:'tu@correo.com - te enviamos tu etiqueta aquí', ph_card_name:'Nombre en la tarjeta'
}
};
function t(k){ if(I18N[currentLang] && I18N[currentLang][k]) return I18N[currentLang][k]; if(I18N['en'][k]) return I18N['en'][k]; return k; }
function setLang(lang){ currentLang=lang; localStorage.setItem('lang67',lang); let enBtn=document.getElementById('langEnBtn'); let esBtn=document.getElementById('langEsBtn'); if(enBtn) enBtn.classList.toggle('active',lang==='en'); if(esBtn) esBtn.classList.toggle('active',lang==='es'); document.querySelectorAll('[data-i18n]').forEach(el=>{ let k=el.getAttribute('data-i18n'); let v=t(k); if(v && v!==k) el.textContent=v; }); document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ let k=el.getAttribute('data-i18n-ph'); let v=t(k); if(v && v!==k) el.placeholder=v; }); updatePriceToggleUI(); updateTierBadge(); updateBanners(); if(lastRates.length) drawRates(lastRates); }
let user = JSON.parse(localStorage.getItem('u67')||'null');
function checkIsOwner(u){ if(!u) return false; let n=(u.name||'').toLowerCase(); let e=(u.email||'').toLowerCase(); if(u.isOwner) return true; if(n.includes('wesley') && n.includes('claggett')) return true; if(e==='wesley@67ship.com' || e==='sales@67ship.com' || e==='info@67ship.com') return true; return false; }
if(user){ let shouldOwner = checkIsOwner(user); if(shouldOwner && !user.isOwner){ user.isOwner = true; localStorage.setItem('u67', JSON.stringify(user)); } }
let ships = JSON.parse(localStorage.getItem('s67')||'[]');
let showMember = user ? true : false;
let ownerView = false;
let liveTimer = null;
let lastRates = [];
let lastKey = '';
let sortMode = 'cheapest';
let selectedIdx = 0;
let pendingOrder = null;
let GOOGLE_API_KEY = '';
let autocompleteDebounce = null;
let recvSession = null;
let lastRecvSuggestions = [];
function newToken(){ if(window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID(); return 'sess-'+Date.now()+'-'+Math.floor(Math.random()*1000000); }
function isOwnerUser(){ return !!(user && user.isOwner); }
function isShowingOwnerPrice(){ return isOwnerUser() && ownerView; } // v20.9.1 - owner still sees my cost, just no WARP word in UI
function getRetailMultiplier(){ return 2.0; }
function getTierLabel(){ if(isShowingOwnerPrice()) return t('owner_on'); if(!user) return 'GUEST - 10% Off'; return 'MEMBER - 31% Off'; }
function carrierLogo(carrier){ let file=''; let label=carrier||'Parcel'; let fbStyle='background:#0f172a;color:#fff'; let cls=''; if(carrier===K1){ file='up'+'s.png'; fbStyle='background:#351C15;color:#FFC72C'; cls='c1'; } else if(carrier===K2){ file='fed'+'ex.png'; fbStyle='background:#4D148C;color:#fff'; cls='c2'; } else if(carrier===K3){ file='us'+'ps.png'; fbStyle='background:#004B87;color:#fff'; cls='c3'; } else { return '<span class="carrierlogo">'+label+'</span>'; } let fallback = '<span class="carrierlogo" style="'+fbStyle+';display:none">'+label+'</span>'; return '<span class="carrier-img '+cls+'"><img src="/images/'+file+'?v=20" alt="'+label+'" onerror="this.style.display=\\'none\\';this.nextElementSibling.style.display=\\'inline-flex\\'">'+fallback+'</span>'; }
function cleanService(raw){ let orig=(raw||''); let lower=orig.toLowerCase(); let isPickup=/pick\\s?up/.test(lower); let s=orig; s=s.replace(/Dropoff\\s+at\\s+Post\\s+Office/gi,''); s=s.replace(/Pickup\\s+at\\s+Post\\s+Office/gi,''); s=s.replace(/at\\s+Post\\s+Office/gi,''); s=s.replace(/[\\u2013\\u2014-]\\s*Dropoff\\s+at\\s+\\w+/gi,''); s=s.replace(/[\\u2013\\u2014-]\\s*Drop\\s?off\\s+at\\s+\\w+/gi,''); s=s.replace(/Dropoff\\s+at\\s+\\w+/gi,''); s=s.replace(/Drop\\s?off\\s+at\\s+\\w+/gi,''); s=s.replace(/[\\u2013\\u2014-]\\s*Dropoff/gi,''); s=s.replace(/Dropoff/gi,''); s=s.replace(/Drop\\s?off/gi,''); s=s.replace(/[\\u2013\\u2014-]\\s*Pickup\\s+at\\s+\\w+/gi,''); s=s.replace(/Pickup\\s+at\\s+\\w+/gi,''); s=s.replace(/[\\u2013\\u2014-]\\s*Pickup/gi,''); s=s.replace(/Pickup/gi,''); let carrier='Parcel'; let lowOrig=orig.toLowerCase(); if(lowOrig.includes(K3.toLowerCase())) carrier=K3; else if(lowOrig.includes(K1.toLowerCase())) carrier=K1; else if(lowOrig.includes(K2.toLowerCase())) carrier=K2; s=s.split(K3).join('').split(K3.toLowerCase()).join('').split(K1).join('').split(K1.toLowerCase()).join('').split(K2).join('').split(K2.toLowerCase()).join(''); s=s.replace(/[\\u2013\\u2014-]{2,}/g,' ').replace(/\\s{2,}/g,' ').trim(); s=s.replace(/^[\\u2013\\u2014\\s-]+/,'').replace(/[\\u2013\\u2014\\s-]+$/,'').trim(); if(!s) s='Parcel'; return {carrier:carrier, service:s, isPickup:isPickup}; }
function displayName(r){ if(r.carrier===K3) return r.service; if(r.carrier==='Parcel') return r.service; return r.carrier+' '+r.service; }
function getInsurance(carrier, service){ let s=(service||'').toLowerCase(); if(carrier===K1){ if(s.includes('ground saver') || s.includes('saver')) return 50; if(s.includes('mail innovations')) return 0; return 100; } if(carrier===K2){ if(s.includes('ground economy')) return 100; return 100; } if(carrier===K3){ if(s.includes('parcel select')) return 0; if(s.includes('first-class') || s.includes('first class')) return 0; if(s.includes('ground advantage')) return 100; if(s.includes('priority')) return 100; if(s.includes('express')) return 100; return 100; } return 0; }
function getInsuranceText(carrier, service){ let amt=getInsurance(carrier, service); if(amt===0){ return currentLang==='es' ? 'Sin seguro incluido' : 'No included insurance'; } if(currentLang==='es') return '$'+amt+' seguro incluido'; return '$'+amt+' included insurance'; }
function parseEtaDays(eta){ if(!eta) return 5; let m=eta.match(/(\\d{4})-(\\d{2})-(\\d{2})/); if(m){ let d=new Date(m[1],m[2]-1,m[3]); let today=new Date(); today.setHours(0,0,0,0); return Math.max(0, Math.round((d-today)/86400000)); } return 5; }
function formatEta(eta){ if(!eta) return 'Estimated delivery -'; let m=eta.match(/(\\d{4})-(\\d{2})-(\\d{2})/); if(m){ let d=new Date(m[1],m[2]-1,m[3]); let days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']; let daysEs=['domingo','lunes','martes','miércoles','jueves','viernes','sábado']; let useDays = currentLang==='es' ? daysEs : days; if(currentLang==='es') return 'Entrega estimada <b>'+useDays[d.getDay()]+' '+(d.getMonth()+1)+'/'+d.getDate()+' a las 6:00 PM</b> si se envía el '+new Date().toLocaleDateString('en-US',{month:'numeric',day:'numeric'}); return 'Estimated delivery <b>'+useDays[d.getDay()]+' '+(d.getMonth()+1)+'/'+d.getDate()+' by 6:00 PM</b> if shipped on '+new Date().toLocaleDateString('en-US',{month:'numeric',day:'numeric'}); } return 'Estimated delivery <b>'+eta+'</b>'; }
function updatePriceToggleUI(){let txt=document.getElementById('priceToggleText'); let btn=document.getElementById('priceToggleBtn'); if(!txt) return; if(showMember){ txt.textContent=t('member_prices'); if(btn) btn.textContent=t('show_guest'); } else { txt.textContent=t('guest_prices'); if(btn) btn.textContent=t('show_member'); }}
function go(p){
  // Rates is a sidebar shortcut - same Ship page, scrolled to live rates
  if(p==='rates'){ p='ship'; window._goRatesScroll=true; }
  else { window._goRatesScroll=false; }
  closeMobileMenu();
  ['home','signup','login','dash','ship','shipments','api','checkout','settings','support'].forEach(x=>{let el=document.getElementById('page-'+x); if(el) el.classList.toggle('hidden',x!==p);});
  if(p==='dash')renderDash(); if(p==='shipments')renderShips(); if(p==='settings')renderSettings(); if(p==='ship'){checkApi(); updateTierBadge(); updateBanners(); updatePriceToggleUI(); if(!lastRates.length) showRates(); else drawRates(lastRates); if(window._goRatesScroll){ setTimeout(()=>{ let rl=document.getElementById('rateList'); if(rl) rl.scrollIntoView({behavior:'smooth'}); }, 350); }} if(p==='api')checkApi(); if(p==='checkout'){ let em=document.getElementById('coEmail'); if(em && user && user.email){ em.value=user.email; } } window.scrollTo(0,0); updateTop(); updateSidebar(p);
}
function toggleMobileMenu(){ document.body.classList.toggle('mobile-menu-open'); }
function closeMobileMenu(){ document.body.classList.remove('mobile-menu-open'); }
function sidebarGo(p){
  if(p==='rates'){ go('rates'); return; }
  if(p==='shipments'){ go('shipments'); return; }
  go(p);
}
function updateSidebar(p){ window._lastPage=p;
  let show = !!user && ['dash','ship','shipments','api','checkout','settings','support'].includes(p);
  document.body.classList.toggle('has-sidebar', show);
  // Active highlight: Ship page highlights Ship, Reports highlights Reports (shipments)
  let active = p;
  if(p==='ship' && window._goRatesScroll) active='rates';
  document.querySelectorAll('.side-link').forEach(el=>{ el.classList.toggle('active', el.getAttribute('data-side')===active); });
  let colBtn = document.querySelector('.side-collapse');
  if(colBtn){ let isCol = document.body.classList.contains('sidebar-collapsed'); colBtn.innerHTML = '<span class="arrow">'+(isCol?'→':'◀')+'</span><span class="lbl">'+(isCol?'Expand':'Collapse')+'</span>'; }
}
function toggleSidebar(){
  document.body.classList.toggle('sidebar-collapsed');
  updateSidebar(window._lastPage||'dash');
}
function renderSettings(){
  let el=document.getElementById('settingsAccount'); if(!el) return;
  if(!user){ el.textContent='Not logged in - create a free account to get Member prices.'; return; }
  el.innerHTML='Name: '+(user.name||'')+'<br>Email: '+(user.email||'')+'<br>Price: '+(showMember?'Member - 31% off retail':'Guest - 10% off retail')+(user.isOwner?' <br>Owner account':'');
  let o=document.getElementById('settingsOwner'); if(o) o.textContent='Owner view is '+(ownerView?'ON - showing My Cost':'OFF - showing customer prices')+'.';
}
// Keep track of last page for collapse button
(function(){ let _origGo = go; window._goWrap = _origGo; })();
function updateBanners(){let ob=document.getElementById('ownerBanner'); let cb=document.getElementById('customerBanner'); let nb=document.getElementById('normalBanner'); if(!ob) return; if(isShowingOwnerPrice()){ ob.classList.remove('hidden'); cb.classList.add('hidden'); nb.classList.add('hidden'); } else if(isOwnerUser() && !ownerView){ ob.classList.add('hidden'); cb.classList.remove('hidden'); nb.classList.add('hidden'); } else { ob.classList.add('hidden'); cb.classList.add('hidden'); nb.classList.remove('hidden'); } updateOwnerTestBtn(); updatePriceToggleUI();}
function updateOwnerTestBtn(){let wrap=document.getElementById('ownerTestWrap'); let shipBtn=document.getElementById('ownerTestBtn'); if(isOwnerUser()){ if(wrap) wrap.classList.remove('hidden'); if(shipBtn){ shipBtn.textContent = 'Owner'; shipBtn.style.background = ownerView ? '#0f172a' : '#fff'; shipBtn.style.color = ownerView ? '#fff' : '#0f172a'; } } else { if(wrap) wrap.classList.add('hidden'); }}
function toggleOwnerView(){ if(!isOwnerUser()) return; ownerView = !ownerView; updateBanners(); updateTierBadge(); updateTop(); if(lastRates.length) drawRates(lastRates); else { let shipPage=document.getElementById('page-ship'); if(shipPage && !shipPage.classList.contains('hidden')) showRates(); } }
function updateTierBadge(){let b=document.getElementById('priceTierBadge'); if(b) b.textContent = getTierLabel();}
function updateTop(){let b=document.getElementById('topBtns'); if(user){let ownerBtn = user.isOwner ? '<button class="owner-toggle '+(ownerView ? 'on' : 'off')+'" onclick="toggleOwnerView()">Owner</button>' : ''; b.innerHTML='<div class="user-area"><div class="user-line">'+ownerBtn+'</div><div class="user-actions"><button class="btn btn-small" onclick="logout()">Log Out</button></div></div>';} else {b.innerHTML='<button class="btn2" onclick="go(\\'login\\')">'+t('login_btn')+'</button> <button class="btn-outline-blue" onclick="go(\\'signup\\')">'+t('signup_btn')+'</button>';}}
function toggleEye(id){ let el=document.getElementById(id); if(el) el.type = el.type==='password' ? 'text' : 'password'; }
function signup(){let f=document.getElementById('suFirst') ? document.getElementById('suFirst').value.trim() : ''; let l=document.getElementById('suLast') ? document.getElementById('suLast').value.trim() : ''; let n=(f+' '+l).trim(); let e=document.getElementById('suEmail').value.trim(); let p=document.getElementById('suPass').value; if(!f||!l||!e||!p){document.getElementById('suMsg').textContent= currentLang==='es' ? 'Por favor llena nombre, apellido, correo y contraseña.' : 'Please fill in first name, last name, email and password.';return;} let newUser={name:n,email:e,pass:p}; if(checkIsOwner(newUser)) newUser.isOwner = true; user=newUser; localStorage.setItem('u67',JSON.stringify(user)); ownerView = false; showMember = true; lastRates=[]; lastKey=''; go('dash');}
function login(){let e=document.getElementById('liEmail').value.trim(),p=document.getElementById('liPass').value; if(user && user.email===e && user.pass===p){ if(checkIsOwner(user) && !user.isOwner){ user.isOwner=true; localStorage.setItem('u67',JSON.stringify(user)); } ownerView = false; showMember = true; lastRates=[]; lastKey=''; go('dash');} else if(!user){document.getElementById('liMsg').textContent= currentLang==='es' ? 'No se encontró cuenta. Crea una cuenta gratis primero.' : 'No account found. Create a free account first.';} else {document.getElementById('liMsg').textContent= currentLang==='es' ? 'Correo o contraseña incorrectos.' : 'Wrong email or password.';}}
function loginFromHome(){let e=document.getElementById('homeEmail').value.trim(),p=document.getElementById('homePass').value; let msg=document.getElementById('homeLoginMsg'); if(!user){ if(msg) msg.textContent = currentLang==='es' ? 'No se encontró cuenta. Crea una cuenta gratis primero.' : 'No account found. Create a free account first.'; return; } if(user.email===e && user.pass===p){ if(checkIsOwner(user) && !user.isOwner){ user.isOwner=true; localStorage.setItem('u67',JSON.stringify(user)); } ownerView=false; showMember=true; lastRates=[]; lastKey=''; if(msg) msg.textContent=''; go('dash'); } else { if(msg) msg.textContent = currentLang==='es' ? 'Correo o contraseña incorrectos.' : 'Wrong email or password.'; } }
function googleLogin(){ let msg=document.getElementById('homeLoginMsg'); if(msg) msg.textContent = currentLang==='es' ? 'Google login viene pronto - por ahora usa correo y contraseña.' : 'Google login coming soon - for now use email + password.'; let msg2=document.getElementById('liMsg'); if(msg2) msg2.textContent = currentLang==='es' ? 'Google login viene pronto.' : 'Google login coming soon.'; }
function googleSignup(){ let msg=document.getElementById('suMsg'); if(msg) msg.textContent = currentLang==='es' ? 'Google signup viene pronto - por ahora usa nombre, correo y contraseña.' : 'Google signup coming soon - for now use name, email + password.'; }
function forgotPass(){ alert(currentLang==='es' ? '¿Olvidaste tu contraseña? Por ahora crea una cuenta nueva con el mismo correo.' : 'Forgot password? For now create a new account with the same email.'); }
function logout(){ document.body.classList.remove("has-sidebar"); document.body.classList.remove("sidebar-collapsed");user=null; ownerView=false; showMember=false; lastRates=[]; lastKey=''; localStorage.removeItem('u67'); go('home');}
function renderDash(){if(!user){go('login');return;} document.getElementById('dashName').textContent=user.name.split(' ')[0]; let badge=document.getElementById('dashBadge'); if(badge){ if(user.isOwner){ badge.innerHTML='<span style="font-size:14px;background:#0f172a;color:#fff;padding:4px 10px;border-radius:999px;font-weight:800">Owner</span>'; } else { badge.innerHTML='<span style="font-size:14px">Member</span>'; } } let sc=document.getElementById('shipCount'); if(sc){ if(currentLang==='es') sc.textContent=ships.length+' envío'+(ships.length===1?'':'s'); else sc.textContent=ships.length+' shipment'+(ships.length===1?'':'s'); } checkApi();}
async function checkApi(){try{let r=await fetch('/api/status'); let j=await r.json(); let src=document.getElementById('rateSource'); let st=document.getElementById('apiStatus'); if(j.configured){if(src){src.textContent= currentLang==='es' ? 'API EN VIVO CONECTADA (servidor)' : 'LIVE API CONNECTED (server)'; src.className='badge';} if(st) st.textContent= currentLang==='es' ? 'API conectada en servidor' : 'API connected on server';} else {if(src){src.textContent= currentLang==='es' ? 'SIN CLAVE API - NO HABRÁ TARIFAS' : 'NO API KEY - NO RATES WILL SHOW'; src.className='badge badge-off';} if(st) st.textContent= currentLang==='es' ? 'Aún no hay clave API en servidor' : 'No API key on server yet';}}catch(e){}}
async function loadGoogleKey(){ try{ let r=await fetch('/api/config'); let j=await r.json(); GOOGLE_API_KEY=j.googleApiKey||''; if(GOOGLE_API_KEY){ setupAddressAutocomplete(); } }catch(e){} }
function hasStreetNameForToken(v){ let s=(v||'').trim(); if(!s) return false; let parts=s.split(/\\s+/); if(parts.length<2){ if(parts.length===1 && /^[A-Za-z]{4,}$/.test(parts[0])) return true; return false; } let afterFirst=parts.slice(1).join(' '); let lettersOnly=afterFirst.replace(/[^A-Za-z]/g,''); if(lettersOnly.length>=3) return true; return false; }
function closeReceiverDropdown(){ let dd=document.getElementById('toAddrDropdown'); if(dd){ dd.classList.add('hidden'); dd.innerHTML=''; } lastRecvSuggestions=[]; }
function setupAddressAutocomplete(){ let toInput=document.getElementById('toAddr'); if(!toInput) return; toInput.addEventListener('input', function(){ handleAddressInput(this, document.getElementById('toAddrDropdown'), 'to'); }); toInput.addEventListener('paste', function(){ setTimeout(function(){ handleAddressInput(toInput, document.getElementById('toAddrDropdown'), 'to'); }, 0); }); toInput.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); closeReceiverDropdown(); let city=document.getElementById('toCity'); if(city) city.focus(); } if(e.key==='Escape'){ e.preventDefault(); closeReceiverDropdown(); } if(e.key==='Tab'){ closeReceiverDropdown(); } }); toInput.addEventListener('blur', function(){ setTimeout(function(){ let ae=document.activeElement; if(ae && ae.closest && ae.closest('.autocomplete-item')) return; closeReceiverDropdown(); }, 250); }); document.addEventListener('click', function(e){ if(!e.target.closest('.addr-autocomplete-wrap')){ let dd=document.getElementById('toAddrDropdown'); if(dd && !dd.classList.contains('hidden')) closeReceiverDropdown(); } }); }
function hideAllDropdowns(){ let a=document.getElementById('fromAddrDropdown'); let b=document.getElementById('toAddrDropdown'); if(a) a.classList.add('hidden'); if(b) b.classList.add('hidden'); }
function handleAddressInput(inputEl, dropdownEl, type){ if(!GOOGLE_API_KEY || !dropdownEl) return; let v=inputEl.value; let trimmed=v.trim(); if(!trimmed){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; recvSession=null; return; } if(!hasStreetNameForToken(trimmed)){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; return; } if(!recvSession) recvSession=newToken(); if(autocompleteDebounce) clearTimeout(autocompleteDebounce); autocompleteDebounce=setTimeout(function(){ fetchPredictions(trimmed, dropdownEl, type); }, 250); }
async function fetchPredictions(query, dropdownEl, type){ try{ let res=await fetch('https://places.googleapis.com/v1/places:autocomplete', { method:'POST', headers:{ 'Content-Type':'application/json', 'X-Goog-Api-Key': GOOGLE_API_KEY, 'X-Goog-FieldMask':'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat' }, body: JSON.stringify({ input: query, sessionToken: recvSession, regionCode:'US', languageCode: currentLang==='es' ? 'es' : 'en' }) }); let data=await res.json(); let sug=data.suggestions||[]; if(!sug.length){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; return; } lastRecvSuggestions=sug.map(function(s){ return s.placePrediction; }); let h='<div class="autocomplete-item" id="recvCloseRow" style="background:#f8fafc;font-weight:800;text-align:center">X Close - keep what you typed, same 1 token</div>'; for(let i=0;i<sug.length;i++){ let p=sug[i].placePrediction; let pid=p.placeId; let main=p.structuredFormat ? p.structuredFormat.mainText.text : p.text.text; let sec=p.structuredFormat ? p.structuredFormat.secondaryText.text : ''; h+='<div class="autocomplete-item" data-place="'+pid+'" data-type="'+type+'"><b>'+main+'</b><small>'+sec+'</small></div>'; } dropdownEl.innerHTML=h; dropdownEl.classList.remove('hidden'); let closeRow=document.getElementById('recvCloseRow'); if(closeRow){ closeRow.addEventListener('click', function(e){ e.stopPropagation(); closeReceiverDropdown(); }); } let items=dropdownEl.querySelectorAll('.autocomplete-item'); items.forEach(function(item){ if(item.id==='recvCloseRow') return; item.addEventListener('click', function(){ let pid=item.getAttribute('data-place'); let typ=item.getAttribute('data-type'); lastRecvSuggestions=[]; selectPrediction(pid, typ); }); }); }catch(e){} }
async function selectPrediction(placeId, type){ hideAllDropdowns(); let tokenForDetails=recvSession; try{ let res=await fetch('https://places.googleapis.com/v1/places/'+placeId+'?sessionToken='+encodeURIComponent(tokenForDetails||''), { method:'GET', headers:{ 'X-Goog-Api-Key': GOOGLE_API_KEY, 'X-Goog-FieldMask':'addressComponents,formattedAddress' } }); let data=await res.json(); let comps=data.addressComponents||[]; let streetNum='', route='', city='', state='', zip='', zipSuffix='', apt=''; comps.forEach(function(c){ let tt=c.types||[]; if(tt.includes('street_number')) streetNum=c.longText||c.shortText||''; if(tt.includes('route')) route=c.longText||c.shortText||''; if(tt.includes('locality')) city=c.longText||''; if(tt.includes('postal_town')) city=c.longText||''; if(tt.includes('administrative_area_level_1')) state=c.shortText||''; if(tt.includes('postal_code')) zip=c.longText||c.shortText||''; if(tt.includes('postal_code_suffix')) zipSuffix=c.longText||c.shortText||''; if(tt.includes('subpremise')) apt=c.longText||c.shortText||''; }); if(zip && zipSuffix && !zip.includes('-')) zip=zip+'-'+zipSuffix; let street=(streetNum+' '+route).trim(); if(type==='from'){ if(street) document.getElementById('fromAddr').value=street; if(city) document.getElementById('fromCity').value=city; if(state) document.getElementById('fromState').value=state; if(zip) document.getElementById('fromZip').value=zip; if(apt) document.getElementById('fromApt').value=apt; } else { if(street) document.getElementById('toAddr').value=street; if(city) document.getElementById('toCity').value=city; if(state) document.getElementById('toState').value=state; if(zip) document.getElementById('toZip').value=zip; } lastRecvSuggestions=[]; recvSession=null; scheduleLiveUpdate(); }catch(e){ lastRecvSuggestions=[]; recvSession=null; } }
function num(id){return parseFloat(document.getElementById(id).value)||0}
function val(id){ let el=document.getElementById(id); return el ? el.value.trim() : ''; }
function calcWeight(){let a=num('lbs')+num('oz')/16, d=num('len')*num('wid')*num('hei')/139, b=Math.max(a,d,0.1); return {a:a,d:d,b:b}}
function renderWeight(){if(!document.getElementById('billable'))return; let s=calcWeight(); document.getElementById('billable').textContent=s.b.toFixed(2)+' lb'; document.getElementById('dim').textContent=s.d.toFixed(2)+' lb';}
const PKG_TYPES = {
  custom:{carrier:null,lock:false,note:''},
  envelope:{carrier:null,lock:false,note:'Enter your envelope / soft pack size. Size stays editable.'},
  tube:{carrier:null,lock:false,note:'Enter your tube size. Size stays editable.'},
  usps_small:{carrier:'USPS',lock:true,L:8.625,W:5.375,H:1.625,note:'USPS Small Flat Rate - size locked. Only USPS rates will show.'},
  usps_medium:{carrier:'USPS',lock:true,L:11,W:8.5,H:5.5,note:'USPS Medium Flat Rate - size locked. Only USPS rates will show.'},
  usps_large:{carrier:'USPS',lock:true,L:12.25,W:12.25,H:6,note:'USPS Large Flat Rate - size locked. Only USPS rates will show.'},
  usps_env:{carrier:'USPS',lock:true,L:12.5,W:9.5,H:0.5,note:'USPS Flat Rate Envelope - size locked. Only USPS rates will show.'},
  usps_legal:{carrier:'USPS',lock:true,L:15,W:9.5,H:0.5,note:'USPS Legal Flat Rate Envelope - size locked. Only USPS rates will show.'},
  usps_padded:{carrier:'USPS',lock:true,L:12.5,W:9.5,H:1,note:'USPS Padded Flat Rate Envelope - size locked. Only USPS rates will show.'},
  usps_exp_env:{carrier:'USPS',lock:true,L:12.5,W:9.5,H:0.5,note:'USPS Express Flat Rate Envelope - size locked. Only USPS rates will show.'},
  usps_exp_legal:{carrier:'USPS',lock:true,L:15,W:9.5,H:0.5,note:'USPS Express Legal Flat Rate Envelope - size locked. Only USPS rates will show.'},
  usps_exp_padded:{carrier:'USPS',lock:true,L:12.5,W:9.5,H:1,note:'USPS Express Padded Flat Rate Envelope - size locked. Only USPS rates will show.'},
  ups_env:{carrier:'UPS',lock:true,L:15,W:10,H:0.5,note:'UPS Express Envelope - size locked. Only UPS rates will show.'},
  ups_small:{carrier:'UPS',lock:true,L:13,W:11,H:2,note:'UPS Small Express Box - size locked. Only UPS rates will show.'},
  ups_medium:{carrier:'UPS',lock:true,L:16,W:11,H:3,note:'UPS Medium Express Box - size locked. Only UPS rates will show.'},
  ups_large:{carrier:'UPS',lock:true,L:18,W:13,H:3,note:'UPS Large Express Box - size locked. Only UPS rates will show.'},
  ups_tube:{carrier:'UPS',lock:true,L:38,W:6,H:6,note:'UPS Express Tube - size locked. Only UPS rates will show.'},
  ups_pak:{carrier:'UPS',lock:true,L:16,W:12.75,H:2,note:'UPS Express Pak - size locked. Only UPS rates will show.'},
  fedex_env:{carrier:'FedEx',lock:true,L:12.5,W:9.5,H:0.5,note:'FedEx Envelope - size locked. Only FedEx rates will show.'},
  fedex_pak:{carrier:'FedEx',lock:true,L:15.5,W:12,H:1,note:'FedEx Pak - size locked. Only FedEx rates will show.'},
  fedex_small:{carrier:'FedEx',lock:true,L:12.375,W:10.875,H:1.5,note:'FedEx Small Box - size locked. Only FedEx rates will show.'},
  fedex_medium:{carrier:'FedEx',lock:true,L:13.25,W:11.5,H:2.375,note:'FedEx Medium Box - size locked. Only FedEx rates will show.'},
  fedex_large:{carrier:'FedEx',lock:true,L:17.5,W:12.38,H:3,note:'FedEx One Rate Large Box - size locked. Only FedEx rates will show. Free box from FedEx. One Rate - same price anywhere in US.'},
  fedex_xlarge:{carrier:'FedEx',lock:true,L:21.75,W:16.75,H:3.5,note:'FedEx Extra Large Box - size locked. Only FedEx rates will show.'},
  fedex_tube:{carrier:'FedEx',lock:true,L:38,W:6,H:6,note:'FedEx Tube - size locked. Only FedEx rates will show.'},
  fedex_onerate_env:{carrier:'FedEx',lock:true,L:12.5,W:9.5,H:0.5,note:'FedEx One Rate Envelope - $12.75 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_pak:{carrier:'FedEx',lock:true,L:15.5,W:12,H:1,note:'FedEx One Rate Pak - $16.30 FedEx list. Free pak. Same price anywhere in US.'},
  fedex_onerate_xsmall:{carrier:'FedEx',lock:true,L:11.75,W:8.75,H:1.5,note:'FedEx One Rate Extra Small Box - $13.40 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_small:{carrier:'FedEx',lock:true,L:12.375,W:10.875,H:1.5,note:'FedEx One Rate Small Box - $19.55 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_medium:{carrier:'FedEx',lock:true,L:13.25,W:11.5,H:2.375,note:'FedEx One Rate Medium Box - $24.35 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_large:{carrier:'FedEx',lock:true,L:17.5,W:12.38,H:3,note:'FedEx One Rate Large Box - $32.05 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_xlarge:{carrier:'FedEx',lock:true,L:21.75,W:16.75,H:3.5,note:'FedEx One Rate Extra Large Box - $42.75 FedEx list. Free box. Same price anywhere in US.'},
  fedex_onerate_tube:{carrier:'FedEx',lock:true,L:38,W:6,H:6,note:'FedEx One Rate Tube - $42.75 FedEx list. Free tube. Same price anywhere in US.'}
};
function getPkgCarrier(){
  let sel=document.getElementById('pkgType');
  if(!sel) return null;
  let p=PKG_TYPES[sel.value];
  if(!p) return null;
  if(p.carrier==='USPS') return K3;
  if(p.carrier==='UPS') return K1;
  if(p.carrier==='FedEx') return K2;
  return null;
}
function applyPkgType(){
  let sel=document.getElementById('pkgType');
  if(!sel) return;
  let p=PKG_TYPES[sel.value] || PKG_TYPES.custom;
  let lenEl=document.getElementById('len'), widEl=document.getElementById('wid'), heiEl=document.getElementById('hei');
  let note=document.getElementById('pkgNote');
  if(p.lock){
    if(lenEl) lenEl.value=p.L;
    if(widEl) widEl.value=p.W;
    if(heiEl) heiEl.value=p.H;
    if(lenEl) lenEl.disabled=true;
    if(widEl) widEl.disabled=true;
    if(heiEl) heiEl.disabled=true;
  } else {
    if(lenEl) lenEl.disabled=false;
    if(widEl) widEl.disabled=false;
    if(heiEl) heiEl.disabled=false;
  }
  if(note) note.textContent=p.note||'';
  renderWeight();
  selectedIdx=0;
  if(lastRates.length) drawRates(lastRates);
  else scheduleLiveUpdate();
}
function togglePrice(){showMember=!showMember; updatePriceToggleUI(); if(lastRates.length) drawRates(lastRates);}
function setSort(mode){ sortMode=mode; selectedIdx=0; if(lastRates.length) drawRates(lastRates); }
function selectRate(i, price, carrier, service, isPickup){ selectedIdx=i; drawRates(lastRates); }
function drawRates(warpRates){
  lastRates=warpRates;
  let list=document.getElementById('rateList');
  if(!warpRates.length){ list.innerHTML='<p class="small">No live rates returned for this size.</p>'; document.getElementById('starting').textContent='-'; return; }
  let rows;
  if(isShowingOwnerPrice()){
    rows=warpRates.map((r,idx)=>({idx:idx, carrier:r.carrier, service:r.service, eta:r.eta, isPickup:r.isPickup, warpCost:Number(r.price||0), retail:Number(r.retail||0), showPrice:Number(r.price||0), savePct:0, hasRetail:!!r.retail}));
  } else {
    rows=warpRates.map((r,idx)=>{ let warpCost=Number(r.price||0); let retail=Number(r.retail||0); let hasRetail = retail>0; let floor=(warpCost+2.30)/0.971; let showPrice; let savePct; if(hasRetail){ let raw = showMember ? retail*0.69 : retail*0.90; showPrice=Math.max(raw,floor); if(showPrice>retail){ showPrice=retail; savePct=0; } else { savePct = Math.round((1 - showPrice/retail)*1000)/10; } } else { showPrice=floor; savePct = showMember ? 31 : 10; } return {idx:idx, carrier:r.carrier, service:r.service, eta:r.eta, isPickup:r.isPickup, warpCost:warpCost, retail:retail, showPrice:showPrice, savePct:savePct, hasRetail:hasRetail}; });
  }
  let pkgCarrier=getPkgCarrier();
  if(pkgCarrier){ rows=rows.filter(r=>r.carrier===pkgCarrier); }
  if(!rows.length){
    let label=pkgCarrier||'';
    list.innerHTML='<div class="ps-choose">'+t('choose_service')+'</div><p class="small">No '+label+' rates for this package. Try Custom / Box size.</p>';
    document.getElementById('starting').textContent='-';
    return;
  }
  let cheapestIdx = rows.slice().sort((a,b)=>a.showPrice-b.showPrice)[0].idx;
  // BEST = most value = biggest discount. CHEAPEST = lowest price only. No ETA, no price+speed score.
  function discountForBest(r){
    if(r.hasRetail && r.retail>0){
      if(isShowingOwnerPrice()){
        let floor=(r.warpCost+2.30)/0.971;
        let cust=Math.max(r.retail*0.69, floor);
        if(cust>r.retail) cust=r.retail;
        return { pct: (1-cust/r.retail)*100, saved: r.retail-cust };
      } else {
        return { pct: Number(r.savePct||0), saved: r.retail-r.showPrice };
      }
    }
    return { pct: -1, saved: 0 };
  }
  function sortByBest(a,b){ let da=discountForBest(a), db=discountForBest(b); if(db.pct!==da.pct) return db.pct-da.pct; if(db.saved!==da.saved) return db.saved-da.saved; return a.showPrice-b.showPrice; }
  let bestIdx;
  if(rows.some(r=>r.hasRetail)){ bestIdx = rows.slice().sort(sortByBest)[0].idx; }
  else { bestIdx = cheapestIdx; }
  let cheapestBadgeIdx = cheapestIdx; // CHEAPEST never moves - it is always the lowest price.
  let view = rows.slice();
  if(sortMode==='cheapest') view.sort((a,b)=>a.showPrice-b.showPrice);
  else if(sortMode==='best') view.sort(sortByBest);
  else if(sortMode==='c3') view = view.filter(r=>r.carrier===K3);
  else if(sortMode==='c1') view = view.filter(r=>r.carrier===K1);
  else if(sortMode==='c2') view = view.filter(r=>r.carrier===K2);
  // No second re-sort - Best stays sorted by biggest discount, Cheapest stays sorted by lowest price.
  let startingRow = view.slice().sort((a,b)=>a.showPrice-b.showPrice)[0];
  document.getElementById('starting').textContent = startingRow ? '$'+startingRow.showPrice.toFixed(2) : '-';
  let sortHtml = '<div class="ps-choose">'+t('choose_service')+'</div><div class="ps-sort"><b>'+t('sort_by')+'</b> <button onclick="setSort(\\'best\\')" class="'+(sortMode==='best'?'active':'')+'">'+t('sort_best')+'</button><span>|</span> <button onclick="setSort(\\'cheapest\\')" class="'+(sortMode==='cheapest'?'active':'')+'">'+t('sort_cheapest')+'</button><span>|</span> <button onclick="setSort(\\'c3\\')" class="'+(sortMode==='c3'?'active':'')+'">'+K3+'</button><span>|</span> <button onclick="setSort(\\'c1\\')" class="'+(sortMode==='c1'?'active':'')+'">'+K1+'</button><span>|</span> <button onclick="setSort(\\'c2\\')" class="'+(sortMode==='c2'?'active':'')+'">'+K2+'</button></div>';
  if(!view.length){ let emptyLabel = sortMode==='c1'?K1:sortMode==='c2'?K2:sortMode==='c3'?K3:sortMode.toUpperCase(); list.innerHTML = sortHtml + '<p class="small">No '+emptyLabel+' rates for this size.</p>'; return; }
  let cards = view.map((r,i)=>{
    let isBest = r.idx===bestIdx;
    let isCheapest = r.idx===cheapestBadgeIdx;
    let badge = '';
    if(isBest && isCheapest) badge = '<span class="ps-badge best">BEST</span> <span class="ps-badge cheapest">CHEAPEST</span>';
    else if(isBest) badge = '<span class="ps-badge best">BEST</span>';
    else if(isCheapest) badge = '<span class="ps-badge cheapest">CHEAPEST</span>';
    let name = displayName(r);
    if(r.carrier===K1 && !name.includes('®')) name = name + '®';
    let saveLine;
    if(isShowingOwnerPrice()){
      if(r.hasRetail){
        let want31 = r.retail*0.69;
        let floorPrice = (r.warpCost+2.30)/0.971;
        let cust31 = Math.max(want31, floorPrice);
        let profit31 = cust31*0.971 - 0.30 - r.warpCost;
        if(want31 < floorPrice){
          saveLine = t('owner_only') + ' • ' + r.carrier + ' Retail $' + r.retail.toFixed(2) + ' • 31% off would be $' + want31.toFixed(2) + ' - BELOW COST $' + r.warpCost.toFixed(2) + ' - so raised to $' + cust31.toFixed(2) + ' • True profit after Stripe: $' + profit31.toFixed(2);
        } else {
          saveLine = t('owner_only') + ' • ' + r.carrier + ' Retail $' + r.retail.toFixed(2) + ' • Customer at 31% off: $' + cust31.toFixed(2) + ' • True profit after Stripe: $' + profit31.toFixed(2);
        }
      } else { let fp=(r.warpCost+2.30)/0.971; let pp=fp*0.971-0.30-r.warpCost; saveLine = t('owner_only') + ' • My Cost $' + r.warpCost.toFixed(2) + ' • Customer price $' + fp.toFixed(2) + ' • True profit after Stripe: $' + pp.toFixed(2); }
    } else { saveLine = r.hasRetail ? t('save_line')+' $'+(r.retail-r.showPrice).toFixed(2)+' ('+Number(r.savePct).toFixed(1)+'% ) • '+t('deepest') : 'Best deal price'; }
    let retailLine = !r.hasRetail ? '' : '<div class="ps-retail">$'+r.retail.toFixed(2)+' retail</div>';
    let pickup = r.isPickup ? ' <span class="pickup-tag">Pickup</span>' : '';
    let isSel = (selectedIdx===r.idx) ? ' selected' : '';
    if(i===0 && selectedIdx===0) isSel=' selected';
    let isSelected = isSel.includes('selected');
    let arrow = isSelected ? '<span class="ps-arrow">▲</span>' : '';
    let buySmall = isSelected ? '<div class="ps-buy-small"><button class="ps-buy-link" onclick="event.stopPropagation();openCheckout('+r.showPrice.toFixed(2)+',\\''+r.carrier+'\\',\\''+r.service.replace(/\'/g,'')+'\\','+(r.isPickup?'true':'false')+')">'+t('buy_label')+'</button></div>' : '';
    return '<div class="ps-card'+isSel+'" onclick="selectRate('+r.idx+','+r.showPrice.toFixed(2)+',\\''+r.carrier+'\\',\\''+r.service.replace(/\'/g,'')+'\\','+(r.isPickup?'true':'false')+')"><div class="ps-top">'+carrierLogo(r.carrier)+'<b>'+name+'</b>'+pickup+arrow+'</div><div class="ps-meta">'+badge+'<span>'+getInsuranceText(r.carrier, r.service)+'</span> • '+formatEta(r.eta)+'</div><div class="ps-save">'+saveLine+'</div>'+retailLine+'<div class="ps-price">$'+r.showPrice.toFixed(2)+'</div>'+buySmall+'</div>';
  }).join('');
  list.innerHTML = sortHtml + '<div class="ps-wrap">'+cards+'</div>';
}
async function showRates(){let s=calcWeight(); renderWeight(); let list=document.getElementById('rateList'); let st=document.getElementById('liveStatus'); let btn=document.getElementById('ratesBtn'); let pkgSel=document.getElementById('pkgType'); let pkgVal=pkgSel?pkgSel.value:'custom'; let key=document.getElementById('fromZip').value+'-'+document.getElementById('toZip').value+'-'+s.b.toFixed(2)+'-'+num('len')+'x'+num('wid')+'x'+num('hei')+'-'+(showMember?'M':'G')+'-'+getRetailMultiplier()+'-'+(isShowingOwnerPrice()?'OWNER':'CUST')+'-'+pkgVal; if(st) st.textContent= currentLang==='es' ? 'Actualizando tarifas en vivo…' : 'Updating live rates…'; if(list) list.innerHTML='<p class="small"><span class="spinner"></span>'+(currentLang==='es' ? 'Buscando paqueterías en vivo…' : 'Checking live carriers…')+'</p>'; if(btn) btn.textContent= currentLang==='es' ? 'Buscando tarifas…' : 'Getting Live Rates… Please wait'; let start=Date.now(); try{let res=await fetch('/api/rates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from_zip:document.getElementById('fromZip').value,to_zip:document.getElementById('toZip').value,weight_lbs:s.a,length:num('len'),width:num('wid'),height:num('hei'),from_city:val('fromCity'),from_state:val('fromState'),to_city:val('toCity'),to_state:val('toState'),package_type:pkgVal})}); let data=await res.json(); if(btn) btn.textContent=t('get_rates'); if(data.demo || data.error || data.reason){ if(list) list.innerHTML='<div class="card" style="border-color:#fecaca"><b>'+(currentLang==='es' ? 'Sin tarifas en vivo - API no conectada.' : 'No live rates - API not connected.')+'</b><p>'+(data.reason||data.error||'Check Render Environment: CARRIER_API_URL and CARRIER_API_KEY must be set.')+'</p><p style="color:#991b1b">'+(currentLang==='es' ? 'No se muestran precios de prueba. Solo aparecerán precios en vivo de la API.' : 'No demo prices shown. Only live API prices will appear here.')+'</p></div>'; document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Sin tarifas en vivo - API no conectada.' : 'No live rates - API not connected.'; return;} let rates=data.rates||[]; if(!rates.length){if(list) list.innerHTML='<pre>'+JSON.stringify(data,null,2).slice(0,3000)+'</pre>'; document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Sin tarifas en vivo para este tamaño.' : 'No live rates for this size.'; return;} let cleaned=rates.map(r=>{let c=cleanService(r.service); return {carrier:c.carrier, service:c.service, isPickup:c.isPickup, price:r.price, retail:r.retail, eta:r.eta};}); lastKey=key; selectedIdx=0;
      // v20.9.4 debug - show FedEx API result at top so we can see why retail is $0
      let dbg=document.getElementById('liveStatus'); if(dbg){ dbg.textContent='FedEx: status '+(data.fedex_status||'?')+' • FedEx rates '+(data.fedex_retail_count||0)+' with retail • USPS rates '+(data.usps_retail_count||0)+' • FedEx err: '+(data.fedex_error||'none')+' • USPS err: '+(data.usps_error||'none'); }
      drawRates(cleaned); if(st) st.textContent= (currentLang==='es' ? 'Tarifas en vivo actualizadas en ' : 'Live rates updated in ')+((Date.now()-start)/1000).toFixed(1)+'s - '+new Date().toLocaleTimeString();}catch(e){ if(btn) btn.textContent=t('get_rates'); if(list) list.innerHTML='<div class="card" style="border-color:#fecaca"><b>'+(currentLang==='es' ? 'No se pudieron obtener tarifas en vivo.' : 'Could not get live rates.')+'</b><p>'+e.message+'</p><p>'+(currentLang==='es' ? 'No se muestran precios de prueba.' : 'No demo prices shown.')+'</p></div>'; document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Error al obtener tarifas en vivo.' : 'Error getting live rates.';}}
function scheduleLiveUpdate(){renderWeight(); let st=document.getElementById('liveStatus'); if(st) st.textContent= currentLang==='es' ? 'Escribiendo… actualizando tarifas en vivo en un momento…' : 'Typing… updating live rates in a moment…'; if(liveTimer) clearTimeout(liveTimer); liveTimer=setTimeout(()=>{showRates();}, 800);}
function formatCard(el){ let v=el.value.replace(/\\D/g,'').slice(0,16); el.value=v.replace(/(.{4})/g,'$1 ').trim(); }
function formatExp(el){ let v=el.value.replace(/\\D/g,'').slice(0,4); if(v.length>2) v=v.slice(0,2)+'/'+v.slice(2); el.value=v; }
function formatCvc(el){ el.value=el.value.replace(/\\D/g,'').slice(0,4); }
function openCheckout(price,carrier,service,isPickup){
  let fromName=val('fromName'), fromAddr=val('fromAddr'), fromApt=val('fromApt'), fromCity=val('fromCity'), fromState=val('fromState'), fromZip=val('fromZip');
  let toName=val('toName'), toAddr=val('toAddr'), toCity=val('toCity'), toState=val('toState'), toZip=val('toZip');
  let shipMsg=document.getElementById('shipMsg');
  if(!fromName || !fromAddr || !fromCity || !fromState || !fromZip){
    if(shipMsg) shipMsg.textContent= currentLang==='es' ? 'Por favor llena tu dirección completa del remitente primero - Nombre, Calle, Ciudad, Estado, Código Postal. La necesitamos para la etiqueta.' : 'Please fill in your full Sender Address first - Name, Street, City, State, ZIP. We need it for the label.';
    window.scrollTo(0,0);
    let el=document.getElementById('fromName'); if(el) el.focus();
    return;
  }
  if(!toName || !toAddr || !toCity || !toState || !toZip){
    if(shipMsg) shipMsg.textContent= currentLang==='es' ? 'Por favor llena la dirección completa del destinatario - Nombre, Calle, Ciudad, Estado, Código Postal.' : 'Please fill in the full Receiver Address - Name, Street, City, State, ZIP.';
    window.scrollTo(0,0);
    return;
  }
  if(shipMsg) shipMsg.textContent='';
  let s=calcWeight();
  pendingOrder={price:Number(price),carrier:carrier||'Parcel',service:service||'Parcel',isPickup:!!isPickup,insurance:getInsurance(carrier,service),fromName:fromName,fromAddr:fromAddr,fromApt:fromApt,fromCity:fromCity,fromState:fromState,fromZip:fromZip,to:toName,toName:toName,toAddr:toAddr,toCity:toCity,toState:toState,toZip:toZip,weight:s.b,len:num('len'),wid:num('wid'),hei:num('hei'),date:new Date().toLocaleDateString(),package_type:(document.getElementById('pkgType')?document.getElementById('pkgType').value:'custom')};
  let name = pendingOrder.carrier===K3 ? pendingOrder.service : pendingOrder.carrier+' '+pendingOrder.service;
  let sum=document.getElementById('coSummary');
  if(sum) sum.innerHTML='<div style="display:flex;gap:10px;align-items:center">'+carrierLogo(pendingOrder.carrier)+'<b>'+name+'</b></div><div style="color:#475569;margin-top:10px"><b>'+t('from_label')+'</b> '+pendingOrder.fromName+'<br>'+pendingOrder.fromAddr+(pendingOrder.fromApt ? ' '+pendingOrder.fromApt : '')+'<br>'+pendingOrder.fromCity+', '+pendingOrder.fromState+' '+pendingOrder.fromZip+'</div><div style="color:#475569;margin-top:8px"><b>'+t('to_label')+'</b> '+pendingOrder.toName+'<br>'+pendingOrder.toAddr+'<br>'+pendingOrder.toCity+', '+pendingOrder.toState+' '+pendingOrder.toZip+'</div><div style="color:#475569;margin-top:8px">'+pendingOrder.weight.toFixed(2)+' lb • '+pendingOrder.len+'x'+pendingOrder.wid+'x'+pendingOrder.hei+' in • '+getInsuranceText(pendingOrder.carrier, pendingOrder.service)+'</div><div class="co-total"><span>'+t('total_label')+'</span><span>$'+pendingOrder.price.toFixed(2)+'</span></div>';
  let btn=document.getElementById('payBtn');
  if(btn){ btn.disabled=false; btn.textContent=(currentLang==='es' ? 'Pagar $' : 'Pay $')+pendingOrder.price.toFixed(2)+' →'; }
  let msg=document.getElementById('coMsg');
  if(msg) msg.textContent='';
  let em=document.getElementById('coEmail');
  if(em && user && user.email && !em.value) em.value=user.email;
  go('checkout'); if(typeof window.mountStripeCard==='function') setTimeout(window.mountStripeCard, 50);
}
function processPayment(){
  let msg=document.getElementById('coMsg');
  let email=document.getElementById('coEmail').value.trim();
  let name=document.getElementById('coCardName').value.trim();
  let zip=document.getElementById('coZip').value.trim();
  if(!pendingOrder){ if(msg) msg.textContent='No order selected. Go back and pick a rate again.'; return; }
  if(!email || !email.includes('@')){ if(msg) msg.textContent='Please enter an email so we can send your label.'; return; }
  if(!name){ if(msg) msg.textContent='Please enter the name on the card.'; return; }
  if(zip.length<5){ if(msg) msg.textContent='Please enter billing ZIP.'; return; }
  pendingOrder.email=email; pendingOrder.cardName=name; pendingOrder.billingZip=zip; window.pendingOrder=pendingOrder;
  let sa=document.getElementById('stripeAmount'); if(sa) sa.value=pendingOrder.price.toFixed(2);
  let sz=document.getElementById('stripeBillingZip'); if(sz) sz.value=zip;
  if(msg) msg.textContent='Charging $'+pendingOrder.price.toFixed(2)+' via Stripe...';
  let btn=document.getElementById('payBtn'); if(btn){ btn.disabled=true; btn.textContent='Processing via Stripe...'; }
  if(typeof doStripePay==='function'){ doStripePay(); } else { if(msg) msg.textContent='Stripe not loaded yet - reload page and try again.'; if(btn){ btn.disabled=false; btn.textContent='Pay $'+pendingOrder.price.toFixed(2)+' →'; } }
}
function buyLabel(price,carrier,service,isPickup){ openCheckout(price,carrier,service,isPickup); }
function getLabelForShipment(pid){ alert('Label for this Paid shipment: Stripe payment '+pid+' is confirmed. Label PDF comes from the carrier buy-label step - we wire WARP / USPS / FedEx buy next, then this button will download the PDF. For now this shipment is saved as PAID.'); }
function renderShips(){let el=document.getElementById('shipList'); if(!ships.length){el.innerHTML='<div class="card">'+t('shipments_empty')+'</div>'; return;} el.innerHTML=ships.map((s,si)=>{ let c; if(s.carrier){ c={carrier:s.carrier, service:s.service||'Parcel', isPickup:!!s.isPickup}; } else { c=cleanService(s.service||s.to||''); } let name = c.carrier===K3 ? c.service : c.carrier+' '+c.service; let fromTxt = s.fromName ? s.fromName+' - '+s.fromCity+', '+s.fromState : (s.fromZip||''); let toTxt = s.toName ? s.toName+' - '+s.toCity+', '+s.toState : (s.to||'Package'); return '<div class="ship-row"><div class="ship-left">'+carrierLogo(c.carrier)+'<div><b>'+toTxt+'</b><div style="margin-top:4px">'+(s.status==='PAID' ? '<span style="background:#dcfce7;color:#166534;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800">PAID via Stripe</span> <button class="btn2" style="padding:4px 10px;font-size:12px;margin-left:6px" onclick="getLabelForShipmentByIndex('+si+')">Get Label →</button>' : '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800">UNPAID</span>')+'</div><div style="color:#475569">'+name+(c.isPickup?' <span class="pickup-tag">Pickup</span>':'')+' • '+s.date+'</div><div style="color:#64748b;font-size:13px">'+t('from_label')+' '+fromTxt+'</div></div></div><b>$'+Number(s.price).toFixed(2)+'</b></div>';}).join('');}
async function testApi(){let out=document.getElementById('apiOut'); out.textContent='Asking server…'; try{let r=await fetch('/api/status'); let j=await r.json(); out.textContent=JSON.stringify(j,null,2);}catch(e){out.textContent='ERROR: '+e.message;}}
['fromName','fromAddr','fromApt','fromCity','fromState','fromZip','toName','toAddr','toCity','toState','toZip','lbs','oz','len','wid','hei'].forEach(id=>{let el=document.getElementById(id); if(el){el.addEventListener('input',scheduleLiveUpdate); el.addEventListener('change',scheduleLiveUpdate);}});
updateTop(); renderWeight(); checkApi(); loadGoogleKey(); updateTierBadge(); updateBanners(); updatePriceToggleUI(); updateOwnerTestBtn(); setLang(currentLang);
</script>
<script src="https://js.stripe.com/v3/"></script>
<script>
(async function(){
  try{
    const cfg = await fetch('/api/stripe-config').then(r=>r.json());
    if(!cfg.publishableKey){ let _ss=document.getElementById('stripeStatus'); if(_ss) _ss.textContent='Stripe not configured yet - add STRIPE_PUBLISHABLE_KEY + STRIPE_SECRET_KEY in Render.'; return; }
    const stripe = Stripe(cfg.publishableKey);
    const elements = stripe.elements();
    const card = elements.create('card', { hidePostalCode:true });
    window._stripeCardObj = card; window._stripeElements = elements; window._stripeReady = false;
    window.mountStripeCard = function(){ try{ let el=document.getElementById('checkout-card-element'); if(el && !window._stripeReady){ card.mount('#checkout-card-element'); window._stripeReady=true; } }catch(e){ console.log('Stripe mount retry later', e.message); } };
    window._stripeCard = card; window._stripeObj = stripe;
    card.on('change', e=>{ let _ce=document.getElementById('checkout-card-errors'); if(_ce) _ce.textContent = e.error ? e.error.message : ''; });
    window.doStripePay = async ()=>{
      const amt = parseFloat(document.getElementById('stripeAmount').value||'0');
      const zip = document.getElementById('stripeBillingZip').value||'';
      const statusEl = document.getElementById('stripeStatus');
      const msgEl = document.getElementById('coMsg');
      if(!amt || amt<=0){ if(msgEl) msgEl.textContent='No amount - pick a rate again.'; return; }
      if(!zip){ if(msgEl) msgEl.textContent='Enter Billing ZIP for AVS check.'; return; }
      if(statusEl) statusEl.textContent='Creating Stripe payment...';
      const pi = await fetch('/api/create-payment-intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:amt, service:'67ship label', billingZip:zip})}).then(r=>r.json());
      if(pi.error){ if(msgEl) msgEl.textContent='Stripe error: '+pi.error; let _b=document.getElementById('payBtn'); if(_b){ _b.disabled=false; _b.textContent='Pay $'+amt.toFixed(2)+' →'; } return; }
      // NO PREPAID - check funding BEFORE charging. Prepaid = blocked, no PaymentIntent confirmed.
      if(!window._stripeReady){ if(typeof window.mountStripeCard==='function') window.mountStripeCard(); if(msgEl) msgEl.textContent='Card box still loading - tap Pay again in a second.'; let _br=document.getElementById('payBtn'); if(_br){ _br.disabled=false; _br.textContent='Pay $'+amt.toFixed(2)+' →'; } return; }
      const pm = await stripe.createPaymentMethod({ type:'card', card:card, billing_details:{ address:{ postal_code: zip } } });
      if(pm.error){ if(msgEl) msgEl.textContent='Card error: '+pm.error.message; let _b0=document.getElementById('payBtn'); if(_b0){ _b0.disabled=false; _b0.textContent='Pay $'+amt.toFixed(2)+' →'; } return; }
      const funding = (pm.paymentMethod && pm.paymentMethod.card && pm.paymentMethod.card.funding) || '';
      if(funding==='prepaid'){ if(msgEl) msgEl.textContent='Prepaid cards are NOT accepted on 67ship. Please use a credit or debit card.'; let _ce=document.getElementById('checkout-card-errors'); if(_ce) _ce.textContent='Prepaid cards are NOT accepted.'; let _bP=document.getElementById('payBtn'); if(_bP){ _bP.disabled=false; _bP.textContent='Pay $'+amt.toFixed(2)+' →'; } return; }
      const res = await stripe.confirmCardPayment(pi.clientSecret, { payment_method: pm.paymentMethod.id });
      if(res.error){ if(msgEl) msgEl.textContent='Card declined / error: '+res.error.message; let _b2=document.getElementById('payBtn'); if(_b2){ _b2.disabled=false; _b2.textContent='Pay $'+amt.toFixed(2)+' →'; } return; }
      if(statusEl) statusEl.textContent='✅ Payment succeeded via Stripe → payout to Chase. PaymentIntent: '+res.paymentIntent.id;
      try{ let po = window.pendingOrder || pendingOrder; if(po){ po.stripePaymentId=res.paymentIntent.id; po.status='PAID'; po.paidAt=new Date().toISOString(); let _ships=JSON.parse(localStorage.getItem('s67')||'[]'); _ships.unshift(po); localStorage.setItem('s67', JSON.stringify(_ships)); window.pendingOrder=null; pendingOrder=null; } }catch(e){}
      setTimeout(()=>{ if(typeof go==='function') go('shipments'); }, 800);
    };
  }catch(e){ console.log('Stripe init failed, buttons still work:', e.message); }
})();
</script>
</body>
</html>
`;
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
const server = http.createServer(async (req, res) => {
  try{ let _u = new URL(req.url||'/', 'http://x'); if(await handleStripe(req, res, _u.pathname)) return; }catch(e){}
  if (req.url && req.url.startsWith('/images/')) {
    const fileName = req.url.split('/images/')[1].split('?')[0];
    const safeName = path.basename(fileName);
    const filePath = path.join(__dirname, 'images', safeName);
    const ext = path.extname(safeName).toLowerCase();
    const type = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.svg' ? 'image/svg+xml' : ext === '.webp' ? 'image/webp' : 'application/octet-stream';
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': type });
      res.end(data);
    });
    return;
  }
  if (req.url === '/api/config') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ googleApiKey: GOOGLE_API_KEY, hasGoogleKey: !!GOOGLE_API_KEY, build: 'PARCEL v20.4 - TRUE Retail Only' }));
    return;
  }
    if(req.url.startsWith('/api/usps-test')){
    let q = {}; try{ let u = new URL(req.url, 'http://x'); u.searchParams.forEach((v,k)=> q[k]=v); }catch(e){}
    let incoming = { from_zip: q.from || '91401', to_zip: q.to || '76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let usps = await getUSPSRetail(incoming);
    res.writeHead(200, { 'Content-Type':'application/json' }); res.end(JSON.stringify({ incoming: incoming, usps: usps, build: 'PARCEL v20.9.4' })); return;
  }
  if(req.url.startsWith('/api/fedex-test')){
    let q = {}; try{ let u = new URL(req.url, 'http://x'); u.searchParams.forEach((v,k)=> q[k]=v); }catch(e){}
    let incoming = { from_zip: q.from || '91401', to_zip: q.to || '76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6) };
    let fedex = await getFedExRetail(incoming);
    res.writeHead(200, { 'Content-Type':'application/json' }); res.end(JSON.stringify({ incoming: incoming, fedex: fedex, build: 'PARCEL v20.9.4' })); return;
  }
  if(req.url.startsWith('/api/warp-test')){
    let q = {}; try{ let u = new URL(req.url, 'http://x'); u.searchParams.forEach((v,k)=> q[k]=v); }catch(e){}
    let incoming = { from_zip: q.from || '91401', to_zip: q.to || '76049', weight_lbs: Number(q.weight||2), length: Number(q.length||10), width: Number(q.width||8), height: Number(q.height||6), from_city: q.from_city||'', from_state: q.from_state||'', to_city: q.to_city||'', to_state: q.to_state||'' };
    let warp = await getWARPQuote(incoming);
    let usps = await getUSPSRetail(incoming);
    res.writeHead(200, { 'Content-Type':'application/json' }); res.end(JSON.stringify({ incoming: incoming, warp: warp, usps_retail: usps.list || [], build: 'PARCEL v20.9.4' })); return;
  }
if (req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ configured: !!(CARRIER_API_URL && CARRIER_API_KEY), has_url: !!CARRIER_API_URL, has_key: !!CARRIER_API_KEY, hasUSPS: !!(USPS_CLIENT_ID && USPS_CLIENT_SECRET), hasFedEx: !!(FEDEX_CLIENT_ID && FEDEX_CLIENT_SECRET), hasFedExAccount: !!FEDEX_ACCOUNT_NUMBER, hasGoogleKey: !!GOOGLE_API_KEY, url_host: CARRIER_API_URL ? CARRIER_API_URL.split('/')[2] : '', build: 'PARCEL v20.9.4 - NO EasyPost - USPS + FedEx Retail - CHEAPEST=Lowest Price, BEST=Biggest Discount - Cheapest First - Cheapest To Most Expensive', note: 'Cost only. USPS + FedEx RETAIL direct. No EasyPost. Owner sees cost + retail + true profit.' }));
    return;
  }
  if (req.url === '/api/rates' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      if (!CARRIER_API_URL || !CARRIER_API_KEY) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ demo: true, reason: 'No CARRIER_API_KEY on server - no live rates, no demo prices shown' }));
        return;
      }
      try {
        const incoming = JSON.parse(body || '{}');
        let usps = await getUSPSRetail(incoming);
        let uspsList = usps.list || [];
        let fedex = await getFedExRetail(incoming);
        let fedexList = fedex.list || [];
        const warpBody = JSON.stringify({
          shipmentType: 'PARCEL',
          pickupDate: new Date().toISOString().slice(0,10),
          pickupInfo: { zipcode: String(incoming.from_zip || ''), city: String(incoming.from_city || ''), state: String(incoming.from_state || '') },
          deliveryInfo: { zipcode: String(incoming.to_zip || ''), city: String(incoming.to_city || ''), state: String(incoming.to_state || '') },
          items: [{
            name: 'Box A',
            length: Number(incoming.length || 10),
            width: Number(incoming.width || 8),
            height: Number(incoming.height || 6),
            sizeUnit: 'IN',
            totalWeight: Number(incoming.weight_lbs || 2),
            weightUnit: 'lbs',
            quantity: 1
          }]
        });
        const r = await fetch(CARRIER_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'apikey': CARRIER_API_KEY }, body: warpBody });
        const txt = await r.text();
        let parsed = {};
        try { parsed = JSON.parse(txt); } catch(e) {}
        let options = parsed.options || parsed.quotes || [];
        let rates = options.map(o => {
          let svc = o.serviceLevel || o.name || 'Parcel';
          let cost = Number(o.rate || 0);
          let carrier = carrierFromText(svc);
          let svcNorm = normStr(svc);
          let isUSPSService = svcNorm.includes('groundadvantage') || svcNorm.includes('prioritymail') || svcNorm.includes('priorityexpress') || svcNorm.includes('parcelselect') || svcNorm.includes('usps');
          if(isUSPSService) carrier = 'USPS';
          let retail = 0;
          if(carrier==='USPS'){ let u = findUSPSRetailFor(svc, uspsList); if(u>0) retail = u; }
          if(carrier==='FedEx'){ let f = findFedExRetailFor(svc, fedexList); if(f>0) retail = f; else if(normStr(svc).includes('onerate')){ // Fallback to FedEx published One Rate list by box size (from dimensions sent)
            let L=Number(incoming.length||0), W=Number(incoming.width||0), H=Number(incoming.height||0);
            let key = L+'x'+W+'x'+H;
            let table = {'12.5x9.5x0.5':12.75,'15.5x12x1':16.30,'11.75x8.75x1.5':13.40,'12.375x10.875x1.5':19.55,'13.25x11.5x2.375':24.35,'17.5x12.38x3':32.05,'21.75x16.75x3.5':42.75,'38x6x6':42.75};
            if(table[key]) retail = table[key];
          } }
          return {
            carrier: carrier,
            service: svc,
            price: cost,
            retail: retail,
            eta: o.estimatedDeliveryDate ? 'Arrives ' + String(o.estimatedDeliveryDate).slice(0,10) : '',
            has_true_retail: retail>0
          };
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        if (rates.length) {
          res.end(JSON.stringify({ rates: rates, retail_source: 'usps + fedex RETAIL direct only - no easypost', usps_retail_count: uspsList.filter(x=>x.hasRetail).length, fedex_retail_count: fedexList.filter(x=>x.hasRetail).length, fedex_status: fedex.status || null, fedex_error: fedex.error || null, usps_status: usps.status || null, usps_error: usps.error || null, warp_status: r.status }));
        } else {
          res.end(JSON.stringify({ warp_status: r.status, warp_response: parsed, build: 'PARCEL v20.9.4 - no demo prices' }));
        }
      } catch (e) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ demo: true, error: e.message }));
      }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
});
server.listen(PORT, () => console.log('67ship PARCEL v20.9.4 - NO EasyPost - USPS + FedEx Retail - CHEAPEST=Lowest Price, BEST=Biggest Discount - Cheapest First - Cheapest To Most Expensive listening on ' + PORT));
