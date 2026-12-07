
let K1 = String.fromCharCode(85,80,83);
let K2 = String.fromCharCode(70,101,100,69,120);
let K3 = String.fromCharCode(85,83,80,83);
let currentLang = localStorage.getItem('lang67') || 'en';
const I18N = {
en: {
welcome_title:'Ship Smart with 67ship', welcome_sub:'Log in to get your best deal price. Member = 31% off retail.', stay:'Stay signed in', or_divider:'or', google_login:'Log in with Google', google_signup:'Sign up with Google', trouble:'Trouble logging in?', forgot:'Forgot password?', guest_title:'Just need one label?', guest_box_sub:'No account needed. Guest = 10% off retail.', guest_ship_btn:'Ship a Package as Guest →',
nav_api:'API Test', login_btn:'Log In', signup_btn:'Create a FREE account', hero_pill:'SIMPLE SHIPPING - BEST DEAL PRICE', hero_title:'Cheap shipping,', hero_title_blue:'without', hero_title_orange:'the hassle.', hero_sub:'The lowest / best deal price for your package. Create a free account, buy your label in minutes, drop it off, done.', hero_create:'Create Free Account →', hero_ship:'Ship a Package', trust1:'✓ No hidden fees', trust2:'✓ All major carriers', trust3:'✓ Live API rates', how_title:'How it works', how_sub:'Three steps, done in minutes.', how1_title:'1. Create free account', how1_text:'Name, email, password. No card to start.', how2_title:'2. Enter your package', how2_text:'From, to, weight, box size. Rates come from the live API.', how3_title:'3. Buy & print label', how3_text:'Pick a carrier. Print, stick, drop off.', signup_title:'Create a FREE account', signup_sub:'Join 67ship in under a minute. Member = 31% off retail.', label_name:'Full Name', label_first:'First Name', label_last:'Last Name', label_email:'Email', label_pass:'Password', signup_btn2:'Create Free Account →', have_account:'Already have an account?', login_link:'Log in', login_title:'Log in', login_title2:'Welcome Back to 67ship', login_sub:'Welcome back to 67ship.', login_btn2:'Log In →', no_account:'No account?', signup_link:'Create free account', terms1:'By creating an account you agree to our', terms2:'and', hi:'Hi,', dash_sub:'This is your dashboard.', dash_ship_title:'Ship a package', dash_ship_text:'Start a new label.', dash_ship_btn:'New Shipment →', dash_shipments_title:'Your shipments', view_all:'View All', dash_api_title:'API Test', test_api_btn:'Test API →', ship_title:'Ship a package', ship_sub:'Rates come from the live API via the server.', owner_on:'Owner ON - My Cost', owner_off:'Owner OFF - Customer Prices', show_member:'Show Member Prices Instead', show_guest:'Show Guest Prices Instead', guest_note:'Guest checkout works. No account needed. You just need a sender address for the label.', sender_title:'Sender Address', sender_sub:'This goes on the label as the return address. Plain typing. No popup. No Google cost.', sender_name:'Sender Full Name', sender_street:'Sender Street Address', sender_apt:'Apt / Suite (Optional)', sender_city:'Sender City', sender_state:'Sender State', sender_zip:'Sender ZIP', receiver_title:'Receiver Address', receiver_sub:'Where is it going? Type street + city, e.g. 338 Sycamore Brookville. Tap a suggestion to use it, or press Tab / Enter to keep what you typed - still 1 token for this address.', receiver_name:'Receiver Full Name', receiver_street:'Receiver Street Address', receiver_city:'Receiver City', receiver_state:'Receiver State', receiver_zip:'Receiver ZIP', weight_label:'Weight', box_label:'Box Size (in)', live_title:'Live price update when you change box size', live_sub:'watch the price change live.', billable:'Billable:', dim_label:'Dim:', starting_label:'Starting at', get_rates:'Get Live Rates →', checkout_title:'Checkout', checkout_sub:'Enter your card to buy this label. Guest checkout works.', email_label:'Email For Label', card_name:'Cardholder Name', card_num:'Card Number', expiry:'Expiry', cvc:'CVC', billing_zip:'Billing ZIP', pay_btn:'Pay →', secure:'🔒 Secure checkout • Card info is not saved on this device', test_note:'Live mode - real card is charged via Stripe. Payout goes to Chase. Billing ZIP must match card.', back_rates:'← Back to Rates', shipments_title:'Your shipments', shipments_sub:'All your labels in one place.', back_dash:'← Back to Dashboard', api_title:'API Test', api_sub:'This page does NOT ask for your key. The key lives on the server in Render Environment Variables. This page just asks the server "is the API connected?" and shows the server\'s answer. No key ever appears in the browser or in index.js.', api_btn:'Test API On Server →', api_note:'To set the key: Render > Your Service > Environment > Add CARRIER_API_URL and CARRIER_API_KEY > Save > Redeploy. For address autocomplete add GOOGLE_API_KEY the same way.', footer_tag:'Cheap shipping, without the hassle.', footer_sub:'Simple, transparent 67ship rates.', choose_service:'Choose a Service', sort_by:'Sort by:', sort_best:'Best', sort_cheapest:'Cheapest', buy_label:'Buy Label →', save_line:'Save', deepest:'Deepest discount available', owner_only:'Owner ON - My Cost', from_label:'From:', to_label:'To:', total_label:'Total', guest_prices:'Showing GUEST prices - 10% off retail. Create free account to save more.', member_prices:'Showing MEMBER prices - 31% off retail. Create free account to get these prices.', shipments_empty:'No shipments yet.', ph_name:'Your full name', ph_first:'First', ph_last:'Last', ph_email:'you@email.com', ph_pass:'Create password', ph_pass2:'Password', ph_street:'Street address', ph_street_autocomplete:'Type street + city - e.g. 338 Sycamore Brookville', ph_apt:'Apt / Suite', ph_city:'City', ph_state:'CA', ph_zip:'91401', ph_to_name:'Who is it going to?', ph_email_label:'you@email.com - we send your label here', ph_card_name:'Name on card'
},
es: {
welcome_title:'Envía Inteligente con 67ship', welcome_sub:'Inicia sesión para obtener tu mejor precio. Miembro = 31% de descuento.', stay:'Mantener sesión iniciada', or_divider:'o', google_login:'Iniciar sesión con Google', google_signup:'Registrarse con Google', trouble:'¿Problemas para iniciar sesión?', forgot:'¿Olvidaste tu contraseña?', guest_title:'¿Solo necesitas una etiqueta?', guest_box_sub:'No necesitas cuenta. Invitado = 10% de descuento.', guest_ship_btn:'Enviar paquete como invitado →',
nav_api:'Prueba API', login_btn:'Iniciar sesión', signup_btn:'Crear cuenta gratis', hero_pill:'ENVÍO SIMPLE - MEJOR PRECIO', hero_title:'Envío barato,', hero_title_blue:'sin', hero_title_orange:'complicaciones.', hero_sub:'El precio más bajo / mejor oferta para tu paquete. Crea una cuenta gratis, compra tu etiqueta en minutos, entrégala y listo.', hero_create:'Crear cuenta gratis →', hero_ship:'Enviar un paquete', trust1:'✓ Sin cargos ocultos', trust2:'✓ Todas las paqueterías', trust3:'✓ Tarifas en vivo', how_title:'Cómo funciona', how_sub:'Tres pasos, listo en minutos.', how1_title:'1. Crea cuenta gratis', how1_text:'Nombre, correo, contraseña. Sin tarjeta para empezar.', how2_title:'2. Ingresa tu paquete', how2_text:'De, para, peso, tamaño de caja. Tarifas en vivo de la API.', how3_title:'3. Compra e imprime etiqueta', how3_text:'Elige paquetería. Imprime, pega, entrega.', signup_title:'Crear cuenta gratis', signup_sub:'Únete a 67ship en menos de un minuto. Miembro = 31% de descuento.', label_name:'Nombre completo', label_first:'Nombre', label_last:'Apellido', label_email:'Correo', label_pass:'Contraseña', signup_btn2:'Crear cuenta gratis →', have_account:'¿Ya tienes cuenta?', login_link:'Iniciar sesión', login_title:'Iniciar sesión', login_title2:'Bienvenido de nuevo a 67ship', login_sub:'Bienvenido de nuevo a 67ship.', login_btn2:'Iniciar sesión →', no_account:'¿No tienes cuenta?', signup_link:'Crear cuenta gratis', terms1:'Al crear una cuenta aceptas nuestros', terms2:'y', hi:'Hola,', dash_sub:'Este es tu panel.', dash_ship_title:'Enviar un paquete', dash_ship_text:'Empieza una etiqueta nueva.', dash_ship_btn:'Nuevo envío →', dash_shipments_title:'Tus envíos', view_all:'Ver todos', dash_api_title:'Prueba API', test_api_btn:'Probar API →', ship_title:'Enviar un paquete', ship_sub:'Las tarifas vienen de la API en vivo por el servidor.', owner_on:'Propietario ON - Mi costo', owner_off:'Propietario OFF - Precios de cliente', show_member:'Mostrar precios de miembro', show_guest:'Mostrar precios de invitado', guest_note:'El pago como invitado funciona. No necesitas cuenta. Solo necesitas dirección del remitente para la etiqueta.', sender_title:'Dirección del remitente', sender_sub:'Esto va en la etiqueta como dirección de retorno. Escritura normal. Sin ventana emergente. Sin costo de Google.', sender_name:'Nombre completo del remitente', sender_street:'Dirección del remitente', sender_apt:'Apt / Suite (Opcional)', sender_city:'Ciudad del remitente', sender_state:'Estado del remitente', sender_zip:'Código postal del remitente', receiver_title:'Dirección del destinatario', receiver_sub:'¿A dónde va? Escribe calle + ciudad, ej. 338 Sycamore Brookville. Toca una sugerencia para usarla, o pulsa Tab / Enter para quedarte con lo que escribiste.', receiver_name:'Nombre completo del destinatario', receiver_street:'Dirección del destinatario', receiver_city:'Ciudad del destinatario', receiver_state:'Estado del destinatario', receiver_zip:'Código postal del destinatario', weight_label:'Peso', box_label:'Tamaño de caja (pulg)', live_title:'Precio en vivo cuando cambias el tamaño de caja', live_sub:'mira cómo cambia el precio en vivo.', billable:'Facturable:', dim_label:'Dim:', starting_label:'Desde', get_rates:'Ver tarifas en vivo →', checkout_title:'Pago', checkout_sub:'Ingresa tu tarjeta para comprar esta etiqueta. El pago como invitado funciona.', email_label:'Correo para la etiqueta', card_name:'Nombre en la tarjeta', card_num:'Número de tarjeta', expiry:'Vencimiento', cvc:'CVC', billing_zip:'Código postal de facturación', pay_btn:'Pagar →', secure:'🔒 Pago seguro • La tarjeta no se guarda en este dispositivo', test_note:'Modo prueba - usa tarjeta de prueba 4242 4242 4242 4242, cualquier fecha futura, cualquier CVC. No se cobra ninguna tarjeta real en esta versión.', back_rates:'← Volver a tarifas', shipments_title:'Tus envíos', shipments_sub:'Todas tus etiquetas en un lugar.', back_dash:'← Volver al panel', api_title:'Prueba API', api_sub:'Esta página NO pide tu clave. La clave vive en el servidor en Variables de Entorno de Render. Esta página solo pregunta al servidor "¿está conectada la API?" y muestra la respuesta del servidor. Nunca aparece ninguna clave en el navegador ni en index.js.', api_btn:'Probar API en servidor →', api_note:'Para poner la clave: Render > Tu servicio > Environment > Agrega CARRIER_API_URL y CARRIER_API_KEY > Guardar > Redeploy. Para autocompletar agrega GOOGLE_API_KEY igual.', footer_tag:'Envío barato, sin complicaciones.', footer_sub:'Tarifas simples y transparentes de 67ship.', choose_service:'Elige un servicio', sort_by:'Ordenar por:', sort_best:'Mejor', sort_cheapest:'Más barato', buy_label:'Comprar etiqueta →', save_line:'Ahorra', deepest:'Mejor descuento disponible', owner_only:'Propietario ON - Mi costo', from_label:'De:', to_label:'Para:', total_label:'Total', guest_prices:'Mostrando precios de INVITADO - 10% de descuento. Crea cuenta gratis para ahorrar más.', member_prices:'Mostrando precios de MIEMBRO - 31% de descuento. Crea cuenta gratis para obtener estos precios.', shipments_empty:'Aún no hay envíos.', ph_name:'Tu nombre completo', ph_first:'Nombre', ph_last:'Apellido', ph_email:'tu@correo.com', ph_pass:'Crea contraseña', ph_pass2:'Contraseña', ph_street:'Dirección', ph_street_autocomplete:'Escribe calle + ciudad - ej. 338 Sycamore Brookville', ph_apt:'Apt / Suite', ph_city:'Ciudad', ph_state:'CA', ph_zip:'91401', ph_to_name:'¿Para quién es?', ph_email_label:'tu@correo.com - te enviamos tu etiqueta aquí', ph_card_name:'Nombre en la tarjeta'
}
};
function t(k){ if(I18N[currentLang] && I18N[currentLang][k]) return I18N[currentLang][k]; if(I18N['en'][k]) return I18N['en'][k]; return k; }
function setLang(lang){ currentLang=lang; localStorage.setItem('lang67',lang); let enBtn=document.getElementById('langEnBtn'); let esBtn=document.getElementById('langEsBtn'); if(enBtn) enBtn.classList.toggle('active',lang==='en'); if(esBtn) esBtn.classList.toggle('active',lang==='es'); document.querySelectorAll('[data-i18n]').forEach(el=>{ let k=el.getAttribute('data-i18n'); let v=t(k); if(v && v!==k){ if(k==='welcome_title'){ el.innerHTML = currentLang==='es' ? 'Env\u00eda Inteligente con <span class="orange">67</span><span class="blue">ship</span>' : 'Ship Smart with <span class="orange">67</span><span class="blue">ship</span>'; } else if(k==='login_title2'){ el.innerHTML = currentLang==='es' ? 'Bienvenido de nuevo a <span class="orange">67</span><span class="blue">ship</span>' : 'Welcome Back to <span class="orange">67</span><span class="blue">ship</span>'; } else { el.textContent=v; } } }); document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ let k=el.getAttribute('data-i18n-ph'); let v=t(k); if(v && v!==k) el.placeholder=v; }); updatePriceToggleUI(); updateTierBadge(); updateBanners(); if(lastRates.length) drawRates(lastRates); }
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
function carrierLogo(carrier){ let file=''; let label=carrier||'Parcel'; let fbStyle='background:#0f172a;color:#fff'; let cls=''; if(carrier===K1){ file='up'+'s.png'; fbStyle='background:#351C15;color:#FFC72C'; cls='c1'; } else if(carrier===K2){ file='fed'+'ex.png'; fbStyle='background:#4D148C;color:#fff'; cls='c2'; } else if(carrier===K3){ file='us'+'ps.png'; fbStyle='background:#004B87;color:#fff'; cls='c3'; } else { return '<span class="carrierlogo">'+label+'</span>'; } let fallback = '<span class="carrierlogo" style="'+fbStyle+';display:none">'+label+'</span>'; return '<span class="carrier-img '+cls+'"><img src="/images/'+file+'?v=20" alt="'+label+'" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-flex\'">'+fallback+'</span>'; }
function cleanService(raw){ let orig=(raw||''); let lower=orig.toLowerCase(); let isPickup=/pick\s?up/.test(lower); let s=orig; s=s.replace(/Dropoff\s+at\s+Post\s+Office/gi,''); s=s.replace(/Pickup\s+at\s+Post\s+Office/gi,''); s=s.replace(/at\s+Post\s+Office/gi,''); s=s.replace(/[\u2013\u2014-]\s*Dropoff\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Drop\s?off\s+at\s+\w+/gi,''); s=s.replace(/Dropoff\s+at\s+\w+/gi,''); s=s.replace(/Drop\s?off\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Dropoff/gi,''); s=s.replace(/Dropoff/gi,''); s=s.replace(/Drop\s?off/gi,''); s=s.replace(/[\u2013\u2014-]\s*Pickup\s+at\s+\w+/gi,''); s=s.replace(/Pickup\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Pickup/gi,''); s=s.replace(/Pickup/gi,''); let carrier='Parcel'; let lowOrig=orig.toLowerCase(); if(lowOrig.includes(K3.toLowerCase())) carrier=K3; else if(lowOrig.includes(K1.toLowerCase())) carrier=K1; else if(lowOrig.includes(K2.toLowerCase())) carrier=K2; // FIX: strip carrier names case-insensitive, so FEDEX, FedEx, fedex all strip - stops FedEx FedEx duplicate
 s=s.replace(/usps|ups|fedex/gi,''); s=s.replace(/®/g,''); s=s.replace(/[\u2013\u2014-]{2,}/g,' ').replace(/\s{2,}/g,' ').trim(); s=s.replace(/^[\u2013\u2014\s-]+/,'').replace(/[\u2013\u2014\s-]+$/,'').trim(); // FIX: WARP sends some names missing numbers - restore them
 s=s.replace(/^Day Select$/i,'3 Day Select'); s=s.replace(/^Day Select\b/i,'3 Day Select'); s=s.replace(/^nd Day Air/i,'2nd Day Air'); s=s.replace(/\bnd Day Air/i,'2nd Day Air'); if(!s) s='Parcel'; return {carrier:carrier, service:s, isPickup:isPickup}; }
