export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission for this action." });
    }

    next();
  };
}

export function requireApproval(req, res, next) {
  if (["shopkeeper", "delivery"].includes(req.user.role) && !req.user.isApproved) {
    const message =
      req.user.approvalStatus === "rejected"
        ? "Your account registration was rejected. Contact Nepkart admin."
        : "Your account is waiting for admin approval.";
    return res.status(403).json({ message });
  }

  next();
}
