# WhatsApp Webhook Server

A Node.js webhook server for WhatsApp Business API integration with auto-reply functionality.

## Features

- ✅ Webhook verification endpoint
- ✅ Automatic message reply
- ✅ Easy deployment to Render.com
- ✅ Environment variable configuration

## Prerequisites

- Node.js (v14 or higher)
- WhatsApp Business API credentials
- Meta Developer Account
- Render.com account (for deployment)

## Local Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set environment variables:
   ```bash
   set VERIFY_TOKEN=convertly_secret_token
   set WHATSAPP_TOKEN=your_meta_access_token
   set PHONE_NUMBER_ID=your_phone_number_id
   ```
4. Run the server:
   ```bash
   npm start
   ```

## Deployment to Render.com

### Step 1: Configure Render

1. Log in to your [Render Dashboard](https://dashboard.render.com/)
2. Click **New +** > **Web Service**
3. Connect your GitHub repository
4. Settings:
   - **Name**: `tecwise-webhook`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`

### Step 2: Set Environment Variables

Click **Advanced** and add these environment variables:

| Variable | Value |
|----------|-------|
| `VERIFY_TOKEN` | `convertly_secret_token` |
| `WHATSAPP_TOKEN` | Your Meta Access Token |
| `PHONE_NUMBER_ID` | Your Phone ID from Meta |

### Step 3: Deploy

1. Click **Create Web Service**
2. Wait for deployment to complete (~2 mins)
3. Copy your Render URL (e.g., `https://tecwise-webhook.onrender.com`)

### Step 4: Link to Meta Dashboard

1. Go to [Meta Developer Portal](https://developers.facebook.com/) > WhatsApp > Configuration
2. Set **Callback URL**: `https://tecwise-webhook.onrender.com/webhook`
3. Set **Verify Token**: `convertly_secret_token`
4. Click **Verify and Save**

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VERIFY_TOKEN` | Token for webhook verification | Yes |
| `WHATSAPP_TOKEN` | Meta Access Token for API | Yes (for replies) |
| `PHONE_NUMBER_ID` | WhatsApp Business Phone Number ID | Yes (for replies) |
| `PORT` | Server port (default: 10000) | No |

## API Endpoints

### GET /webhook
Webhook verification endpoint for Meta.

**Query Parameters:**
- `hub.mode`: Should be "subscribe"
- `hub.verify_token`: Must match VERIFY_TOKEN
- `hub.challenge`: Random string from Meta

### POST /webhook
Receives WhatsApp messages and sends auto-replies.

## How It Works

1. **Verification**: When you configure the webhook in Meta Dashboard, Meta sends a GET request to verify your server
2. **Message Handling**: When a user sends a message, Meta sends a POST request with the message data
3. **Auto-Reply**: The server automatically responds with "Tecwise Hub received: [message]"

## License

MIT
