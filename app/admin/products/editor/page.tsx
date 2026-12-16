"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "../../../lib/firebase";
import {
  getProductById,
  getProducts,
  saveProduct,
  uploadImage,
} from "../../../lib/firestoreService";
import { Product, SYSTEM_PLATFORMS } from "../../../lib/types";
import { normalizeImageUrl, handleImageFallback } from "../../../lib/imageUtils";
import MarkdownViewer from "../../../components/MarkdownViewer";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  X,
} from "lucide-react";

type ProductDocField = "content" | "userGuide" | "privacyPolicy" | "termsAndConditions";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const DOC_TABS: {
  key: ProductDocField;
  label: string;
  routeSegment?: "guide" | "privacy" | "terms";
  placeholder: string;
}[] = [
  {
    key: "content",
    label: "Details",
    placeholder:
      "Write or upload Markdown (.md) for product details & architecture...\n\n## Overview\nDescribe the system...",
  },
  {
    key: "userGuide",
    label: "User Guide",
    routeSegment: "guide",
    placeholder:
      "Write or upload Markdown (.md) for User Guidelines...\n\n## Getting Started\n1. Install...",
  },
  {
    key: "privacyPolicy",
    label: "Privacy Policy",
    routeSegment: "privacy",
    placeholder:
      "Write or upload Markdown (.md) for Privacy Policy...\n\n## Data Collection\nDescribe what data is collected...",
  },
  {
    key: "termsAndConditions",
    label: "Terms & Conditions",
    routeSegment: "terms",
    placeholder:
      "Write or upload Markdown (.md) for Terms & Conditions...\n\n## Acceptance of Terms\nBy using this app...",
  },
];

function ProductEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const isNew = !editId;

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [mdTab, setMdTab] = useState<"edit" | "preview">("edit");
  const [docField, setDocField] = useState<ProductDocField>("content");
  const [toast, setToast] = useState("");

  const [form, setForm] = useState<Partial<Product>>({
    id: "",
    title: "",
    tag: "",
    category: "",
    platform: "Backend & Systems",
    pricingType: "Open Source",
    priceLabel: "",
    status: "Production",
    summary: "",
    features: [],
    metrics: [],
    stack: [],
    order: 1,
  });

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    if (!auth) {
      setAuthChecked(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecked(true);
      if (!currentUser) {
        router.replace("/admin");
      }
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoadingProduct(true);
      try {
        if (editId) {
          const existing = await getProductById(editId);
          if (active && existing) {
            setForm(existing);
            setSlugTouched(true);
          }
        } else {
          const existingList = await getProducts();
          if (active) {
            setForm((prev) => ({ ...prev, order: existingList.length + 1 }));
          }
        }
      } finally {
        if (active) setLoadingProduct(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, editId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadImage(file, "products");
      setForm((prev) => ({ ...prev, imageUrl: url }));
      setImgError(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setSaving(false);
    }
  };

  const handleMdFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === "string") {
        setForm((prev) => ({ ...prev, [docField]: text }));
        setMdTab("preview");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title?.trim()) return;
    setSaving(true);
    try {
      const cleanSlug =
        slugify(form.id || "") || slugify(form.title) || `prod-${Date.now()}`;

      const payload: Partial<Product> = {
        ...form,
        id: cleanSlug,
        imageUrl: normalizeImageUrl(form.imageUrl),
        features: (form.features || []).map((f) => f.trim()).filter(Boolean),
        metrics: (form.metrics || []).filter((m) => m.label.trim() && m.value.trim()),
        stack: (form.stack || []).map((s) => s.trim()).filter(Boolean),
      };

      await saveProduct(payload, cleanSlug);
      router.push("/admin?tab=products");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save system");
    } finally {
      setSaving(false);
    }
  };

  if (!authChecked || !user || loadingProduct) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
        Loading editor...
      </div>
    );
  }

  const activeDocTab = DOC_TABS.find((t) => t.key === docField) || DOC_TABS[0];
  const activeMdValue = form[docField] || "";
  const resolvedSlug = form.id || slugify(form.title || "");
  const publicDocUrl =
    activeDocTab.routeSegment && resolvedSlug
      ? `https://sandaruwanbandara.dev/products/${resolvedSlug}/${activeDocTab.routeSegment}`
      : null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/90 dark:bg-[#08090d]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin?tab=products"
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors shrink-0"
              title="Back to Admin"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                {isNew ? "New System" : `Edit: ${form.title || editId}`}
              </h1>
              <div className="text-[11px] font-mono text-zinc-500 truncate">
                /products/{resolvedSlug || "slug"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin?tab=products"
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              form="product-editor-form"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save System"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {toast && (
          <div className="mb-5 p-3 rounded-lg bg-white dark:bg-[#0d0e13] border border-zinc-300 dark:border-zinc-700 text-xs flex items-center gap-2">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <form id="product-editor-form" onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Section 1: Core Info */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              General Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={form.title || ""}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      ...(isNew && !slugTouched ? { id: slugify(nextTitle) } : {}),
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm"
                  placeholder="e.g. Pocket Chess Arena"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  URL SLUG {isNew ? "(AUTO)" : "(LOCKED)"}
                </label>
                <input
                  type="text"
                  disabled={!isNew}
                  value={form.id || ""}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm({ ...form, id: slugify(e.target.value) });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm font-mono disabled:opacity-60"
                  placeholder="pocket-chess-arena"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  PLATFORM
                </label>
                <select
                  value={form.platform || "Backend & Systems"}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                >
                  {SYSTEM_PLATFORMS.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  LICENSE
                </label>
                <select
                  value={form.pricingType || "Free"}
                  onChange={(e) => setForm({ ...form, pricingType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                >
                  <option value="Free">Free (Closed Source)</option>
                  <option value="Open Source">Open Source</option>
                  <option value="Paid">Paid / Commercial</option>
                  <option value="Enterprise">Enterprise / Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  STATUS / VERSION
                </label>
                <input
                  type="text"
                  value={form.status || ""}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="Production / v1.0"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  DISPLAY ORDER
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.order ?? 1}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  CATEGORY / DOMAIN
                </label>
                <input
                  type="text"
                  value={form.category || ""}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="e.g. Mobile Game / Backend"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  TAG
                </label>
                <input
                  type="text"
                  value={form.tag || ""}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="e.g. Android & iOS"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  PRICE / LICENSE LABEL
                </label>
                <input
                  type="text"
                  value={form.priceLabel || ""}
                  onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="MIT / Free / Custom"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  DEMO / STORE URL
                </label>
                <input
                  type="url"
                  value={form.demoUrl || ""}
                  onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  GITHUB / REPO URL
                </label>
                <input
                  type="url"
                  value={form.repoUrl || ""}
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                  placeholder="https://github.com/SandaruwanB/..."
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                SUMMARY *
              </label>
              <textarea
                rows={3}
                required
                value={form.summary || ""}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm resize-none"
                placeholder="Concise overview of what this system does and its impact..."
              />
            </div>
          </section>

          {/* Section 2: Tech Stack, Features, Metrics & Image */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Specifications &amp; Media
            </h2>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                TECH STACK (COMMA SEPARATED)
              </label>
              <input
                type="text"
                value={form.stack?.join(", ") || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stack: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                placeholder="Java, Kafka, Redis, PostgreSQL"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  KEY CAPABILITIES (ONE PER LINE)
                </label>
                <textarea
                  rows={4}
                  value={form.features?.join("\n") || ""}
                  onChange={(e) => setForm({ ...form, features: e.target.value.split("\n") })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono resize-none"
                  placeholder="Feature 1&#10;Feature 2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-mono text-zinc-500">
                    BENCHMARK METRICS
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        metrics: [...(form.metrics || []), { label: "", value: "" }],
                      })
                    }
                    className="text-[11px] font-mono text-zinc-700 dark:text-zinc-300 hover:underline"
                  >
                    + Add Metric
                  </button>
                </div>
                <div className="space-y-2">
                  {(form.metrics || []).map((metric, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={metric.label}
                        onChange={(e) => {
                          const updated = [...(form.metrics || [])];
                          updated[idx] = { ...updated[idx], label: e.target.value };
                          setForm({ ...form, metrics: updated });
                        }}
                        placeholder="Label"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                      />
                      <input
                        type="text"
                        value={metric.value}
                        onChange={(e) => {
                          const updated = [...(form.metrics || [])];
                          updated[idx] = { ...updated[idx], value: e.target.value };
                          setForm({ ...form, metrics: updated });
                        }}
                        placeholder="Value"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (form.metrics || []).filter((_, i) => i !== idx);
                          setForm({ ...form, metrics: updated });
                        }}
                        className="p-1.5 text-zinc-400 hover:text-red-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Banner Image */}
            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <label className="block text-[11px] font-mono text-zinc-500">
                PREVIEW IMAGE (GOOGLE DRIVE LINK, URL, OR UPLOAD)
              </label>
              <input
                type="text"
                value={form.imageUrl || ""}
                onChange={(e) => {
                  setImgError(false);
                  setForm({ ...form, imageUrl: normalizeImageUrl(e.target.value) });
                }}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                placeholder="Paste Google Drive link, https://..., or /images/..."
              />
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-zinc-200 dark:file:bg-zinc-800 file:text-zinc-900 dark:file:text-white"
                />
                {form.imageUrl && (
                  <a
                    href={normalizeImageUrl(form.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-mono underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open image</span>
                  </a>
                )}
              </div>
              {form.imageUrl && (
                <div className="relative w-full max-w-md h-40 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={normalizeImageUrl(form.imageUrl)}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      handleImageFallback(e);
                      setImgError(true);
                    }}
                    onLoad={() => setImgError(false)}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {imgError && (
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-[11px]">
                  Image could not load — make sure Google Drive access is set to &quot;Anyone with the link&quot;.
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Full-Width Markdown Documents */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Markdown Documents (.md)
              </h2>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMdTab("edit")}
                  className={`px-3 py-1 rounded-md text-[11px] font-mono ${
                    mdTab === "edit"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold"
                      : "text-zinc-500"
                  }`}
                >
                  Editor
                </button>
                <button
                  type="button"
                  onClick={() => setMdTab("preview")}
                  className={`px-3 py-1 rounded-md text-[11px] font-mono ${
                    mdTab === "preview"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold"
                      : "text-zinc-500"
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {DOC_TABS.map((tab) => {
                const active = docField === tab.key;
                const hasContent = Boolean(form[tab.key]?.trim());
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setDocField(tab.key);
                      setMdTab("edit");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100"
                        : "bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {hasContent && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? "bg-emerald-400 dark:bg-emerald-600" : "bg-emerald-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-mono hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                <span>Upload {activeDocTab.label} .md</span>
                <input
                  type="file"
                  accept=".md,.markdown,text/markdown,text/plain"
                  onChange={handleMdFileUpload}
                  className="hidden"
                />
              </label>

              {publicDocUrl && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(publicDocUrl);
                    flashToast(`Copied ${publicDocUrl}`);
                  }}
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy /products/{resolvedSlug}/{activeDocTab.routeSegment}</span>
                </button>
              )}
            </div>

            {mdTab === "edit" ? (
              <textarea
                rows={14}
                value={activeMdValue}
                onChange={(e) => setForm({ ...form, [docField]: e.target.value })}
                placeholder={activeDocTab.placeholder}
                className="w-full px-3.5 py-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 leading-relaxed"
              />
            ) : (
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 min-h-[300px]">
                {activeMdValue ? (
                  <MarkdownViewer content={activeMdValue} />
                ) : (
                  <div className="text-center py-12 text-xs font-mono text-zinc-400">
                    No {activeDocTab.label} Markdown yet.
                  </div>
                )}
              </div>
            )}
          </section>
        </form>
      </main>
    </div>
  );
}

export default function ProductEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
          Loading editor...
        </div>
      }
    >
      <ProductEditorContent />
    </Suspense>
  );
}
