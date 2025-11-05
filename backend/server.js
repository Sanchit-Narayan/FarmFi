import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from 'express-session'; // <-- ADD THIS
import MongoStore from 'connect-mongo'; // <-- ADD THIS
import authRoutes from "./routes/authRoutes.js";
import farmerRoutes from './routes/farmerRoutes.js'; 
import loanRoutes from './routes/loanRoutes.js';   
import dashboardRoutes from './routes/dashboardRoutes.js';

const app = express();

const MONGO_URI = "mongodb://127.0.0.1:27017/farmfi"; // <-- ADDED for re-use

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json());

// ✅ MongoDB connection
mongoose.connect(MONGO_URI, {
  // useNewUrlParser and useUnifiedTopology are no longer needed
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => console.error("❌ MongoDB connection error:", err));

// --- THIS IS THE FIX ---
// ✅ Session Middleware (MUST be before routes)
// This creates the req.session object
app.use(session({
  secret: 'your_secret_key_goes_here_change_this', // Change this to a long random string
  resave: false,
  saveUninitialized: false, // Don't create sessions for unauthenticated users
  store: MongoStore.create({ 
    mongoUrl: MONGO_URI // Store sessions in MongoDB
  }),
  cookie: {
    httpOnly: true, // Prevent client-side JS from accessing the cookie
    maxAge: 1000 * 60 * 60 * 24 // 1-day expiry
  }
}));
// --- END OF FIX ---

// ✅ Routes (Now they have access to req.session)
app.use("/api/auth", authRoutes);
app.use("/api", farmerRoutes); 
app.use("/api", loanRoutes);

app.use('/api/dashboard', dashboardRoutes);
// ✅ Default root route (optional for testing)
app.get("/", (req, res) => {
  res.send("Server is running fine ✅");
});

// ✅ Start the server
app.listen(3001, () => console.log("🚀 Backend running on http://localhost:3001"));