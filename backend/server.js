import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import farmerRoutes from "./routes/farmerRoutes.js";
import loanRoutes from "./routes/loanRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

// Load .env
dotenv.config();

const app = express();

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

// Debug (remove later)
console.log("==========");
console.log("Mongo URI:");
console.log(MONGO_URI);
console.log("==========");

// Middleware
app.use(
cors({
origin: "http://localhost:5173",
credentials: true,
})
);

app.use(express.json());

// Mongo Connection
mongoose
.connect(MONGO_URI)
.then(() => {


console.log(
  "✅ MongoDB Atlas Connected"
);

console.log(
  "Database:",
  mongoose.connection.name
);


})
.catch((err) => {


console.log(
  "❌ Mongo Connection Failed"
);

console.log(
  err.message
);


});

// Session Middleware
app.use(
session({


secret:
  process.env.SESSION_SECRET,

resave: false,

saveUninitialized: false,

store:
  MongoStore.create({

    mongoUrl:
      MONGO_URI

  }),

cookie: {

  httpOnly: true,

  secure: false,

  maxAge:
    1000 *
    60 *
    60 *
    24

}


})
);

// Routes
app.use(
"/api/auth",
authRoutes
);

app.use(
"/api",
farmerRoutes
);

app.use(
"/api",
loanRoutes
);

app.use(
"/api/dashboard",
dashboardRoutes
);

// Root Route
app.get(
"/",
(req, res) => {


res.send(
  "🚀 Backend running"
);


}
);

// Start Server
app.listen(
PORT,
() => {


console.log(
  `🚀 Backend running on http://localhost:${PORT}`
);


}
);
