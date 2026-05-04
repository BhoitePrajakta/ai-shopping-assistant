"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

const CATEGORIES = [
  { id: "all", label: "All", icon: "🏪" },
  { id: "Electronics", label: "Electronics", icon: "📱" },
  { id: "Gadgets", label: "Gadgets", icon: "⌚" },
  { id: "Sarees", label: "Sarees", icon: "🥻" },
  { id: "Dresses", label: "Dresses", icon: "👗" },
  { id: "Footwear", label: "Footwear", icon: "👟" },
  { id: "Fitness", label: "Fitness", icon: "🏋️" },
  { id: "Beauty", label: "Beauty", icon: "💄" },
  { id: "Kitchen", label: "Kitchen", icon: "🍳" },
  { id: "Jewelry", label: "Jewelry", icon: "💍" },
  { id: "Books", label: "Books", icon: "📚" },
  { id: "Bags", label: "Bags", icon: "👜" },
];

const SUGGESTIONS = [
  "Recommend the best headphones under $400",
  "Compare Samsung Galaxy S24 vs iPhone",
  "Best saree for a wedding function",
  "Suggest a party dress under $100",
  "What gadgets should every tech lover have?",
  "Best skincare routine for beginners",
  "Suggest fitness equipment for home gym",
  "I need a gift for my sister's birthday",
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetchProducts();
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      setDarkMode(true);
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  useEffect(() => {
    if (activeCategory === "all") {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter((p) => p.category === activeCategory));
    }
  }, [activeCategory, products]);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/search`);
      const data = await res.json();
      setProducts(data.results || []);
      setFilteredProducts(data.results || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };

  const sendMessage = async (text) => {
    const messageText = text || input;
    if (!messageText.trim() || isLoading) return;

    const userMessage = { role: "user", content: messageText };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });
      const data = await response.json();
      setMessages([...updatedMessages, { role: "assistant", content: data.response }]);
    } catch (error) {
      setMessages([...updatedMessages, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex h-screen overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      {/* Sidebar - Products */}
      {showSidebar && (
        <aside className="w-80 flex-shrink-0 flex flex-col h-full border-r hidden lg:flex" style={{ background: "var(--sidebar-bg)", borderColor: "var(--border)" }}>
          {/* Sidebar Header */}
          <div className="p-4 border-b flex-shrink-0" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>🛍️ Products</h2>
              <span className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--bg-input)", color: "var(--text-muted)" }}>
                {filteredProducts.length} items
              </span>
            </div>
            {/* Category Chips */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: activeCategory === cat.id ? "var(--accent)" : "var(--bg-input)",
                    color: activeCategory === cat.id ? "#fff" : "var(--text-secondary)",
                  }}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-xl p-3 cursor-pointer transition-all hover:scale-[1.02]"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                onClick={() => sendMessage(`Tell me about ${product.name}`)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate" style={{ color: "var(--text-primary)" }}>{product.name}</h3>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{product.category} • {product.brand}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-sm" style={{ color: "var(--accent)" }}>${product.price}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500 text-xs">★</span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>{product.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      {/* Chat Area */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <header className="px-6 py-3 flex items-center justify-between flex-shrink-0 border-b" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="lg:hidden p-2 rounded-lg transition"
              style={{ background: "var(--bg-input)" }}
            >
              ☰
            </button>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: "var(--accent)", color: "#fff" }}>
              🛒
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>AI Shopping Assistant</h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Powered by GPT-4o • {products.length} products</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl transition text-lg"
              style={{ background: "var(--bg-input)" }}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="hidden lg:block p-2.5 rounded-xl transition text-sm"
              style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
              title="Toggle Sidebar"
            >
              {showSidebar ? "◀" : "▶"}
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-4" style={{ background: "var(--bg-input)" }}>
                🛒
              </div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>How can I help you shop?</h2>
              <p className="mb-8 text-center max-w-md" style={{ color: "var(--text-muted)" }}>
                I can find products, compare options, suggest gifts, and help you make the best purchase decisions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full">
                {SUGGESTIONS.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(suggestion)}
                    className="text-left rounded-xl px-4 py-3 text-sm transition-all hover:scale-[1.02]"
                    style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
                  >
                    <span className="opacity-60 mr-2">💬</span> {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-3xl mx-auto">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1" style={{ background: "var(--accent)", color: "#fff" }}>
                      🤖
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "rounded-br-md" : "rounded-bl-md"}`}
                    style={{
                      background: msg.role === "user" ? "var(--chat-user)" : "var(--chat-ai)",
                      color: msg.role === "user" ? "#fff" : "var(--text-primary)",
                      border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
                    }}
                  >
                    {msg.role === "user" ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      <div className={`text-sm prose prose-sm max-w-none prose-headings:font-bold prose-li:my-0.5 ${darkMode ? "prose-invert" : ""}`}>
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm ml-2 flex-shrink-0 mt-1" style={{ background: "var(--bg-input)" }}>
                      👤
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm mr-2" style={{ background: "var(--accent)", color: "#fff" }}>
                    🤖
                  </div>
                  <div className="rounded-2xl rounded-bl-md px-5 py-4" style={{ background: "var(--chat-ai)", border: "1px solid var(--border)" }}>
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="px-6 py-4 flex-shrink-0 border-t" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask about products, compare items, get recommendations..."
              className="flex-1 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 text-sm transition"
              style={{ background: "var(--bg-input)", color: "var(--text-primary)", border: "1px solid var(--border)", "--tw-ring-color": "var(--accent)" }}
              autoFocus
            />
            <button
              onClick={() => sendMessage()}
              disabled={isLoading || !input.trim()}
              className="rounded-xl px-5 py-3 font-medium text-sm text-white transition-all disabled:opacity-40 hover:scale-105"
              style={{ background: "var(--accent)" }}
            >
              {isLoading ? "⏳" : "Send →"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
