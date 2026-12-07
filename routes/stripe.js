/* 67ship.com - stripe server file - PLAIN ENGLISH VERSION */
/* This file is the SERVER side of Stripe. The other Stripe file was the card box on the page. This one is Render. */
/* It does 2 jobs: 1) hand out the public key, 2) start a payment. Same exact code. Nothing changed. Only headings added. */

/* --- 1. START STRIPE ON THE SERVER - If you put STRIPE_SECRET_KEY in Render, turn Stripe on. If not, leave it off. --- */
let stripeClient = null;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripeClient = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (e) {}

/* --- 2. HANDLE STRIPE REQUESTS - The page calls us, we answer here --- */
async function handleStripe(req, res, pathname) {

  /* --- 2A. GIVE OUT THE PUBLIC KEY - The page asks "what's our Stripe key?" We send back the public one only. Never the secret. --- */
  if (pathname === '/api/stripe-config') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      hasStripe: !!process.env.STRIPE_SECRET_KEY
    }));
    return true;
  }

  /* --- 2B. START A PAYMENT - The page asks "start a payment for $X" --- */
  if (pathname === '/api/create-payment-intent' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      try {
        const d = JSON.parse(body || '{}');

        /* --- 2B-1. TURN DOLLARS INTO CENTS - Stripe only talks in cents. $10.50 = 1050. --- */
        const amountCents = Math.round(Number(d.amount || 0) * 100);

        /* --- 2B-2. CHECKS FIRST - No Stripe key? Stop. Amount too small? Stop. Smallest charge is 50 cents. --- */
        if (!stripeClient) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Stripe not configured - add STRIPE_SECRET_KEY in Render' }));
          return;
        }
        if (!amountCents || amountCents < 50) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid amount' }));
          return;
        }

        /* --- 2B-3. MAKE THE PAYMENT IN STRIPE - Tell Stripe the amount + what it's for. Get back a secret. --- */
        const pi = await stripeClient.paymentIntents.create({
          amount: amountCents,
          currency: 'usd',
          description: '67ship label - ' + (d.service || 'shipping'),
          metadata: {
            service: String(d.service || ''),
            fromZip: String(d.fromZip || ''),
            toZip: String(d.toZip || ''),
            weight: String(d.weight || '')
          },
          automatic_payment_methods: { enabled: true, allow_redirects: 'never' }
        });

        /* --- 2B-4. SEND THE SECRET BACK TO THE PAGE - The page needs this secret to finish the charge. --- */
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ clientSecret: pi.client_secret, id: pi.id }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(e.message || e) }));
      }
    });
    return true;
  }

  /* --- 2C. NOT OURS - If it's not a Stripe address, let the next file handle it --- */
  return false;
}

module.exports = { handleStripe };
