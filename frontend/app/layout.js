import "./globals.css";
import AppFrame from "../components/app-frame";

export const metadata = {
  title: "V-Store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
