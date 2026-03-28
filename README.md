# Rented 🏷️

P2P rental platform for everyday objects - bikes, cameras, tools, and more.

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **Icons**: Lucide React

## Quick Start

### 1. Clone and Install

```bash
cd rented
npm install
```

### 2. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready (~2 minutes)
3. Go to **Settings > API** and copy:
   - Project URL
   - anon/public key

4. Create `.env` file:
```bash
cp .env.example .env
```

5. Paste your credentials in `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Setup Database

1. In Supabase, go to **SQL Editor**
2. Copy the entire content of `supabase-schema.sql`
3. Paste and click **Run**

### 4. Setup Storage

1. In Supabase, go to **Storage**
2. Click **New bucket**
3. Name it `items`
4. Check **Public bucket**
5. Click **Create bucket**

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

## Project Structure

```
rented/
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── Layout.jsx
│   │   └── ItemCard.jsx
│   ├── pages/          # Route pages
│   │   ├── Home.jsx
│   │   ├── ItemDetail.jsx
│   │   ├── CreateItem.jsx
│   │   ├── Messages.jsx
│   │   ├── Profile.jsx
│   │   └── Auth.jsx
│   ├── lib/            # Utilities and config
│   │   ├── supabase.js
│   │   └── AuthContext.jsx
│   ├── styles/
│   │   └── index.css
│   ├── App.jsx
│   └── main.jsx
├── public/
├── supabase-schema.sql
├── package.json
└── README.md
```

## Features

- ✅ User authentication (email + Google)
- ✅ Browse and search items
- ✅ Filter by category
- ✅ Item detail pages
- ✅ Publish new items with images
- ✅ Real-time messaging
- ✅ User profiles
- ✅ Favorites system
- ✅ Mobile-first responsive design

## Coming Soon

- [ ] Rental booking system
- [ ] Reviews and ratings
- [ ] Push notifications
- [ ] Payment integration (Stripe)
- [ ] Map view for nearby items

---

Built with ❤️ in Copenhagen
