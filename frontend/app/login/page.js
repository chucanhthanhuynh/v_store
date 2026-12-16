"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function LoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: formData.get("email"), password: formData.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Đăng nhập thất bại.");
      setMessage("Đăng nhập thành công. Đang chuyển về trang chủ...");
      window.setTimeout(() => router.push("/"), 700);
    } catch (error) {
      setIsError(true);
      setMessage(error.message || "Không thể kết nối backend. Hãy kiểm tra backend đã chạy chưa.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="authPage">
      <section className="authCard">
        <h1>Đăng nhập</h1>
        <form className="authForm" onSubmit={handleSubmit}>
          <label className="authField">
            Email
            <input type="email" name="email" placeholder="ban@example.com" autoComplete="email" required />
          </label>
          <label className="authField">
            Mật khẩu
            <span className="passwordInputWrapper">
              <input className="passwordInput" type={showPassword ? "text" : "password"} name="password" placeholder="Nhập mật khẩu" autoComplete="current-password" required />
              <button className="passwordVisibilityToggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={showPassword}>
                {showPassword ? <EyeSlashIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
              </button>
            </span>
          </label>
          <button className="authSubmit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
        {message && <p className={`authNotice${isError ? " authNoticeError" : ""}`} role="status">{message}</p>}
        <p className="authFooter">Chưa có tài khoản? <Link href="/register">Đăng ký</Link></p>
      </section>
    </main>
  );
}
