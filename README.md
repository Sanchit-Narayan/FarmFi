# FarmFi

FarmFi is a comprehensive farming finance platform built with the MERN stack (MongoDB, Express.js, React, Node.js). It connects farmers seeking loans with lenders, providing a seamless experience for loan applications, KYC verification, wallet management, and administrative oversight. The platform supports multiple user roles: Farmers, Lenders, and Admins, each with tailored dashboards and functionalities.

## Features

### For Farmers
- **KYC verification**: upload ID and farm ownership documents; see the review result and any rejection reason.
- **Loan applications**: apply once verified; see the interest and total to repay up front.
- **Dashboard**: every loan's stage, the next installment, overdue warnings, and one-click repayment.
- **Wallet**: receive loan money, add or withdraw money (simulated), full transaction history.

### For Lenders
- **Browse loans**: approved loans with the farmer's verified profile and the interest you would earn.
- **Fund a loan** from your wallet in one step.
- **Investments**: repayment progress, money repaid to you, and what is still outstanding.

### For Admins
- **KYC reviews**: open documents, verify or reject with a reason.
- **Loan requests**: approve or reject applications.
- **Payments**: overdue installments, what's due soon, and what has been collected.

### Under the hood
- Session login with role-based access on every API route.
- Money moves all-or-nothing: a failed step undoes the earlier ones, and two requests can never spend the same balance.
- Works on phones: headers and the admin menu collapse into swipeable rows.
- Automated API tests run the whole lending loop against a real MongoDB on every push.

## Tech Stack

### Frontend
- **React**: Component-based UI library.
- **Vite**: Fast build tool and development server.
- **React Router**: Client-side routing.
- **Axios**: HTTP client for API requests.
- **Lucide React**: Icon library.
- **CSS**: Custom styling for components.

### Backend
- **Node.js**: JavaScript runtime.
- **Express.js**: Web framework for APIs.
- **MongoDB**: NoSQL database.
- **Mongoose**: ODM for MongoDB.
- **bcryptjs**: Password hashing.
- **express-session**: Session management.
- **connect-mongo**: MongoDB session store.
- **CORS**: Cross-origin resource sharing.

### Development Tools
- **ESLint**: Code linting.
- **Vite**: Development and build tool.

## Installation

### Prerequisites
- Node.js 20 or newer
- MongoDB, either running locally or a MongoDB Atlas cluster
- Git

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Sanchit-Narayan/FarmFi.git
   cd FarmFi
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   - `MONGO_URI`: your MongoDB connection string. The default points at a local MongoDB.
   - `SESSION_SECRET`: a long random string. Generate one with
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - `PORT`: the backend port. Keep it at `3001`, because the Vite dev server forwards `/api` there.
   - `CLIENT_ORIGIN`: the frontend URL allowed by CORS. The default is `http://localhost:5173`.

   `.env` is git-ignored. Never commit it.

4. **Start MongoDB**, or make sure `MONGO_URI` points at your Atlas cluster.

5. **Run the app**
   ```bash
   npm run dev
   ```
   This starts the frontend on `http://localhost:5173` and the backend on `http://localhost:3001` together. The backend restarts on file changes. Open `http://localhost:5173` in your browser.

6. **Load demo data (optional, recommended)**
   ```bash
   npm run seed
   ```
   This fills an empty database with an admin, farmers, lenders, wallets and loans at every stage. To wipe FarmFi data and start over, run `npm run seed -- --reset`.

   All demo accounts use the password `demo1234`:

   | Username | Role | What you'll see |
   | --- | --- | --- |
   | `admin` | Admin | Reviews KYC and loan requests, watches repayments |
   | `ravi` | Farmer | One active loan with an overdue installment to pay, one fully repaid loan |
   | `meena` | Farmer | KYC verified, loans pending, approved and rejected |
   | `arjun` | Farmer | KYC waiting for admin review |
   | `priya` | Lender | Funded Ravi's loans and receives his repayments |
   | `vikram` | Lender | New lender with ₹5,00,000 to invest |

   Admin accounts can't be created from the signup page. Use the seed script, or create one directly in the database.

### Other scripts

| Command | What it does |
| --- | --- |
| `npm run dev:client` | Frontend only (Vite) |
| `npm run dev:server` | Backend only, restarting on changes |
| `npm start` | Backend only, without watching |
| `npm run seed` | Load demo data into an empty database (`-- --reset` to wipe first) |
| `npm test` | API tests against an in-memory MongoDB (downloads MongoDB once, then cached) |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build of the frontend into `dist/` |
| `npm run preview` | Serve the production build locally |

## 10-minute demo

After `npm run seed -- --reset` and `npm run dev`, open http://localhost:5173. Every account's password is `demo1234`. Use **Log out** to switch accounts.

1. **ravi** (farmer). The dashboard shows an overdue installment on his wheat loan. Click **Pay installment**, confirm, and watch the warning clear and *Still owed* drop. Open **Wallet** to see the repayment in the history.
2. **priya** (lender). **My Investments** shows Ravi's repayment progress, and **Wallet** shows the money that just arrived.
3. **arjun** (farmer). His KYC is waiting for review, so he can't apply for a loan yet.
4. **admin**. In **KYC Reviews**, open Arjun's documents and verify him. In **Loan Requests**, approve Meena's certification loan (FL0004). In **Payments**, see what is overdue, due soon and collected.
5. **vikram** (lender). **Browse Loans** now lists FL0004 (and FL0003). Fund one; ₹5,00,000 is already in his wallet.
6. **meena** (farmer). The funded loan is *Active*, the money is in her wallet, and her first installment date is shown.
7. **arjun** again. Now verified, he can **Apply for Loan**. Back as **admin**, the new request is waiting in **Loan Requests**.

