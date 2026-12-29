DAYMA TENT HOUSE & LIGHTING — Vercel project

IMPORTANT: This project is a Vercel-ready conversion of the supplied index.html.
Do not put secret keys in HTML or send them in chat.

1) Upload all files/folders in this ZIP to the existing GitHub repository.
2) In Vercel, redeploy the project after the GitHub upload.
3) Add these Environment Variables in Vercel (Production, Preview, Development):
   IMAGEKIT_PUBLIC_KEY = your ImageKit public key
   IMAGEKIT_PRIVATE_KEY = your ImageKit private key (keep private)
   IMAGEKIT_URL_ENDPOINT = https://ik.imagekit.io/daymatenthouse2026
   ADMIN_EMAIL = ayushdayma12@gmail.com
   GOOGLE_CLIENT_ID = OAuth client ID from Google Cloud
   GOOGLE_CLIENT_SECRET = OAuth client secret from Google Cloud (keep private)
   GOOGLE_REDIRECT_URI = https://YOUR-VERCEL-DOMAIN/api/auth/callback
   SESSION_SECRET = a long random string (at least 32 random characters)
4) In Google Cloud Console > APIs & Services > Credentials > your Web OAuth client:
   Authorized redirect URI must exactly equal the GOOGLE_REDIRECT_URI above.
5) After adding/changing variables, redeploy from Vercel.

Google login is restricted to ADMIN_EMAIL. Image upload/delete require that login.
Public gallery viewing does not require login.

Do not share GOOGLE_CLIENT_SECRET, IMAGEKIT_PRIVATE_KEY, or SESSION_SECRET.
