// module.exports = router;
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../db"); // MySQL connection
const router = express.Router();

// In production, store this in .env file
const JWT_SECRET = "change_this_secret_in_production";

// Dev mode email sender (logs emails to console instead of actually sending)
const devEmailSender = {
  sendMail: async (options) => {
    console.log("\n--- EMAIL DEBUG ---");
    console.log("From:", options.from);
    console.log("To:", options.to);
    console.log("Subject:", options.subject);
    console.log("Body:", options.html);
    console.log("--- END EMAIL ---\n");
    return { messageId: "test-message-id" };
  },
};

// Helper to send email (using dev sender for now)
async function sendEmail(to, subject, htmlContent) {
  try {
    await devEmailSender.sendMail({
      from: "noreply@myapp.com",
      to,
      subject,
      html: htmlContent,
    });
    console.log(" Email sent to:", to);
  } catch (err) {
    console.error(" Email sending failed:", err.message);
    throw err;
  }
}

/**
 *  SIGNUP ROUTE
 *  Registers new users, hashes password, stores verification token
 */
router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  // Quick validation
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ error: "Username, email & password are required." });
  }

  // Basic email regex check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 chars." });
  }

  try {
    // Check if email already exists
    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, users) => {
        if (err) return res.status(500).json({ error: "DB error" });
        if (users.length)
          return res.status(400).json({ error: "Email already in use." });

        // Hash password & create verification token
        const hashedPwd = await bcrypt.hash(password, 12);
        const token = crypto.randomBytes(32).toString("hex");

        db.query(
          "INSERT INTO users (user_name, email, password, verification_token) VALUES (?, ?, ?, ?)",
          [username, email, hashedPwd, token],
          async (err, result) => {
            if (err) return res.status(500).json({ error: "DB insert error" });

            const verifyUrl = `http://localhost:3001/verify-email?token=${token}`;
            console.log("Verify URL (dev):", verifyUrl);

            await sendEmail(
              email,
              "Verify Your Email",
              `
            <h2>Welcome, ${username}!</h2>
            <p>Click below to verify your account:</p>
            <a href="${verifyUrl}">Verify Email</a>
          `
            );

            res.status(201).json({
              message: "Signup successful. Please check your email.",
              dev_verify_url: verifyUrl, // For testing only
            });
          }
        );
      }
    );
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * LOGIN ROUTE
 */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Email & password required." });

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, users) => {
      if (err) return res.status(500).json({ error: "DB error" });
      if (!users.length)
        return res.status(401).json({ error: "Invalid credentials." });

      const user = users[0];

      if (!user.email_verified)
        return res.status(401).json({ error: "Verify your email first." });

      const pwdMatch = await bcrypt.compare(password, user.password);
      if (!pwdMatch)
        return res.status(401).json({ error: "Invalid credentials." });

      const token = jwt.sign(
        { id: user["users id"], email: user.email },
        JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Login OK",
        token,
        user: {
          id: user["users id"],
          username: user.user_name,
          email: user.email,
        },
      });
    }
  );
});

/**
 * FORGOT PASSWORD
 */
router.post("/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required." });

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, users) => {
      if (err) return res.status(500).json({ error: "DB error" });
      if (!users.length)
        return res.status(404).json({ error: "No user found." });

      const resetToken = crypto.randomBytes(32).toString("hex");
      const expiry = new Date(Date.now() + 3600000); // 1 hour

      db.query(
        "UPDATE users SET reset_token=?, reset_token_expires=? WHERE `users id`=?",
        [resetToken, expiry, users[0]["users id"]],
        async (err) => {
          if (err) return res.status(500).json({ error: "DB update error" });

          const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;
          await sendEmail(
            email,
            "Reset Password",
            `
          <h2>Password Reset</h2>
          <p>Click below to reset your password:</p>
          <a href="${resetUrl}">Reset Password</a>
        `
          );

          res.json({ message: "Reset link sent to email." });
        }
      );
    }
  );
});

/**
 * RESET PASSWORD
 */
router.post("/reset-password", (req, res) => {
  const { token, password } = req.body;

  if (!token || !password)
    return res.status(400).json({ error: "Token & password required." });

  if (password.length < 6)
    return res.status(400).json({ error: "Password too short." });

  db.query(
    "SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()",
    [token],
    async (err, users) => {
      if (err) return res.status(500).json({ error: "DB error" });
      if (!users.length)
        return res.status(400).json({ error: "Invalid or expired token." });

      const hashedPwd = await bcrypt.hash(password, 12);
      db.query(
        "UPDATE users SET password=?, reset_token=NULL, reset_token_expires=NULL WHERE `users id`=?",
        [hashedPwd, users[0]["users id"]],
        (err) => {
          if (err) return res.status(500).json({ error: "DB update error" });
          res.json({ message: "Password reset successful." });
        }
      );
    }
  );
});

/**
 * VERIFY EMAIL
 */
router.post("/verify-email", (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Token required." });

  db.query(
    "SELECT * FROM users WHERE verification_token = ?",
    [token],
    (err, users) => {
      if (err) return res.status(500).json({ error: "DB error" });
      if (!users.length)
        return res.status(400).json({ error: "Invalid token." });

      if (users[0].email_verified)
        return res.status(400).json({ error: "Email already verified." });

      db.query(
        "UPDATE users SET email_verified=TRUE, verification_token=NULL WHERE `users id`=?",
        [users[0]["users id"]],
        (err) => {
          if (err) return res.status(500).json({ error: "DB update error" });
          res.json({ message: "Email verified." });
        }
      );
    }
  );
});

// RESEND VERIFICATION

router.post("/resend-verification", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required." });

  db.query("SELECT * FROM users WHERE email=?", [email], async (err, users) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!users.length)
      return res.status(404).json({ error: "User not found." });

    if (users[0].email_verified)
      return res.status(400).json({ error: "Already verified." });

    const token = crypto.randomBytes(32).toString("hex");
    db.query(
      "UPDATE users SET verification_token=? WHERE `users id`=?",
      [token, users[0]["users id"]],
      async (err) => {
        if (err) return res.status(500).json({ error: "DB update error" });

        const verifyUrl = `http://localhost:3000/verify-email?token=${token}`;
        await sendEmail(
          email,
          "Verify Email",
          `
          <h2>Email Verification</h2>
          <a href="${verifyUrl}">Verify Email</a>
        `
        );

        res.json({ message: "Verification email resent." });
      }
    );
  });
});

module.exports = router;
