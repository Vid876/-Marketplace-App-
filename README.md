# HyperlocalMarketplace

A Facebook-like hyperlocal community marketplace app. Post what you need
("requirements"), get matched to people nearby who can help, chat with them,
and share social updates with your neighbourhood.

This repository contains **Phase 1 (MVP)** of the project as a monorepo:

```
hyperlocal-marketplace/
├── backend/   Node.js + Express + TypeScript API, MongoDB, Socket.io
└── mobile/    React Native + Expo app (Android + iOS)
```

> **Note on placement in this repo:** `Vid876/PurvanchalLive_Website` already has a
> `backend/` and `frontend/` for the PurvanchalLive news site. To avoid clobbering
> that project, HyperlocalMarketplace lives in the `hyperlocal-marketplace/` sub-directory.

---

## Tech Stack

**Backend**
- Node.js, Express, TypeScript
- MongoDB via Mongoose (with 2dsphere geospatial indexes + text indexes)
- JWT auth, bcryptjs, helmet, CORS, express-rate-limit, morgan
- Socket.io for real-time chat
- Multer + Cloudinary for image uploads
- Google Maps Geocoding API helper for address → coordinates

**Mobile**
- Expo (React Native)
- React Navigation (stack + bottom tabs)
- axios, socket.io-client
- expo-location, expo-image-picker
- @react-native-async-storage/async-storage
- react-native-maps, react-native-gesture-handler, react-native-reanimated

---

## Getting Started

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Atlas)
- (Optional) Cloudinary account for image CDN
- (Optional) Google Maps API key for address geocoding
- Expo Go app on your phone, or an Android/iOS simulator

### 1. Backend

```bash
cd hyperlocal-marketplace/backend
cp .env.example .env    # fill in MONGO_URI, JWT_SECRET, etc.
npm install
npm run seed            # (optional) populate categories + demo users/posts
npm run dev             # http://localhost:4000
```

API base URL: `http://localhost:4000/api`
Health check: `GET /api/health`

### 2. Mobile

```bash
cd hyperlocal-marketplace/mobile
npm install
# Point the app at your backend. The default is http://localhost:4000.
# On a physical device, use your machine's LAN IP instead of localhost:
export EXPO_PUBLIC_API_BASE_URL="http://192.168.1.10:4000"
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` to open on Android / iOS
simulators. Default test login (after running the seed):

```
email:    amit@example.com
password: password123
```

---

## Environment Variables (`backend/.env`)

| Variable                | Purpose                                         |
| ----------------------- | ----------------------------------------------- |
| `PORT`                  | HTTP port (default 4000)                        |
| `MONGO_URI`             | MongoDB connection string                       |
| `JWT_SECRET`            | Long random string used to sign JWTs            |
| `JWT_EXPIRES_IN`        | Token lifetime (default `30d`)                  |
| `CORS_ORIGIN`           | Allowed origin(s) for CORS                      |
| `CLOUDINARY_URL`        | `cloudinary://api_key:api_secret@cloud_name`    |
| `CLOUDINARY_CLOUD_NAME` | Alt to CLOUDINARY_URL                           |
| `CLOUDINARY_API_KEY`    | Alt to CLOUDINARY_URL                           |
| `CLOUDINARY_API_SECRET` | Alt to CLOUDINARY_URL                           |
| `GOOGLE_MAPS_API_KEY`   | Used by `utils/geocode.ts` for address lookup   |
| `TWILIO_*`              | (Optional) to wire real OTP via Twilio Verify   |

If no Cloudinary credentials are set the upload endpoint falls back to local
disk storage under `backend/uploads/` served at `/uploads/<filename>`.

If no Twilio credentials are set the `/api/auth/verify-phone` endpoint runs in
**dev mode**: it returns the generated 6-digit OTP in the response (clearly
labelled `devOtp`) so you can test the flow without a real SMS provider.

---

## API Surface (high level)

| Method | Path                                | Auth | Purpose                                     |
| ------ | ----------------------------------- | ---- | ------------------------------------------- |
| POST   | `/api/auth/register`                | no   | Sign up with email + password               |
| POST   | `/api/auth/login`                   | no   | Log in, return JWT                          |
| POST   | `/api/auth/verify-phone`            | no   | Request / verify OTP                        |
| GET    | `/api/auth/me`                      | yes  | Current user                                |
| GET    | `/api/users/:id`                    | no   | User profile                                |
| PUT    | `/api/users/me`                     | yes  | Update profile                              |
| GET    | `/api/users/:id/posts`              | no   | User's requirement posts                    |
| GET    | `/api/users/:id/social-posts`       | no   | User's social posts                         |
| POST   | `/api/users/:id/follow`             | yes  | Follow                                      |
| DELETE | `/api/users/:id/follow`             | yes  | Unfollow                                    |
| GET    | `/api/users/:id/followers`          | no   | Followers list                              |
| GET    | `/api/users/:id/following`          | no   | Following list                              |
| GET    | `/api/categories`                   | no   | List categories + subcategories             |
| POST   | `/api/requirements`                 | yes  | Create a requirement post (GeoJSON Point)   |
| GET    | `/api/requirements`                 | no   | Search by category/keyword/geo (radius)     |
| GET    | `/api/requirements/:id`             | no   | Single requirement                          |
| PUT    | `/api/requirements/:id`             | yes  | Update own post                             |
| PUT    | `/api/requirements/:id/accept/:uid` | yes  | Accept a fulfiller                          |
| PUT    | `/api/requirements/:id/fulfill`     | yes  | Mark fulfilled                              |
| DELETE | `/api/requirements/:id`             | yes  | Delete                                      |
| POST   | `/api/chats`                        | yes  | Create or get 1:1 chat                      |
| GET    | `/api/chats`                        | yes  | My chat threads                             |
| GET    | `/api/chats/:id`                    | yes  | One chat with messages                      |
| POST   | `/api/chats/:id/messages`           | yes  | Send a message (also emitted via socket)    |
| POST   | `/api/social`                       | yes  | Create social post                          |
| GET    | `/api/social/feed`                  | yes  | Feed: followed users + nearby public posts  |
| GET    | `/api/social/:id`                   | no   | Single social post                          |
| POST   | `/api/social/:id/like`              | yes  | Toggle like                                 |
| POST   | `/api/social/:id/comment`           | yes  | Add comment                                 |
| DELETE | `/api/social/:id`                   | yes  | Delete (owner only)                         |
| POST   | `/api/upload`                       | yes  | Upload image (Cloudinary or local disk)     |

