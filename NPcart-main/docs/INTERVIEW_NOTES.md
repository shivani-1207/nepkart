# Nepkart Interview Notes

## Project Explanation

Nepkart is a role-based local e-commerce platform built with the MERN stack. The idea is to help local shopkeepers in Siddhartha Nagar sell online and let customers order nearby products with COD or Razorpay payment.

## Architecture

The app has two parts:

- Backend: Node.js, Express.js, MongoDB, Mongoose
- Frontend: React.js, React Router, Tailwind CSS, Axios

The backend exposes REST APIs. The frontend consumes those APIs and shows different dashboards based on the logged-in role.

## Authentication

JWT is used for authentication. After login or OTP verification, the server returns a signed token. The frontend stores the token and sends it in the `Authorization: Bearer <token>` header.

Passwords are hashed with bcrypt before saving. The original password is never stored.

OTP login stores phone, OTP, expiry time, and used status. In production, MSG91 sends the OTP by SMS.

## RBAC

RBAC means Role-Based Access Control. The middleware checks the logged-in user role before allowing access.

Examples:

- Admin can approve shops and view transactions.
- Shopkeeper can manage only their own shop products.
- Customer can place orders and review delivered products.
- Delivery boy can update only assigned orders.

## Payment Flow

1. Customer places an online order.
2. Backend creates Razorpay order.
3. Frontend opens Razorpay checkout.
4. Razorpay returns payment id, order id, and signature.
5. Backend verifies the signature using HMAC SHA256.
6. If valid, order payment status becomes `Paid`.
7. Transaction is saved for admin reporting.

## Coupon Flow

Coupon validation happens on the backend so users cannot fake discounts from the browser.

The backend checks:

- Coupon exists and is active.
- Coupon is not expired.
- Minimum order amount is met.
- Usage limit is not exceeded.
- Shop-specific coupon is used only for that shop.

## Review Flow

A customer can review a product only if the order is delivered and that order contains the product. A unique database index prevents duplicate reviews for the same product in the same order.

## Notifications

Nepkart supports:

- SMS notifications through MSG91
- Email through Nodemailer
- In-app notifications stored in MongoDB

## What To Say In TCS Interview

You can say:

> I built Nepkart as a MERN stack local-commerce platform with four roles: Admin, Shopkeeper, Customer, and Delivery Boy. I implemented JWT authentication, OTP login, role-based access control, MongoDB schemas, order lifecycle tracking, coupon validation, Razorpay payment verification, and notifications. I separated the backend into models, controllers, routes, middleware, and utilities, and the frontend into pages, components, context, and API services.

## Future Improvements

- Add socket.io for real-time order tracking.
- Add maps and distance-based shop filtering.
- Add product image upload UI.
- Add unit and integration tests.
- Add admin analytics charts.
