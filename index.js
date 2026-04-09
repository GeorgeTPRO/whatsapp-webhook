/**
 * WowCommerce AI — WhatsApp Webhook v1.1 (single-tenant)
 * Fixed bugs:
 *  1. res.sendStatus(200) always fires first — was returning 404 for status events
 *  2. Delivery/read receipt handler added — gives two ticks
 *  3. VERIFY_TOKEN default matches wowcommerce_secret_token
 *  4. merchantId saved to every Firestore document
 *  5. HMAC signature verification added
 */
const express = require('express');
const axios   = require('axios');
const admin   = require('firebase-admin');
const crypto  = require('crypto');
const app     = express();

app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
    console.log('FIREBASE_OK');
  } catch (e) { console.error('FIREBASE_INIT_ERROR:', e.message); }
} else { console.error('CRITICAL: FIREBASE_SERVICE_ACCOUNT missing'); }

const db             = admin.firestore();
const VERIFY_TOKEN   = process.env.VERIFY_TOKEN   || 'wowcommerce_secret_token';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID= process.env.PHONE_NUMBER_ID;
const META_APP_SECRET= process.env.META_APP_SECRET;
const MERCHANT_ID    = process.env.MERCHANT_ID    || 'default';

app.get('/webhook', (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
  if (mode === 'subscribe' && token === VERIFY_TOKEN) { console.log('VERIFIED'); return res.status(200).send(challenge); }
  console.error('VERIFY_FAILED got:', token);
  res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  res.sendStatus(200); // MUST be first — Meta blacklists on 4xx

  if (META_APP_SECRET) {
    const sig = req.get('X-Hub-Signature-256');
    if (sig) {
      const expected = 'sha256=' + crypto.createHmac('sha256', META_APP_SECRET).update(req.rawBody).digest('hex');
      if (sig !== expected) { console.error('HMAC_MISMATCH'); return; }
    }
  }

  (async () => {
    try {
      const changes = req.body?.entry?.[0]?.changes?.[0]?.value;
      if (!changes) return;

      if (changes.messages?.[0]) {
        const msg  = changes.messages[0];
        const from = msg.from;
        const text = msg.text?.body || '';
        console.log(`[MSG] ${from}: ${text}`);
        await db.collection('whatsapp_messages').add({
          messageId: msg.id, from, text, type: msg.type,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          status: 'received', read: false, raw: msg,
          merchantId: MERCHANT_ID
        });
        if (WHATSAPP_TOKEN && PHONE_NUMBER_ID && text) {
          await axios.post(`https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`,
            { messaging_product: 'whatsapp', to: from, type: 'text', text: { body: `Hi! WowCommerce received: "${text}"` } },
            { headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` } }
          ).catch(e => console.error('[REPLY_ERR]', e.response?.data || e.message));
        }
      }

      // Two-tick handler — updates sent → delivered → read in Firestore
      if (changes.statuses?.[0]) {
        const status = changes.statuses[0];
        const snap = await db.collection('whatsapp_messages').where('messageId', '==', status.id).limit(1).get();
        if (!snap.empty) await snap.docs[0].ref.update({ status: status.status, statusUpdatedAt: admin.firestore.FieldValue.serverTimestamp() });
      }
    } catch (err) { console.error('[ERR]', err.message); }
  })();
});

app.get('/', (req, res) => res.json({ status: 'ok', service: 'WowCommerce WhatsApp Webhook' }));
app.listen(process.env.PORT || 10000, () => console.log(`Running on ${process.env.PORT || 10000}`));
