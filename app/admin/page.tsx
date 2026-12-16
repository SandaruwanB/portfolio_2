"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "../lib/firebase";
import {
  getProducts,
  deleteProduct,
  getBlogs,
  deleteBlog,
  getMessages,
  markMessageRead,
  deleteMessage,
  getAnalyticsSummary,
  seedInitialData,
} from "../lib/firestoreService";
import {
  Product,
  BlogPost,
  ContactMessage,
  DailyAnalytics,
  PageStat,
} from "../lib/types";
import {
  Layers,
  BookOpen,
  Mail,
  Activity,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

type AdminTab = "analytics" | "products" | "blogs" | "messages";

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab") as AdminTab | null;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>(
    initialTabParam && ["analytics", "products", "blogs", "messages"].includes(initialTabParam)
      ? initialTabParam
      : "analytics"
  );

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [dailyAnalytics, setDailyAnalytics] = useState<DailyAnalytics[]>([]);
  const [pageStats, setPageStats] = useState<PageStat[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [copiedEnv, setCopiedEnv] = useState(false);

  const flashMessage = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(""), 3500);
  };

  useEffect(() => {
    if (
      initialTabParam &&
      ["analytics", "products", "blogs", "messages"].includes(initialTabParam)
    ) {
      setActiveTab(initialTabParam);
    }
  }, [initialTabParam]);

  // Listen to Auth State
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    let resolved = false;
    const fallbackTimer = setTimeout(() => {
      if (!resolved) setLoading(false);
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
      const [prods, blgs, msgs, analytics] = await Promise.all([
        getProducts(),
        getBlogs(),
        getMessages().catch(() => [] as ContactMessage[]),
        getAnalyticsSummary().catch(() => ({
          daily: [] as DailyAnalytics[],
          pages: [] as PageStat[],
        })),
      ]);
      setProducts(prods);
      setBlogs(blgs);
      setMessages(msgs);
      setDailyAnalytics(analytics.daily);
      setPageStats(analytics.pages);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  // Analytics derived stats
  const analyticsStats = useMemo(() => {
    const totalViews = dailyAnalytics.reduce((sum, d) => sum + d.views, 0);
    const totalUnique = dailyAnalytics.reduce((sum, d) => sum + d.uniqueVisitors, 0);

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    const todayEntry = dailyAnalytics.find((d) => d.date === todayKey);

    const dailyMap = new Map(dailyAnalytics.map((d) => [d.date, d]));
    const last14Days: DailyAnalytics[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      last14Days.push(dailyMap.get(key) || { date: key, views: 0, uniqueVisitors: 0 });
    }
    const maxDayViews = Math.max(1, ...last14Days.map((d) => d.views));
    const maxPageViews = Math.max(1, ...pageStats.map((p) => p.views));

    return {
      totalViews,
      totalUnique,
      todayViews: todayEntry?.views || 0,
      todayUnique: todayEntry?.uniqueVisitors || 0,
      last14Days,
      maxDayViews,
      maxPageViews,
    };
  }, [dailyAnalytics, pageStats]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!auth) {
      setAuthError("Firebase Auth instance not initialized.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
  };

  const handleSeedData = async () => {
    if (!confirm("Seed Firestore with the initial default Products and Blog posts?")) return;
    setIsDataLoading(true);
    try {
      const result = await seedInitialData();
      flashMessage(`Seeded ${result.productsCount} products and ${result.blogsCount} blogs.`);
      await loadData();
    } catch (err: unknown) {
      flashMessage(`Error: ${err instanceof Error ? err.message : "Failed to seed data"}`);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!confirm(`Delete product "${title}"?`)) return;
    try {
      await deleteProduct(id);
      flashMessage(`Deleted "${title}".`);
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error deleting product");
    }
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (!confirm(`Delete blog post "${title}"?`)) return;
    try {
      await deleteBlog(id);
      flashMessage(`Deleted "${title}".`);
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error deleting blog post");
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
      flashMessage("Message deleted.");
    } catch (err) {
      console.error("Error deleting message:", err);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
        Loading admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to portfolio</span>
            </Link>
            <div className="w-10 h-10 mx-auto rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Admin Sign In</h1>
            <p className="text-xs text-zinc-500">
              Manage systems, writing, messages, and traffic analytics.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-400 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Firebase config missing</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Add your Firebase Web credentials to <code>.env.local</code>.
              </p>
              <button
                type="button"
                onClick={copyEnvTemplate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[11px] font-mono transition-colors"
              >
                {copiedEnv ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedEnv ? "Copied" : "Copy .env.local template"}</span>
              </button>
            </div>
          )}

          <form
            onSubmit={handleLogin}
            className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4"
          >
            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sandaruwanbandara.dev"
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                Password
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
              className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 font-semibold text-xs transition-colors"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/90 dark:bg-[#08090d]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors shrink-0"
              title="Back to portfolio"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            </Link>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-zinc-900 dark:text-white tracking-tight truncate">
                Admin Dashboard
              </div>
              <div className="text-[11px] font-mono text-zinc-500 truncate">
                {user.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSeedData}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs text-zinc-600 dark:text-zinc-400 transition-colors"
            >
              Seed defaults
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e13] hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-6">
        {actionMessage && (
          <div className="p-3 rounded-lg bg-white dark:bg-[#0d0e13] border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Tabs + Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: "analytics", label: "Analytics", icon: Activity },
                { id: "products", label: `Systems (${products.length})`, icon: Layers },
                { id: "blogs", label: `Writing (${blogs.length})`, icon: BookOpen },
                {
                  id: "messages",
                  label:
                    unreadCount > 0
                      ? `Messages (${unreadCount} new)`
                      : `Messages (${messages.length})`,
                  icon: Mail,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeTab === "products" ? (
              <Link
                href="/admin/products/editor"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New System</span>
              </Link>
            ) : activeTab === "blogs" ? (
              <Link
                href="/admin/blogs/editor"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Note</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e13] hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                <span>{isDataLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90">
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Total Page Views
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 dark:text-white mt-1.5">
                  {analyticsStats.totalViews.toLocaleString()}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90">
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Daily Unique Visitors
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 dark:text-white mt-1.5">
                  {analyticsStats.totalUnique.toLocaleString()}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90">
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Today
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 dark:text-white mt-1.5">
                  {analyticsStats.todayViews.toLocaleString()}
                </div>
                <div className="text-[11px] font-mono text-zinc-400 mt-1">
                  {analyticsStats.todayUnique} unique
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("messages")}
                className="p-5 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors text-left"
              >
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Unread Messages
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 dark:text-white mt-1.5">
                  {unreadCount}
                </div>
                <div className="text-[11px] font-mono text-zinc-400 mt-1">
                  {messages.length} total
                </div>
              </button>
            </div>

            {/* 14-Day Traffic Chart */}
            <div className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Last 14 Days Traffic
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Daily page views recorded across public routes (excluding /admin).
                  </p>
                </div>
                <span className="text-[11px] font-mono text-zinc-400">
                  Peak: {analyticsStats.maxDayViews} views
                </span>
              </div>

              <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-4">
                {analyticsStats.last14Days.map((day) => {
                  const pct =
                    day.views > 0
                      ? Math.max(8, Math.round((day.views / analyticsStats.maxDayViews) * 100))
                      : 3;
                  const shortDate = day.date.slice(5);
                  return (
                    <div
                      key={day.date}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                      title={`${day.date}: ${day.views} views, ${day.uniqueVisitors} unique`}
                    >
                      <div className="text-[10px] font-mono text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {day.views}
                      </div>
                      <div className="w-full flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            day.views > 0
                              ? "bg-zinc-900 dark:bg-zinc-200 group-hover:bg-zinc-700 dark:group-hover:bg-white"
                              : "bg-zinc-200/70 dark:bg-zinc-800/70"
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-zinc-400 hidden sm:inline">
                        {shortDate}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Pages */}
            <div className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Top Visited Pages
                </h2>
                <span className="text-[11px] font-mono text-zinc-400">
                  {pageStats.length} tracked routes
                </span>
              </div>

              {pageStats.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">
                  No page views recorded yet. Once Firestore rules are deployed and visitors browse your site, traffic will appear here automatically.
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {pageStats.slice(0, 15).map((page) => {
                    const widthPct = Math.max(
                      4,
                      Math.round((page.views / analyticsStats.maxPageViews) * 100)
                    );
                    return (
                      <div
                        key={page.id}
                        className="py-3 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <Link
                            href={page.path}
                            target="_blank"
                            className="font-mono text-zinc-800 dark:text-zinc-200 hover:underline truncate block"
                          >
                            {page.path}
                          </Link>
                          <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-zinc-900 dark:bg-zinc-300"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white shrink-0">
                          {page.views.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === "products" && (
          <div className="space-y-4">
            {isDataLoading && products.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">
                Loading systems...
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 text-xs text-zinc-500">
                No systems yet. Click &quot;New System&quot; or &quot;Seed defaults&quot;.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 overflow-hidden">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/30 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-500">
                        <span>{product.platform || "Backend & Systems"}</span>
                        {product.status && (
                          <>
                            <span>·</span>
                            <span>{product.status}</span>
                          </>
                        )}
                        <span>·</span>
                        <span className="text-zinc-400">/products/{product.id}</span>
                      </div>

                      <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white truncate">
                        {product.title}
                      </h3>

                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        {product.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {product.content?.trim() && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                            Details .md
                          </span>
                        )}
                        {product.userGuide?.trim() && (
                          <Link
                            href={`/products/${product.id}/guide`}
                            target="_blank"
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400"
                          >
                            Guide ↗
                          </Link>
                        )}
                        {product.privacyPolicy?.trim() && (
                          <Link
                            href={`/products/${product.id}/privacy`}
                            target="_blank"
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400"
                          >
                            Privacy ↗
                          </Link>
                        )}
                        {product.termsAndConditions?.trim() && (
                          <Link
                            href={`/products/${product.id}/terms`}
                            target="_blank"
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400"
                          >
                            Terms ↗
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        href={`/products/${product.id}`}
                        target="_blank"
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                        title="Open public page"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/products/editor?id=${encodeURIComponent(product.id)}`}
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                        title="Edit system"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id, product.title)}
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-900 hover:text-red-600 dark:hover:text-red-400 text-zinc-500 transition-colors"
                        title="Delete system"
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

        {/* TAB 3: BLOG POSTS */}
        {activeTab === "blogs" && (
          <div className="space-y-4">
            {isDataLoading && blogs.length === 0 ? (
              <div className="text-center py-12 text-xs font-mono text-zinc-500">
                Loading notes...
              </div>
            ) : blogs.length === 0 ? (
              <div className="text-center py-12 text-xs text-zinc-500">
                No writing yet. Click &quot;New Note&quot; to publish one.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 overflow-hidden">
                {blogs.map((post) => (
                  <div
                    key={post.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/30 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-500">
                        <span>{post.category}</span>
                        <span>·</span>
                        <span>{post.date}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white truncate">
                        {post.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        href={`/blog/${post.id}`}
                        target="_blank"
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                        title="Open article"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/blogs/editor?id=${encodeURIComponent(post.id)}`}
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                        title="Edit article"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlog(post.id, post.title)}
                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-900 hover:text-red-600 dark:hover:text-red-400 text-zinc-500 transition-colors"
                        title="Delete article"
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

        {/* TAB 4: MESSAGES */}
        {activeTab === "messages" && (
          <div className="space-y-3">
            {isDataLoading && messages.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-zinc-500">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="p-10 text-center rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#0d0e13] text-xs text-zinc-500">
                No contact messages yet.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-5 rounded-xl border transition-colors ${
                      msg.read
                        ? "bg-white/60 dark:bg-[#0d0e13]/60 border-zinc-200/80 dark:border-zinc-800/70"
                        : "bg-white dark:bg-[#0d0e13] border-zinc-300 dark:border-zinc-700"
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
                          <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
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
                          type="button"
                          onClick={() => handleToggleMessageRead(msg)}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
                        >
                          {msg.read ? "Mark unread" : "Mark read"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id, msg.name)}
                          className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-900 hover:text-red-600 dark:hover:text-red-400 text-zinc-500 transition-colors"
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
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
          Loading admin...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
