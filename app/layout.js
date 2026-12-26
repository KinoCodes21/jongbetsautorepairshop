import { Inter, Lalezar, Roboto } from "next/font/google";
import "./globals.css";

const lalezar = Lalezar({
  variable: "--font-lalezar",
  weight: "400",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto-family",
  subsets: ["latin"],
});

export const metadata = {
  title: "Log in | Jongbet's Auto Repair Shop",
  description: "Log in to your Jongbet's Auto Repair Shop account.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${lalezar.variable} ${inter.variable} ${roboto.variable} antialiased`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
