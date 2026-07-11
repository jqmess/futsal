# Backend Sistem Booking Lapangan Futsal

## Persiapan

1. Install Node.js dan PostgreSQL
2. Buat database `futsal_booking`
3. Salin `.env` dari `.env.example` dan isi variabel yang diperlukan
4. Install dependencies: `npm install`
5. Jalankan migrasi: `npx prisma migrate dev --name init`
6. Jalankan seed: `npm run prisma:seed`
7. Jalankan server: `npm run dev`

## API Endpoints

- `POST /api/auth/register` - registrasi member
- `POST /api/auth/login` - login
- `GET /api/auth/profile` - profile user (auth)

- `GET /api/fields` - daftar lapangan
- `GET /api/fields/availability?fieldId=&date=` - cek ketersediaan

- `POST /api/bookings` - buat booking
- `GET /api/bookings/my-bookings` - booking user
- `PUT /api/bookings/:id/cancel` - batalkan
- `PUT /api/bookings/:id/reschedule` - ubah jadwal

- `POST /api/payments/create-transaction` - buat transaksi
- `POST /api/payments/webhook` - webhook gateway

- `GET /api/reports/dashboard-stats` - statistik
- `GET /api/reports/financial` - laporan keuangan

## Role

- MEMBER: booking, lihat sendiri
- ADMIN_FIELD: kelola lapangan, jadwal, harga
- FINANCE: laporan keuangan
- MANAGEMENT: semua laporan
- SUPER_ADMIN: manajemen user & konfigurasi