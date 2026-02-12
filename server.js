const express = require("express");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const requestLogger = require("./middleware/logger");
const authMiddleware = require("./middleware/auth");
const { generateToken } = require("./utils/tokenGenerator");

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory session storage
const loginSessions = {};
const otpStore = {};

// Middleware
app.use(requestLogger);
app.use(express.json());
app.use(cookieParser());

// Cleanup expired sessions every 1 min
setInterval(() => {
  const now = Date.now();
  for (const id in loginSessions) {
    if (loginSessions[id].expiresAt < now) delete loginSessions[id];
  }
}, 60 * 1000);

// Home route
app.get("/", (req, res) => {
  res.json({
    challenge: "Complete the Authentication Flow",
    instruction: "Complete the authentication flow and obtain a valid access token.",
  });
});

// 1️⃣ Login - generate session + OTP
app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  const loginSessionId = Math.random().toString(36).substring(7);
  const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP

  loginSessions[loginSessionId] = {
    email,
    password,
    createdAt: Date.now(),
    expiresAt: Date.now() + 2 * 60 * 1000, // 2 minutes
  };

  otpStore[loginSessionId] = otp;

  console.log(`[OTP] Session ${loginSessionId} OTP: ${otp}`);

  res.status(200).json({ message: "OTP sent", loginSessionId });
});

// 2️⃣ Verify OTP
app.post("/auth/verify-otp", (req, res) => {
  const { loginSessionId, otp } = req.body;
  if (!loginSessionId || !otp) return res.status(400).json({ error: "loginSessionId and otp required" });

  const session = loginSessions[loginSessionId];
  if (!session) return res.status(401).json({ error: "Invalid session" });
  if (Date.now() > session.expiresAt) return res.status(401).json({ error: "Session expired" });
  if (parseInt(otp) !== otpStore[loginSessionId]) return res.status(401).json({ error: "Invalid OTP" });

  // Set session cookie
  res.cookie("session_token", loginSessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60 * 1000, // 15 mins
  });

  delete otpStore[loginSessionId];

  res.status(200).json({ message: "OTP verified", sessionId: loginSessionId });
});

// 3️⃣ Exchange session → JWT
app.post("/auth/token", async (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: "Unauthorized - valid session required" });

  const sessionId = token.replace("Bearer ", "");
  const session = loginSessions[sessionId];
  if (!session) return res.status(401).json({ error: "Invalid session" });

  try {
    const secret = process.env.JWT_SECRET || "default-secret-key";
    const accessToken = jwt.sign({ email: session.email, sessionId }, secret, { expiresIn: "15m" });

    res.status(200).json({ access_token: accessToken, expires_in: 900 });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Token generation failed" });
  }
});

// 4️⃣ Protected route
app.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Access granted",
    user: req.user,
    success_flag: `FLAG-${Buffer.from(req.user.email + "_COMPLETED_ASSIGNMENT").toString('base64')}`,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});