"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "../lib/firebase";
import {
  getProducts,
  saveProduct,
  deleteProduct,
  getBlogs,
  saveBlog,
  deleteBlog,
  getMessages,
  markMessageRead,
  deleteMessage,
  uploadImage,
  seedInitialData
} from "../lib/firestoreService";
import { Product, BlogPost, ContactMessage } from "../lib/types";
import { normalizeImageUrl, handleImageFallback } from "../lib/imageUtils";
import MarkdownViewer from "../components/MarkdownViewer";
import {
  Layers,
  BookOpen,
  Mail,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"products" | "blogs" | "messages">("products");

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [copiedEnv, setCopiedEnv] = useState(false);

  // Product Form Modal state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productUploading, setProductUploading] = useState(false);
  const [productImgError, setProductImgError] = useState(false);
  const [productMdTab, setProductMdTab] = useState<"edit" | "preview">("edit");

  // Blog Form Modal state
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost> | null>(null);
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [blogUploading, setBlogUploading] = useState(false);
  const [blogImgError, setBlogImgError] = useState(false);

  // Listen to Auth State
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    let resolved = false;
    const fallbackTimer = setTimeout(() => {
      if (!resolved) {
        setLoading(false);
      }
    }, 1500);

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        resolved = true;
        clearTimeout(fallbackTimer);
        setUser(currentUser);
        setLoading(false);
        if (currentUser) {
          loadData();
        }
      },
      (error) => {
        resolved = true;
        clearTimeout(fallbackTimer);
        console.error("Auth state listener error:", error);
        setAuthError(error.message);
        setLoading(false);
      }
    );

    return () => {
      clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  const loadData = async () => {
    setIsDataLoading(true);
    try {
      const [prods, blgs, msgs] = await Promise.all([
        getProducts(),
        getBlogs(),
        getMessages().catch(() => [] as ContactMessage[]),
      ]);
      setProducts(prods);
      setBlogs(blgs);
      setMessages(msgs);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    try {
      await markMessageRead(msg.id, !msg.read);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, read: !msg.read } : m))
      );
    } catch (err) {
      console.error("Error updating message status:", err);
    }
  };

  const handleDeleteMessage = async (id: string, sender: string) => {
    if (!confirm(`Delete message from "${sender}"?`)) return;
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setActionMessage("Message deleted.");
      setTimeout(() => setActionMessage(""), 3000);
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!auth) {
      setAuthError("Firebase Auth instance not initialized. Please ensure browser window is loaded.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setAuthError(message);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
  };

  const handleSeedData = async () => {
    if (!confirm("Seed Firestore with the initial 4 Products and 4 Blog posts?")) return;
    setIsDataLoading(true);
    try {
      const result = await seedInitialData();
      setActionMessage(`Successfully seeded ${result.productsCount} products and ${result.blogsCount} blogs!`);
      await loadData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to seed data";
      setActionMessage(`Error: ${message}`);
    } finally {
      setIsDataLoading(false);
      setTimeout(() => setActionMessage(""), 4000);
    }
  };

  // ---------------- PRODUCT HANDLERS ----------------

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.title) return;
    setProductUploading(true);
    try {
      const cleanedProduct: Partial<Product> = {
        ...editingProduct,
        imageUrl: normalizeImageUrl(editingProduct.imageUrl),
        features: (editingProduct.features || []).map((f) => f.trim()).filter(Boolean),
        stack: (editingProduct.stack || []).map((s) => s.trim()).filter(Boolean),
        metrics: (editingProduct.metrics || []).filter((m) => m.label.trim() && m.value.trim()),
      };
      await saveProduct(cleanedProduct, cleanedProduct.id);
      setProductModalOpen(false);
      setEditingProduct(null);
      setActionMessage("Product saved successfully!");
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving product";
      alert(msg);
    } finally {
      setProductUploading(false);
      setTimeout(() => setActionMessage(""), 3000);
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!confirm(`Delete product "${title}"?`)) return;
    try {
      await deleteProduct(id);
      setActionMessage("Product deleted.");
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error deleting product";
      alert(msg);
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductUploading(true);
    try {
      const url = await uploadImage(file, "products");
      setEditingProduct((prev) => ({ ...(prev || {}), imageUrl: url }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload image";
      alert(msg);
    } finally {
      setProductUploading(false);
    }
  };

  const handleProductMdFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === "string") {
        setEditingProduct((prev) => ({ ...(prev || {}), content: text }));
        setProductMdTab("preview");
      }
    };
    reader.readAsText(file);
  };

  // ---------------- BLOG HANDLERS ----------------

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog?.title) return;
    setBlogUploading(true);
    try {
      const cleanedBlog: Partial<BlogPost> = {
        ...editingBlog,
        imageUrl: normalizeImageUrl(editingBlog.imageUrl),
      };
      await saveBlog(cleanedBlog, cleanedBlog.id);
      setBlogModalOpen(false);
      setEditingBlog(null);
      setActionMessage("Blog post saved successfully!");
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving blog post";
      alert(msg);
    } finally {
      setBlogUploading(false);
      setTimeout(() => setActionMessage(""), 3000);
    }
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (!confirm(`Delete blog post "${title}"?`)) return;
    try {
      await deleteBlog(id);
      setActionMessage("Blog post deleted.");
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error deleting blog post";
      alert(msg);
    }
  };

  const handleBlogImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBlogUploading(true);
    try {
      const url = await uploadImage(file, "blogs");
      setEditingBlog((prev) => ({ ...(prev || {}), imageUrl: url }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload image";
      alert(msg);
    } finally {
      setBlogUploading(false);
    }
  };

  const envTemplate = `NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="developer-sandaruwan.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="developer-sandaruwan"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="developer-sandaruwan.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"`;

  const copyEnvTemplate = () => {
    navigator.clipboard.writeText(envTemplate);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 flex items-center justify-center font-mono text-xs">
        Initializing Administrative Boundary...
      </div>
    );
  }

  // Not authenticated screen
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio Overview</span>
            </Link>
            <div className="w-10 h-10 mx-auto rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Systems Administrator</h1>
            <p className="text-xs text-zinc-500">
              Sign in to manage dynamic architecture products and engineering blog posts.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-400 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Firebase Environment Variables Pending</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Add your Firebase Web credentials to <code>.env.local</code> in the project root to authenticate and sync directly with Firestore.
              </p>
              <button
                onClick={copyEnvTemplate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[11px] font-mono transition-colors"
              >
                {copiedEnv ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedEnv ? "Copied .env template" : "Copy .env.local template"}</span>
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                ADMIN EMAIL
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain.com"
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                PASSWORD
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-semibold text-xs hover:opacity-90 transition-opacity"
            >
              Authenticate Session
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/50 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Return to public site"
          >
            <ArrowLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
          </Link>
          <div>
            <div className="text-xs font-bold font-mono tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
              <span>SYSTEMS ADMIN</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">LIVE</span>
            </div>
            <div className="text-[11px] text-zinc-500 font-mono">
              Authenticated as {user.email}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSeedData}
            title="Seed defaults into Firestore"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-mono transition-colors"
          >
            <span>Seed Initial Data</span>
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-medium transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-6">
        {actionMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${activeTab === "products"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              <Layers className="w-4 h-4" />
              <span>Products ({products.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("blogs")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${activeTab === "blogs"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Blog Posts ({blogs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("messages")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${activeTab === "messages"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              <Mail className="w-4 h-4" />
              <span>
                Messages ({messages.filter((m) => !m.read).length > 0
                  ? `${messages.filter((m) => !m.read).length} new`
                  : messages.length})
              </span>
            </button>
          </div>

          {activeTab === "messages" ? (
            <button
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <span>Refresh</span>
            </button>
          ) : activeTab === "products" ? (
            <button
              onClick={() => {
                setEditingProduct({
                  title: "",
                  tag: "PRODUCT // SYSTEMS",
                  category: "Distributed Systems",
                  platform: "Backend & Systems",
                  pricingType: "Open Source",
                  priceLabel: "MIT License",
                  status: "Production",
                  summary: "",
                  features: [],
                  metrics: [{ label: "Throughput", value: "50k+ msg/s" }],
                  stack: ["Java", "Kafka"],
                  order: products.length + 1,
                });
                setProductModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Product</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setEditingBlog({
                  title: "",
                  id: `blog-${Date.now()}`,
                  excerpt: "",
                  content: "",
                  category: "Distributed Systems",
                  readTime: "5 min read",
                  date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
                  tags: ["Architecture", "Engineering"],
                  published: true,
                });
                setBlogModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Blog Post</span>
            </button>
          )}
        </div>

        {/* TAB 1: PRODUCTS LIST */}
        {activeTab === "products" && (
          <div className="space-y-4">
            {isDataLoading && products.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">No products found. Click &quot;Seed Initial Data&quot; or create one!</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          {product.tag}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {product.category}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1.5">
                        {product.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-3 line-clamp-2">
                        {product.summary}
                      </p>
                      <div className="flex flex-wrap gap-1 mb-4">
                        {product.stack?.map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-zinc-400">ID: {product.id}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingProduct(product);
                            setProductModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                          title="Edit Product"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id, product.title)}
                          className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BLOGS LIST */}
        {activeTab === "blogs" && (
          <div className="space-y-4">
            {isDataLoading && blogs.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">Loading blog posts...</div>
            ) : blogs.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">No blog posts found. Click &quot;Seed Initial Data&quot; or create one!</div>
            ) : (
              <div className="space-y-3">
                {blogs.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                          {post.category}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {post.date} • {post.readTime}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                        {post.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          setEditingBlog(post);
                          setBlogModalOpen(true);
                        }}
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                        title="Edit Blog Post"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBlog(post.id, post.title)}
                        className="p-2 rounded-lg border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                        title="Delete Blog Post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MESSAGES LIST */}
        {activeTab === "messages" && (
          <div className="space-y-3">
            {isDataLoading ? (
              <div className="p-8 text-center text-xs font-mono text-zinc-500">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="p-10 text-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 text-xs text-zinc-500">
                No contact messages yet.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-5 rounded-xl border transition-colors ${
                      msg.read
                        ? "bg-white/60 dark:bg-zinc-900/20 border-zinc-200/80 dark:border-zinc-800/70"
                        : "bg-white dark:bg-zinc-900/60 border-zinc-300 dark:border-zinc-700"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          {!msg.read && (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold">
                              NEW
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                            {msg.topic}
                          </span>
                          <span className="text-zinc-400">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {msg.name}{" "}
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.topic}`)}`}
                            className="text-xs font-mono font-normal text-zinc-500 hover:underline"
                          >
                            &lt;{msg.email}&gt;
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleToggleMessageRead(msg)}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
                        >
                          {msg.read ? "Mark unread" : "Mark read"}
                        </button>
                        <button
                          onClick={() => handleDeleteMessage(msg.id, msg.name)}
                          className="p-2 rounded-lg border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* PRODUCT MODAL */}
      {productModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4 my-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                {editingProduct.id ? "Edit Architecture Product" : "New Architecture Product"}
              </h2>
              <button
                onClick={() => setProductModalOpen(false)}
                className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">PRODUCT TITLE</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.title || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="e.g. Distributed Telemetry Pipeline"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">TAG (HEADER)</label>
                  <input
                    type="text"
                    value={editingProduct.tag || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, tag: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="e.g. PRODUCT 01 // TELEMETRY"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">CATEGORY</label>
                  <input
                    type="text"
                    value={editingProduct.category || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="e.g. Distributed Systems & High Concurrency"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">DISPLAY ORDER</label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.order ?? 1}
                    onChange={(e) => setEditingProduct({ ...editingProduct, order: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">PLATFORM</label>
                  <select
                    value={editingProduct.platform || "Backend & Systems"}
                    onChange={(e) => setEditingProduct({ ...editingProduct, platform: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  >
                    <option value="Web App">Web App</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Desktop App">Desktop App</option>
                    <option value="Backend & Systems">Backend & Systems</option>
                    <option value="ERP & Enterprise">ERP & Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">LICENSE / PRICING</label>
                  <select
                    value={editingProduct.pricingType || "Open Source"}
                    onChange={(e) => setEditingProduct({ ...editingProduct, pricingType: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  >
                    <option value="Open Source">Open Source</option>
                    <option value="Paid">Paid</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">PRICE / LICENSE TAG</label>
                  <input
                    type="text"
                    value={editingProduct.priceLabel || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, priceLabel: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="MIT / $49 / Custom"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">VERSION / STATUS</label>
                  <input
                    type="text"
                    value={editingProduct.status || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="Production / v2.4"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">LIVE DEMO / DOWNLOAD URL</label>
                  <input
                    type="url"
                    value={editingProduct.demoUrl || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, demoUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                    placeholder="https://demo.example.com"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">GITHUB / REPO URL</label>
                  <input
                    type="url"
                    value={editingProduct.repoUrl || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, repoUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                    placeholder="https://github.com/SandaruwanB/..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">EXECUTIVE SUMMARY</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.summary || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs resize-none"
                  placeholder="Describe the system architecture, throughput, and impact..."
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">
                  TECH STACK (COMMA SEPARATED)
                </label>
                <input
                  type="text"
                  value={editingProduct.stack?.join(", ") || ""}
                  onChange={(e) => setEditingProduct({
                    ...editingProduct,
                    stack: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                  })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="Java, Apache Kafka, Redis, PostgreSQL, Docker"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">
                  KEY CAPABILITIES (ONE PER LINE)
                </label>
                <textarea
                  rows={4}
                  value={editingProduct.features?.join("\n") || ""}
                  onChange={(e) => setEditingProduct({
                    ...editingProduct,
                    features: e.target.value.split("\n")
                  })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono resize-none"
                  placeholder="Asynchronous non-blocking workers&#10;In-memory Redis caching&#10;Zero packet loss"
                />
              </div>

              {/* BENCHMARK METRICS */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-mono text-zinc-500">BENCHMARK METRICS</label>
                  <button
                    type="button"
                    onClick={() => setEditingProduct({
                      ...editingProduct,
                      metrics: [...(editingProduct.metrics || []), { label: "", value: "" }],
                    })}
                    className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    + Add Metric
                  </button>
                </div>
                <div className="space-y-2">
                  {(editingProduct.metrics || []).map((metric, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={metric.label}
                        onChange={(e) => {
                          const updated = [...(editingProduct.metrics || [])];
                          updated[idx] = { ...updated[idx], label: e.target.value };
                          setEditingProduct({ ...editingProduct, metrics: updated });
                        }}
                        placeholder="Label (e.g. Throughput)"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                      />
                      <input
                        type="text"
                        value={metric.value}
                        onChange={(e) => {
                          const updated = [...(editingProduct.metrics || [])];
                          updated[idx] = { ...updated[idx], value: e.target.value };
                          setEditingProduct({ ...editingProduct, metrics: updated });
                        }}
                        placeholder="Value (e.g. 50,000+ msg/s)"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (editingProduct.metrics || []).filter((_, i) => i !== idx);
                          setEditingProduct({ ...editingProduct, metrics: updated });
                        }}
                        className="p-1.5 text-zinc-400 hover:text-red-500 font-mono text-xs"
                        title="Remove Metric"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* IMAGE URL OR UPLOAD */}
              <div className="space-y-2">
                <label className="block text-[11px] font-mono text-zinc-500">
                  PRODUCT BANNER / IMAGE (URL, GOOGLE DRIVE LINK, OR UPLOAD)
                </label>
                <input
                  type="text"
                  value={editingProduct.imageUrl || ""}
                  onChange={(e) => {
                    setProductImgError(false);
                    setEditingProduct({ ...editingProduct, imageUrl: normalizeImageUrl(e.target.value) });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                  placeholder="Paste Google Drive share link, https://..., or /images/..."
                />
                <p className="text-[10px] font-mono text-zinc-400">
                  Google Drive links auto-convert! Make sure file access is set to &quot;Anyone with the link&quot; in Google Drive.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-200 dark:file:bg-zinc-800 file:text-zinc-900 dark:file:text-white"
                  />
                  {editingProduct.imageUrl && (
                    <a
                      href={normalizeImageUrl(editingProduct.imageUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 underline font-mono"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open Image</span>
                    </a>
                  )}
                </div>
                {editingProduct.imageUrl && (
                  <div className="mt-2 relative w-full h-36 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={normalizeImageUrl(editingProduct.imageUrl)}
                      alt="Product Banner Preview"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        handleImageFallback(e);
                        setProductImgError(true);
                      }}
                      onLoad={() => setProductImgError(false)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {productImgError && (
                  <div className="mt-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-mono space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5">
                      <span>⚠️ Image could not be loaded</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Google blocks external website loading if the file permission is <strong>&quot;Restricted&quot;</strong>.
                    </p>
                    <div className="text-[11px] bg-black/10 dark:bg-black/30 p-2 rounded-lg space-y-1">
                      <div><strong>How to fix in Google Drive:</strong></div>
                      <div>1. Open Google Drive ➔ Right-click image ➔ <strong>Share</strong></div>
                      <div>2. Under &quot;General access&quot;, change <strong>Restricted</strong> to <strong>&quot;Anyone with the link&quot;</strong></div>
                      <div>3. Keep Role as <strong>Viewer</strong> and click <strong>Done</strong></div>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      💡 <em>Tip: You can also click <strong>&quot;Choose File&quot;</strong> above to upload directly to Firebase Storage with zero permission issues!</em>
                    </p>
                  </div>
                )}
              </div>

              {/* DETAILED TECHNICAL SPECIFICATION & CASE STUDY (MARKDOWN) */}
              <div className="space-y-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-[11px] font-mono text-zinc-500 uppercase">
                    Architecture Case Study & Deep Dive (Markdown .md)
                  </label>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setProductMdTab("edit")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors ${
                        productMdTab === "edit"
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-semibold shadow-xs"
                          : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductMdTab("preview")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors ${
                        productMdTab === "preview"
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-semibold shadow-xs"
                          : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      Preview
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pb-1">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-mono font-medium hover:bg-emerald-500/20 cursor-pointer transition-colors shadow-2xs">
                    <span>📄 Upload .md File</span>
                    <input
                      type="file"
                      accept=".md,.markdown,text/markdown,text/plain"
                      onChange={handleProductMdFileUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText("![Architecture Diagram](https://lh3.googleusercontent.com/d/PASTE_DRIVE_ID_HERE)");
                      alert("Copied Drive Image Template to clipboard!\nPaste it anywhere in your Markdown and replace PASTE_DRIVE_ID_HERE with your Google Drive File ID.");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline"
                  >
                    <span>📋 Copy Drive Image Syntax</span>
                  </button>
                </div>

                {productMdTab === "edit" ? (
                  <textarea
                    rows={8}
                    value={editingProduct.content || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, content: e.target.value })}
                    placeholder={"Write or paste your markdown spec here, or click 'Upload .md File' above!\n\n## System Architecture\nDescribe the system boundaries and flow...\n\n![Architecture Diagram](https://lh3.googleusercontent.com/d/YOUR_DRIVE_ID)\n\n```java\n// Vert.x Event Stream Worker\n```"}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 max-h-80 overflow-y-auto">
                    {editingProduct.content ? (
                      <MarkdownViewer content={editingProduct.content} />
                    ) : (
                      <div className="text-center py-8 text-xs font-mono text-zinc-400">
                        No Markdown content written yet. Switch to Editor tab or click &quot;Upload .md File&quot;!
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={productUploading}
                  className="px-5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {productUploading ? "Uploading & Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BLOG MODAL */}
      {blogModalOpen && editingBlog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4 my-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                {editingBlog.id ? "Edit Systems Article" : "New Systems Article"}
              </h2>
              <button
                onClick={() => setBlogModalOpen(false)}
                className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">ARTICLE TITLE</label>
                <input
                  type="text"
                  required
                  value={editingBlog.title || ""}
                  onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="e.g. Deconstructing Distributed Bottlenecks"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">CATEGORY</label>
                  <input
                    type="text"
                    value={editingBlog.category || ""}
                    onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="Distributed Systems"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">READ TIME</label>
                  <input
                    type="text"
                    value={editingBlog.readTime || ""}
                    onChange={(e) => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="7 min read"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 mb-1">PUBLISH DATE</label>
                  <input
                    type="text"
                    value={editingBlog.date || ""}
                    onChange={(e) => setEditingBlog({ ...editingBlog, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                    placeholder="November 2026"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">EXCERPT (PREVIEW)</label>
                <textarea
                  rows={2}
                  required
                  value={editingBlog.excerpt || ""}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs resize-none"
                  placeholder="Summary for list view..."
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">FULL ARTICLE CONTENT (MARKDOWN / TEXT)</label>
                <textarea
                  rows={7}
                  value={editingBlog.content || ""}
                  onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono resize-none leading-relaxed"
                  placeholder="Write full article body here..."
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1">
                  TAGS (COMMA SEPARATED)
                </label>
                <input
                  type="text"
                  value={editingBlog.tags?.join(", ") || ""}
                  onChange={(e) => setEditingBlog({
                    ...editingBlog,
                    tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                  })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="Kafka, Java, Distributed Systems"
                />
              </div>

              {/* IMAGE URL OR UPLOAD */}
              <div className="space-y-2">
                <label className="block text-[11px] font-mono text-zinc-500">
                  COVER / DIAGRAM IMAGE (URL, GOOGLE DRIVE LINK, OR UPLOAD)
                </label>
                <input
                  type="text"
                  value={editingBlog.imageUrl || ""}
                  onChange={(e) => {
                    setBlogImgError(false);
                    setEditingBlog({ ...editingBlog, imageUrl: normalizeImageUrl(e.target.value) });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                  placeholder="Paste Google Drive share link, https://..., or /images/..."
                />
                <p className="text-[10px] font-mono text-zinc-400">
                  Google Drive links auto-convert! Make sure file access is set to &quot;Anyone with the link&quot; in Google Drive.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBlogImageUpload}
                    className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-200 dark:file:bg-zinc-800 file:text-zinc-900 dark:file:text-white"
                  />
                  {editingBlog.imageUrl && (
                    <a
                      href={normalizeImageUrl(editingBlog.imageUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 underline font-mono"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open Image</span>
                    </a>
                  )}
                </div>
                {editingBlog.imageUrl && (
                  <div className="mt-2 relative w-full h-36 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={normalizeImageUrl(editingBlog.imageUrl)}
                      alt="Blog Cover Preview"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        handleImageFallback(e);
                        setBlogImgError(true);
                      }}
                      onLoad={() => setBlogImgError(false)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {blogImgError && (
                  <div className="mt-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-mono space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5">
                      <span> Image could not be loaded</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Google blocks external website loading if the file permission is <strong>&quot;Restricted&quot;</strong>.
                    </p>
                    <div className="text-[11px] bg-black/10 dark:bg-black/30 p-2 rounded-lg space-y-1">
                      <div><strong>How to fix in Google Drive:</strong></div>
                      <div>1. Open Google Drive ➔ Right-click image ➔ <strong>Share</strong></div>
                      <div>2. Under &quot;General access&quot;, change <strong>Restricted</strong> to <strong>&quot;Anyone with the link&quot;</strong></div>
                      <div>3. Keep Role as <strong>Viewer</strong> and click <strong>Done</strong></div>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      <em>Tip: You can also click <strong>&quot;Choose File&quot;</strong> above to upload directly to Firebase Storage with zero permission issues!</em>
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBlogModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={blogUploading}
                  className="px-5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {blogUploading ? "Uploading & Saving..." : "Save Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
