# Deployment Guide

## 1. MongoDB Atlas

1. Create a free cluster.
2. Create a database user.
3. Network access: for learning projects you can allow `0.0.0.0/0`. For production, restrict IPs.
4. Copy the connection string into `MONGO_URI`.

## 2. Cloudinary

1. Create a free Cloudinary account.
2. Copy cloud name, API key, and API secret.
3. Add these variables to backend hosting:

```text
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## 3. Razorpay

1. Create Razorpay test account.
2. Generate API key and secret.
3. Add webhook URL after backend deployment:

```text
https://your-backend-url/api/payment/webhook
```

4. Add env variables:

```text
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

## 4. Backend on Render or Railway

1. Push repository to GitHub.
2. Create a new web service.
3. Root directory: `backend`
4. Build command:

```bash
npm install
```

5. Start command:

```bash
npm start
```

6. Add all `.env` variables.
7. Set `FRONTEND_URL` to the Vercel frontend URL.

## 5. Frontend on Vercel

1. Import GitHub repo in Vercel.
2. Root directory: `frontend`
3. Build command:

```bash
npm run build
```

4. Output directory:

```text
dist
```

5. Add environment variable:

```text
VITE_API_URL=https://your-backend-url/api
```

## 6. Production Checklist

- Use strong `JWT_SECRET`.
- Use Razorpay test keys first, then live keys.
- Use app password for Gmail SMTP, not your normal Gmail password.
- Set proper MSG91 DLT template IDs.
- Add a real privacy policy and return/refund policy before accepting live payments.
- Keep admin credentials private.
