import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("name email role createdAt")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { users },
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!["admin", "user"].includes(role)) {
    throw new ApiError(400, "Role must be admin or user");
  }

  if (req.params.id === String(req.user._id)) {
    throw new ApiError(400, "You cannot change your own role");
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true },
  ).select("name email role createdAt");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.json({
    success: true,
    message: "User role updated",
    data: { user },
  });
});
