const express = require("express");
const db = require("../config/db");
const requireAdmin = require("../middleware/require-admin");

const router = express.Router();

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "danh-muc";
}

router.get("/", requireAdmin, async (_req, res) => {
  try {
    const result = await db.query(`
      SELECT category."id", category."name", category."product_group",
        COUNT(product."id")::integer AS "product_count"
      FROM "Categories" AS category
      LEFT JOIN "Products" AS product ON product."category_id" = category."id"
      GROUP BY category."id"
      ORDER BY category."name"
    `);
    return res.json(result.rows);
  } catch (error) {
    console.error("Get categories error:", error.message);
    return res.status(500).json({ message: "Không thể tải danh mục." });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const productGroup = req.body.productGroup;
  if (name.length < 2 || name.length > 255) return res.status(400).json({ message: "Tên danh mục cần từ 2 đến 255 ký tự." });
  if (!['dried', 'fresh'].includes(productGroup)) return res.status(400).json({ message: "Nhóm sản phẩm không hợp lệ." });

  try {
    const result = await db.query(
      `INSERT INTO "Categories" ("name", "slug", "product_group") VALUES ($1, $2, $3)
       RETURNING "id", "name", "product_group"`,
      [name, slugify(name), productGroup],
    );
    return res.status(201).json({ message: "Đã tạo danh mục.", category: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Tên hoặc đường dẫn danh mục đã tồn tại." });
    console.error("Create category error:", error.message);
    return res.status(500).json({ message: "Không thể tạo danh mục." });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const productGroup = req.body.productGroup;
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Mã danh mục không hợp lệ." });
  if (name.length < 2 || name.length > 255) return res.status(400).json({ message: "Tên danh mục cần từ 2 đến 255 ký tự." });
  if (!['dried', 'fresh'].includes(productGroup)) return res.status(400).json({ message: "Nhóm sản phẩm không hợp lệ." });

  try {
    const result = await db.query(
      `UPDATE "Categories" SET "name"=$1, "slug"=$2, "product_group"=$3, "updated_at"=now()
       WHERE "id"=$4 RETURNING "id", "name", "product_group"`,
      [name, slugify(name), productGroup, id],
    );
    if (!result.rowCount) return res.status(404).json({ message: "Không tìm thấy danh mục." });
    return res.json({ message: "Đã cập nhật danh mục.", category: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Tên hoặc đường dẫn danh mục đã tồn tại." });
    console.error("Update category error:", error.message);
    return res.status(500).json({ message: "Không thể cập nhật danh mục." });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Mã danh mục không hợp lệ." });

  try {
    const result = await db.query('DELETE FROM "Categories" WHERE "id"=$1 RETURNING "id"', [id]);
    if (!result.rowCount) return res.status(404).json({ message: "Không tìm thấy danh mục." });
    return res.json({ message: "Đã xóa danh mục." });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({ message: "Danh mục đang có sản phẩm. Hãy chuyển hoặc xóa sản phẩm trước." });
    }
    console.error("Delete category error:", error.message);
    return res.status(500).json({ message: "Không thể xóa danh mục." });
  }
});

module.exports = router;
