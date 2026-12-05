# MANAVA VIKASA VEDIKA — Supabase Setup & Go-Live Guide

All backend files are saved separately inside the `supabase/` folder so you can copy and paste them directly into your Supabase project.

---

## Step 1: Create Your Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**, choose your organization, name it `manava-vikasa-vedika`, set a strong database password, and select a region close to your users (e.g., **Mumbai / ap-south-1**).
3. Wait 1–2 minutes for the project to finish provisioning.

---

## Step 2: Run the SQL Files in Order

In your Supabase Dashboard, open **SQL Editor → New Query** and paste-and-run each file **in this exact order**:

1. `supabase/01_schema.sql` — Creates tables (`categories`, `books`, `orders`, `order_items`, `website_settings`, `admin_users`, `contact_messages`), stock triggers, and the atomic `submit_book_order` function.
2. `supabase/02_rls_policies.sql` — Enables Row Level Security and creates public vs. admin policies.
3. `supabase/03_storage_buckets.sql` — Creates `book-covers`, `site-assets`, and `payment-proofs` storage buckets with policies.
4. `supabase/04_seed_data.sql` — Populates initial categories, 10 sample books, and default website settings.

---

## Step 3: Create Your Admin Login User

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email (for example: `admin@mvvedika.org`) and a strong password, and check **Auto Confirm User**.
3. Open `supabase/05_create_admin_user.sql`, replace `'admin@mvvedika.org'` with your admin email (if different), and run it in **SQL Editor**.

---

## Step 4: Connect the Frontend to Supabase

1. In Supabase Dashboard, go to **Project Settings → API**.
2. Copy your **Project URL** and **anon public** key.
3. In your project folder (`MVV/`), copy `.env.example` to `.env` and fill in your values:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Restart `npm run dev` to test locally with your live Supabase database.

---

## Step 5: Deploy Email Notifications (Optional but Recommended)

To send real emails (`New Order`, `Order Accepted`, `Order Rejected`):

1. Create a free account at [https://resend.com](https://resend.com) and copy your API key.
2. Install/login to Supabase CLI and run:
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase secrets set RESEND_API_KEY=re_xxxxxxxxxxxxx
   supabase functions deploy send-order-email
   ```
   *(If you do not deploy the Edge Function yet, orders will still submit, verify, accept, and reject cleanly in the database without errors.)*

---

## Step 6: Configure Your Real UPI QR & Settings

1. Open `/admin/login` on your website and sign in with the email & password created in Step 3.
2. Go to **Website Settings**, upload your real **Organisation Logo** and **UPI QR Code**, set your **UPI ID**, **Delivery Charge**, and **Contact Details**, and click **Save Settings**.

---

## Step 7: Deploy Live (Vercel or Netlify)

1. Push your `MVV` folder to a GitHub repository.
2. Import the repository into **Vercel** or **Netlify** (Build Command: `npm run build`, Output Directory: `dist`).
3. Add the same two Environment Variables in Vercel/Netlify Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy and test `/`, `/books`, `/checkout`, `/payment`, and `/admin/login` on your live URL.
