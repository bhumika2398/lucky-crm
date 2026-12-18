# Oneclickbylucky: website + CRM

Next.js 16 + Tailwind. One app serves the public website and the CRM. Data is in Supabase Postgres (`pg` driver; tables are created automatically on first start). Uploaded images are stored in the database too.

## Run

    npm install
    cp .env.example .env.local     # set DATABASE_URL (Supabase), and ADMIN_EMAIL / ADMIN_PASSWORD for production
    npm run dev                    # http://localhost:3000

Dev default admin: admin@oneclickbylucky.local / ChangeMe@123 (you are forced to change it on first login).
In production the first admin is created only from ADMIN_EMAIL + ADMIN_PASSWORD.

## Areas

| URL | Who | What |
| --- | --- | --- |
| /admin | admin | Dashboard, inquiries, bookings + live tracking, payments, catalogue (categories, services, packages, add-ons, activities, gallery), discounts, seasonal offers, testimonials, FAQs, vendors, tie-up partners, customers, notifications, settings and password change |
| /vendor | vendor | Assigned jobs: accept/decline, mark setup / event day |
| /partner | tie-up partner | Referral link, submit leads, referred bookings, commission |
| /account | customer | Bookings with live tracking, pay balance, notifications |
| /track | anyone | Track by booking reference + phone |
| /crm-login | everyone | Sign in / customer sign-up |

The website reads its catalogue, gallery, FAQs, reviews and offers from the database (lib/store.js).
`lib/catalog.seed.js` is only used once to fill an empty database.

## Razorpay (test mode first)
Set in .env.local: PAYMENTS_ENABLED=true, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET.
In Razorpay Dashboard add a webhook to `https://YOUR-SITE/api/razorpay` for payment.captured and order.paid.
Prices are always recomputed on the server. Verify + webhook both record payments and are idempotent.

## Reminders
Generated automatically when the admin dashboard loads. For daily runs call `GET /api/cron?key=CRON_SECRET` from any scheduler.

## Before going live
- Set DATABASE_URL in your host's environment settings. On hosts without IPv6 (Vercel) use Supabase's Session pooler string, not the direct one.
- Set DEMO_DATA=off so the sample customers, bookings, inventory and artists are not created in your live database.
- Put the site behind HTTPS (cookies are Secure in production).
- Have the business review the policy text in lib/site.js.
- Not built: SMS/email delivery of notifications, Google/phone OTP sign-in.
