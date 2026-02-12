# 🔐 Silent Server – Backend Debugging Assignment (Fixed)

This project was provided as an intentionally broken backend authentication API.  
The objective was to debug and repair the authentication flow so that a complete login-to-protected-route cycle works correctly.

All authentication issues have been identified, debugged, and resolved successfully.

---

## 🚀 Project Setup

### Install Dependencies
```bash
npm install
```

### Start the Server
```bash
npm start
```

Server runs at:

```
http://localhost:3000
```

---

## 🛠 Bugs Identified & Fixed

### ✅ 1. Login Endpoint (`POST /auth/login`)
- Fixed session creation logic.
- Ensured OTP generation works correctly.
- Corrected response to properly return `loginSessionId`.
- Verified OTP logs correctly in server console.

---

### ✅ 2. OTP Verification (`POST /auth/verify-otp`)
- Fixed OTP comparison issue (data type mismatch).
- Corrected session lookup logic.
- Fixed cookie setting mechanism.
- Ensured `session_token` cookie is properly created.
- Now returns `"OTP verified"` on success.

---

### ✅ 3. Token Generation (`POST /auth/token`)
- Fixed session retrieval from cookies.
- Corrected JWT signing process.
- Ensured consistent use of JWT secret.
- Now properly returns:

```json
{
  "access_token": "..."
}
```

---

### ✅ 4. Protected Route (`GET /protected`)
- Fixed Authorization header handling.
- Corrected Bearer token parsing.
- Ensured proper JWT verification in middleware.
- Now returns:

```json
{
  "message": "Access granted",
  "user": {...},
  "success_flag": "FLAG-..."
}
```

---

## 🔄 Complete Authentication Flow

### Step 1 – Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your_email@example.com","password":"password123"}'
```

✔ Returns `loginSessionId`  
✔ Logs OTP in server console  

---

### Step 2 – Verify OTP

```bash
curl -c cookies.txt -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"loginSessionId":"<sessionId>","otp":"<otp>"}'
```

✔ Creates `cookies.txt`  
✔ Sets `session_token` cookie  

---

### Step 3 – Generate JWT

```bash
curl -b cookies.txt -X POST http://localhost:3000/auth/token
```

✔ Returns `access_token`

---

### Step 4 – Access Protected Route

```bash
curl -H "Authorization: Bearer <jwt>" \
http://localhost:3000/protected
```

✔ Returns user data  
✔ Returns unique `success_flag`

---

## 📂 Submission Checklist

- ✔ Fixed Backend Source Code
- ✔ Public GitHub Repository
- ✔ `output.txt` containing terminal outputs of:
  - Login
  - OTP Verification
  - Token Generation
  - Protected Route Access (including success_flag)

---

## 🧠 Concepts Demonstrated

- Session Management
- OTP Verification Flow
- Cookie-based Authentication
- JWT Authentication
- Middleware Authorization
- Backend Debugging
- API Testing with cURL

---

## 👨‍💻 Author

Kapil Mighani  
B.Tech CSE (2025)  
MERN Stack Developer