const express = require("express");
const db = require("../config/db");
const requireAdmin = require("../middleware/require-admin");

const router = express.Router();
const PRODUCT_STATUSES = ["Đang bán", "Ngừng bán", "Hết hàng"];

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "san-pham";
}

function parseNumber(value, name, { nullable = false, integer = false, min = 0 } = {}) {
  if ((value === "" || value === null || value === undefined) && nullable) return { value: null };
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || (integer && !Number.isInteger(parsed))) {
    return { error: `${name} không hợp lệ.` };
  }
  return { value: parsed };
}

function validateProduct(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const pricingType = body.pricingType;
  const status = body.status || "Đang bán";
  if (name.length < 2 || name.length > 255) return { error: "Tên sản phẩm cần từ 2 đến 255 ký tự." };
  if (!['pack', 'weight'].includes(pricingType)) return { error: "Kiểu bán không hợp lệ." };
  if (!PRODUCT_STATUSES.includes(status)) return { error: "Trạng thái sản phẩm không hợp lệ." };

  const categoryId = parseNumber(body.categoryId, "Danh mục", { integer: true, min: 1 });
  const price = parseNumber(body.price, "Giá");
  const promoPrice = parseNumber(body.promoPrice, "Giá khuyến mãi", { nullable: true });
  const stockQuantity = parseNumber(body.stockQuantity ?? 0, "Số lượng tồn kho", { integer: true });
  const stockGrams = parseNumber(body.stockGrams ?? 0, "Khối lượng tồn kho", { integer: true });
  const packWeightGrams = parseNumber(body.packWeightGrams, "Khối lượng mỗi gói", { nullable: true, integer: true, min: 1 });
  const minOrderGrams = parseNumber(body.minOrderGrams ?? 250, "Khối lượng đặt tối thiểu", { integer: true, min: 1 });
  const stepGrams = parseNumber(body.stepGrams ?? 50, "Bước khối lượng", { integer: true, min: 1 });

  for (const parsed of [categoryId, price, promoPrice, stockQuantity, stockGrams, packWeightGrams, minOrderGrams, stepGrams]) {
    if (parsed.error) return { error: parsed.error };
  }
  if (promoPrice.value !== null && promoPrice.value > price.value) {
    return { error: "Giá khuyến mãi không được cao hơn giá gốc." };
  }

  const optionalText = (key, maxLength) => {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    return value ? value.slice(0, maxLength) : null;
  };

  return {
    value: {
      categoryId: categoryId.value,
      name,
      slug: slugify(name),
      image: optionalText("image", 500),
      description: typeof body.description === "string" ? body.description.trim() || null : null,
      originProvince: optionalText("originProvince", 100),
      storageGuide: typeof body.storageGuide === "string" ? body.storageGuide.trim() || null : null,
      pricingType,
      packLabel: optionalText("packLabel", 100),
      packWeightGrams: packWeightGrams.value,
      price: price.value,
      promoPrice: promoPrice.value,
      stockQuantity: stockQuantity.value,
      minOrderGrams: minOrderGrams.value,
      stepGrams: stepGrams.value,
      stockGrams: stockGrams.value,
      status,
    },
  };
}

function mapPublicProduct(product) {
  return {
    id: String(product.id),
    name: product.name,
    description: product.description ?? "",
    category: product.product_group === "dried" ? "dry" : "fresh",
    categoryName: product.category_name,
    price: Number(product.price),
    unit: product.pricing_type === "pack" ? product.pack_label : "kg",
    image: product.image,
    icon: product.product_group === "dried" ? "🐟" : "🦐",
    color: product.product_group === "dried" ? "sand" : "rose",
    badge: product.product_group === "dried" ? "Đặc sản" : "Hải sản tươi",
  };
}

function mapManagedProduct(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    productGroup: row.product_group,
    name: row.name,
    slug: row.slug,
    image: row.image ?? "",
    description: row.description ?? "",
    originProvince: row.origin_province ?? "",
    storageGuide: row.storage_guide ?? "",
    pricingType: row.pricing_type,
    packLabel: row.pack_label ?? "",
    packWeightGrams: row.pack_weight_grams ?? "",
    price: Number(row.price),
    promoPrice: row.promo_price === null ? "" : Number(row.promo_price),
    stockQuantity: row.stock_quantity,
    minOrderGrams: row.min_order_grams,
    stepGrams: row.step_grams,
    stockGrams: row.stock_grams,
    status: row.status,
  };
}

