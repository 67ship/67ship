// index.js - 67ship.com - v20
// Google one way - receiving only + session token
// Sender = plain typing, no popup, no Google cost
// Receiving = popup only, session token, one Place Details per pick
const http = require("http");
const PORT = process.env.PORT || 3000;
const GOOGLE_KEY = process.env.GOOGLE_API_KEY || "";
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>67ship.com - Lowest / Best Deal Price</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#fff;color:#111}
.topbar{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #eee}
.lang{font-size:14px}
.lang button{border:0;background:none;font-weight:700;cursor:pointer;padding:6px 8px}
.lang button.on{color:#0b5cff;text-decoration:underline}
.owner{border:1px solid #111;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;cursor:pointer;background:#fff;color:#111}
.owner.on{background:#111;color:#fff}
.header{display:flex;align-items:center;gap:10px;padding:14px}
.logo{display:flex;align-items:center}
.box67{background:#ff7a00;color:#0b3cff;font-weight:900;font-size:34px;line-height:1;padding:8px 10px;border-radius:14px;letter-spacing:-1px}
.ship{color:#0b3cff;font-weight:900;font-size:34px;letter-spacing:0.5px;margin-left:2px}
.check{color:#0b5cff;font-size:22px;margin-left:6px}
.hero{padding:0 14px 10px}
.hero h1{margin:6px 0 2px;font-size:26px}
.hero p{margin:0;color:#444;font-size:14px}
.wrap{max-width:980px;margin:0 auto;padding:0 14px 40px}
.cardbox{border:1px solid #ddd;border-radius:12px;padding:14px;margin-top:12px}
.cardbox h2{margin:0 0 10px;font-size:18px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:700px){.grid2{grid-template-columns:1fr}}
label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px}
input,select{width:100%;padding:11px;border:1px solid #bbb;border-radius:8px;font-size:15px;background:#fff;color:#111}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.hint{font-size:12px;color:#666;margin-top:4px}
.autowrap{position:relative}
.drop{position:absolute;left:0;right:0;top:100%;background:#fff;border:1px solid #ddd;border-radius:8px;z-index:20;display:none;max-height:240px;overflow:auto}
.drop div{padding:11px;border-bottom:1px solid #eee;cursor:pointer;font-size:14px}
.drop div:last-child{border-bottom:0}
.drop div:hover{background:#f2f6ff}
.memberrow{display:flex;gap:10px;margin-top:12px}
.memberrow button{flex:1;padding:12px;border:1px solid #111;border-radius:999px;background:#fff;font-weight:800;cursor:pointer}
.memberrow button.on{background:#111;color:#fff}
.bigbtn{width:100%;margin-top:14px;padding:14px;border:0;border-radius:999px;background:#0b5cff;color:#fff;font-size:16px;font-weight:800;cursor:pointer}
.sortbar{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.sortbar button{padding:8px 12px;border:1px solid #ddd;border-radius:999px;background:#fff;cursor:pointer;font-weight:700}
.sortbar button.on{background:#111;color:#fff}
.ratecard{display:flex;justify-content:space-between;align-items:center;border:1px solid #ddd;border-radius:12px;padding:12px;margin-top:10px;background:#fff}
.rateleft{display:flex;align-items:center;gap:12px}
.rateleft img{height:24px;width:auto;object-fit:contain}
.rateleft b{font-size:16px}
.rateleft span{font-size:12px;color:#666;display:block}
.price{font-size:22px;font-weight:900}
.small{font-size:12px;color:#666}
.buy{margin-top:8px;padding:10px 16px;border:0;border-radius:999px;background:#ff7a00;color:#fff;font-weight:800;cursor:pointer}
.tag{background:#e8f5e9;color:#1b7a2e;font-size:11px;padding:3px 7px;border-radius:999px;font-weight:700}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;padding:14px;z-index:50}
.modal.open{display:flex}
.modalbox{background:#fff;border-radius:14px;padding:18px;width:100%;max-width:420px}
.footer{margin-top:24px;font-size:12px;color:#777;text-align:center}
</style>
</head>
<body>
<div class="topbar">
<div class="lang">
<button id="btnEn" class="on" onclick="setLang('en')">English</button>
<span>|</span>
<button id="btnEs" onclick="setLang('es')">Espa\u00f1ol</button>
</div>
<div id="ownerBtn" class="owner" onclick="toggleOwner()">Owner</div>
</div>
<div class="header">
<div class="logo"><div class="box67">67</div><div class="ship">ship</div><div class="check">\u2713</div></div>
</div>
<div class="wrap">
<div class="hero">
<h1 data-i="title">Lowest / Best Deal Price</h1>
<p data-i="subtitle">Watch the price change live</p>
</div>
<div class="memberrow">
<button id="guestBtn" class="on" onclick="setMember('guest')" data-i="guest">Ship a Package without signing in</button>
<button id="memberBtn" onclick="setMember('member')" data-i="member">Create Free Account - Member</button>
</div>
<div class="grid2">
<div class="cardbox">
<h2 data-i="from">Ship From - Return Address</h2>
<p class="hint" data-i="fromHint">Plain typing. No popup. No Google cost.</p>
<label data-i="name">Name</label>
<input id="fromName" placeholder="Wesley Claggett">
<label data-i="street">Street Address</label>
<input id="fromStreet" placeholder="123 Main St" autocomplete="street-address">
<div class="row2">
<div><label data-i="apt">Apt / Suite</label><input id="fromApt" placeholder="Apt"></div>
<div><label data-i="city">City</label><input id="fromCity" placeholder="Van Nuys"></div>
</div>
<div class="row2">
<div><label data-i="state">State</label><input id="fromState" placeholder="CA"></div>
<div><label data-i="zip">ZIP</label><input id="fromZip" placeholder="91401"></div>
</div>
<label data-i="country">Country</label>
<input id="fromCountry" value="US">
</div>
<div class="cardbox">
<h2 data-i="to">Ship To - Receiving Address</h2>
<p class="hint" data-i="toHint">Type here, popup shows. Pick one to auto-fill.</p>
<label data-i="name">Name</label>
<input id="toName" placeholder="Receiver Name">
<label data-i="street">Street Address</label>
<div class="autowrap">
<input id="toStreet" placeholder="Start typing receiving address..." autocomplete="off">
<div id="toDrop" class="drop"></div>
</div>
<div id="googleNote" class="hint">Google: waiting for key...</div>
<div class="row2">
<div><label data-i="apt">Apt / Suite</label><input id="toApt" placeholder="Apt"></div>
<div><label data-i="city">City</label><input id="toCity" placeholder="Granbury"></div>
</div>
<div class="row2">
<div><label data-i="state">State</label><input id="toState" placeholder="TX"></div>
<div><label data-i="zip">ZIP</label><input id="toZip" placeholder="76049"></div>
</div>
<label data-i="country">Country</label>
<input id="toCountry" value="US">
</div>
</div>
<div class="cardbox">
<h2 data-i="pkg">Package</h2>
<div class="row3">
<div><label data-i="weight">Weight lbs</label><input id="weight" type="number" value="5"></div>
<div><label data-i="length">Length in</label><input id="len" type="number" value="12"></div>
<div><label data-i="width">Width in</label><input id="wid" type="number" value="10"></div>
</div>
<div class="row3">
<div><label data-i="height">Height in</label><input id="hei" type="number" value="6"></div>
<div><label data-i="fromZip2">From ZIP</label><input id="fromZip2" value="91401"></div>
<div><label data-i="toZip2">To ZIP</label><input id="toZip2" value="76049"></div>
</div>
<button class="bigbtn" onclick="getRates()" data-i="getRates">Get Rates</button>
<p class="hint" data-i="testLane">Test lane: 91401 to 76049, 5 lbs, 12x10x6</p>
</div>
<div class="sortbar">
<button id="sBest" class="on" onclick="setSort('best')">Best</button>
<button id="sCheap" onclick="setSort('cheap')">Cheapest</button>
<button id="sUSPS" onclick="setSort('【entity-USPS¦canonical_name=USPS】')">【entity-USPS¦canonical_name=USPS】</button>
<button id="sUPS" onclick="setSort('【entity-UPS¦canonical_name=UPS】')">【entity-UPS¦canonical_name=UPS】</button>
<button id="sFedEx" onclick="setSort('【entity-FedEx¦canonical_name=FedEx】')">【entity-FedEx¦canonical_name=FedEx】</button>
</div>
<div id="results"></div>
<div class="cardbox">
<h2 data-i="how">How pricing works</h2>
<p class="small" data-i="howText">Founding = WARP x 2.0. Regular = WARP x 2.2. Guest = 10% off retail. Member = 31% off retail. $2 profit floor. Owner ON shows WARP cost only.</p>
</div>
<div class="footer">67ship.com - Label only. You pack and ship.</div>
</div>
<div id="checkout" class="modal">
<div class="modalbox">
<h2 data-i="checkout">Checkout</h2>
<p id="checkoutLine" class="small"></p>
<label data-i="card">Card Number</label>
<input id="cardNum" placeholder="4242 4242 4242 4242">
<div class="row2">
<div><label>MM / YY</label><input placeholder="12 / 28"></div>
<div><label>CVC</label><input placeholder="123"></div>
</div>
<label data-i="senderAddr">Sender Address for label</label>
<input id="checkoutSender" placeholder="Sender street for label">
<button class="bigbtn" onclick="buyLabel()" data-i="buyLabel">Buy Label - Test Mode</button>
<button class="bigbtn" style="background:#eee;color:#111" onclick="closeCheckout()" data-i="close">Close</button>
<p class="hint">Test card: 4242 4242 4242 4242</p>
</div>
</div>
<script>
window.GOOGLE_KEY = "${GOOGLE_KEY}";
var curLang = 'en';
var memberType = 'guest';
var sortType = 'best';
var ownerOn = false;
var currentRates = [];
var selectedService = null;
var STR = {
en:{
title:'Lowest / Best Deal Price',
subtitle:'Watch the price change live',
guest:'Ship a Package without signing in',
member:'Create Free Account - Member',
from:'Ship From - Return Address',
fromHint:'Plain typing. No popup. No Google cost.',
to:'Ship To - Receiving Address',
toHint:'Type here, popup shows. Pick one to auto-fill.',
name:'Name',street:'Street Address',apt:'Apt / Suite',
city:'City',state:'State',zip:'ZIP',country:'Country',
pkg:'Package',weight:'Weight lbs',length:'Length in',
width:'Width in',height:'Height in',
fromZip2:'From ZIP',toZip2:'To ZIP',
getRates:'Get Rates',
testLane:'Test lane: 91401 to 76049, 5 lbs, 12x10x6',
how:'How pricing works',
howText:'Founding = WARP x 2.0. Regular = WARP x 2.2. Guest = 10% off retail. Member = 31% off retail. $2 profit floor. Owner ON shows WARP cost only.',
checkout:'Checkout',card:'Card Number',
senderAddr:'Sender Address for label',
buyLabel:'Buy Label - Test Mode',close:'Close'
},
es:{
title:'Precio M\u00e1s Bajo / Mejor Oferta',
subtitle:'Mira c\u00f3mo cambia el precio en vivo',
guest:'Enviar un paquete sin iniciar sesi\u00f3n',
member:'Crear cuenta gratis - Miembro',
from:'Enviar Desde - Direcci\u00f3n de Retorno',
fromHint:'Escritura normal. Sin ventana emergente. Sin costo de Google.',
to:'Enviar A - Direcci\u00f3n de Entrega',
toHint:'Escribe aqu\u00ed, aparece la lista. Elige una para llenar autom\u00e1tico.',
name:'Nombre',street:'Direcci\u00f3n',apt:'Apt / Suite',
city:'Ciudad',state:'Estado',zip:'C\u00f3digo Postal',country:'Pa\u00eds',
pkg:'Paquete',weight:'Peso lbs',length:'Largo pulg',
width:'Ancho pulg',height:'Alto pulg',
fromZip2:'Desde ZIP',toZip2:'Hacia ZIP',
getRates:'Ver Precios',
testLane:'Prueba: 91401 a 76049, 5 lbs, 12x10x6',
how:'C\u00f3mo funciona el precio',
howText:'Fundador = WARP x 2.0. Regular = WARP x 2.2. Invitado = 10% menos. Miembro = 31% menos. Ganancia m\u00ednima $2. Owner ON muestra solo costo WARP.',
checkout:'Pago',card:'N\u00famero de Tarjeta',
senderAddr:'Direcci\u00f3n del remitente para la etiqueta',
buyLabel:'Comprar Etiqueta - Modo Prueba',close:'Cerrar'
}
};
function setLang(l){
curLang = l;
document.getElementById('btnEn').className = l==='en' ? 'on' : '';
document.getElementById('btnEs').className = l==='es' ? 'on' : '';
var els = document.querySelectorAll('[data-i]');
for(var i=0;i<els.length;i++){
var k = els[i].getAttribute('data-i');
if(STR[l][k]) els[i].textContent = STR[l][k];
}
updateGoogleNote();
}
function setMember(t){
memberType = t;
document.getElementById('guestBtn').className = t==='guest' ? 'on' : '';
document.getElementById('memberBtn').className = t==='member' ? 'on' : '';
renderRates();
}
function toggleOwner(){
ownerOn = !ownerOn;
var b = document.getElementById('ownerBtn');
b.className = ownerOn ? 'owner on' : 'owner';
b.textContent = ownerOn ? 'Owner ON' : 'Owner';
renderRates();
}
function setSort(s){
sortType = s;
var ids = ['sBest','sCheap','sUSPS','sUPS','sFedEx'];
for(var i=0;i<ids.length;i++) document.getElementById(ids[i]).className = '';
if(s==='best') document.getElementById('sBest').className = 'on';
if(s==='cheap') document.getElementById('sCheap').className = 'on';
if(s==='USPS') document.getElementById('sUSPS').className = 'on';
if(s==='UPS') document.getElementById('sUPS').className = 'on';
if(s==='FedEx') document.getElementById('sFedEx').className = 'on';
renderRates();
}
function warpBase(service, w){
var base = 5.5;
if(service==='USPS Ground Advantage') base = 5.8;
if(service==='USPS Priority') base = 8.2;
if(service==='UPS Ground Saver') base = 6.1;
if(service==='UPS Ground') base = 7.4;
if(service==='FedEx Home Delivery') base = 6.8;
if(service==='FedEx Ground') base = 7.1;
return base + (w - 1) * 0.55;
}
function calcPrices(warp){
var founding = warp * 2.0;
var regular = warp * 2.2;
var guest = regular * 0.90;
var member = regular * 0.69;
if(guest - warp < 2) guest = warp + 2;
if(member - warp < 2) member = warp + 2;
if(founding - warp < 2) founding = warp + 2;
return {warp:warp, founding:founding, regular:regular, guest:guest, member:member};
}
function getRates(){
var w = parseFloat(document.getElementById('weight').value) || 5;
var fromZ = document.getElementById('fromZip2').value || '91401';
var toZ = document.getElementById('toZip2').value || '76049';
document.getElementById('fromZip').value = fromZ;
document.getElementById('toZip').value = toZ;
var list = [
{carrier:'USPS', name:'Ground Advantage', logo:'images/usps.png', pickup:false, ins:'Included'},
{carrier:'USPS', name:'Priority', logo:'images/usps.png', pickup:false, ins:'Included'},
{carrier:'UPS', name:'Ground Saver', logo:'images/ups.png', pickup:false, ins:'$50 included'},
{carrier:'UPS', name:'Ground', logo:'images/ups.png', pickup:false, ins:'Included'},
{carrier:'【entity-FedEx¦canonical_name=FedEx】', name:'Home Delivery', logo:'images/【entity-fedex¦canonical_name=FedEx】.png', pickup:false, ins:'Included'},
{carrier:'【entity-FedEx¦canonical_name=FedEx】', name:'Ground', logo:'images/【entity-fedex¦canonical_name=FedEx】.png', pickup:false, ins:'Included'}
];
currentRates = [];
for(var i=0;i<list.length;i++){
var warp = warpBase(list[i].name, w);
var p = calcPrices(warp);
list[i].prices = p;
list[i].showPrice = memberType==='member' ? p.member : p.guest;
if(ownerOn) list[i].showPrice = p.warp;
currentRates.push(list[i]);
}
renderRates();
}
function renderRates(){
var box = document.getElementById('results');
if(!currentRates.length){ box.innerHTML = ''; return; }
var arr = currentRates.slice();
if(sortType==='cheap'){ arr.sort(function(a,b){return a.showPrice - b.showPrice;}); }
if(sortType==='best'){ arr.sort(function(a,b){return a.showPrice - b.showPrice;}); }
if(sortType==='USPS' || sortType==='UPS' || sortType==='FedEx'){
arr = arr.filter(function(x){return x.carrier===sortType;});
}
var h = '';
for(var i=0;i<arr.length;i++){
var s = arr[i];
var priceTxt = '$' + s.showPrice.toFixed(2);
if(ownerOn) priceTxt += ' WARP';
h += '<div class="ratecard"><div class="rateleft"><img src="' + s.logo + '" alt="' + s.carrier + '"><div><b>' + s.carrier + ' ' + s.name + '</b><span>Insurance: ' + s.ins + '</span></div></div>';
h += '<div style="text-align:right"><div class="price">' + priceTxt + '</div><button class="buy" onclick="openCheckout(\\'' + s.carrier + ' ' + s.name + '\\',' + s.showPrice + ')">Buy Label</button></div></div>';
}
box.innerHTML = h;
}
function openCheckout(name, price){
selectedService = {name:name, price:price};
document.getElementById('checkoutLine').textContent = name + ' - $' + price.toFixed(2);
document.getElementById('checkoutSender').value = document.getElementById('fromStreet').value + ' ' + document.getElementById('fromCity').value;
document.getElementById('checkout').className = 'modal open';
}
function closeCheckout(){
document.getElementById('checkout').className = 'modal';
}
function buyLabel(){
alert('Test mode. Label would be bought for ' + selectedService.name + ' - $' + selectedService.price.toFixed(2));
closeCheckout();
}
// GOOGLE - RECEIVING ONLY + SESSION TOKEN
var recvSession = null;
var recvTimer = null;
function newToken(){
if(window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
return 'sess-' + Date.now() + '-' + Math.floor(Math.random()*1000000);
}
function updateGoogleNote(){
var n = document.getElementById('googleNote');
if(!window.GOOGLE_KEY){ n.textContent = curLang==='es' ? 'Google: Agrega GOOGLE_API_KEY en Render' : 'Google: Add GOOGLE_API_KEY in Render'; return; }
n.textContent = curLang==='es' ? 'Google: Solo direcci\u00f3n de entrega, con session token' : 'Google: Receiving only, with session token';
}
updateGoogleNote();
var toInput = document.getElementById('toStreet');
var toDrop = document.getElementById('toDrop');
toInput.addEventListener('focus', function(){
if(!recvSession) recvSession = newToken();
});
toInput.addEventListener('input', function(){
clearTimeout(recvTimer);
var v = toInput.value.trim();
if(v.length < 3){ toDrop.style.display = 'none'; toDrop.innerHTML = ''; return; }
if(!recvSession) recvSession = newToken();
if(!window.GOOGLE_KEY){ return; }
recvTimer = setTimeout(function(){ fetchAutocomplete(v); }, 300);
});
function fetchAutocomplete(q){
fetch('https://places.googleapis.com/v1/places:autocomplete', {
method:'POST',
headers:{'Content-Type':'application/json','X-Goog-Api-Key':window.GOOGLE_KEY,'X-Goog-FieldMask':'suggestions.placePrediction.placeId,suggestions.placePrediction.text'},
body: JSON.stringify({input:q, sessionToken:recvSession, languageCode: curLang==='es' ? 'es' : 'en', regionCode:'US'})
}).then(function(r){ return r.json(); }).then(function(d){
var list = d.suggestions || [];
if(!list.length){ toDrop.style.display = 'none'; return; }
var h = '';
for(var i=0;i<list.length;i++){
var p = list[i].placePrediction;
var txt = p.text ? p.text.text : '';
var safe = txt.replace(/'/g, '');
h += '<div onclick="pickPlace(\\'' + p.placeId + '\\',\\'' + safe + '\\')">' + txt + '</div>';
}
toDrop.innerHTML = h;
toDrop.style.display = 'block';
}).catch(function(){ toDrop.style.display = 'none'; });
}
function pickPlace(placeId, label){
toInput.value = label;
toDrop.style.display = 'none';
toDrop.innerHTML = '';
if(!window.GOOGLE_KEY) return;
var tokenForDetails = recvSession;
fetch('https://places.googleapis.com/v1/places/' + placeId, {
method:'GET',
headers:{'X-Goog-Api-Key':window.GOOGLE_KEY,'X-Goog-FieldMask':'addressComponents,formattedAddress'}
}).then(function(r){ return r.json(); }).then(function(d){
fillFromDetails(d);
}).catch(function(){});
recvSession = null;
}
function fillFromDetails(d){
var comps = d.addressComponents || [];
var streetNum = '', route = '', city = '', state = '', zip = '';
for(var i=0;i<comps.length;i++){
var c = comps[i];
var types = c.types || [];
if(types.indexOf('street_number')>-1) streetNum = c.longText || '';
if(types.indexOf('route')>-1) route = c.longText || '';
if(types.indexOf('locality')>-1) city = c.longText || '';
if(types.indexOf('administrative_area_level_1')>-1) state = c.shortText || '';
if(types.indexOf('postal_code')>-1) zip = c.longText || '';
}
if(streetNum || route) toInput.value = (streetNum + ' ' + route).trim();
if(city) document.getElementById('toCity').value = city;
if(state) document.getElementById('toState').value = state;
if(zip) { document.getElementById('toZip').value = zip; document.getElementById('toZip2').value = zip; }
}
document.addEventListener('click', function(e){
if(e.target !== toInput && e.target.parentNode !== toDrop){ toDrop.style.display = 'none'; }
});
setLang('en');
</script>
</body>
</html>`;
const server = http.createServer(function(req, res){
if(req.url === '/health'){
res.writeHead(200, {'Content-Type':'text/plain'});
res.end('ok');
return;
}
res.writeHead(200, {'Content-Type':'text/html'});
res.end(html);
});
server.listen(PORT, function(){
console.log('67ship on ' + PORT);
});
