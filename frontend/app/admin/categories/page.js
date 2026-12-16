"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const emptyForm = { name: "", productGroup: "dried" };

async function readResponse(response) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Yêu cầu thất bại.");
  return result;
}

export default function AdminCategoriesPage() {
  const [access, setAccess] = useState("loading");
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function loadCategories() {
    const response = await fetch(`${API_URL}/api/categories`, { credentials: "include" });
    const result = await readResponse(response);
    setCategories(result);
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
        await loadCategories();
        setAccess("allowed");
      } catch (error) {
        setMessage(error.message);
        setAccess(error.message.includes("đăng nhập") ? "unauthenticated" : "error");
      }
    }
    checkAccess();
  }, []);

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setIsFormOpen(true);
    setMessage("");
  }

  function openEditForm(category) {
    setEditingId(category.id);
    setForm({ name: category.name, productGroup: category.product_group });
    setIsFormOpen(true);
    setMessage("");
  }

  async function saveCategory(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`${API_URL}/api/categories${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const result = await readResponse(response);
      setMessage(result.message);
      setIsFormOpen(false);
      await loadCategories();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Bạn chắc chắn muốn xóa danh mục “${category.name}”?`)) return;
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`${API_URL}/api/categories/${category.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await readResponse(response);
      setMessage(result.message);
      await loadCategories();
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    }
  }

  if (access === "loading") return <main className="adminProductsPage"><p>Đang kiểm tra quyền truy cập...</p></main>;
  if (access === "unauthenticated") return <main className="adminProductsPage"><section className="adminProductsNotice"><h1>Cần đăng nhập</h1><p>Hãy đăng nhập bằng tài khoản quản trị để quản lý danh mục.</p><a href="/login">Đến trang đăng nhập</a></section></main>;
  if (access === "forbidden") return <main className="adminProductsPage"><section className="adminProductsNotice"><h1>Không có quyền truy cập</h1><p>Trang này chỉ dành cho tài khoản có vai trò ADMIN.</p></section></main>;
  if (access === "error") return <main className="adminProductsPage"><p className="adminProductsMessage adminProductsMessageError">{message}</p></main>;

  return (
    <main className="adminProductsPage">
      <div className="adminProductsHeading">
        <div>
          <p className="adminProductsEyebrow">Quản trị cửa hàng</p>
          <h1>Quản lý danh mục</h1>
          <p>Tạo, đổi tên, đổi nhóm hoặc xóa danh mục sản phẩm.</p>
        </div>
        <button className="adminProductsPrimary" type="button" onClick={openCreateForm}>Thêm danh mục</button>
      </div>

      {message && <p className={`adminProductsMessage${isError ? " adminProductsMessageError" : ""}`} role="status">{message}</p>}

      {isFormOpen && (
        <section className="adminProductsPanel">
          <div className="adminProductsPanelHeading">
            <h2>{editingId ? "Chỉnh sửa danh mục" : "Danh mục mới"}</h2>
            <button className="adminProductsSecondary" type="button" onClick={() => setIsFormOpen(false)}>Đóng</button>
          </div>
          <form className="adminCategoryEditForm" onSubmit={saveCategory}>
            <label>Tên danh mục
              <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} minLength={2} maxLength={255} required />
            </label>
            <label>Nhóm sản phẩm
              <select value={form.productGroup} onChange={(event) => setForm((current) => ({ ...current, productGroup: event.target.value }))}>
                <option value="dried">Đồ khô</option>
                <option value="fresh">Hải sản tươi</option>
              </select>
            </label>
            <div className="adminProductsFormActions">
              <button className="adminProductsPrimary" type="submit" disabled={isSaving}>{isSaving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Tạo danh mục"}</button>
              <button className="adminProductsSecondary" type="button" onClick={() => setIsFormOpen(false)}>Hủy</button>
            </div>
          </form>
        </section>
      )}

      <section className="adminProductsTablePanel">
        <div className="adminProductsPanelHeading"><h2>Danh sách danh mục</h2><span>{categories.length} danh mục</span></div>
        {categories.length === 0 ? <p className="adminProductsEmpty">Chưa có danh mục. Hãy tạo danh mục đầu tiên để bắt đầu thêm sản phẩm.</p> : (
          <div className="adminProductsTableWrap">
            <table className="adminProductsTable">
              <thead><tr><th>Tên danh mục</th><th>Nhóm</th><th>Số sản phẩm</th><th>Thao tác</th></tr></thead>
              <tbody>{categories.map((category) => (
                <tr key={category.id}>
                  <td><strong>{category.name}</strong></td>
                  <td>{category.product_group === "dried" ? "Đồ khô" : "Hải sản tươi"}</td>
                  <td>{category.product_count}</td>
                  <td className="adminProductsActions">
                    <button className="adminProductsSecondary" type="button" onClick={() => openEditForm(category)}>Sửa</button>
                    <button className="adminProductsDanger" type="button" onClick={() => deleteCategory(category)}>Xóa</button>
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
