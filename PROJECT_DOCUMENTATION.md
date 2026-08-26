# 📘 Complete Technical Documentation & Working Specification
## Do It Company – Full-Stack On-Demand Home Services Ecosystem

---

## 1. Executive Summary & System Overview

**Do It Company** is a multi-tenant, full-stack on-demand home service marketplace modeled after industry standards like Urban Company. It seamlessly connects customers seeking home maintenance, cleaning, electrical, plumbing, and grooming services with nearby verified professionals (vendors) in real time.

The system comprises **three distinct, role-based applications**:
1. **Customer Web Portal (`user-frontend`):** Mobile-first application for searching services, interactive GPS mapping, scheduling bookings, paying online, tracking providers live, and reviewing services.
2. **Vendor Partner App (`vendor-frontend`):** Portal for service professionals to manage KYC onboarding, configure pricing, toggle availability, accept incoming job leads in real time via WebSockets, and track earnings.
3. **Admin Control Center (`admin-frontend`):** Command center for platform administrators to monitor platform metrics, review and approve vendor KYC documents, moderate users, manage global bookings, and audit revenue commissions.

---

## 2. System Architecture & Tech Stack

```
                       +-----------------------------------+
                       |        CLIENT LAYER (React)       |
                       |  User App | Vendor App | Admin    |
                       +-----------------+-----------------+
                                         |
                                         | HTTP REST API / WebSockets
                                         v
                       +-----------------+-----------------+
                       |       BACKEND LAYER (Node.js)     |
                       |  Express API Server | Socket.IO   |
                       +-----------------+-----------------+
                                         |
                        +----------------+----------------+
                        |                                 |
                        v                                 v
         +--------------+---------------+  +--------------+---------------+
         |    DATABASE (MongoDB Atlas)  |  |    THIRD-PARTY INTEGRATIONS   |
         |  Users, Vendors, Admins,     |  |  Razorpay (Payments)         |
         |  Services, Bookings, Chat    |  |  OpenStreetMap / Leaflet      |
         |  2DSphere Geospatial Index   |  |  Web Push API (VAPID / SW)    |
         +------------------------------+  +------------------------------+
```

### **Tech Stack Breakdown:**
* **Frontend:** React.js 18, Vite, Tailwind CSS, Framer Motion, Leaflet.js, React-Leaflet, Lucide Icons, Socket.io-client.
* **Backend:** Node.js, Express.js, MongoDB Atlas (Mongoose ORM), Socket.IO, Web-Push (VAPID), Bcryptjs, JsonWebToken.
* **Security & Middleware:** Helmet.js, Express-Rate-Limit, Express-Mongo-Sanitize, XSS-Clean, Multer.
* **Deployment & Build:** Vercel / Netlify (Frontends), Render / Railway (Backend API).

---

## 3. Database Schemas & Data Models

### 3.1 User Model (`User.js`)
* `name`, `email`, `phone` (10-digit validated), `password` (hashed via Bcrypt).
* `addresses`: Array of GeoJSON objects containing `street`, `city`, `state`, `pincode`, `coordinates: [lng, lat]`, and `isPrimary`.
* `pushSubscription`: VAPID endpoint object for browser notifications.
* `isBlocked`: Boolean flag for administrative restriction.

### 3.2 Vendor Model (`Vendor.js`)
* `name`, `email`, `phone`, `password`, `profileImage`.
* `kycStatus`: Enum (`'pending'`, `'approved'`, `'rejected'`).
* `documents`: `{ govtIdUrl, licenseUrl, submittedAt }`.
* `services`: Array of offered services with custom pricing: `[{ service: ObjectId, price: Number }]`.
* `location`: GeoJSON Point `{ type: 'Point', coordinates: [lng, lat] }` indexed with `2dsphere`.
* `serviceRadiusKm`: Dynamic radius in kilometers (default: 10km).
* `availability`: `{ isAvailable: Boolean, lastToggleAt: Date }`.
* `rating`: Average floating point rating (e.g., 4.8), `ratingCount`: Integer.
* `pushSubscription`: VAPID push object.

### 3.3 Admin Model (`Admin.js`)
* `name`, `email` (unique identifier), `password` (Bcrypt hash).

### 3.4 Service & Category Models (`Service.js`, `Category.js`)
* **Category:** `name`, `icon`, `image`, `description`.
* **Service:** `name`, `category` (Ref), `basePrice`, `durationMinutes`, `description`, `image`.

