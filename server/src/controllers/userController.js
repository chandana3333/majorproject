import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["fullName", "budget", "preferences", "phone", "city"];
  for (const field of allowedFields) {
    if (field in req.body) {
      req.user[field] = req.body[field];
    }
  }

  await req.user.save();

  res.json({
    success: true,
    user: req.user
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});
