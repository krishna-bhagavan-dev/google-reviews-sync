**Goal**
You need these `.env` values:

```env
GOOGLE_BUSINESS_PROFILE_MODE=live
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
```

The app will use the refresh token to generate access tokens automatically.

**Step 1: Enable APIs**
In Google Cloud Console, use the project you want for this integration and enable:

- Google My Business API
- My Business Account Management API
- My Business Business Information API

**Step 2: Configure OAuth consent**
Go to OAuth consent screen.

- Add your Gmail as a test user if the app is in Testing mode.
- Add this scope:

```txt
https://www.googleapis.com/auth/business.manage
```

Important: use the same Gmail that has Manager access to the Google Business Profile.

**Step 3: Create OAuth client**
Create an OAuth client:

- Type: `Web application`
- Add this authorized redirect URI:

```txt
https://developers.google.com/oauthplayground
```

Copy the generated:

```txt
Client ID
Client secret
```

**Step 4: Use OAuth Playground**
Open:

```txt
https://developers.google.com/oauthplayground
```

Click the gear icon top right.

Enable:

```txt
Use your own OAuth credentials
```

Paste your `Client ID` and `Client secret`.

In Step 1, enter this scope manually:

```txt
https://www.googleapis.com/auth/business.manage
```

Click:

```txt
Authorize APIs
```

Sign in with the Gmail that has Manager access.

Then in Step 2 click:

```txt
Exchange authorization code for tokens
```

You should now see:

```txt
Access token
Refresh token
```

Copy the **refresh token**.

**Step 5: Put it in `.env`**
```env
GOOGLE_BUSINESS_PROFILE_MODE=live
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
```

Restart Nest.

Then call:

```bash
curl http://localhost:3000/google-business/accounts | jq
```

After you get the account ID, call:

```bash
curl "http://localhost:3000/google-business/locations?accountId=accounts/YOUR_ACCOUNT_ID" | jq
```

Do not share the refresh token publicly or paste it into chat. It is effectively long-lived access to that authorized Google Business Profile scope.

One caveat: if your OAuth app is in Google’s “Testing” mode, Google may expire refresh tokens after a short period. That is fine for development, but for long-running production sync you’ll want the OAuth app properly configured/published.