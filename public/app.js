/* 67ship.com - main JS - PLAIN ENGLISH VERSION */
/* Same exact code. Nothing about how it works was changed. Only simple headings were added so you know what each part does. */

/* --- 1. CARRIER NAMES - kept in code form so they are not easy to read in plain text --- */
let K1 = String.fromCharCode(85,80,83);
let K2 = String.fromCharCode(70,101,100,69,120);
let K3 = String.fromCharCode(85,83,80,83);

/* --- 2. LANGUAGE - remembers English or Spanish, and swaps words on the page --- */
let currentLang = localStorage.getItem('lang67') || 'en';
function t(k){ if(typeof I18N !== 'undefined' && I18N[currentLang] && I18N[currentLang][k]) return I18N[currentLang][k]; if(typeof I18N !== 'undefined' && I18N['en'] && I18N['en'][k]) return I18N['en'][k]; return k; }
function setLang(lang){ currentLang=lang; localStorage.setItem('lang67',lang); let tg=document.getElementById('langToggleBtn'); if(tg) tg.textContent = lang==='en' ? 'Español' : 'English'; document.querySelectorAll('[data-i18n]').forEach(el=>{ let k=el.getAttribute('data-i18n'); let v=t(k); if(v && v!==k){ if(k==='welcome_title'){ el.innerHTML = currentLang==='es' ? 'Envía Inteligente con <span class="orange">67</span><span class="blue">ship</span>' : 'Ship Smart with <span class="orange">67</span><span class="blue">ship</span>'; } else if(k==='login_title2'){ el.innerHTML = currentLang==='es' ? 'Bienvenido de nuevo a <span class="orange">67</span><span class="blue">ship</span>' : 'Welcome Back to <span class="orange">67</span><span class="blue">ship</span>'; } else { el.textContent=v; } } }); document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ let k=el.getAttribute('data-i18n-ph'); let v=t(k); if(v && v!==k) el.placeholder=v; }); updatePriceToggleUI(); updateTierBadge(); updateBanners(); if(lastRates.length) drawRates(lastRates); }
function toggleLang(){ setLang(currentLang==='en' ? 'es' : 'en'); }

/* --- 3. WHO IS LOGGED IN - reads the saved user from the phone/browser --- */
let user = JSON.parse(localStorage.getItem('u67')||'null');
function checkIsOwner(u){ if(!u) return false; let n=(u.name||'').toLowerCase(); let e=(u.email||'').toLowerCase(); if(u.isOwner) return true; if(n.includes('wesley') && n.includes('claggett')) return true; if(e==='wesley@67ship.com' || e==='sales@67ship.com' || e==='info@67ship.com') return true; return false; }
if(user){ let shouldOwner = checkIsOwner(user); if(shouldOwner && !user.isOwner){ user.isOwner = true; localStorage.setItem('u67', JSON.stringify(user)); } }

/* --- 4. SAVED STUFF + PAGE STATE - shipments, prices, what is picked --- */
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
function isShowingOwnerPrice(){ return isOwnerUser() && ownerView; }
function getRetailMultiplier(){ return 2.0; }
function getTierLabel(){ if(isShowingOwnerPrice()) return t('owner_on'); if(!user) return 'GUEST - 10% Off'; return 'MEMBER - 31% Off'; }

/* --- 5. CARRIER LOGOS - shows the little UPS / FedEx / USPS picture, or plain text if picture is missing --- */
function carrierLogo(carrier){ let file=''; let label=carrier||'Parcel'; let fbStyle='background:#0f172a;color:#fff'; let cls=''; if(carrier===K1){ file='ups.png'; fbStyle='background:#351C15;color:#FFC72C'; cls='c1'; } else if(carrier===K2){ file='fedex.png'; fbStyle='background:#4D148C;color:#fff'; cls='c2'; } else if(carrier===K3){ file='usps.png'; fbStyle='background:#004B87;color:#fff'; cls='c3'; } else { return '<span class="carrierlogo">'+label+'</span>'; } let fallback = '<span class="carrierlogo" style="'+fbStyle+';display:none">'+label+'</span>'; return '<span class="carrier-img '+cls+'"><img src="/images/'+file+'?v=20" alt="'+label+'" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-flex\'">'+fallback+'</span>'; }

/* --- 6. CLEAN UP SERVICE NAMES - takes out extra words like Dropoff / Pickup / Post Office so the name is short and clean --- */
function cleanService(raw){ let orig=(raw||''); let lower=orig.toLowerCase(); let isPickup=/pick\s?up/.test(lower); let s=orig; s=s.replace(/Dropoff\s+at\s+Post\s+Office/gi,''); s=s.replace(/Pickup\s+at\s+Post\s+Office/gi,''); s=s.replace(/at\s+Post\s+Office/gi,''); s=s.replace(/[\u2013\u2014-]\s*Dropoff\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Drop\s?off\s+at\s+\w+/gi,''); s=s.replace(/Dropoff\s+at\s+\w+/gi,''); s=s.replace(/Drop\s?off\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Dropoff/gi,''); s=s.replace(/Dropoff/gi,''); s=s.replace(/Drop\s?off/gi,''); s=s.replace(/[\u2013\u2014-]\s*Pickup\s+at\s+\w+/gi,''); s=s.replace(/Pickup\s+at\s+\w+/gi,''); s=s.replace(/[\u2013\u2014-]\s*Pickup/gi,''); s=s.replace(/Pickup/gi,''); let carrier='Parcel'; let lowOrig=orig.toLowerCase(); if(lowOrig.includes(K3.toLowerCase())) carrier=K3; else if(lowOrig.includes(K1.toLowerCase())) carrier=K1; else if(lowOrig.includes(K2.toLowerCase())) carrier=K2;
 s=s.replace(/usps|ups|fedex/gi,''); s=s.replace(/®/g,''); s=s.replace(/[\u2013\u2014-]{2,}/g,' ').replace(/\s{2,}/g,' ').trim(); s=s.replace(/^[\u2013\u2014\s-]+/,'').replace(/[\u2013\u2014\s-]+$/,'').trim();
 s=s.replace(/^Day Select$/i,'3 Day Select'); s=s.replace(/^Day Select\b/i,'3 Day Select'); s=s.replace(/^nd Day Air/i,'2nd Day Air'); s=s.replace(/\bnd Day Air/i,'2nd Day Air'); if(!s) s='Parcel'; return {carrier:carrier, service:s, isPickup:isPickup}; }
