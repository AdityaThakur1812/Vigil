import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

// ---------------------------------------------------------------
// REGISTER: creates a new account
// Route: POST /api/auth/register
// ---------------------------------------------------------------
export const registerUser = async (req, res) => {
  try {
    // Read the three fields the user typed in the register form.
    const { name, email, password } = req.body;

    // Step 1: make sure nothing is missing.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    // Step 2: check the email looks like a real email (text@text.text).
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Step 3: check the password is long enough.
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    // Step 4: make sure nobody has registered with this email already.
    // We lowercase and trim so "A@x.com " and "a@x.com" count as the same email.
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Step 5: never store the real password.
    // bcrypt turns it into a scrambled hash. The number 12 is how much work
    // it does: higher is safer but slower.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Step 6: save the new user in MongoDB.
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    // Step 7: send back the user's details, but NEVER the password.
    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    // Error code 11000 means MongoDB's unique rule on email was broken.
    // This can happen if two people register at the exact same moment.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Any other problem: log the real error for us, show a safe message to the user.
    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating your account.",
    });
  }
};

// ---------------------------------------------------------------
// LOGIN: checks email and password, then gives back a token
// Route: POST /api/auth/login
// ---------------------------------------------------------------
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Step 1: both fields are required.
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Step 2: find the user. The password field is hidden by default
    // (select: false in the model), so we ask for it with "+password".
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    // Step 3: if no user exists, say "invalid email or password".
    // We use the same message for a wrong email and a wrong password so an
    // attacker can't use the response to find out which emails are registered.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Step 4: compare the typed password with the saved hash.
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Step 5: create the login token (JWT). It holds the user's id and
    // expires after the time set in JWT_EXPIRES_IN (7d in your .env).
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

    // Step 6: send the token and basic user details to the frontend.
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while logging in.",
    });
  }
};

// ---------------------------------------------------------------
// GET ME: returns the currently logged-in user
// Route: GET /api/auth/me
// The "protect" middleware has already put the user in req.user.
// ---------------------------------------------------------------
export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};