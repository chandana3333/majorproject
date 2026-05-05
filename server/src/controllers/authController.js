import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import SearchHistory from "../models/SearchHistory.js";
import Wishlist from "../models/Wishlist.js";
import { createToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const normalizeEmail = (email = "") => email.trim().toLowerCase();
const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const findUserByEmail = (email, includePassword = false) => {
  const query = User.findOne({
    email: { $regex: `^${escapeRegex(normalizeEmail(email))}$`, $options: "i" }
  });

  return includePassword ? query.select("+password") : query;
};

const sendAuthResponse = (user, statusCode, res) => {
  const token = createToken(user._id);
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;

  res.status(statusCode).json({
    success: true,
    token,
    user: safeUser
  });
};

export const signup = asyncHandler(async (req, res) => {
  const { fullName, email, password, budget, preferences } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    fullName,
    email: normalizedEmail,
    password: hashedPassword,
    budget,
    preferences
  });

  await Wishlist.create({ user: user._id, items: [] });
  sendAuthResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const user = await findUserByEmail(normalizedEmail, true);

  if (!user || !user.password) {
    if (user?.authProvider === "google") {
      throw new ApiError(401, "This account uses Google sign-in");
    }

    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  user.lastLoginAt = new Date();
  await user.save();
  sendAuthResponse(user, 200, res);
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    throw new ApiError(400, "Google credential is required");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  const email = normalizeEmail(payload?.email);

  if (!email) {
    throw new ApiError(400, "Unable to verify Google account");
  }

  let user = await findUserByEmail(email);

  if (!user) {
    user = await User.create({
      fullName: payload.name,
      email,
      avatar: payload.picture,
      authProvider: "google",
      emailVerified: true
    });
    await Wishlist.create({ user: user._id, items: [] });
  }

  sendAuthResponse(user, 200, res);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await findUserByEmail(email);

  if (!user) {
    return res.json({
      success: true,
      message: "If that account exists, a password reset email would be sent."
    });
  }

  res.json({
    success: true,
    message: "Reset flow placeholder ready. Connect your email provider to send real reset links."
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const [wishlist, searches] = await Promise.all([
    Wishlist.findOne({ user: req.user._id }),
    SearchHistory.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5)
  ]);

  res.json({
    success: true,
    user: req.user,
    wishlistCount: wishlist?.items.length || 0,
    recentSearches: searches
  });
});
