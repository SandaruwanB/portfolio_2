import { BlogPost } from "./types";
import { defaultBlogs } from "./defaultData";
import { getBlogs as getFirestoreBlogs } from "./firestoreService";

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "developer-sandaruwan";
const FIRESTORE_BLOGS_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/blogs`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseFirestoreValue(val: any): any {
  if (!val || typeof val !== "object") return val;
  if ("stringValue" in val) return val.stringValue;
  if ("integerValue" in val) return parseInt(val.integerValue, 10);
  if ("doubleValue" in val) return parseFloat(val.doubleValue);
  if ("booleanValue" in val) return val.booleanValue;
  if ("nullValue" in val) return null;
  if ("arrayValue" in val) {
    return (val.arrayValue.values || []).map(parseFirestoreValue);
  }
  if ("mapValue" in val) {
    const res: Record<string, unknown> = {};
    const fields = val.mapValue.fields || {};
    for (const key of Object.keys(fields)) {
      res[key] = parseFirestoreValue(fields[key]);
    }
    return res;
  }
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseFirestoreBlogDoc(doc: any): BlogPost | null {
  if (!doc?.name || !doc?.fields) return null;
  const id = doc.name.split("/").pop() || "";
  const data: Record<string, unknown> = { id };
  for (const [key, value] of Object.entries(doc.fields)) {
    data[key] = parseFirestoreValue(value);
  }
  return data as unknown as BlogPost;
}

/**
 * Fetch all published blog posts at build-time (Firestore REST -> SDK -> defaultBlogs merge).
 */
export async function getAllBlogsForBuild(): Promise<BlogPost[]> {
  const liveMap = new Map<string, BlogPost>();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(FIRESTORE_BLOGS_URL, {
      signal: controller.signal,
      next: { revalidate: 0 },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.documents)) {
        for (const doc of data.documents) {
          const parsed = parseFirestoreBlogDoc(doc);
          if (parsed && parsed.id && parsed.published !== false) {
            liveMap.set(parsed.id, parsed);
          }
        }
      }
    }
  } catch {
    // Fall through to SDK
  }

  if (liveMap.size === 0) {
    try {
      const sdkBlogs = await getFirestoreBlogs();
      if (Array.isArray(sdkBlogs)) {
        for (const b of sdkBlogs) {
          if (b && b.id && b.published !== false) {
            liveMap.set(b.id, b);
          }
        }
      }
    } catch {
      // Offline fallback
    }
  }

  const combined = new Map<string, BlogPost>();
  for (const def of defaultBlogs) {
    combined.set(def.id, def);
  }
  for (const [id, liveBlog] of liveMap.entries()) {
    const existing = combined.get(id);
    combined.set(id, {
      ...(existing || {}),
      ...liveBlog,
    });
  }

  return Array.from(combined.values());
}

export async function getBlogBySlugForBuild(slug: string): Promise<BlogPost | null> {
  const all = await getAllBlogsForBuild();
  return all.find((b) => b.id === slug) || null;
}
