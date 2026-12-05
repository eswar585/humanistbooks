# MANAVA VIKASA VEDIKA — Online Book Ordering Website (Phase 1: Frontend)

An official online bookstore web application for **MANAVA VIKASA VEDIKA**, built with React, Vite, Tailwind CSS, React Router DOM, and Lucide React.

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (ivory, deep maroon/burgundy, subtle gold, and charcoal palette)
- **React Router DOM v6**
- **Lucide React** icons
- **localStorage** for cart persistence and Phase 1 mock data state

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Phase 1 Simulation Scope

This release covers **Phase 1 (Frontend Only)**. The following features run locally with mock data and `localStorage` and will be connected to Supabase in Phase 2:

- Book, category, order, and website settings persistence (`localStorage`)
- Mock admin login (`/admin/login` — Demo: `admin@mvvedika.org` / `Admin@123`)
- Order submission with UPI screenshot preview and manual admin verification
- Email notification template previews (`New Order`, `Order Accepted`, `Order Rejected`)
