"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  Squares2X2Icon,
  ShoppingBagIcon,
} from "@heroicons/react/24/outline";

const links = [
  { href: "/", label: "Trang chủ", Icon: HomeIcon },
  { href: "/products", label: "Sản phẩm", Icon: Squares2X2Icon },
  { href: "/cart", label: "Giỏ hàng", Icon: ShoppingBagIcon },
  { href: "/checkout", label: "Thanh toán", Icon: ShoppingBagIcon },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link className="sidebarBrand" href="/" aria-label="V-Store HomePage">
        <span className="sidebarBrandMark">V</span>
        <span className="sidebarBrandText">
          <strong>V-Store</strong>
          <small>ĐẶC SẢN MIỀN TÂY</small>
        </span>
      </Link>

      <nav className="sidebarNav" aria-label="Điều hướng chính">
        {links.map(({ href, label, Icon }) => {
          const isActive = href === pathname;

          return (
            <Link
              className={`sidebarLink${isActive ? " sidebarLinkActive" : ""}`}
              href={href}
              key={href}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
