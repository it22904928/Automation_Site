# INeedToFindSomeoneFor — Replica Web Application

Full-featured, Vercel-ready React + Vite replica of `https://test.ineedtofindsomeonefor.com/` built with matching routes, DOM hierarchy, CSS classes, attributes, and XPaths so the Selenium UI test suite continues working after the original test server is retired.

## Features Included

- **Home (`/`)**: Keyword search bar (`Enter` & button submit), popular search chips (`Plumber`, `Electrician`, `Math Tutor`, `Study Buddy`, `Designer`), `Browse Professionals` & `Find a Friend` links, category cards, and featured profiles.
- **Search & Filter Panel (`/search`)**: URL-synced filters (`q`, `location`, `category_id`, `min_rating`, `radius_km`, `currency`), dependent Main Category → Sub-category dropdowns, Study Buddy & Find a Friend intent chips, HTML numeric range validation, interactive Leaflet map with OpenStreetMap tiles, pin placement, `Use my location`, `Clear pin`, and empty-state messaging.
- **Public Profile (`/profile/:id`) & Message Request Modal**: Full profile view and contact request modal (`Purpose`, read-only `Service`, `Message` validation, `Cancel`/close dismissal, `Sent for approval.` persistence).
- **Authentication (`/signin`, `/register`)**: Email/password sign-in, Seeker & Both registration, dynamic professional fields, password strength rules, duplicate email rejection, `react-easy-crop` profile picture cropper, Terms Agreement dialog, 6-digit email verification (`123456`), and simulated Google Sign-In iframe + popup flow.
- **My Profile (`/me`)**: Role switching (`seeker`, `professional`, `both`), read-only email, cropped photo upload with 3 MB size check & invalid format rejection (`Could not load image`), country code/city/bio validation, specialties manager, tags (`Enter`, comma, button), experience/rate/currency/radius validation, interactive draggable Leaflet service pin, and `My last two works` & `My preferred two works` (max 2 works each, max 3 images each) persisted in `localStorage`.
- **My Console (`/console`)**: Incoming Requests table with live count chip, `Approve` (creates chat link) & `Reject` actions, and Sent Requests table synced with Message Request submissions.
- **My Chats (`/chats`, `/chat/:id`)**: Conversation list and interactive chat detail page with persistent messaging.

## Default Seeded Accounts

- **Main Test Account**: `fahadazeez2021@gmail.com` / `Qwaszx1290*` (Greeting: `Hi fahadazeez`)
- **Existing Email Test Account**: `piyumick8789@gmail.com` / `Test@123`

## Run Locally

```bash
cd WEB_APPLICATION
npm install
npm run dev
```

## Deploy to Vercel

1. Push the repository to GitHub (or run `npx vercel` inside `WEB_APPLICATION`).
2. In Vercel Project Settings, set **Root Directory** to `WEB_APPLICATION`.
3. Framework Preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. `vercel.json` is already included with SPA rewrites so all client-side routes (`/search`, `/signin`, `/register`, `/me`, `/console`, `/chats`, `/chat/:id`, `/profile/:id`) work on direct load and refresh.
