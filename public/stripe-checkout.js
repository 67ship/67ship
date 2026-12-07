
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
