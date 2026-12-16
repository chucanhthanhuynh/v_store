const express = require("express");
const db = require("../config/db");
const {
  clearSessionCookie,
  getSessionFromRequest,
  hashPassword,
  sessionCookie,
  signSession,
  verifyPassword,
} = require("../config/auth");

const router = express.Router();

router.post("/register", async (req, res) => {
  const fullname = typeof req.body.fullname === "string" ? req.body.fullname.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (fullname.length < 2 || fullname.length > 255) {
    return res.status(400).json({ message: "Họ tên cần từ 2 đến 255 ký tự." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
    return res.status(400).json({ message: "Email không hợp lệ." });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Mật khẩu cần từ 8 đến 128 ký tự." });
  }

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const roleResult = await client.query(
      `INSERT INTO "Roles" ("name", "description") VALUES ('CUSTOMER', 'Tài khoản khách hàng')
       ON CONFLICT ("name") DO UPDATE SET "name" = EXCLUDED."name"
       RETURNING "id"`,
    );
    const userResult = await client.query(
      `INSERT INTO "Users" ("fullname", "email", "password_hash", "role_id")
       VALUES ($1, $2, $3, $4)
       RETURNING "id", "fullname", "email"`,
      [fullname, email, hashPassword(password), roleResult.rows[0].id],
    );
    await client.query("COMMIT");

    return res.status(201).json({ message: "Tạo tài khoản thành công.", user: userResult.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") {
      return res.status(409).json({ message: "Email này đã được đăng ký." });
    }
    console.error("Register error:", error.message);
    return res.status(500).json({ message: "Không thể tạo tài khoản. Hãy kiểm tra database và thử lại." });
  } finally {
    client.release();
  }
});

router.post("/login", async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu." });

  try {
    const result = await db.query(
      `SELECT users."id", users."fullname", users."email", users."password_hash", users."status", roles."name" AS "role"
       FROM "Users" AS users
       JOIN "Roles" AS roles ON roles."id" = users."role_id"
       WHERE users."email" = $1`,
      [email],
    );
    const user = result.rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không chính xác." });
    }
    if (user.status !== "Hoạt động") {
      return res.status(403).json({ message: "Tài khoản hiện không hoạt động. Vui lòng liên hệ cửa hàng." });
    }

    const publicUser = { id: user.id, fullname: user.fullname, email: user.email, role: user.role };
    res.setHeader("Set-Cookie", sessionCookie(signSession(publicUser)));
    return res.json({ message: "Đăng nhập thành công.", user: publicUser });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Không thể đăng nhập. Hãy kiểm tra kết nối database." });
  }
});

router.get("/me", (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) return res.status(401).json({ message: "Bạn chưa đăng nhập." });
  return res.json({ user: { id: session.id, fullname: session.fullname, email: session.email, role: session.role } });
});

router.post("/logout", (_req, res) => {
  res.setHeader("Set-Cookie", clearSessionCookie());
  return res.json({ message: "Đã đăng xuất." });
});

module.exports = router;