function displayName(r){ if(r.carrier==='Parcel') return r.service; return r.carrier+' '+r.service; }

/* --- 7. INSURANCE - how much insurance comes with each service --- */
function getInsurance(carrier, service){ let s=(service||'').toLowerCase(); if(carrier===K1){ if(s.includes('ground saver') || s.includes('saver')) return 50; if(s.includes('mail innovations')) return 0; return 100; } if(carrier===K2){ if(s.includes('ground economy')) return 100; return 100; } if(carrier===K3){ if(s.includes('parcel select')) return 0; if(s.includes('first-class') || s.includes('first class')) return 0; if(s.includes('ground advantage')) return 100; if(s.includes('priority')) return 100; if(s.includes('express')) return 100; return 100; } return 0; }
function getInsuranceText(carrier, service){ let amt=getInsurance(carrier, service); if(amt===0){ return currentLang==='es' ? 'Sin seguro incluido' : 'No included insurance'; } if(currentLang==='es') return '$'+amt+' seguro incluido'; return '$'+amt+' included insurance'; }

/* --- 8. DELIVERY DATE - turns a date like 2026-12-10 into "Estimated delivery Friday 12/10" --- */
function parseEtaDays(eta){ if(!eta) return 5; let m=eta.match(/(\d{4})-(\d{2})-(\d{2})/); if(m){ let d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3])); let today=new Date(); today.setHours(0,0,0,0); return Math.max(0, Math.round((d-today)/86400000)); } return 5; }
function formatEta(eta){ if(!eta) return 'Estimated delivery -'; let m=eta.match(/(\d{4})-(\d{2})-(\d{2})/); if(m){ let d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3])); let days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']; let daysEs=['domingo','lunes','martes','miércoles','jueves','viernes','sábado']; let useDays = currentLang==='es' ? daysEs : days; if(currentLang==='es') return 'Entrega estimada <b>'+useDays[d.getDay()]+' '+(d.getMonth()+1)+'/'+d.getDate()+' a las 6:00 PM</b> si se envía el '+new Date().toLocaleDateString('en-US',{month:'numeric',day:'numeric'}); return 'Estimated delivery <b>'+useDays[d.getDay()]+' '+(d.getMonth()+1)+'/'+d.getDate()+' by 6:00 PM</b> if shipped on '+new Date().toLocaleDateString('en-US',{month:'numeric',day:'numeric'}); } return 'Estimated delivery <b>'+eta+'</b>'; }

/* --- 9. PRICE TOGGLE - flips the little text between Member prices and Guest prices --- */
function updatePriceToggleUI(){let txt=document.getElementById('priceToggleText'); let btn=document.getElementById('priceToggleBtn'); if(!txt) return; if(showMember){ txt.textContent=t('member_prices'); if(btn) btn.textContent=t('show_guest'); } else { txt.textContent=t('guest_prices'); if(btn) btn.textContent=t('show_member'); }}

/* --- 10. GO TO A PAGE - hides all pages, shows only the one you asked for --- */
function go(p){
  if(p==='rates'){ p='ship'; window._goRatesScroll=true; }
  else { window._goRatesScroll=false; }
  closeMobileMenu();
  ['home','signup','login','dash','ship','shipments','api','checkout','settings','support'].forEach(x=>{let el=document.getElementById('page-'+x); if(el) el.classList.toggle('hidden',x!==p);});
  if(p==='dash')renderDash();
  if(p==='shipments')renderShips();
  if(p==='settings')renderSettings();
  if(p==='ship'){
    checkApi(); updateTierBadge(); updateBanners(); updatePriceToggleUI();
    if(!lastRates.length) showRates(); else drawRates(lastRates);
    if(window._goRatesScroll){ setTimeout(()=>{ let rl=document.getElementById('rateList'); if(rl) rl.scrollIntoView({behavior:'smooth'}); }, 350); }
  }
  if(p==='api')checkApi();
  if(p==='checkout'){
    let em=document.getElementById('coEmail');
    if(em && user && user.email){ em.value=user.email; }
    if(typeof window.mountStripeCard==='function') setTimeout(window.mountStripeCard, 50);
  }
  window.scrollTo(0,0);
  updateTop();
  updateSidebar(p);
}
function toggleMobileMenu(){ document.body.classList.toggle('mobile-menu-open'); }
function closeMobileMenu(){ document.body.classList.remove('mobile-menu-open'); }
function sidebarGo(p){
  if(p==='rates'){ go('rates'); return; }
  if(p==='shipments'){ go('shipments'); return; }
  go(p);
}