The same walkthrough runs automatically in `backend/tests/seed.test.js`.

## How the lending flow works

1. **Farmer signs up** and gets an empty wallet. Their KYC starts as *Not Submitted*.
2. **Farmer uploads KYC documents** (ID proof and farm ownership are required; PDF, JPG or PNG up to 5 MB). Files are stored in `uploads/kyc/` (git-ignored) and only the farmer and admins can open them. KYC moves to *Pending*.
3. **Admin reviews KYC** on *KYC Reviews* and verifies it or rejects it with a reason. A rejected farmer can upload again.
4. **Verified farmer applies for a loan.** The platform sets the interest rate (12% a year, simple interest) and shows the total to repay. The loan is *Pending*.
5. **Admin approves or rejects the loan** on *Loan Requests*. An approved loan appears in every lender's *Browse Loans*.
6. **Lender funds the loan** from their wallet. The full amount moves to the farmer's wallet and the loan becomes *Active*. A monthly repayment schedule is created: principal plus interest split into equal installments, the first due a month after funding. If any step fails, the earlier steps are undone, so money is never lost or duplicated.
7. **Farmer repays** each installment from their wallet on the dashboard. The money goes straight to the lender's wallet, principal and interest together. Installments past their due date are flagged *Overdue* (checked on startup, hourly, and whenever repayment data is read). When the last installment is paid the loan becomes *Completed*.
8. **Admin watches repayments** on *Payments*: what is overdue, what is due in the next 30 days, and what has been collected.

**Wallets.** Farmers and lenders add or withdraw money on the *Wallet* page and see every transaction. Deposits and withdrawals are simulated: no real bank or UPI payment happens.

## Usage

1. **Sign Up/Login**: Sign up as a Farmer or Lender (this also creates your profile), or log in with a demo account. Admins are created by the seed script.
2. **KYC Verification** (Farmers): Upload required documents for verification.
3. **Apply for Loans** (Farmers): Fill out loan application forms.
4. **Browse Loans** (Lenders): View and invest in loan opportunities.
5. **Wallet**: Add or withdraw money (simulated), pay loan installments, and see every transaction.
6. **Admin Panel**: Review KYC, approve loans, track repayments and overdue installments.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a Farmer or Lender (creates the profile and wallet)
- `POST /api/auth/login` / `POST /api/auth/logout` / `GET /api/auth/me`

### KYC
- `GET /api/kyc/me`, `POST /api/kyc/upload` - Farmer's own KYC
- `GET /api/kyc/reviews`, `PATCH /api/kyc/:farmerId/verify`, `PATCH /api/kyc/:farmerId/reject` - Admin

### Loans
- `POST /api/loans` - Apply (Farmer, KYC verified)
- `GET /api/loans/my-loans` - Farmer's loans with their next installment
- `GET /api/loans/available`, `POST /api/loans/:id/fund` - Lender
- `GET /api/loans/my-investments` - Lender's loans with repayment progress
- `POST /api/loans/:id/repay` - Farmer pays the next installment from their wallet
- `GET /api/loans`, `PATCH /api/loans/:id/approve`, `PATCH /api/loans/:id/reject` - Admin

### Wallet
- `GET /api/wallet/me` - Balance and transaction history
- `POST /api/wallet/deposit`, `POST /api/wallet/withdraw` - `{ amount, method }` (simulated)

### Payments
- `GET /api/payments/my-payments` - Farmer's repayment schedule
- `GET /api/payments?status=Overdue` - Admin: all installments with a summary

*(Note: This is a subset; refer to backend routes for full API documentation.)*

## Project Structure

```
FarmFi/
├── backend/
│   ├── models/          # Mongoose models (User, Farmer, Loan, Payment, Wallet, ...)
│   ├── routes/          # API routes (auth, kyc, loans, wallet, payments, ...)
│   ├── services/        # Money movement: funding, repayments, wallets
│   ├── middleware/      # Login and role checks
│   ├── tests/           # API tests (npm test)
│   ├── seed.js          # Demo data (npm run seed)
│   ├── app.js           # Express app (routes, sessions, errors)
│   └── server.js        # Starts the app: config check, MongoDB, background jobs
├── public/              # Static assets
├── src/
│   ├── components/
│   │   ├── pages/       # One component per route
│   │   ├── ui/          # App shell (sidebar), page header, stats, badges, alerts
│   │   ├── site/        # Public site header, footer and hero art
│   │   └── farmer/, lender/, admin/, wallet/   # Pieces used by each area
│   ├── styles/farmfi.css  # Design system: colours, type, buttons, forms, tables
│   ├── App.jsx          # Main App component
│   └── main.jsx         # Entry point
├── package.json         # Dependencies and scripts
├── vite.config.js       # Vite configuration
└── README.md            # This file
```

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit changes: `git commit -m 'Add your feature'`.
4. Push to the branch: `git push origin feature/your-feature`.
5. Open a pull request.

## License

This project is licensed under the ISC License. See the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please open an issue on [GitHub](https://github.com/Sanchit-Narayan/FarmFi/issues) or contact the maintainers.

---

*Built with ❤️ for empowering farmers through accessible finance.*
