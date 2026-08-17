# Nepkart API Routes

Base URL: `/api`

## Auth

- `POST /auth/register` - register customer, shopkeeper, or delivery boy
- `POST /auth/login` - login with email/phone and password
- `POST /auth/otp/request` - send OTP to phone
- `POST /auth/otp/verify` - verify OTP and login/create customer
- `GET /auth/me` - current logged-in user
- `PUT /auth/profile` - update profile and addresses

## Admin

- `GET /admin/dashboard` - totals for users, shops, orders, revenue, commission
- `GET /admin/users?role=customer` - list users by role or all users
- `PATCH /admin/users/:id/status` - approve, block, or unblock user
- `GET /admin/shops` - list all shops
- `PATCH /admin/shops/:id/approval` - approve or reject shop
- `GET /admin/orders` - all orders
- `GET /admin/categories` - list categories
- `POST /admin/categories` - create category
- `DELETE /admin/categories/:id` - delete category
- `GET /admin/transactions` - all payment transactions
- `POST /admin/notifications/broadcast` - broadcast in-app notification
- `GET /admin/coupons` - list coupons
- `POST /admin/coupons` - create platform or shop coupon
- `PATCH /admin/coupons/:id` - activate/deactivate coupon

## Shopkeeper

- `POST /shopkeeper/shop` - register shop
- `GET /shopkeeper/shop` - get shop profile
- `PUT /shopkeeper/shop` - update shop profile
- `GET /shopkeeper/dashboard` - shop sales and product metrics
- `POST /shopkeeper/products` - create product
- `PUT /shopkeeper/products/:id` - update product
- `DELETE /shopkeeper/products/:id` - delete product
- `GET /shopkeeper/orders` - shop orders
- `PATCH /shopkeeper/orders/:id` - update status or assign delivery boy
- `GET /shopkeeper/reviews` - reviews on shop products
- `GET /shopkeeper/coupons` - shop coupons
- `POST /shopkeeper/coupons` - create shop coupon
- `PATCH /shopkeeper/coupons/:id` - activate/deactivate coupon

## Customer

- `GET /customer/shops` - approved shops
- `GET /customer/shops/:id` - shop with products
- `GET /customer/orders` - logged-in customer order history

## Products

- `GET /products` - search and filter products
- `GET /products/:id` - product details

## Orders

- `POST /orders` - place COD or online order
- `GET /orders/:id` - view order details
- `PATCH /orders/:id/cancel` - cancel customer order before packing

## Delivery

- `GET /delivery/orders` - assigned active orders
- `GET /delivery/history` - delivered orders and earnings
- `PATCH /delivery/orders/:id/status` - picked up, out for delivery, delivered, rejected

## Payment

- `POST /payment/create-order` - create Razorpay order
- `POST /payment/verify` - verify Razorpay signature
- `POST /payment/webhook` - Razorpay webhook confirmation

## Coupons

- `POST /coupons/apply` - validate and apply coupon at checkout
- `GET /coupons` - admin/shopkeeper coupon list
- `POST /coupons` - admin/shopkeeper create coupon
- `PATCH /coupons/:id` - activate/deactivate coupon

## Reviews

- `GET /reviews/product/:productId` - public product reviews
- `POST /reviews` - customer review after delivered order
- `DELETE /reviews/:id` - admin deletes inappropriate review

## Notifications

- `GET /notifications` - user notification history and unread count
- `PATCH /notifications/read-all` - mark all read
- `PATCH /notifications/:id/read` - mark one read

## Wishlist

- `GET /wishlist` - customer wishlist
- `POST /wishlist` - add product to wishlist
- `DELETE /wishlist/:productId` - remove product from wishlist
