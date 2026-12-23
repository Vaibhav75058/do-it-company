# Do IT Company

## Run the four apps locally

Use Node 22.12+ or Node 24. From this repository's root run `npm run setup` on a fresh checkout. This installs each app from its own lockfile. To compile all three portals run `npm run build`.

Set MONGO_URI and JWT_SECRET in backend/.env. Keep that file private. Configure payment, uploads and web push separately before testing those features. Without VAPID keys the core services can still start.

Run these commands in separate terminals from the root.

| Command | Service |
| --- | --- |
| npm start | Backend on port 5000 |
| npm run user | Customer on port 5173 |
| npm run vendor | Vendor on port 5174 |
| npm run admin | Admin on port 5175 |

Check http://localhost:5000/api/ready before testing login or bookings. A 503 means MongoDB is unavailable. Each Vite app defaults to port 5000 on the same hostname in development. Production defaults to same-origin /api and Socket.IO. For a separate backend set VITE_API_URL to its HTTPS URL ending in /api in each portal before building. Configure static hosting to rewrite frontend routes to index.html.

A comprehensive platform connecting users with local service professionals. The project is divided into a Node.js backend and three separate React-based frontend portals for Users, Vendors, and Admins.

## 🚀 Tech Stack

### Backend
- **Node.js & Express.js**: Core server framework
- **MongoDB & Mongoose**: Database and ODM
- **Socket.io**: Real-time bidirectional event-based communication (Chat)
- **Razorpay**: Online payment gateway integration
- **Cloudinary**: Secure image and PDF document uploads (KYC)
- **Security**: Helmet, XSS-Clean, Mongo-Sanitize, Express-Rate-Limit, JSON Web Tokens (JWT)

### Frontends (User, Vendor, Admin)
- **React.js & Vite**: Ultra-fast development environment and UI library
- **Tailwind CSS**: Utility-first styling
- **Google Maps API**: Geolocation and Places autocomplete
- **Socket.io-Client**: Real-time chat client
- **Lucide React**: Beautiful, consistent iconography

## 📂 Folder Structure

```
Society Web/
├── backend/                  # Express.js REST API & Socket server
│   ├── src/
│   │   ├── config/           # Database config
│   │   ├── controllers/      # Route logic
│   │   ├── middlewares/      # Auth, error handling, rate limiting, validation
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # API endpoints
│   │   ├── scripts/          # Database seeders
│   │   ├── server.js         # Entry point
│   │   └── socket.js         # Real-time chat logic
│   ├── .env.example
│   └── package.json
│
├── user-frontend/            # Customer Portal
│   ├── src/
│   │   ├── components/       # UI Components (Navbar, ChatModal, VendorCard)
│   │   ├── context/          # Auth Context
│   │   ├── pages/            # Home, Profile, BookingForm, VendorListing
│   │   └── services/         # API calls
│   ├── .env.example
│   └── package.json
│
├── vendor-frontend/          # Partner/Vendor Portal
│   ├── src/
│   │   ├── components/       # Shared UI
│   │   ├── pages/            # Dashboard, KYCSetup, ServiceConfig
│   │   └── services/         # API calls
│   ├── .env.example
│   └── package.json
│
└── admin-frontend/           # Admin Control Panel
    ├── src/
    │   ├── components/
    │   ├── pages/            # Dashboard, UsersManager, VendorsManager, KYCQueue
    │   └── services/
    ├── .env.example
    └── package.json
```

## ⚙️ Required .env Variables

Before running the apps, you need to create a `.env` file in **each** of the four directories based on their `.env.example` templates.

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# Cloudinary (For Document Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Razorpay (For Payments)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### Frontends (`user-frontend/.env`, `vendor-frontend/.env`, `admin-frontend/.env`)
```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# Razorpay Client Key
VITE_RAZORPAY_KEY_ID=your_key_id

# Google Maps API Key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

## 🛠️ Setup Instructions

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repository_url>
   cd "Society Web"
   ```

2. **Install dependencies for all projects**:
   Open 4 separate terminals, navigate to each directory, and run `npm install`:
   ```bash
   cd backend && npm install
   cd ../user-frontend && npm install
   cd ../vendor-frontend && npm install
   cd ../admin-frontend && npm install
   ```

3. **Configure Environment Variables**:
   Follow the `.env` section above to set up secrets in all 4 folders.

4. **Seed Admin Data (Optional but recommended)**:
   ```bash
   cd backend
   node src/scripts/seedAdmin.js
   ```

## 🚀 How to Run

You will need to run the backend and all three frontends concurrently in **separate terminals**.

**Terminal 1: Start Backend**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2: Start User Frontend**
```bash
cd user-frontend
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3: Start Vendor Frontend**
```bash
cd vendor-frontend
npm run dev
# Runs on http://localhost:5174
```

**Terminal 4: Start Admin Frontend**
```bash
cd admin-frontend
npm run dev
# Runs on http://localhost:5175
```

Enjoy building and exploring the platform!
