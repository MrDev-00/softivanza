# SOFTIVANZA — Free Firebase Setup Guide (Spark Plan)

SOFTIVANZA runs on the **Firebase Spark (free) plan** with zero billing required. Until you add your Firebase web configuration to `.env`, the app safely loads in disconnected mode with empty states and a **"Backend not connected yet"** notice.

## 1. Create a Free Firebase Project
1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Click **Add project** (e.g., `softivanza-app`).
3. Confirm it is on the **Spark ($0/month)** plan — do **not** attach a billing account.
4. Disable Google Analytics if you want the simplest setup, then click **Create project**.

## 2. Enable Authentication (Google + Email/Password)
1. In the left sidebar, open **Build → Authentication** and click **Get started**.
2. Open the **Sign-in method** tab:
   - Enable **Email/Password** and click **Save**.
   - Enable **Google**, select a support email, and click **Save**.
3. Open the **Settings → Authorized domains** tab and add:
   - `localhost` (usually included by default)
   - `softivanza.ai.studio`
   - Any additional preview or custom domain you host the app on.

## 3. Create Cloud Firestore
1. Open **Build → Firestore Database** and click **Create database**.
2. Choose **Standard edition** and a region close to your users.
3. Start in **production mode** (you will paste the exact rules next).
4. Open the **Rules** tab, replace the contents with the contents of `firestore.rules` from this repo, and click **Publish**.

## 4. Enable Firebase Storage (Optional for Cover Uploads)
> Note: On newer Firebase projects, enabling default Cloud Storage may require upgrading to Blaze depending on Google Cloud's policy. If you stay strictly on Spark with no billing, leave Storage disabled — the Upload wizard gracefully supports pasting an `https://` cover image URL or choosing one of the built-in dark-mode UI cover presets.

If Storage is available on your project:
1. Open **Build → Storage** and click **Get started**.
2. Open the **Rules** tab, paste the contents of `storage.rules` from this repo, and click **Publish**.

## 5. Register Your Web App & Copy Environment Variables
1. Open **Project settings** (gear icon) → **General** → **Your apps**.
2. Click the Web icon (`</>`), give it a nickname (e.g., `softivanza-web`), and click **Register app**.
3. Create a `.env` file in the project root (copy `.env.example`) and fill in these exact variables from your Firebase config snippet:

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

4. Restart the dev server (or redeploy) so Vite picks up the `VITE_FIREBASE_*` values.

## 6. Security Notes & Next Steps
- **No billing / no fake checkout**: Online payments and client-side order creation are intentionally disabled (`allow create, update, delete: if false;` on `orders`). When you are ready to accept payments, process checkouts on a trusted backend/webhook (e.g. Stripe) that writes verified orders via the Admin SDK.
- **Always review rules**: Before opening the marketplace to high traffic, review `firestore.rules` and `storage.rules` against your exact workflow needs (for example, adding moderation approval workflows or verified seller checks).
- **Never commit `.env`**: Keep `.env` out of version control; only `.env.example` belongs in Git.
