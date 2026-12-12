import "./globals.css";

export const metadata = {
  title: "Microfinance Management System",
  description: "Centralized Microfinance Loan Management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
          {children}
      </body>
    </html>
  );
}