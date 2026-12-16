"use client";

import Link from "next/link";
import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function RegisterPage() {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullname: formData.get("fullname"),
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Không thể tạo tài khoản.");
      setIsRegistered(true);
      setMessage("Tạo tài khoản thành công. Bạn có thể đăng nhập ngay.");
      form.reset();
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
        <h1>Tạo tài khoản</h1>
        <form className="authForm" onSubmit={handleSubmit}>
          <label className="authField">
            Họ và tên
            <input type="text" name="fullname" placeholder="Nguyễn Văn A" autoComplete="name" minLength={2} maxLength={255} required />
          </label>
          <label className="authField">
            Email
            <input type="email" name="email" placeholder="ban@example.com" autoComplete="email" maxLength={255} required />
          </label>
          <label className="authField">
            Mật khẩu
            <span className="passwordInputWrapper">
              <input className="passwordInput" type={showPassword ? "text" : "password"} name="password" placeholder="Tối thiểu 8 ký tự" autoComplete="new-password" minLength={8} maxLength={128} required />
              <button className="passwordVisibilityToggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={showPassword}>
                {showPassword ? <EyeSlashIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
              </button>
            </span>
          </label>
          <button className="authSubmit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
          </button>
        </form>
        {message && <p className={`authNotice${isError ? " authNoticeError" : ""}`} role="status">{message}</p>}
        {isRegistered ? (
          <p className="authFooter"><Link href="/login">Đến trang đăng nhập</Link></p>
        ) : (
          <p className="authFooter">Đã có tài khoản? <Link href="/login">Đăng nhập</Link></p>
        )}
      </section>
    </main>
  );
}
