/**
 * Optimized WhatsApp Webhook for Render.com
 * Synchronizes incoming chats to Firestore for Convertly.AI
 */
const express = require('express');
const axios = require('axios');
const admin = require('firebase-admin');
const app = express();
app.use(express.json());

// 1. Configure Firebase Admin (Add these to Render Env Vars)
// You can get your service account JSON from Firebase Settings > Service Accounts
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('FIREBASE_INITIALIZED_SUCCESSFULLY');
  } catch (e) {
    console.error('FIREBASE_INIT_ERROR:', e.message);
  }
} else {
  console.error('CRITICAL: FIREBASE_SERVICE_ACCOUNT environment variable is missing');
}

const db = admin.firestore();
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'convertly_secret_token';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

// Verification Endpoint (GET)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK_VERIFIED');
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

// Event Listener & Auto-Sync (POST)
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
    const msg = body.entry[0].changes[0].value.messages[0];
    const from = msg.from;
    const text = msg.text?.body;

    console.log(`Message from ${from}: ${text}`);

    // SAVE TO FIRESTORE FOR WEB APP INBOX
    try {
      await db.collection('whatsapp_messages').add({
        from: from,
        text: text,
        timestamp: new Date().toISOString(),
        metadata: msg
      });
      console.log('Synced to Firestore');
    } catch (dbErr) {
      console.error('DB Sync Error:', dbErr);
    }

    // Auto-Reply Logic
    if (WHATSAPP_TOKEN && PHONE_NUMBER_ID) {
      try {
        await axios({
          method: "POST",
          url: `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`,
          data: {
            messaging_product: "whatsapp",
            to: from,
            type: "text",
            text: { body: `Convertly received: "${text}"` },
          },
          headers: { "Authorization": `Bearer ${WHATSAPP_TOKEN}` },
        });
      } catch (err) {
        console.error("Reply error:", err.response?.data || err.message);
      }
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