### 3.5 Booking Model (`Booking.js`)
* `user`: Ref User, `vendor`: Ref Vendor, `service`: Ref Service.
* `status`: Enum (`'pending'`, `'accepted'`, `'in_progress'`, `'completed'`, `'cancelled'`, `'rejected'`).
* `address`: Delivery location GeoJSON.
* `scheduledDate`, `timeSlot`.
* `pricing`: `{ basePrice, tax, convenienceFee, totalAmount }`.
* `paymentStatus`: Enum (`'pending'`, `'paid'`, `'failed'`), `paymentMethod`: Enum (`'cash'`, `'online'`), `razorpayOrderId`, `razorpayPaymentId`.
* `startOtp`: Encrypted 4-digit code to start job; `completionOtp`: Code to complete job.

---

## 4. Module-Wise Functionalities & Detailed Workflows

### 4.1 Customer Portal (`user-frontend`)

1. **Home & Search Discovery (`Home.jsx`):**
   * Displays dynamic categories fetched from backend API with fallback to `localStorage` cache for zero-latency initial loads.
   * Search bar features a typewriter animation (`typedText`) showcasing available services and OpenStreetMap Nominatim auto-complete suggestions.
   * Includes quick CTA buttons for **"Find Nearby Service Providers"** and an interactive **Categories Grid** (2x2 layout on mobile).

2. **Category Services Modal (`AllServicesModal.jsx`):**
   * Clicking a category or "View All" opens a full-screen glassmorphism modal listing all available services for that specific category with hover effects and instant booking triggers.

3. **Nearby Vendor Explorer (`VendorListing.jsx`):**
   * Responsive split-view layout featuring a 60% vendor listing column and a 40% sticky Leaflet map.
   * Auto-detects customer location via HTML5 Geolocation API; calculates dynamic distance to vendors.
   * Renders Leaflet markers with custom blue icons for vendor locations.

4. **Multi-Step Booking Process (`BookingForm.jsx`):**
   * **Step 1 (Location):** Interactive Leaflet pin selector, saved address list, GPS locate button, and auto-filling Pincode API.
   * **Step 2 (Schedule):** Visual date selection calendar and time slot pills.
   * **Step 3 (Payment):** Select between Cash on Delivery and Razorpay Checkout SDK.
   * **Right Summary Card:** Floating breakdown computing total amount, convenience fee, and satisfaction guarantee.

5. **Orders & Tracking (`MyBookings.jsx` & `BookingCard.jsx`):**
   * Categorized tabs for "Ongoing" and "History" bookings.
   * Displays colored status indicators, service OTPs (for start and completion), live Leaflet tracking map when vendor is on the way, and post-service review star modal.
   * **Chat Visibility Rule:** The "Chat" button is automatically hidden for completed, cancelled, or rejected bookings.

---

### 4.2 Vendor Partner Portal (`vendor-frontend`)

1. **KYC Onboarding (`KYCSetup.jsx`):**
   * Multi-step registration where partners upload Govt ID and Business Licenses.
   * Sets custom coverage radius using an interactive map selector.
   * Restricted access until Admin approves the KYC status.

2. **Provider Dashboard (`Dashboard.jsx`):**
   * **Online/Offline Switch:** Toggles vendor availability in real time; offline vendors are excluded from database proximity queries.
   * **Incoming Job Request Modal:** Plays an audio chime when a job is broadcast via Socket.IO, displaying customer distance, service type, and address with a 30-second Accept/Reject timer.
   * **Service OTP Verification:** Vendor enters customer's 4-digit OTP to transition booking status from `accepted` ➔ `in_progress` and `in_progress` ➔ `completed`.
   * **Live Location Emitter:** Continuously broadcasts vendor's GPS coordinates over Socket.IO to update the customer's map.

3. **Service & Financial Management (`ServiceConfig.jsx`, `Wallet.jsx`):**
   * Vendors configure which categories they service and override base prices.
   * Wallet tracks lifetime earnings, weekly payout logs, and completed job histories.

---

### 4.3 Admin Control Center (`admin-frontend`)

1. **Command Dashboard (`Dashboard.jsx`):**
   * High-level KPI summary: Total Platform Revenue, Active Vendors, Total Users, Total Bookings, and Platform Commission earned.
2. **KYC Document Review (`Vendors.jsx`):**
   * Modal previewing vendor-uploaded ID cards and licenses with one-click "Approve" or "Reject" actions.
3. **User & Vendor Moderation (`Users.jsx`, `Vendors.jsx`):**
   * Searchable data tables with instant block/unblock toggles and hard deletion capabilities.
