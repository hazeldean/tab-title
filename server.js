// ╔══════════════════════════════════════════════════════════╗
// ║  Minimal backend — creates Stripe PaymentIntents        ║
// ║                                                          ║
// ║  1. npm install                                          ║
// ║  2. Set STRIPE_SECRET_KEY in your environment            ║
// ║     export STRIPE_SECRET_KEY=sk_live_...                 ║
// ║  3. node server.js                                       ║
// ║                                                          ║
// ║  Deployment options:                                     ║
// ║  • Railway:  railway up                                  ║
// ║  • Render:   push to GitHub, connect repo                ║
// ║  • Fly.io:   fly launch                                  ║
// ╚══════════════════════════════════════════════════════════╝

const express = require('express');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname))); // serves payment.html, qr.html

// POST /api/create-payment-intent
// Body: { amount: number (cents), currency: string }
// Returns: { clientSecret: string }
app.post('/api/create-payment-intent', async (req, res) => {
  const { amount, currency = 'usd' } = req.body;

  if (!amount || typeof amount !== 'number' || amount < 50) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  try {
    const intent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
    });
    res.json({ clientSecret: intent.client_secret });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: 'Payment setup failed' });
  }
});

app.listen(PORT, () => {
  console.log(`\n  Server running → http://localhost:${PORT}`);
  console.log(`  Payment page  → http://localhost:${PORT}/payment.html\n`);
});
