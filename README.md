# Nepkart
Nepkart is a local MERN e-commerce platform for Siddhartha Nagar, Uttar Pradesh. It connects customers with nearby grocery, medical, general, and stationery shops, with separate panels for Admin, Shopkeeper, Customer, and Delivery Boy.

## Tech Stack

- MongoDB and Mongoose for database models
- Express.js and Node.js for REST APIs
- React, React Router, Context API, Axios, and Tailwind CSS for frontend
- JWT, bcrypt, OTP phone login, and RBAC for authentication
- Razorpay for online payments
- MSG91 for SMS notifications
- Nodemailer for email notifications
- Cloudinary and Multer for product/shop image upload

## Folder Structure

```text
NPcart-main/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── couponController.js
│   │   ├── customerController.js
│   │   ├── deliveryController.js
│   │   ├── notificationController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   ├── productController.js
│   │   ├── reviewController.js
│   │   ├── shopkeeperController.js
│   │   └── wishlistController.js
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── roleCheck.js
│   │   └── validate.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Shop.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Transaction.js
│   │   ├── Coupon.js
│   │   ├── Review.js
│   │   ├── Wishlist.js
│   │   ├── Notification.js
│   │   ├── OTP.js
│   │   └── Category.js
│   │
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── coupon.js
│   │   ├── customer.js
│   │   ├── delivery.js
│   │   ├── notifications.js
│   │   ├── orders.js
│   │   ├── payment.js
│   │   ├── products.js
│   │   ├── reviews.js
│   │   ├── shopkeeper.js
│   │   └── wishlist.js
│   │
│   ├── utils/
│   │   ├── razorpay.js
│   │   ├── payment.js
│   │   ├── notify.js
│   │   ├── sendEmail.js
│   │   ├── sendSMS.js
│   │   ├── token.js
│   │   ├── coupon.js
│   │   ├── cloudinary.js
│   │   ├── seedAdmin.js
│   │   ├── seedDemo.js
│   │   └── migrateRoleIndexes.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   ├── manifest.webmanifest
│   │   ├── robots.txt
│   │   ├── sitemap.xml
│   │   └── sw.js
│   │
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │   └── ... (components, pages, api, context, styles)
│   │
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── vercel.json
│
├── docs/
│   ├── API_ROUTES.md
│   ├── DEPLOYMENT.md
│   └── INTERVIEW_NOTES.md
│
├── README.md
└── .gitignore                                        

```

## Local Setup

1. Install backend dependencies:

```bash
cd backend
npm install
copy .env.example .env
```

2. Fill `.env` values. For local testing, `MONGO_URI=mongodb://127.0.0.1:27017/nepkart` works if MongoDB is running locally.

3. Create demo users, approved shop, products, categories, and coupon:

```bash
npm run seed:demo
```

Demo logins:

- Admin: `admin@nepkart.local` / `Admin@123`
- Shopkeeper: `shop@nepkart.local` / `Shop@123`
- Customer: `customer@nepkart.local` / `Customer@123`
- Delivery: `delivery@nepkart.local` / `Delivery@123`

You can also create only the first admin:

```bash
npm run seed:admin
```

Default admin seed credentials are `admin@nepkart.local` / `Admin@123` unless you set `ADMIN_EMAIL`, `ADMIN_PHONE`, and `ADMIN_PASSWORD`.

4. Start backend:

```bash
npm run dev
```

5. Install and start frontend:

```bash
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Beginner Flow

1. Customer registers or logs in with OTP.
2. Shopkeeper registers with shop details and waits for admin approval.
3. Admin approves shopkeeper and shop.
4. Shopkeeper adds products.
5. Customer browses shops, adds products to cart, applies coupon, and places COD or Razorpay order.
6. Shopkeeper accepts and updates order status.
7. Shopkeeper assigns delivery boy.
8. Delivery boy updates pickup and delivery status.
9. Customer can review products after delivery.

## Important Notes

- OTP sending logs to console when `MSG91_API_KEY` is empty, so you can test without paid SMS.
- Email sending logs to console when Gmail credentials are empty.
- Cloudinary upload returns an empty image when Cloudinary env values are missing. Image URLs can still be entered manually from the frontend product form.
- Razorpay checkout needs real or test keys in `.env` and `VITE_API_URL` in frontend deployment.
#

next-------- urlmapping, upi integration