4. **Global Booking Audit (`Bookings.jsx`, `Commission.jsx`):**
   * Filterable audit trail of all platform bookings with status management and revenue distribution tracking.

---

## 5. Real-Time Engine (Socket.IO Architecture)

To ensure WebSocket event listeners never disconnect during React page transitions, listeners are encapsulated in a top-level `GlobalNotificationListener.jsx` component wrapped around `App.jsx`.

```
        [User/Vendor Action] 
                 |
                 v
         [Socket.IO Server]
                 |
  +--------------+--------------+
  |                             |
  v                             v
[GlobalNotificationListener]  [Database Update]
  |
  +--> Plays Audio Chime
  +--> Shows Floating Toast Banner
  +--> Triggers Web Push (if tab closed)
```

### **Key Socket Events:**
* `join_booking_room`: Connects customer and vendor to a private room `booking_<id>`.
* `send_message` / `new_message`: Real-time bi-directional chat.
* `new_booking_request`: Emits to nearby eligible vendors when a booking is created.
* `vendor_location_update`: Streams vendor GPS coordinates to the customer's Leaflet map.
* `booking_status_update`: Notifies customer when vendor accepts, starts, or completes a job.

---

## 6. Web Push Notifications (Service Workers & VAPID)

Web Push Notifications work independently of browser tabs using VAPID keys:
1. **Subscription:** Customer/Vendor grants permission; browser generates a Push Subscription object sent to `/api/auth/save-push-subscription`.
2. **Trigger:** When an event occurs (e.g., OTP received or new message), `web-push` library dispatches a payload to the push service.
3. **Service Worker (`sw.js`):** Intercepts the push event in the background and displays an OS-level notification banner even if the browser is closed.

---

## 7. Geospatial Processing & Leaflet Mapping

* **MongoDB 2DSphere Index:** Added to `vendor.location` coordinates `[longitude, latitude]`.
* **Proximity Aggregation Pipeline (`getNearbyVendors`):**
  ```js
  const pipeline = [
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        distanceField: 'calculatedDistance',
        maxDistance: 50000, // 50km search ceiling
        spherical: true
      }
    },
    {
      $match: {
        kycStatus: 'approved',
        isBlocked: false,
        'availability.isAvailable': true
      }
    },
    {
      $match: {
        $expr: { $lte: ['$calculatedDistance', { $multiply: ['$serviceRadiusKm', 1000] }] }
      }
    }
  ];
  ```

---

## 8. Security Hardening & Protection Safeguards

1. **Tiered Rate Limiting (`rateLimiter.js`):**
   * `authLimiter`: Max 10 attempts / 15 mins on auth routes (`/api/auth/*`) to prevent brute-force password guessing.
   * `strictLimiter`: Max 30 req / 15 mins for sensitive endpoints.
   * `globalLimiter`: Max 300 req / 15 mins per IP to mitigate DDoS flooding.
2. **Input Sanitization:**
   * `express-mongo-sanitize`: Strips `$` and `.` from inputs to block NoSQL query injections.
   * `xss-clean`: Sanitizes HTML/JS script injection tags.
3. **HTTP Header Hardening (`helmet`):** Configures HSTS, X-Frame-Options, and Cross-Origin Resource Policies.
4. **Payload Bounding:** Caps `express.json` body size at `10mb` to prevent RAM exhaustion attacks.
5. **Password Encryption:** Passwords hashed with `bcryptjs` (salt rounds = 10); raw passwords are never logged or stored.

---

## 9. Maintenance CLI Operations

* `node src/scripts/seedAdmin.js`: Seeds initial default admin account (`admin@doitcompany.com` / `admin123456`).
* `npm run reset-admin <email> <password>`: CLI utility (`resetAdmin.js`) to update admin password securely in MongoDB.
* `node src/scripts/cleanAdmins.js`: Maintenance script that purges legacy test accounts from MongoDB.

---

## 10. Summary Table of Key Routes & Controllers

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/user/signup` | `POST` | Public | Registers customer account |
| `/api/auth/user/login` | `POST` | Public | Authenticates customer & returns JWT |
| `/api/auth/admin/login` | `POST` | Public | Authenticates Admin & returns JWT |
| `/api/vendors/nearby` | `GET` | Public | Runs `$geoNear` spatial query for nearby partners |
| `/api/bookings` | `POST` | User | Creates new booking & generates OTPs |
| `/api/admin/vendors/:id/kyc` | `PUT` | Admin | Approves or rejects vendor KYC submission |
