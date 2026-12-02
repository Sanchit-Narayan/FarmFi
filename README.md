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
   | `admin` | Admin | Reviews KYC and loan requests |
   | `ravi` | Farmer | KYC verified, one active and one completed loan |
   | `meena` | Farmer | KYC verified, loans pending, approved and rejected |
   | `arjun` | Farmer | KYC waiting for admin review |
   | `priya` | Lender | Funded Ravi's loans |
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
4. **Verified farmer applies for a loan.** The platform sets the interest rate (12% a year) and the due date. The loan is *Pending*.
5. **Admin approves or rejects the loan** on *Loan Requests*. An approved loan appears in every lender's *Browse Loans*.
6. **Lender funds the loan** from their wallet. The full amount moves to the farmer's wallet and the loan becomes *Active*. If any step fails, the earlier steps are undone, so money is never lost or duplicated.

Repayments and wallet top-ups come next (Phase 4).

## Usage

1. **Sign Up/Login**: Sign up as a Farmer or Lender (this also creates your profile), or log in with a demo account. Admins are created by the seed script.
2. **KYC Verification** (Farmers): Upload required documents for verification.
3. **Apply for Loans** (Farmers): Fill out loan application forms.
4. **Browse Loans** (Lenders): View and invest in loan opportunities.
5. **Manage Wallets**: Track transactions and balances.
6. **Admin Panel**: Review KYC, approve loans, and monitor system stats.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Farmers
- `GET /api/farmers/profile` - Get farmer profile
- `POST /api/farmers/kyc` - Submit KYC documents

### Loans
- `GET /api/loans` - Get all loans
- `POST /api/loans/apply` - Apply for a loan
- `PUT /api/loans/:id/approve` - Approve a loan (Admin)

### Wallets
- `GET /api/wallets/balance` - Get wallet balance
- `GET /api/wallets/transactions` - Get transaction history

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
