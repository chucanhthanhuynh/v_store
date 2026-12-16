"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRightIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import "./page.css";

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);

export default function Home() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [category, setCategory] = useState("all");
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState({});
  const [backendStatus, setBackendStatus] = useState("Đang kiểm tra cửa hàng...");

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("Backend không phản hồi");
        return response.json();
      })
      .then((data) => setBackendStatus(data.message))
      .catch(() => setBackendStatus("Chưa kết nối được backend"));

    fetch("http://localhost:5000/api/products")
      .then((response) => {
        if (!response.ok) throw new Error("Không tải được danh sách sản phẩm");
        return response.json();
      })
      .then((data) => setProducts(data))
      .catch(() => setProductsError("Chưa tải được sản phẩm. Hãy kiểm tra backend rồi tải lại trang."))
      .finally(() => setProductsLoading(false));
  }, []);

  const visibleProducts = products.filter(
    (product) => category === "all" || product.category === category,
  );

  const cartItems = useMemo(
    () => products.filter((product) => cart[product.id]),
    [products, cart],
  );

  const cartCount = cartItems.length;

  const cartTotal = cartItems.reduce(
    (total, product) => total + cart[product.id].quantity * product.price,
    0,
  );

  function addToCart(product) {
    const rawQuantity = quantities[product.id];
    const quantity = Number(rawQuantity ?? (product.category === "fresh" ? 0.5 : 1));
    if (!Number.isFinite(quantity) || quantity <= 0) return;

    setCart((currentCart) => ({
      ...currentCart,
      [product.id]: {
        quantity: (currentCart[product.id]?.quantity ?? 0) + quantity,
      },
    }));
  }

  function removeFromCart(productId) {
    setCart((currentCart) => {
      const nextCart = { ...currentCart };
      delete nextCart[productId];
      return nextCart;
    });
  }

  return (
    <main className="page">
      <section className="hero" id="top">
        <div className="heroCopy">
          <a className="primaryButton" href="#products">
            Khám phá sản phẩm
            <ArrowUpRightIcon className="inlineIcon" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="catalog" id="products">
        <div className="catalogToolbar">
          <div className="filters" aria-label="Lọc nhóm sản phẩm">
            <button className={category === "all" ? "activeFilter" : ""} onClick={() => setCategory("all")}>Tất cả <span>{String(products.length).padStart(2, "0")}</span></button>
            <button className={category === "dry" ? "activeFilter" : ""} onClick={() => setCategory("dry")}>Đặc sản khô</button>
            <button className={category === "fresh" ? "activeFilter" : ""} onClick={() => setCategory("fresh")}>Hải sản tươi</button>
          </div>
          <p className="productCount">Đang xem <strong>{visibleProducts.length}</strong> sản phẩm</p>
        </div>

        <div className="productGrid">
          {productsLoading ? (
            <p className="productsMessage">Đang tải danh sách sản phẩm...</p>
          ) : productsError ? (
            <p className="productsError" role="alert">{productsError}</p>
          ) : visibleProducts.length === 0 ? (
            <p className="productsMessage">Chưa có sản phẩm trong nhóm này.</p>
          ) : visibleProducts.map((product, index) => {
            const quantity = quantities[product.id] ?? (product.category === "fresh" ? 0.5 : 1);
            return (
              <article className="productCard" key={product.id}>
                <div className={`productArtwork ${product.color}`}>
                  <span className="productBadge">{product.badge}</span>
                  <span className="productNumber">0{index + 1}</span>
                  <span className="productEmoji" aria-hidden="true">{product.icon}</span>
                  <span className="artworkCaption">{product.categoryName}</span>
                </div>
                <div className="productInfo">
                  <p className="productCategory">{product.categoryName}</p>
                  <h3>{product.name}</h3>
                  <p className="productDescription">{product.description}</p>
                  <div className="productBottom">
                    <div>
                      <strong className="productPrice">{formatPrice(product.price)}</strong>
                      <span className="productUnit"> / {product.unit}</span>
                    </div>
                    <button className="addButton" onClick={() => addToCart(product)} aria-label={`Thêm ${product.name} vào giỏ`}>
                      <PlusIcon aria-hidden="true" />
                    </button>
                  </div>
                  <label className="quantityLabel">
                    {product.category === "fresh" ? "Khối lượng (kg)" : "Số gói"}
                    <input
                      type="number"
                      min={product.category === "fresh" ? "0.25" : "1"}
                      step={product.category === "fresh" ? "0.25" : "1"}
                      value={quantity}
                      onChange={(event) => setQuantities({ ...quantities, [product.id]: event.target.value })}
                      aria-label={`${product.category === "fresh" ? "Khối lượng kilogram" : "Số gói"} ${product.name}`}
                    />
                  </label>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      
      <footer className="footer">
        <span>© 2026 V-Store</span>
      </footer>
    </main>
  );
}

