# Califnco API Contract (v1)

Base URL: `http://localhost:8080/api` (prod: `https://califnco.faceartstore.com/api`)
Auth: `Authorization: Bearer <JWT>`. Roles: `customer`, `dealer`, `admin`.
All list endpoints accept `?locale=en|ru|es` (default `en`). JSON in/out.

## Auth
- `POST /auth/register` `{name,email,password,role?}` → `{token,user}`
- `POST /auth/login` `{email,password}` → `{token,user}`
- `GET /auth/me` → `{user}` (auth)

## Products
- `GET /products?locale=&category=&q=` → `Product[]`
- `GET /products/:id?locale=` → `Product`
- Categories: `purifiers | dispensers | pumps | filters | spares`

**Product**: `{id, name, category, price, wholesalePrice, image, stock, description}`
(`name`/`description` resolved per `locale`)

## Orders
- `POST /orders` `{items:[{productId,qty}], type:"retail"|"bulk", address, payment?}` → `Order` (auth)
- `GET /orders` → own orders (auth) · admin: `?all=1`
- `GET /orders/:id` → `Order` (auth)
- `PATCH /orders/:id/status` `{status}` → `Order` (admin)
  status: `pending|confirmed|shipped|delivered|cancelled`

**Order**: `{id, userId, items:[{productId,name,qty,price}], total, status, type, address, createdAt}`

## Service Bookings
- `POST /service` `{productId,date,address,notes?}` → `ServiceBooking` (auth)
- `GET /service` → own (auth) · admin `?all=1`
- `PATCH /service/:id/status` `{status}` (admin)

## Dealer Applications
- `POST /dealers/apply` `{company,notes?}` → `DealerApplication` (auth)
- `GET /dealers` → all applications (admin)
- `PATCH /dealers/:id` `{status:"approved"|"rejected"}` (admin)

## Payments (Razorpay test)
- `POST /payments/order` `{amount,currency:"INR"}` → `{razorpayOrderId,amount,...}`
- `POST /payments/verify` `{razorpayOrderId,razorpayPaymentId,razorpaySignature,orderId}` → `{success}`

## Notifications
- `POST /notifications/email` `{to,subject,body}` → `{success}`
- `POST /notifications/sms` `{to,message}` → `{success}`
- `POST /notifications/push` `{token,title,body}` → `{success}`

## Health
- `GET /health` → `{status:"ok", ts, db:"sqlite|firebase"}`

## Live Sync (Admin)
Admin Panel subscribes to order changes (Firestore listener or polling `GET /orders?all=1&since=`). Order placed in app must appear in Admin within seconds (SC1 recording flow).

## Static
- `GET /downloads/Califnco.apk` → APK binary (landing download button)
- Landing served at `/` · Admin SPA at `/admin`
