const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'convertly_secret_token';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

// 1. Verification Endpoint (GET)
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

// 2. Event Listener & Auto-Reply (POST)
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
    const msg = body.entry[0].changes[0].value.messages[0];
    const from = msg.from;
    const text = msg.text?.body;

    console.log(`Message from ${from}: ${text}`);

    // Optional: Send an automatic reply
    if (WHATSAPP_TOKEN && PHONE_NUMBER_ID) {
      try {
        await axios({
          method: "POST",
          url: `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
          data: {
            messaging_product: "whatsapp",
            to: from,
            type: "text",
            text: { body: `Tecwise Hub received: "${text}"` },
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
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