const selectProducts = `
  SELECT product."id", product."category_id", category."name" AS "category_name",
    category."product_group", product."name", product."slug", product."image",
    product."description", product."origin_province", product."storage_guide",
    product."pricing_type", product."pack_label", product."pack_weight_grams",
    product."price", product."promo_price", product."stock_quantity",
    product."min_order_grams", product."step_grams", product."stock_grams",
    product."status"
  FROM "Products" AS product
  JOIN "Categories" AS category ON category."id" = product."category_id"
`;

router.get("/", async (_req, res) => {
  try {
    const result = await db.query(`${selectProducts}
      WHERE product."status" = 'Đang bán'
      ORDER BY product."id"`);
    return res.json(result.rows.map(mapPublicProduct));
  } catch (error) {
    console.error("Get products error:", error.message);
    return res.status(500).json({ message: "Không thể tải danh sách sản phẩm." });
  }
});

router.get("/manage", requireAdmin, async (_req, res) => {
  try {
    const result = await db.query(`${selectProducts} ORDER BY product."id" DESC`);
    return res.json(result.rows.map(mapManagedProduct));
  } catch (error) {
    console.error("Manage products error:", error.message);
    return res.status(500).json({ message: "Không thể tải sản phẩm quản trị." });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  const validation = validateProduct(req.body);
  if (validation.error) return res.status(400).json({ message: validation.error });
  const product = validation.value;

  try {
    const category = await db.query('SELECT 1 FROM "Categories" WHERE "id" = $1', [product.categoryId]);
    if (!category.rowCount) return res.status(400).json({ message: "Danh mục không tồn tại." });

    const result = await db.query(
      `INSERT INTO "Products" (
        "category_id", "name", "slug", "image", "description", "origin_province", "storage_guide",
        "pricing_type", "pack_label", "pack_weight_grams", "price", "promo_price", "stock_quantity",
        "min_order_grams", "step_grams", "stock_grams", "status"
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING "id", "name", "slug", "status"`,
      [product.categoryId, product.name, product.slug, product.image, product.description,
        product.originProvince, product.storageGuide, product.pricingType, product.packLabel,
        product.packWeightGrams, product.price, product.promoPrice, product.stockQuantity,
        product.minOrderGrams, product.stepGrams, product.stockGrams, product.status],
    );
    return res.status(201).json({ message: "Đã tạo sản phẩm.", product: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Tên hoặc đường dẫn sản phẩm đã tồn tại." });
    console.error("Create product error:", error.message);
    return res.status(500).json({ message: "Không thể tạo sản phẩm." });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Mã sản phẩm không hợp lệ." });
  const validation = validateProduct(req.body);
  if (validation.error) return res.status(400).json({ message: validation.error });
  const product = validation.value;

  try {
    const result = await db.query(
      `UPDATE "Products" SET
        "category_id"=$1, "name"=$2, "slug"=$3, "image"=$4, "description"=$5,
        "origin_province"=$6, "storage_guide"=$7, "pricing_type"=$8, "pack_label"=$9,
        "pack_weight_grams"=$10, "price"=$11, "promo_price"=$12, "stock_quantity"=$13,
        "min_order_grams"=$14, "step_grams"=$15, "stock_grams"=$16, "status"=$17,
        "updated_at"=now()
       WHERE "id"=$18
       RETURNING "id", "name", "slug", "status"`,
      [product.categoryId, product.name, product.slug, product.image, product.description,
        product.originProvince, product.storageGuide, product.pricingType, product.packLabel,
        product.packWeightGrams, product.price, product.promoPrice, product.stockQuantity,
        product.minOrderGrams, product.stepGrams, product.stockGrams, product.status, id],
    );
    if (!result.rowCount) return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
    return res.json({ message: "Đã cập nhật sản phẩm.", product: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ message: "Tên hoặc đường dẫn sản phẩm đã tồn tại." });
    console.error("Update product error:", error.message);
    return res.status(500).json({ message: "Không thể cập nhật sản phẩm." });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Mã sản phẩm không hợp lệ." });
  try {
    const result = await db.query('DELETE FROM "Products" WHERE "id" = $1 RETURNING "id"', [id]);
    if (!result.rowCount) return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
    return res.json({ message: "Đã xóa sản phẩm." });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({ message: "Sản phẩm đã có trong đơn hàng nên không thể xóa. Hãy đổi trạng thái sang Ngừng bán." });
    }
    console.error("Delete product error:", error.message);
    return res.status(500).json({ message: "Không thể xóa sản phẩm." });
  }
});

module.exports = router;
