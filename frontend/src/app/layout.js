import "./globals.css";

export const metadata = {
  title: "AI Shopping Assistant",
  description: "Intelligent shopping assistant powered by GenAI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
