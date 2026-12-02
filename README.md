# FarmFi

FarmFi is a comprehensive farming finance platform built with the MERN stack (MongoDB, Express.js, React, Node.js). It connects farmers seeking loans with lenders, providing a seamless experience for loan applications, KYC verification, wallet management, and administrative oversight. The platform supports multiple user roles: Farmers, Lenders, and Admins, each with tailored dashboards and functionalities.

## Features

### For Farmers
- **KYC Verification**: Secure document upload and verification process.
- **Loan Applications**: Apply for loans with detailed forms and tracking.
- **Dashboard**: Monitor farm performance, active loans, and payments.
- **Wallet Management**: View and manage transactions, balances, and history.

### For Lenders
- **Loan Opportunities**: Browse and invest in available loan requests.
- **Dashboard**: Track investments, returns, and portfolio performance.
- **Transaction History**: Detailed logs of lending activities.

### For Admins
- **User Management**: Oversee KYC reviews, loan approvals, and user accounts.
- **System Overview**: Access statistics, recent activities, and quick actions.
- **Loan and Payment Administration**: Manage loan requests, payments, and system settings.

### General Features
- **Authentication**: Secure login and signup with session management.
- **Responsive Design**: Optimized for desktop and mobile devices.
- **Real-time Updates**: Dynamic dashboards and notifications.
- **Data Persistence**: MongoDB for reliable data storage.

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
| `npm run lint` | Run ESLint |
| `npm run build` | Production build of the frontend into `dist/` |
| `npm run preview` | Serve the production build locally |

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
│   ├── models/          # Mongoose models (User, Farmer, Loan, etc.)
│   ├── routes/          # API routes (auth, farmer, loan, etc.)
│   └── server.js        # Express server setup
├── public/              # Static assets
├── src/
│   ├── components/      # React components (pages, global components)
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