function displayName(r){ if(r.carrier==='Parcel') return r.service; return r.carrier+' '+r.service; }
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
function updateTop(){let b=document.getElementById('topBtns'); if(user){let ownerBtn = user.isOwner ? '<button class="owner-toggle '+(ownerView ? 'on' : 'off')+'" onclick="toggleOwnerView()">Owner</button>' : ''; b.innerHTML='<div class="user-area"><div class="user-line">'+ownerBtn+'</div><div class="user-actions"><button class="btn btn-small" onclick="logout()">Log Out</button></div></div>';} else {b.innerHTML='<button class="btn2" onclick="go(\'login\')">'+t('login_btn')+'</button> <button class="btn-outline-blue" onclick="go(\'signup\')">'+t('signup_btn')+'</button>';}}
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
  let sortHtml = '<div class="ps-choose">'+t('choose_service')+'</div><div class="ps-sort"><b>'+t('sort_by')+'</b> <button onclick="setSort(\'best\')" class="'+(sortMode==='best'?'active':'')+'">'+t('sort_best')+'</button><span>|</span> <button onclick="setSort(\'cheapest\')" class="'+(sortMode==='cheapest'?'active':'')+'">'+t('sort_cheapest')+'</button><span>|</span> <button onclick="setSort(\'c3\')" class="'+(sortMode==='c3'?'active':'')+'">'+K3+'</button><span>|</span> <button onclick="setSort(\'c1\')" class="'+(sortMode==='c1'?'active':'')+'">'+K1+'</button><span>|</span> <button onclick="setSort(\'c2\')" class="'+(sortMode==='c2'?'active':'')+'">'+K2+'</button></div>';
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
    let buySmall = isSelected ? '<div class="ps-buy-small"><button class="ps-buy-link" onclick="event.stopPropagation();openCheckout('+r.showPrice.toFixed(2)+',\''+r.carrier+'\',\''+r.service.replace(/\'/g,'')+'\','+(r.isPickup?'true':'false')+')">'+t('buy_label')+'</button></div>' : '';
    return '<div class="ps-card'+isSel+'" onclick="selectRate('+r.idx+','+r.showPrice.toFixed(2)+',\''+r.carrier+'\',\''+r.service.replace(/\'/g,'')+'\','+(r.isPickup?'true':'false')+')"><div class="ps-top">'+carrierLogo(r.carrier)+'<b>'+name+'</b>'+pickup+arrow+'</div><div class="ps-meta">'+badge+'<span>'+getInsuranceText(r.carrier, r.service)+'</span> • '+formatEta(r.eta)+'</div><div class="ps-save">'+saveLine+'</div>'+retailLine+'<div class="ps-price">$'+r.showPrice.toFixed(2)+'</div>'+buySmall+'</div>';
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
    let el=document.getElementById('fromName'); if(el) el.focus({preventScroll:true});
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
if('scrollRestoration' in history) history.scrollRestoration='manual'; window.scrollTo(0,0); updateTop(); renderWeight(); checkApi(); loadGoogleKey(); updateTierBadge(); updateBanners(); updatePriceToggleUI(); updateOwnerTestBtn(); setLang(currentLang); window.addEventListener('load',()=>{ window.scrollTo(0,0); });
