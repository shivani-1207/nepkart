import jwt from "jsonwebtoken";

export function createToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export function authResponse(user, token) {
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isApproved: user.isApproved,
      approvalStatus: user.approvalStatus || (user.isApproved ? "approved" : "pending"),
      isBlocked: user.isBlocked,
      isProfileComplete: user.isProfileComplete,
      addresses: user.addresses,
      vehicleType: user.vehicleType
    }
  };
}
