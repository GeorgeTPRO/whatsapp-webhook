# GitHub Repository Setup Instructions

## Project Status ✅

Your WhatsApp webhook project is ready and committed to git locally!

**Files created:**
- ✅ `package.json` - Node.js dependencies
- ✅ `index.js` - WhatsApp webhook server
- ✅ `README.md` - Complete documentation
- ✅ `.gitignore` - Git ignore file

**Git status:**
- ✅ Repository initialized
- ✅ All files committed to git

## Next Steps: Create GitHub Repository

Since GitHub CLI is not installed, please follow these manual steps:

### Option 1: Create via GitHub Website (Recommended)

1. Go to [GitHub.com](https://github.com/new) and log in
2. Click the **"+"** button in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `whatsapp-webhook`
   - **Description**: WhatsApp Business API webhook server with auto-reply
   - **Visibility**: Public
   - ⚠️ **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**
6. GitHub will show you commands to push an existing repository

### Option 2: Run These Commands After Creating the Repo

After creating the repository on GitHub, run these commands in your terminal:

```powershell
cd "c:\Users\George\Pictures\All\APPS\whatsapp render"

# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/whatsapp-webhook.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Option 3: Install GitHub CLI (For Future Use)

If you want to use the `gh` command in the future:

```powershell
winget install --id GitHub.cli
```

After installation, restart your terminal and run:
```powershell
gh auth login
gh repo create whatsapp-webhook --public --source=. --remote=origin --push
```

## After Pushing to GitHub

Once your code is on GitHub, proceed with Render.com deployment:

1. **Log in to [Render.com](https://dashboard.render.com/)**
2. Click **New +** > **Web Service**
3. Connect your GitHub repository `whatsapp-webhook`
4. Configure:
   - Name: `tecwise-webhook`
   - Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `node index.js`
5. Add Environment Variables:
   - `VERIFY_TOKEN`: `convertly_secret_token`
   - `WHATSAPP_TOKEN`: Your Meta Access Token
   - `PHONE_NUMBER_ID`: Your Phone Number ID
6. Click **Create Web Service**

## Meta Dashboard Configuration

After Render deployment completes:

1. Copy your Render URL (e.g., `https://tecwise-webhook.onrender.com`)
2. Go to [Meta Developer Portal](https://developers.facebook.com/)
3. Navigate to your app > **WhatsApp** > **Configuration**
4. Set:
   - **Callback URL**: `https://tecwise-webhook.onrender.com/webhook`
   - **Verify Token**: `convertly_secret_token`
5. Click **Verify and Save**

## Need Help?

If you encounter any issues, check the README.md file for detailed documentation.