/* --- 11. SIDEBAR - shows / hides the left menu, and marks which page you are on --- */
function updateSidebar(p){ window._lastPage=p;
  let show = !!user && ['dash','ship','shipments','api','checkout','settings','support'].includes(p);
  document.body.classList.toggle('has-sidebar', show);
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

/* --- 12. SETTINGS PAGE - shows your name, email, and price level --- */
function renderSettings(){
  let el=document.getElementById('settingsAccount'); if(!el) return;
  if(!user){ el.textContent='Not logged in - create a free account to get Member prices.'; return; }
  el.innerHTML='Name: '+(user.name||'')+'<br>Email: '+(user.email||'')+'<br>Price: '+(showMember?'Member - 31% off retail':'Guest - 10% off retail')+(user.isOwner?' <br>Owner account':'');
  let o=document.getElementById('settingsOwner'); if(o) o.textContent='Owner view is '+(ownerView?'ON - showing My Cost':'OFF - showing customer prices')+'.';
}
(function(){ let _origGo = go; window._goWrap = _origGo; })();

/* --- 13. BANNERS - shows the right banner: Owner cost, Owner looking as customer, or Normal --- */
function updateBanners(){let ob=document.getElementById('ownerBanner'); let cb=document.getElementById('customerBanner'); let nb=document.getElementById('normalBanner'); if(!ob) return; if(isShowingOwnerPrice()){ ob.classList.remove('hidden'); cb.classList.add('hidden'); nb.classList.add('hidden'); } else if(isOwnerUser() && !ownerView){ ob.classList.add('hidden'); cb.classList.remove('hidden'); nb.classList.add('hidden'); } else { ob.classList.add('hidden'); cb.classList.add('hidden'); nb.classList.remove('hidden'); } updateOwnerTestBtn(); updatePriceToggleUI();}
function updateOwnerTestBtn(){let wrap=document.getElementById('ownerTestWrap'); let shipBtn=document.getElementById('ownerTestBtn'); if(isOwnerUser()){ if(wrap) wrap.classList.remove('hidden'); if(shipBtn){ shipBtn.textContent = 'Owner'; shipBtn.style.background = ownerView ? '#0f172a' : '#fff'; shipBtn.style.color = ownerView ? '#fff' : '#0f172a'; } } else { if(wrap) wrap.classList.add('hidden'); }}
function toggleOwnerView(){ if(!isOwnerUser()) return; ownerView = !ownerView; updateBanners(); updateTierBadge(); updateTop(); if(lastRates.length) drawRates(lastRates); else { let shipPage=document.getElementById('page-ship'); if(shipPage && !shipPage.classList.contains('hidden')) showRates(); } }
function updateTierBadge(){let b=document.getElementById('priceTierBadge'); if(b) b.textContent = getTierLabel();}
function updateTop(){let b=document.getElementById('topBtns'); if(!b) return; if(user){let ownerBtn = user.isOwner ? '<button type="button" class="owner-toggle '+(ownerView ? 'on' : 'off')+'" onclick="toggleOwnerView()">Owner</button>' : ''; b.innerHTML='<div class="user-area"><div class="user-line">'+ownerBtn+'</div><div class="user-actions"><button type="button" class="btn btn-small" onclick="logout()">Log Out</button></div></div>';} else {b.innerHTML='<button type="button" class="btn2" onclick="go(\'login\')">'+t('login_btn')+'</button> <button type="button" class="btn-outline-blue" onclick="go(\'signup\')">'+t('signup_btn')+'</button>';}}
function toggleEye(id){ let el=document.getElementById(id); if(el) el.type = el.type==='password' ? 'text' : 'password'; }

/* --- 14. SIGN UP / LOG IN / LOG OUT --- */
function signup(){let f=document.getElementById('suFirst') ? document.getElementById('suFirst').value.trim() : ''; let l=document.getElementById('suLast') ? document.getElementById('suLast').value.trim() : ''; let n=(f+' '+l).trim(); let e=document.getElementById('suEmail').value.trim(); let p=document.getElementById('suPass').value; if(!f||!l||!e||!p){document.getElementById('suMsg').textContent= currentLang==='es' ? 'Por favor llena nombre, apellido, correo y contraseña.' : 'Please fill in first name, last name, email and password.';return;} let newUser={name:n,email:e,pass:p}; if(checkIsOwner(newUser)) newUser.isOwner = true; user=newUser; localStorage.setItem('u67',JSON.stringify(user)); ownerView = false; showMember = true; lastRates=[]; lastKey=''; go('dash');}
function login(){let e=document.getElementById('liEmail').value.trim(),p=document.getElementById('liPass').value; if(user && user.email===e && user.pass===p){ if(checkIsOwner(user) && !user.isOwner){ user.isOwner=true; localStorage.setItem('u67',JSON.stringify(user)); } ownerView = false; showMember = true; lastRates=[]; lastKey=''; go('dash');} else if(!user){document.getElementById('liMsg').textContent= currentLang==='es' ? 'No se encontró cuenta. Crea una cuenta gratis primero.' : 'No account found. Create a free account first.';} else {document.getElementById('liMsg').textContent= currentLang==='es' ? 'Correo o contraseña incorrectos.' : 'Wrong email or password.';}}
function loginFromHome(){let e=document.getElementById('homeEmail').value.trim(),p=document.getElementById('homePass').value; let msg=document.getElementById('homeLoginMsg'); if(!user){ if(msg) msg.textContent = currentLang==='es' ? 'No se encontró cuenta. Crea una cuenta gratis primero.' : 'No account found. Create a free account first.'; return; } if(user.email===e && user.pass===p){ if(checkIsOwner(user) && !user.isOwner){ user.isOwner=true; localStorage.setItem('u67',JSON.stringify(user)); } ownerView=false; showMember=true; lastRates=[]; lastKey=''; if(msg) msg.textContent=''; go('dash'); } else { if(msg) msg.textContent = currentLang==='es' ? 'Correo o contraseña incorrectos.' : 'Wrong email or password.'; } }
function googleLogin(){ let msg=document.getElementById('homeLoginMsg'); if(msg) msg.textContent = currentLang==='es' ? 'Google login viene pronto - por ahora usa correo y contraseña.' : 'Google login coming soon - for now use email + password.'; let msg2=document.getElementById('liMsg'); if(msg2) msg2.textContent = currentLang==='es' ? 'Google login viene pronto.' : 'Google login coming soon.'; }
function googleSignup(){ let msg=document.getElementById('suMsg'); if(msg) msg.textContent = currentLang==='es' ? 'Google signup viene pronto - por ahora usa nombre, correo y contraseña.' : 'Google signup coming soon - for now use name, email + password.'; }
function forgotPass(){ alert(currentLang==='es' ? '¿Olvidaste tu contraseña? Por ahora crea una cuenta nueva con el mismo correo.' : 'Forgot password? For now create a new account with the same email.'); }
function logout(){ document.body.classList.remove("has-sidebar"); document.body.classList.remove("sidebar-collapsed");user=null; ownerView=false; showMember=false; lastRates=[]; lastKey=''; localStorage.removeItem('u67'); go('home');}

/* --- 15. DASHBOARD - hello name, how many shipments, are we connected --- */
function renderDash(){if(!user){go('login');return;} document.getElementById('dashName').textContent=user.name.split(' ')[0]; let badge=document.getElementById('dashBadge'); if(badge){ if(user.isOwner){ badge.innerHTML='<span style="font-size:14px;background:#0f172a;color:#fff;padding:4px 10px;border-radius:999px;font-weight:800">Owner</span>'; } else { badge.innerHTML='<span style="font-size:14px">Member</span>'; } } ships = JSON.parse(localStorage.getItem('s67')||'[]'); let sc=document.getElementById('shipCount'); if(sc){ if(currentLang==='es') sc.textContent=ships.length+' envío'+(ships.length===1?'':'s'); else sc.textContent=ships.length+' shipment'+(ships.length===1?'':'s'); } checkApi();}
async function checkApi(){try{let r=await fetch('/api/status'); let j=await r.json(); let src=document.getElementById('rateSource'); let st=document.getElementById('apiStatus'); if(j.configured){if(src){src.textContent= currentLang==='es' ? 'API EN VIVO CONECTADA (servidor)' : 'LIVE API CONNECTED (server)'; src.className='badge';} if(st) st.textContent= currentLang==='es' ? 'API conectada en servidor' : 'API connected on server';} else {if(src){src.textContent= currentLang==='es' ? 'SIN CLAVE API - NO HABRÁ TARIFAS' : 'NO API KEY - NO RATES WILL SHOW'; src.className='badge badge-off';} if(st) st.textContent= currentLang==='es' ? 'Aún no hay clave API en servidor' : 'No API key on server yet';}}catch(e){}}

/* --- 16. ADDRESS AUTOCOMPLETE - Google pops up address ideas as you type the Receiver address. 1 token per search to save quota. --- */
async function loadGoogleKey(){ try{ let r=await fetch('/api/config'); let j=await r.json(); GOOGLE_API_KEY=j.googleApiKey||''; if(GOOGLE_API_KEY){ setupAddressAutocomplete(); } }catch(e){} }
function hasStreetNameForToken(v){ let s=(v||'').trim(); if(!s) return false; let parts=s.split(/\s+/); if(parts.length<2){ if(parts.length===1 && /^[A-Za-z]{4,}$/.test(parts[0])) return true; return false; } let afterFirst=parts.slice(1).join(' '); let lettersOnly=afterFirst.replace(/[^A-Za-z]/g,''); if(lettersOnly.length>=3) return true; return false; }
function closeReceiverDropdown(){ let dd=document.getElementById('toAddrDropdown'); if(dd){ dd.classList.add('hidden'); dd.innerHTML=''; } lastRecvSuggestions=[]; }
function setupAddressAutocomplete(){ let toInput=document.getElementById('toAddr'); if(!toInput) return; toInput.addEventListener('input', function(){ handleAddressInput(this, document.getElementById('toAddrDropdown'), 'to'); }); toInput.addEventListener('paste', function(){ setTimeout(function(){ handleAddressInput(toInput, document.getElementById('toAddrDropdown'), 'to'); }, 0); }); toInput.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); closeReceiverDropdown(); let city=document.getElementById('toCity'); if(city) city.focus(); } if(e.key==='Escape'){ e.preventDefault(); closeReceiverDropdown(); } if(e.key==='Tab'){ closeReceiverDropdown(); } }); toInput.addEventListener('blur', function(){ setTimeout(function(){ let ae=document.activeElement; if(ae && ae.closest && ae.closest('.autocomplete-item')) return; closeReceiverDropdown(); }, 250); }); document.addEventListener('click', function(e){ if(!e.target.closest('.addr-autocomplete-wrap')){ let dd=document.getElementById('toAddrDropdown'); if(dd && !dd.classList.contains('hidden')) closeReceiverDropdown(); } }); }
function hideAllDropdowns(){ let a=document.getElementById('fromAddrDropdown'); let b=document.getElementById('toAddrDropdown'); if(a) a.classList.add('hidden'); if(b) b.classList.add('hidden'); }
function handleAddressInput(inputEl, dropdownEl, type){ if(!GOOGLE_API_KEY || !dropdownEl) return; let v=inputEl.value; let trimmed=v.trim(); if(!trimmed){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; recvSession=null; return; } if(!hasStreetNameForToken(trimmed)){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; return; } if(!recvSession) recvSession=newToken(); if(autocompleteDebounce) clearTimeout(autocompleteDebounce); autocompleteDebounce=setTimeout(function(){ fetchPredictions(trimmed, dropdownEl, type); }, 250); }
async function fetchPredictions(query, dropdownEl, type){ try{ let res=await fetch('https://places.googleapis.com/v1/places:autocomplete', { method:'POST', headers:{ 'Content-Type':'application/json', 'X-Goog-Api-Key': GOOGLE_API_KEY, 'X-Goog-FieldMask':'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat' }, body: JSON.stringify({ input: query, sessionToken: recvSession, regionCode:'US', languageCode: currentLang==='es' ? 'es' : 'en' }) }); let data=await res.json(); let sug=data.suggestions||[]; if(!sug.length){ dropdownEl.classList.add('hidden'); dropdownEl.innerHTML=''; lastRecvSuggestions=[]; return; } lastRecvSuggestions=sug.map(function(s){ return s.placePrediction; }); let h='<div class="autocomplete-item" id="recvCloseRow" style="background:#f8fafc;font-weight:800;text-align:center">X Close - keep what you typed, same 1 token</div>'; for(let i=0;i<sug.length;i++){ let p=sug[i].placePrediction; let pid=p.placeId; let main=p.structuredFormat ? p.structuredFormat.mainText.text : p.text.text; let sec=p.structuredFormat ? p.structuredFormat.secondaryText.text : ''; h+='<div class="autocomplete-item" data-place="'+pid+'" data-type="'+type+'"><b>'+main+'</b><small>'+sec+'</small></div>'; } dropdownEl.innerHTML=h; dropdownEl.classList.remove('hidden'); let closeRow=document.getElementById('recvCloseRow'); if(closeRow){ closeRow.addEventListener('click', function(e){ e.stopPropagation(); closeReceiverDropdown(); }); } let items=dropdownEl.querySelectorAll('.autocomplete-item'); items.forEach(function(item){ if(item.id==='recvCloseRow') return; item.addEventListener('click', function(){ let pid=item.getAttribute('data-place'); let typ=item.getAttribute('data-type'); lastRecvSuggestions=[]; selectPrediction(pid, typ); }); }); }catch(e){} }
async function selectPrediction(placeId, type){ hideAllDropdowns(); let tokenForDetails=recvSession; try{ let res=await fetch('https://places.googleapis.com/v1/places/'+placeId+'?sessionToken='+encodeURIComponent(tokenForDetails||''), { method:'GET', headers:{ 'X-Goog-Api-Key': GOOGLE_API_KEY, 'X-Goog-FieldMask':'addressComponents,formattedAddress' } }); let data=await res.json(); let comps=data.addressComponents||[]; let streetNum='', route='', city='', state='', zip='', zipSuffix='', apt=''; comps.forEach(function(c){ let tt=c.types||[]; if(tt.includes('street_number')) streetNum=c.longText||c.shortText||''; if(tt.includes('route')) route=c.longText||c.shortText||''; if(tt.includes('locality')) city=c.longText||''; if(tt.includes('postal_town')) city=c.longText||''; if(tt.includes('administrative_area_level_1')) state=c.shortText||''; if(tt.includes('postal_code')) zip=c.longText||c.shortText||''; if(tt.includes('postal_code_suffix')) zipSuffix=c.longText||c.shortText||''; if(tt.includes('subpremise')) apt=c.longText||c.shortText||''; }); if(zip && zipSuffix && !zip.includes('-')) zip=zip+'-'+zipSuffix; let street=(streetNum+' '+route).trim(); if(type==='from'){ if(street) document.getElementById('fromAddr').value=street; if(city) document.getElementById('fromCity').value=city; if(state) document.getElementById('fromState').value=state; if(zip) document.getElementById('fromZip').value=zip; if(apt) document.getElementById('fromApt').value=apt; } else { if(street) document.getElementById('toAddr').value=street; if(city) document.getElementById('toCity').value=city; if(state) document.getElementById('toState').value=state; if(zip) document.getElementById('toZip').value=zip; } lastRecvSuggestions=[]; recvSession=null; scheduleLiveUpdate(); }catch(e){ lastRecvSuggestions=[]; recvSession=null; } }

