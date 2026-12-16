"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "../../../lib/firebase";
import {
  getBlogById,
  saveBlog,
  uploadImage,
} from "../../../lib/firestoreService";
import { BlogPost } from "../../../lib/types";
import { normalizeImageUrl, handleImageFallback } from "../../../lib/imageUtils";
import MarkdownViewer from "../../../components/MarkdownViewer";
import { ArrowLeft, ExternalLink } from "lucide-react";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function BlogEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const isNew = !editId;

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loadingPost, setLoadingPost] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [mdTab, setMdTab] = useState<"edit" | "preview">("edit");

  const [form, setForm] = useState<Partial<BlogPost>>({
    id: "",
    title: "",
    excerpt: "",
    content: "",
    category: "Engineering",
    readTime: "5 min read",
    date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    tags: [],
    published: true,
  });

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
      setLoadingPost(true);
      try {
        if (editId) {
          const existing = await getBlogById(editId);
          if (active && existing) {
            setForm(existing);
            setSlugTouched(true);
          }
        }
      } finally {
        if (active) setLoadingPost(false);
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
      const url = await uploadImage(file, "blogs");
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
        setForm((prev) => ({ ...prev, content: text }));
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
      const cleanId =
        slugify(form.id || "") || slugify(form.title) || `blog-${Date.now()}`;

      const payload: Partial<BlogPost> = {
        ...form,
        id: cleanId,
        imageUrl: normalizeImageUrl(form.imageUrl),
      };

      await saveBlog(payload, cleanId);
      router.push("/admin?tab=blogs");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save note");
    } finally {
      setSaving(false);
    }
  };

  if (!authChecked || !user || loadingPost) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
        Loading editor...
      </div>
    );
  }

  const resolvedSlug = form.id || slugify(form.title || "");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/90 dark:bg-[#08090d]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin?tab=blogs"
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors shrink-0"
              title="Back to Admin"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                {isNew ? "New Engineering Note" : `Edit: ${form.title || editId}`}
              </h1>
              <div className="text-[11px] font-mono text-zinc-500 truncate">
                /blog/{resolvedSlug || "slug"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin?tab=blogs"
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              form="blog-editor-form"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Note"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <form id="blog-editor-form" onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Section 1: Metadata */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Article Details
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
                  placeholder="Article title"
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
                  placeholder="scaling-event-streams"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  CATEGORY
                </label>
                <input
                  type="text"
                  value={form.category || ""}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="Distributed Systems"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  READ TIME
                </label>
                <input
                  type="text"
                  value={form.readTime || ""}
                  onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="6 min read"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                  DATE
                </label>
                <input
                  type="text"
                  value={form.date || ""}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                  placeholder="December 2026"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                EXCERPT *
              </label>
              <textarea
                rows={2}
                required
                value={form.excerpt || ""}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm resize-none"
                placeholder="Brief summary of the article..."
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-500 mb-1.5">
                TAGS (COMMA SEPARATED)
              </label>
              <input
                type="text"
                value={form.tags?.join(", ") || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tags: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
                placeholder="Kafka, PostgreSQL, Backend"
              />
            </div>

            {/* Cover Image */}
            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <label className="block text-[11px] font-mono text-zinc-500">
                COVER IMAGE (GOOGLE DRIVE LINK, URL, OR UPLOAD)
              </label>
              <input
                type="text"
                value={form.imageUrl || ""}
                onChange={(e) => {
                  setImgError(false);
                  setForm({ ...form, imageUrl: normalizeImageUrl(e.target.value) });
                }}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono"
                placeholder="Paste Google Drive link or https://..."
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
              {form.imageUrl && !imgError && (
                <div className="relative w-full max-w-md h-40 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={normalizeImageUrl(form.imageUrl)}
                    alt="Cover preview"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      handleImageFallback(e);
                      setImgError(true);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Section 2: Full-Width Markdown Body */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-mono hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                <span>Upload .md File</span>
                <input
                  type="file"
                  accept=".md,.markdown,text/markdown,text/plain"
                  onChange={handleMdFileUpload}
                  className="hidden"
                />
              </label>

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

            {mdTab === "edit" ? (
              <textarea
                rows={16}
                value={form.content || ""}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full px-3.5 py-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                placeholder="Write or upload Markdown content..."
              />
            ) : (
              <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 min-h-[320px]">
                {form.content ? (
                  <MarkdownViewer content={form.content} />
                ) : (
                  <div className="text-center py-12 text-xs font-mono text-zinc-400">
                    No content yet.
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

export default function BlogEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-[#08090d] text-zinc-500 flex items-center justify-center font-mono text-xs">
          Loading editor...
        </div>
      }
    >
      <BlogEditorContent />
    </Suspense>
  );
}
