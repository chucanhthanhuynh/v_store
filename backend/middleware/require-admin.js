const { getSessionFromRequest } = require("../config/auth");

function requireAdmin(req, res, next) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) return res.status(401).json({ message: "Vui lòng đăng nhập để tiếp tục." });
    if (session.role !== "ADMIN") {
      return res.status(403).json({ message: "Chỉ tài khoản quản trị mới được quản lý sản phẩm." });
    }
    req.user = session;
    return next();
  } catch (error) {
    console.error("Auth session error:", error.message);
    return res.status(500).json({ message: "Không thể xác thực phiên đăng nhập." });
  }
}

module.exports = requireAdmin;
