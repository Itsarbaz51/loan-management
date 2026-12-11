import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "Microfinance Management System",
  description: "Centralized Microfinance Loan Management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}