
let stripeClient = null;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripeClient = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (e) {}

async function handleStripe(req, res, pathname) {
  if (pathname === '/api/stripe-config') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      hasStripe: !!process.env.STRIPE_SECRET_KEY
    }));
    return true;
  }

  if (pathname === '/api/create-payment-intent' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      try {
        const d = JSON.parse(body || '{}');
        const amountCents = Math.round(Number(d.amount || 0) * 100);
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
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ clientSecret: pi.client_secret, id: pi.id }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(e.message || e) }));
      }
    });
    return true;
  }
  return false;
}

module.exports = { handleStripe };