/* --- 17. WEIGHT + BOX SIZE - figures out billable weight, and shows it live --- */
function num(id){let el=document.getElementById(id); return el ? (parseFloat(el.value)||0) : 0;}
function val(id){ let el=document.getElementById(id); return el ? el.value.trim() : ''; }
function calcWeight(){let a=num('lbs')+num('oz')/16, d=num('len')*num('wid')*num('hei')/139, b=Math.max(a,d,0.1); return {a:a,d:d,b:b}}
function renderWeight(){if(!document.getElementById('billable'))return; let s=calcWeight(); document.getElementById('billable').textContent=s.b.toFixed(2)+' lb'; document.getElementById('dim').textContent=s.d.toFixed(2)+' lb';}

/* --- 18. PACKAGE TYPES - Flat Rate boxes, envelopes, tubes. Picking one locks the size and only shows that carrier --- */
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
  fedex_tube:{carrier:'FedEx',lock:true,L:38,W:6,H:6,note:'FedEx Tube - size locked. Only FedEx rates will show.'}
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

/* --- 19. PRICE LIST - takes the live prices, figures out Member / Guest / Owner price, picks CHEAPEST and BEST, draws the cards --- */
function togglePrice(){showMember=!showMember; updatePriceToggleUI(); if(lastRates.length) drawRates(lastRates);}
function setSort(mode){ sortMode=mode; selectedIdx=0; if(lastRates.length) drawRates(lastRates); }
function selectRate(i, price, carrier, service, isPickup){ selectedIdx=i; drawRates(lastRates); }
function drawRates(warpRates){
  lastRates=warpRates;
  let list=document.getElementById('rateList');
  if(!warpRates.length){ list.innerHTML='<p class="small">No live rates returned for this size.</p>'; document.getElementById('starting').textContent='-'; return; }
  let rows;
  if(isShowingOwnerPrice()){
    rows=warpRates.map((r,idx)=>{
      let warpCost=Number(r.price||0);
      let retail=Number(r.retail||0);
      let hasRetail = retail > warpCost && retail > 0;
      return {idx:idx, carrier:r.carrier, service:r.service, eta:r.eta, isPickup:r.isPickup, warpCost:warpCost, retail:retail, showPrice:warpCost, savePct:0, hasRetail:hasRetail};
    });
  } else {
    rows=warpRates.map((r,idx)=>{
      let warpCost=Number(r.price||0);
      let retail=Number(r.retail||0);
      let floor=(warpCost+2.30)/0.971;
      let hasRetail = retail > floor && retail > 0;
      let showPrice;
      let savePct;
      if(hasRetail){
        let raw = showMember ? retail*0.69 : retail*0.90;
        showPrice = Math.max(raw, floor);
        savePct = Math.round((1 - showPrice/retail)*1000)/10;
      } else {
        showPrice = floor;
        savePct = showMember ? 31 : 10;
      }
      return {idx:idx, carrier:r.carrier, service:r.service, eta:r.eta, isPickup:r.isPickup, warpCost:warpCost, retail:retail, showPrice:showPrice, savePct:savePct, hasRetail:hasRetail};
    });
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
  function discountForBest(r){
    if(r.hasRetail && r.retail>0){
      if(isShowingOwnerPrice()){
        let floor=(r.warpCost+2.30)/0.971;
        let cust=Math.max(r.retail*0.69, floor);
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
  let cheapestBadgeIdx = cheapestIdx;
  let view = rows.slice();
  if(sortMode==='cheapest') view.sort((a,b)=>a.showPrice-b.showPrice);
  else if(sortMode==='best') view.sort(sortByBest);
  else if(sortMode==='c3') view = view.filter(r=>r.carrier===K3);
  else if(sortMode==='c1') view = view.filter(r=>r.carrier===K1);
  else if(sortMode==='c2') view = view.filter(r=>r.carrier===K2);
  let startingRow = view.slice().sort((a,b)=>a.showPrice-b.showPrice)[0];
  document.getElementById('starting').textContent = startingRow ? '$'+startingRow.showPrice.toFixed(2) : '-';
  let sortHtml = '<div class="ps-choose">'+t('choose_service')+'</div><div class="ps-sort"><b>'+t('sort_by')+'</b> <button type="button" onclick="setSort(\'best\')" class="'+(sortMode==='best'?'active':'')+'">'+t('sort_best')+'</button><span>|</span> <button type="button" onclick="setSort(\'cheapest\')" class="'+(sortMode==='cheapest'?'active':'')+'">'+t('sort_cheapest')+'</button><span>|</span> <button type="button" onclick="setSort(\'c3\')" class="'+(sortMode==='c3'?'active':'')+'">'+K3+'</button><span>|</span> <button type="button" onclick="setSort(\'c1\')" class="'+(sortMode==='c1'?'active':'')+'">'+K1+'</button><span>|</span> <button type="button" onclick="setSort(\'c2\')" class="'+(sortMode==='c2'?'active':'')+'">'+K2+'</button></div>';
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
      let floorPrice = (r.warpCost+2.30)/0.971;
      if(r.hasRetail){
        let want31 = r.retail*0.69;
        let cust31 = Math.max(want31, floorPrice);
        let profit31 = cust31*0.971 - 0.30 - r.warpCost;
        if(want31 < floorPrice){
          saveLine = t('owner_only') + ' • ' + r.carrier + ' Retail $' + r.retail.toFixed(2) + ' • 31% off would be $' + want31.toFixed(2) + ' - BELOW COST $' + r.warpCost.toFixed(2) + ' - so raised to $' + cust31.toFixed(2) + ' • True profit after Stripe: $' + profit31.toFixed(2);
        } else {
          saveLine = t('owner_only') + ' • ' + r.carrier + ' Retail $' + r.retail.toFixed(2) + ' • Customer at 31% off: $' + cust31.toFixed(2) + ' • True profit after Stripe: $' + profit31.toFixed(2);
        }
      } else {
        let pp = floorPrice*0.971 - 0.30 - r.warpCost;
        saveLine = t('owner_only') + ' • My Cost $' + r.warpCost.toFixed(2) + ' • Customer price $' + floorPrice.toFixed(2) + ' • True profit after Stripe: $' + pp.toFixed(2);
      }
    } else {
      saveLine = r.hasRetail ? t('save_line')+' $'+(r.retail-r.showPrice).toFixed(2)+' ('+Number(r.savePct).toFixed(1)+'% ) • '+t('deepest') : 'Best deal price';
    }
    let retailLine = !r.hasRetail ? '' : '<div class="ps-retail">$'+r.retail.toFixed(2)+' retail</div>';
    let pickup = r.isPickup ? ' <span class="pickup-tag">Pickup</span>' : '';
    let isSel = (selectedIdx===r.idx) ? ' selected' : '';
    if(i===0 && selectedIdx===0) isSel=' selected';
    let isSelected = isSel.includes('selected');
    let arrow = isSelected ? '<span class="ps-arrow">▲</span>' : '';
    let buySmall = isSelected ? '<div class="ps-buy-small"><button type="button" class="ps-buy-link" onclick="event.stopPropagation();openCheckout('+r.showPrice.toFixed(2)+',\''+r.carrier+'\',\''+r.service.replace(/'/g,'')+'\','+(r.isPickup?'true':'false')+')">'+t('buy_label')+'</button></div>' : '';
    return '<div class="ps-card'+isSel+'" onclick="selectRate('+r.idx+','+r.showPrice.toFixed(2)+',\''+r.carrier+'\',\''+r.service.replace(/'/g,'')+'\','+(r.isPickup?'true':'false')+')"><div class="ps-top">'+carrierLogo(r.carrier)+'<b>'+name+'</b>'+pickup+arrow+'</div><div class="ps-meta">'+badge+'<span>'+getInsuranceText(r.carrier, r.service)+'</span> • '+formatEta(r.eta)+'</div><div class="ps-save">'+saveLine+'</div>'+retailLine+'<div class="ps-price">$'+r.showPrice.toFixed(2)+'</div>'+buySmall+'</div>';
  }).join('');
  list.innerHTML = sortHtml + '<div class="ps-wrap">'+cards+'</div>';
}

/* --- 20. GET LIVE RATES - asks the server for live prices, shows "no live rates" if API is not connected - never shows fake prices --- */
async function showRates(){let s=calcWeight(); renderWeight(); let list=document.getElementById('rateList'); let st=document.getElementById('liveStatus'); let btn=document.getElementById('ratesBtn'); let pkgSel=document.getElementById('pkgType'); let pkgVal=pkgSel?pkgSel.value:'custom'; let key=val('fromZip')+'-'+val('toZip')+'-'+s.b.toFixed(2)+'-'+num('len')+'x'+num('wid')+'x'+num('hei')+'-'+(showMember?'M':'G')+'-'+getRetailMultiplier()+'-'+(isShowingOwnerPrice()?'OWNER':'CUST')+'-'+pkgVal; if(st) st.textContent= currentLang==='es' ? 'Actualizando tarifas en vivo…' : 'Updating live rates…'; if(list) list.innerHTML='<p class="small"><span class="spinner"></span>'+(currentLang==='es' ? 'Buscando paqueterías en vivo…' : 'Checking live carriers…')+'</p>'; if(btn) btn.textContent= currentLang==='es' ? 'Buscando tarifas…' : 'Getting Live Rates… Please wait'; let start=Date.now(); try{let res=await fetch('/api/rates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from_zip:val('fromZip'),to_zip:val('toZip'),weight_lbs:s.a,length:num('len'),width:num('wid'),height:num('hei'),from_city:val('fromCity'),from_state:val('fromState'),to_city:val('toCity'),to_state:val('toState'),to_residential:true,package_type:pkgVal})}); let data=await res.json(); if(btn) btn.textContent=t('get_rates'); if(!res.ok || data.demo || data.error || data.reason){ if(list) list.innerHTML='<div class="card" style="border-color:#fecaca"><b>'+(currentLang==='es' ? 'Sin tarifas en vivo - API no conectada.' : 'No live rates - API not connected.')+'</b><p>'+(data.reason||data.error||'Check Render Environment: CARRIER_API_URL and CARRIER_API_KEY must be set.')+'</p><p style="color:#991b1b">'+(currentLang==='es' ? 'No se muestran precios de prueba. Solo aparecerán precios en vivo de la API.' : 'No demo prices shown. Only live API prices will appear here.')+'</p></div>'; if(document.getElementById('starting')) document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Sin tarifas en vivo - API no conectada.' : 'No live rates - API not connected.'; return;} let rates=data.rates||[]; if(!rates.length){if(list) list.innerHTML='<pre>'+JSON.stringify(data,null,2).slice(0,3000)+'</pre>'; if(document.getElementById('starting')) document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Sin tarifas en vivo para este tamaño.' : 'No live rates for this size.'; return;} let cleaned=rates.map(r=>{let c=cleanService(r.service); return {carrier:c.carrier, service:c.service, isPickup:c.isPickup, price:r.price, retail:r.retail, eta:r.eta};}); lastKey=key; selectedIdx=0; drawRates(cleaned); if(st) st.textContent= (currentLang==='es' ? 'Tarifas en vivo actualizadas en ' : 'Live rates updated in ')+((Date.now()-start)/1000).toFixed(1)+'s - '+new Date().toLocaleTimeString();}catch(e){ if(btn) btn.textContent=t('get_rates'); if(list) list.innerHTML='<div class="card" style="border-color:#fecaca"><b>'+(currentLang==='es' ? 'No se pudieron obtener tarifas en vivo.' : 'Could not get live rates.')+'</b><p>'+e.message+'</p><p>'+(currentLang==='es' ? 'No se muestran precios de prueba.' : 'No demo prices shown.')+'</p></div>'; if(document.getElementById('starting')) document.getElementById('starting').textContent='-'; if(st) st.textContent= currentLang==='es' ? 'Error al obtener tarifas en vivo.' : 'Error getting live rates.';}}
function scheduleLiveUpdate(){renderWeight(); let st=document.getElementById('liveStatus'); if(st) st.textContent= currentLang==='es' ? 'Escribiendo… actualizando tarifas en vivo en un momento…' : 'Typing… updating live rates in a moment…'; if(liveTimer) clearTimeout(liveTimer); liveTimer=setTimeout(()=>{showRates();}, 800);}

/* --- 21. CARD TYPING HELPERS - adds spaces to card number, slash to expiry --- */
function formatCard(el){ let v=el.value.replace(/\D/g,'').slice(0,16); el.value=v.replace(/(.{4})/g,'$1 ').trim(); }
function formatExp(el){ let v=el.value.replace(/\D/g,'').slice(0,4); if(v.length>2) v=v.slice(0,2)+'/'+v.slice(2); el.value=v; }
function formatCvc(el){ el.value=el.value.replace(/\D/g,'').slice(0,4); }

/* --- 22. CHECKOUT - checks both addresses are full, builds the order, shows the summary, goes to checkout page --- */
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
  let sa=document.getElementById('stripeAmount'); if(sa) sa.value=pendingOrder.price.toFixed(2);
  let btn=document.getElementById('payBtn');
  if(btn){ btn.disabled=false; btn.textContent=(currentLang==='es' ? 'Pagar $' : 'Pay $')+pendingOrder.price.toFixed(2)+' →'; }
  let msg=document.getElementById('coMsg');
  if(msg) msg.textContent='';
  let em=document.getElementById('coEmail');
  if(em && user && user.email && !em.value) em.value=user.email;
  go('checkout');
}

/* --- 23. PAY - checks email / name / ZIP, then hands it to Stripe --- */
function processPayment(){
  let msg=document.getElementById('coMsg');
  let email=val('coEmail');
  let name=val('coCardName');
  let zip=val('coZip');
  if(!pendingOrder){ if(msg) msg.textContent='No order selected. Go back and pick a rate again.'; return; }
  if(!email || !email.includes('@')){ if(msg) msg.textContent='Please enter an email so we can send your label.'; return; }
  if(!name){ if(msg) msg.textContent='Please enter the name on the card.'; return; }
  if(zip.length<5){ if(msg) msg.textContent='Please enter billing ZIP.'; return; }
  pendingOrder.email=email; pendingOrder.cardName=name; pendingOrder.billingZip=zip; window.pendingOrder=pendingOrder;
  let sa=document.getElementById('stripeAmount'); if(sa) sa.value=pendingOrder.price.toFixed(2);
  let sz=document.getElementById('stripeBillingZip'); if(sz) sz.value=zip;
  if(msg) msg.textContent='Charging $'+pendingOrder.price.toFixed(2)+' via Stripe...';
  let btn=document.getElementById('payBtn'); if(btn){ btn.disabled=true; btn.textContent='Processing via Stripe...'; }
  if(typeof window.doStripePay==='function'){ window.doStripePay(); } else { if(msg) msg.textContent='Stripe not loaded yet - reload page and try again.'; if(btn){ btn.disabled=false; btn.textContent='Pay $'+pendingOrder.price.toFixed(2)+' →'; } }
}
function buyLabel(price,carrier,service,isPickup){ openCheckout(price,carrier,service,isPickup); }

/* --- 24. SHIPMENTS LIST - shows your past shipments, PAID or UNPAID, and the Get Label button --- */
function getLabelForShipment(pid){ alert('Label for this Paid shipment: Stripe payment '+pid+' is confirmed. Label PDF comes from the carrier buy-label step - we wire WARP / USPS / FedEx buy next, then this button will download the PDF. For now this shipment is saved as PAID.'); }
function getLabelForShipmentByIndex(idx){
  ships = JSON.parse(localStorage.getItem('s67')||'[]');
  let s = ships[idx];
  getLabelForShipment((s && (s.stripePaymentId || s.orderId)) || ('shipment #'+(idx+1)));
}
function renderShips(){ships = JSON.parse(localStorage.getItem('s67')||'[]'); let el=document.getElementById('shipList'); if(!el) return; if(!ships.length){el.innerHTML='<div class="card">'+t('shipments_empty')+'</div>'; return;} el.innerHTML=ships.map((s,si)=>{ let c; if(s.carrier){ c={carrier:s.carrier, service:s.service||'Parcel', isPickup:!!s.isPickup}; } else { c=cleanService(s.service||s.to||''); } let name = c.carrier===K3 ? c.service : c.carrier+' '+c.service; let fromTxt = s.fromName ? s.fromName+' - '+s.fromCity+', '+s.fromState : (s.fromZip||''); let toTxt = s.toName ? s.toName+' - '+s.toCity+', '+s.toState : (s.to||'Package'); return '<div class="ship-row"><div class="ship-left">'+carrierLogo(c.carrier)+'<div><b>'+toTxt+'</b><div style="margin-top:4px">'+(s.status==='PAID' ? '<span style="background:#dcfce7;color:#166534;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800">PAID via Stripe</span> <button type="button" class="btn2" style="padding:4px 10px;font-size:12px;margin-left:6px" onclick="getLabelForShipmentByIndex('+si+')">Get Label →</button>' : '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800">UNPAID</span>')+'</div><div style="color:#475569">'+name+(c.isPickup?' <span class="pickup-tag">Pickup</span>':'')+' • '+s.date+'</div><div style="color:#64748b;font-size:13px">'+t('from_label')+' '+fromTxt+'</div></div></div><b>$'+Number(s.price).toFixed(2)+'</b></div>';}).join('');}
async function testApi(){let out=document.getElementById('apiOut'); out.textContent='Asking server…'; try{let r=await fetch('/api/status'); let j=await r.json(); out.textContent=JSON.stringify(j,null,2);}catch(e){out.textContent='ERROR: '+e.message;}}

/* --- 25. START UP - when the page first loads: watch the address / weight boxes, start at top, check API, set language --- */
['fromName','fromAddr','fromApt','fromCity','fromState','fromZip','toName','toAddr','toCity','toState','toZip','lbs','oz','len','wid','hei'].forEach(id=>{let el=document.getElementById(id); if(el){el.addEventListener('input',scheduleLiveUpdate); el.addEventListener('change',scheduleLiveUpdate);}});
if('scrollRestoration' in history) history.scrollRestoration='manual'; window.scrollTo(0,0); updateTop(); renderWeight(); checkApi(); loadGoogleKey(); updateTierBadge(); updateBanners(); updatePriceToggleUI(); updateOwnerTestBtn(); setLang(currentLang); window.addEventListener('load',()=>{ window.scrollTo(0,0); });
