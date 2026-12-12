# DEMO NEWS

## Admin login

Open `/login` on your site or [sign in locally](http://localhost:3000/login). Use the administrator email and password to access `/dashboard`. The database seed creates the initial administrator account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

## Technologies used

| Area | Technologies |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Interface | Tailwind CSS, shadcn/ui, Radix UI, Lucide icons |
| Newsroom | Tiptap for article editing, TanStack Table for tables, Recharts for charts |
| Forms and notifications | React Hook Form, Zod, Sonner |
| Media | Cloudinary for uploads, Swiper for news sliders |
| Email | Nodemailer |

## Reader comments

The site accepts administrator sign-in only for the active admin or super admin whose email matches `ADMIN_EMAIL`. Readers verify their email on the article using a six-digit code. A code expires after ten minutes, and successful verification lasts for 24 hours in that browser. Approved comments display the verified email. Earlier comments retain their original display name.

Run `npm run db:migrate` when deploying. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASSWORD` for delivery. Set `SMTP_FROM` if the sender differs from the SMTP username. The dashboard lists verified addresses under `/dashboard/commenters` and submitted comments for moderation under `/dashboard/inbox`.

After applying a Prisma schema change locally, restart `npm run dev` to generate and load the updated Prisma Client.
