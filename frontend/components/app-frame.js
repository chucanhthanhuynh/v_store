"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Sidebar from "./sidebar";

export default function AppFrame({ children }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <div className={`appShell${isAuthPage ? " appShellAuth" : ""}`}>
      {!isAuthPage && <Sidebar />}
      <div className="appMain">
        <header className="appTopbar">
          <Link className="topbarLogin" href="/login">
            <span>Đăng nhập</span>
          </Link>
        </header>
        {children}
      </div>
    </div>
  );
}
