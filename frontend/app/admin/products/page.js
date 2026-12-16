"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyProduct = {
  name: "",
  categoryId: "",
  pricingType: "pack",
  price: "",
  promoPrice: "",
  packLabel: "",
  packWeightGrams: "",
  stockQuantity: "0",
  stockGrams: "0",
  minOrderGrams: "250",
  stepGrams: "50",
  status: "Đang bán",
  image: "",
  description: "",
  originProvince: "",
  storageGuide: "",
};

async function readResponse(response) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Yêu cầu thất bại.");
  return result;
}

export default function AdminProductsPage() {
  const [access, setAccess] = useState("loading");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [categoryName, setCategoryName] = useState("");
  const [categoryGroup, setCategoryGroup] = useState("dried");
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function loadManagementData() {
    const [productResponse, categoryResponse] = await Promise.all([
      fetch(`${API_URL}/api/products/manage`, { credentials: "include" }),
      fetch(`${API_URL}/api/categories`, { credentials: "include" }),
    ]);
    const [productData, categoryData] = await Promise.all([
      readResponse(productResponse),
      readResponse(categoryResponse),
    ]);
    setProducts(productData);
    setCategories(categoryData);
  }

  useEffect(() => {
    async function checkAccess() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, { credentials: "include" });
        const result = await readResponse(response);
        if (result.user.role !== "ADMIN") {
          setAccess("forbidden");
          return;
        }
        await loadManagementData();
        setAccess("allowed");
      } catch (error) {
        setMessage(error.message);
        setAccess(error.message.includes("đăng nhập") ? "unauthenticated" : "error");
      }
    }
    checkAccess();
  }, []);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm({ ...emptyProduct, categoryId: categories[0] ? String(categories[0].id) : "" });
    setIsFormOpen(true);
    setMessage("");
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm(Object.fromEntries(Object.keys(emptyProduct).map((key) => [key, String(product[key] ?? "")] )));
    setIsFormOpen(true);
    setMessage("");
  }

  async function saveProduct(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setIsError(false);

    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      promoPrice: form.promoPrice === "" ? null : Number(form.promoPrice),
      packWeightGrams: form.packWeightGrams === "" ? null : Number(form.packWeightGrams),
      stockQuantity: Number(form.stockQuantity || 0),
      stockGrams: Number(form.stockGrams || 0),
      minOrderGrams: Number(form.minOrderGrams || 250),
      stepGrams: Number(form.stepGrams || 50),
    };

    try {
      const response = await fetch(`${API_URL}/api/products${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const result = await readResponse(response);
      setMessage(result.message);
      setIsFormOpen(false);
      await loadManagementData();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function createCategory(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`${API_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: categoryName, productGroup: categoryGroup }),
      });
      const result = await readResponse(response);
      const nextCategories = [...categories, result.category].sort((a, b) => a.name.localeCompare(b.name, "vi"));
      setCategories(nextCategories);
      setForm((current) => ({ ...current, categoryId: String(result.category.id) }));
      setCategoryName("");
      setMessage(result.message);
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Bạn chắc chắn muốn xóa “${product.name}”?`)) return;
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`${API_URL}/api/products/${product.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await readResponse(response);
      setMessage(result.message);
      await loadManagementData();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    }
  }

  if (access === "loading") return <main className="adminProductsPage"><p>Đang kiểm tra quyền truy cập...</p></main>;
  if (access === "unauthenticated") return <main className="adminProductsPage"><section className="adminProductsNotice"><h1>Cần đăng nhập</h1><p>Hãy đăng nhập bằng tài khoản quản trị để quản lý sản phẩm.</p><a href="/login">Đến trang đăng nhập</a></section></main>;
  if (access === "forbidden") return <main className="adminProductsPage"><section className="adminProductsNotice"><h1>Không có quyền truy cập</h1><p>Trang này chỉ dành cho tài khoản có vai trò ADMIN.</p></section></main>;
  if (access === "error") return <main className="adminProductsPage"><p className="adminProductsMessage adminProductsMessageError">{message}</p></main>;

  return (
    <main className="adminProductsPage">
      <div className="adminProductsHeading">
        <div>
          <p className="adminProductsEyebrow">Quản trị cửa hàng</p>
          <h1>Quản lý sản phẩm</h1>
          <p>Tạo, cập nhật và xóa sản phẩm trong kho V-Store.</p>
        </div>
        <button className="adminProductsPrimary" type="button" onClick={startCreate}>Thêm sản phẩm</button>
      </div>

      {message && <p className={`adminProductsMessage${isError ? " adminProductsMessageError" : ""}`} role="status">{message}</p>}

      {isFormOpen && (
        <section className="adminProductsPanel">
          <div className="adminProductsPanelHeading">
            <h2>{editingId ? "Chỉnh sửa sản phẩm" : "Sản phẩm mới"}</h2>
            <button className="adminProductsSecondary" type="button" onClick={() => setIsFormOpen(false)}>Đóng</button>
          </div>

          <form className="adminProductsForm" onSubmit={saveProduct}>
            <label>Tên sản phẩm<input name="name" value={form.name} onChange={updateForm} minLength={2} maxLength={255} required /></label>
            <label>Danh mục
              <select name="categoryId" value={form.categoryId} onChange={updateForm} required>
                <option value="">Chọn danh mục</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label>Kiểu bán
              <select name="pricingType" value={form.pricingType} onChange={updateForm}>
                <option value="pack">Theo gói</option><option value="weight">Theo cân</option>
              </select>
            </label>
            <label>Giá gốc (đ)<input type="number" name="price" value={form.price} onChange={updateForm} min="0" step="0.01" required /></label>
            <label>Giá khuyến mãi (đ)<input type="number" name="promoPrice" value={form.promoPrice} onChange={updateForm} min="0" step="0.01" /></label>
            {form.pricingType === "pack" ? (
              <>
                <label>Tên gói<input name="packLabel" value={form.packLabel} onChange={updateForm} maxLength={100} placeholder="Gói 500g" /></label>
                <label>Khối lượng mỗi gói (gram)<input type="number" name="packWeightGrams" value={form.packWeightGrams} onChange={updateForm} min="1" step="1" /></label>
                <label>Số gói tồn kho<input type="number" name="stockQuantity" value={form.stockQuantity} onChange={updateForm} min="0" step="1" required /></label>
              </>
            ) : (
              <>
                <label>Tồn kho (gram)<input type="number" name="stockGrams" value={form.stockGrams} onChange={updateForm} min="0" step="1" required /></label>
                <label>Khối lượng đặt tối thiểu (gram)<input type="number" name="minOrderGrams" value={form.minOrderGrams} onChange={updateForm} min="1" step="1" required /></label>
                <label>Bước khối lượng (gram)<input type="number" name="stepGrams" value={form.stepGrams} onChange={updateForm} min="1" step="1" required /></label>
              </>
            )}
            <label>Xuất xứ<input name="originProvince" value={form.originProvince} onChange={updateForm} maxLength={100} /></label>
            <label>Trạng thái
              <select name="status" value={form.status} onChange={updateForm}>
                <option>Đang bán</option><option>Ngừng bán</option><option>Hết hàng</option>
              </select>
            </label>
            <label className="adminProductsWide">Đường dẫn hình ảnh<input type="text" name="image" value={form.image} onChange={updateForm} placeholder="/images/san-pham.jpg hoặc https://..." /></label>
            <label className="adminProductsWide">Mô tả<textarea name="description" value={form.description} onChange={updateForm} rows={3} /></label>
            <label className="adminProductsWide">Hướng dẫn bảo quản<textarea name="storageGuide" value={form.storageGuide} onChange={updateForm} rows={2} /></label>
            <div className="adminProductsFormActions">
              <button className="adminProductsPrimary" type="submit" disabled={isSaving}>{isSaving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Tạo sản phẩm"}</button>
              <button className="adminProductsSecondary" type="button" onClick={() => setIsFormOpen(false)}>Hủy</button>
            </div>
          </form>

          <form className="adminCategoryForm" onSubmit={createCategory}>
            <div><h3>Thêm danh mục nhanh</h3><p>Danh mục giúp phân nhóm đồ khô và hải sản tươi.</p></div>
            <label className="adminCategoryName">Tên danh mục<input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} minLength={2} maxLength={255} required /></label>
            <label>Nhóm<select value={categoryGroup} onChange={(event) => setCategoryGroup(event.target.value)}><option value="dried">Đồ khô</option><option value="fresh">Hải sản tươi</option></select></label>
            <button className="adminProductsSecondary" type="submit">Thêm danh mục</button>
          </form>
        </section>
      )}

      <section className="adminProductsTablePanel">
        <div className="adminProductsPanelHeading"><h2>Danh sách sản phẩm</h2><span>{products.length} sản phẩm</span></div>
        {products.length === 0 ? <p className="adminProductsEmpty">Chưa có sản phẩm. Hãy tạo danh mục rồi thêm sản phẩm đầu tiên.</p> : (
          <div className="adminProductsTableWrap">
            <table className="adminProductsTable">
              <thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Kiểu bán</th><th>Giá</th><th>Tồn kho</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>{products.map((product) => (
                <tr key={product.id}>
                  <td><strong>{product.name}</strong><small>{product.slug}</small></td>
                  <td>{product.categoryName}</td>
                  <td>{product.pricingType === "pack" ? "Theo gói" : "Theo cân"}</td>
                  <td>{product.price.toLocaleString("vi-VN")} đ</td>
                  <td>{product.pricingType === "pack" ? `${product.stockQuantity} gói` : `${product.stockGrams} g`}</td>
                  <td><span className="adminProductsStatus">{product.status}</span></td>
                  <td className="adminProductsActions">
                    <button className="adminProductsSecondary" type="button" onClick={() => startEdit(product)}>Sửa</button>
                    <button className="adminProductsDanger" type="button" onClick={() => deleteProduct(product)}>Xóa</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