### Socket.io events
- `join-chat` `(chatId)` — join room
- `leave-chat` `(chatId)` — leave room
- `send-message` `({ chatId, text })` — persists and broadcasts
- `receive-message` `({ chatId, message })` — delivered to all participants
- `typing-indicator` `({ chatId, isTyping })`

All socket connections are authenticated using the same JWT as the REST API
(passed in `auth.token` on the handshake).

---

## Geospatial Queries

- `User.location` and `RequirementPost.location` are stored as
  `{ type: 'Point', coordinates: [lng, lat] }` with a `2dsphere` index.
- `RequirementPost.{title, description}` additionally has a text index for
  keyword search.
- Radius queries use `$nearSphere` with `$maxDistance` in meters:

```ts
RequirementPost.find({
  location: {
    $nearSphere: {
      $geometry: { type: 'Point', coordinates: [lng, lat] },
      $maxDistance: radiusInMeters,
    },
  },
});
```

---

## Seed Data

```bash
cd hyperlocal-marketplace/backend
npm run seed
```

Creates:
- 10 categories (Clothing, Electronics, Construction, Services, Food,
  Education, Health, Transport, Home & Garden, Others) with sub-categories.
- 5 demo users around Varanasi/Purvanchal (`amit@example.com` ..
  `vikas@example.com`, all password `password123`).
- 10 sample requirement posts across categories and locations.
- 5 social posts (mix of public/private).
- Follow edges so every user follows one other user (useful for testing feeds).

---

## Project Structure

```
hyperlocal-marketplace/
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── index.ts                  # Express + Socket.io entrypoint
│       ├── config/
│       │   ├── db.ts                 # Mongoose connection
│       │   └── env.ts                # Config loader
│       ├── middleware/
│       │   └── auth.ts               # JWT verification
│       ├── models/
│       │   ├── User.ts
│       │   ├── Category.ts
│       │   ├── RequirementPost.ts
│       │   ├── Chat.ts
│       │   ├── SocialPost.ts
│       │   └── Follow.ts
│       ├── routes/
│       │   ├── auth.ts
│       │   ├── users.ts
│       │   ├── categories.ts
│       │   ├── requirements.ts
│       │   ├── chats.ts
│       │   ├── social.ts
│       │   └── upload.ts
│       ├── socket/
│       │   └── chat.ts               # Socket.io handlers
│       ├── utils/
│       │   └── geocode.ts
│       └── seeds/
│           └── seed.ts
└── mobile/
    ├── package.json
    ├── tsconfig.json
    ├── app.json
    ├── babel.config.js
    ├── App.tsx
    └── src/
        ├── context/                  # AuthContext, LocationContext
        ├── navigation/               # RootNavigator + types
        ├── services/                 # api.ts, socket.ts
        ├── components/               # Button, Card
        ├── utils/                    # format, distance helpers
        └── screens/
            ├── LoginScreen.tsx
            ├── RegisterScreen.tsx
            ├── OTPVerificationScreen.tsx
            ├── HomeScreen.tsx                 # requirements feed
            ├── SearchScreen.tsx
            ├── CreateRequirementScreen.tsx
            ├── CategoryPickerScreen.tsx
            ├── RequirementDetailScreen.tsx
            ├── ChatListScreen.tsx
            ├── ChatScreen.tsx
            ├── SocialFeedScreen.tsx
            ├── CreateSocialPostScreen.tsx
            ├── SocialPostDetailScreen.tsx
            ├── ProfileScreen.tsx
            ├── UserProfileScreen.tsx
            └── EditProfileScreen.tsx
```

---

## Known Limitations (Phase 1)

- OTP flow is dev-mode by default; plug Twilio Verify / Firebase Auth in
  `routes/auth.ts` for production.
- Photos from the mobile picker are referenced by local URI; wire up
  `/api/upload` in `CreateRequirementScreen` / `CreateSocialPostScreen` if you
  want them uploaded to Cloudinary before post creation.
- No push notifications yet (in-app Socket.io only).
- Basic UI — intentionally minimal so you can theme it to your brand.
