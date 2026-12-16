import { 
  collection, 
  getDocs, 
  getDoc,
  doc, 
  setDoc, 
  addDoc,
  updateDoc,
  deleteDoc, 
  onSnapshot,
  serverTimestamp,
  increment,
  Timestamp,
  Unsubscribe
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { Product, BlogPost, ContactMessage, DailyAnalytics, PageStat } from "./types";
import { defaultProducts, defaultBlogs } from "./defaultData";

const PRODUCTS_COLLECTION = "products";
const BLOGS_COLLECTION = "blogs";
const MESSAGES_COLLECTION = "messages";
const ANALYTICS_COLLECTION = "analytics";
const PAGE_STATS_COLLECTION = "page_stats";

function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => {
    const orderA = typeof a.order === "number" ? a.order : 9999;
    const orderB = typeof b.order === "number" ? b.order : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

function sortBlogs(list: BlogPost[]): BlogPost[] {
  return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// ---------------------- PRODUCTS ----------------------

export async function getProducts(): Promise<Product[]> {
  if (!db) return defaultProducts;
  try {
    const snapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    if (snapshot.empty) {
      return defaultProducts;
    }
    const products: Product[] = [];
    snapshot.forEach((d) => {
      products.push({ id: d.id, ...d.data() } as Product);
    });
    return sortProducts(products);
  } catch (error) {
    console.warn("Failed to fetch products from Firestore, using fallback defaults:", error);
    return defaultProducts;
  }
}

export function subscribeToProducts(
  onData: (products: Product[], isLive: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData(defaultProducts, false);
    return () => {};
  }

  return onSnapshot(
    collection(db, PRODUCTS_COLLECTION),
    (snapshot) => {
      if (snapshot.empty) {
        onData(defaultProducts, false);
        return;
      }
      const products: Product[] = [];
      snapshot.forEach((d) => {
        products.push({ id: d.id, ...d.data() } as Product);
      });
      onData(sortProducts(products), true);
    },
    (error) => {
      console.warn("Firestore products subscription error:", error);
      onData(defaultProducts, false);
      if (onError) onError(error);
    }
  );
}

export async function saveProduct(product: Partial<Product>, customId?: string): Promise<string> {
  if (!db) throw new Error("Firebase Firestore is not configured yet. Check environment variables.");
  const id = customId || product.id || `prod_${Date.now()}`;
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  const data = {
    ...product,
    id,
    updatedAt: Date.now(),
    createdAt: product.createdAt || Date.now(),
  };
  await setDoc(docRef, data, { merge: true });
  return id;
}

export async function deleteProduct(id: string): Promise<void> {
  if (!db) throw new Error("Firebase Firestore is not configured yet.");
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await deleteDoc(docRef);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!db) {
    return defaultProducts.find((p) => p.id === id) || null;
  }
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Product;
    }
    return defaultProducts.find((p) => p.id === id) || null;
  } catch (error) {
    console.warn("Failed to fetch product by id, using fallback:", error);
    return defaultProducts.find((p) => p.id === id) || null;
  }
}

// ---------------------- BLOGS ----------------------

export async function getBlogs(): Promise<BlogPost[]> {
  if (!db) return defaultBlogs;
  try {
    const snapshot = await getDocs(collection(db, BLOGS_COLLECTION));
    if (snapshot.empty) {
      return defaultBlogs;
    }
    const blogs: BlogPost[] = [];
    snapshot.forEach((d) => {
      blogs.push({ id: d.id, ...d.data() } as BlogPost);
    });
    return sortBlogs(blogs);
  } catch (error) {
    console.warn("Failed to fetch blogs from Firestore, using fallback defaults:", error);
    return defaultBlogs;
  }
}

export function subscribeToBlogs(
  onData: (blogs: BlogPost[], isLive: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData(defaultBlogs, false);
    return () => {};
  }

  return onSnapshot(
    collection(db, BLOGS_COLLECTION),
    (snapshot) => {
      if (snapshot.empty) {
        onData(defaultBlogs, false);
        return;
      }
      const blogs: BlogPost[] = [];
      snapshot.forEach((d) => {
        blogs.push({ id: d.id, ...d.data() } as BlogPost);
      });
      onData(sortBlogs(blogs), true);
    },
    (error) => {
      console.warn("Firestore blogs subscription error:", error);
      onData(defaultBlogs, false);
      if (onError) onError(error);
    }
  );
}

export async function saveBlog(blog: Partial<BlogPost>, customId?: string): Promise<string> {
  if (!db) throw new Error("Firebase Firestore is not configured yet.");
  const id = customId || blog.id || `blog_${Date.now()}`;
  const docRef = doc(db, BLOGS_COLLECTION, id);
  const data = {
    ...blog,
    id,
    updatedAt: Date.now(),
    createdAt: blog.createdAt || Date.now(),
  };
  await setDoc(docRef, data, { merge: true });
  return id;
}

export async function deleteBlog(id: string): Promise<void> {
  if (!db) throw new Error("Firebase Firestore is not configured yet.");
  const docRef = doc(db, BLOGS_COLLECTION, id);
  await deleteDoc(docRef);
}

export async function getBlogById(id: string): Promise<BlogPost | null> {
  if (!db) {
    return defaultBlogs.find((b) => b.id === id) || null;
  }
  try {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as BlogPost;
    }
    return defaultBlogs.find((b) => b.id === id) || null;
  } catch (error) {
    console.warn("Failed to fetch blog by id, using fallback:", error);
    return defaultBlogs.find((b) => b.id === id) || null;
  }
}

// ---------------------- STORAGE (IMAGES) ----------------------

export async function uploadImage(file: File, folder: "products" | "blogs"): Promise<string> {
  if (!storage) throw new Error("Firebase Storage is not configured yet.");
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const fileName = `${folder}/${Date.now()}_${sanitizedName}`;
  const storageRef = ref(storage, fileName);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return downloadUrl;
}

// ---------------------- MESSAGES ----------------------

function normalizeTimestamp(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === "number") return val;
  if (val && typeof val === "object" && "seconds" in val) {
    const secs = (val as { seconds: number }).seconds;
    return secs * 1000;
  }
  return Date.now();
}

export async function createContactMessage(payload: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<string> {
  if (!db) throw new Error("Firebase Firestore is not configured.");
  const docRef = await addDoc(collection(db, MESSAGES_COLLECTION), {
    name: payload.name.trim(),
    email: payload.email.trim(),
    topic: payload.topic.trim(),
    message: payload.message.trim(),
    read: false,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getMessages(): Promise<ContactMessage[]> {
  if (!db) return [];
  const snapshot = await getDocs(collection(db, MESSAGES_COLLECTION));
  const list: ContactMessage[] = [];
  snapshot.forEach((d) => {
    const data = d.data();
    list.push({
      id: d.id,
      name: String(data.name || ""),
      email: String(data.email || ""),
      topic: String(data.topic || ""),
      message: String(data.message || ""),
      read: Boolean(data.read),
      createdAt: normalizeTimestamp(data.createdAt),
    });
  });
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function markMessageRead(id: string, read: boolean): Promise<void> {
  if (!db) throw new Error("Firebase Firestore is not configured.");
  const docRef = doc(db, MESSAGES_COLLECTION, id);
  await updateDoc(docRef, { read });
}

export async function deleteMessage(id: string): Promise<void> {
  if (!db) throw new Error("Firebase Firestore is not configured.");
  const docRef = doc(db, MESSAGES_COLLECTION, id);
  await deleteDoc(docRef);
}

// ---------------------- ANALYTICS ----------------------

function sanitizePathToDocId(path: string): string {
  const cleaned = path.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (cleaned === "/") return "home";
  return cleaned
    .replace(/^\//, "")
    .replace(/[^a-zA-Z0-9_-]/g, "__")
    .slice(0, 120);
}

export async function recordPageView(path: string, isUniqueToday: boolean): Promise<void> {
  if (!db) return;
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const cleanPath = (path.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/").slice(0, 200);
  const pageDocId = sanitizePathToDocId(cleanPath);

  const dailyRef = doc(db, ANALYTICS_COLLECTION, dateKey);
  const pageRef = doc(db, PAGE_STATS_COLLECTION, pageDocId);

  try {
    await Promise.all([
      setDoc(
        dailyRef,
        {
          date: dateKey,
          views: increment(1),
          uniqueVisitors: increment(isUniqueToday ? 1 : 0),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
      setDoc(
        pageRef,
        {
          path: cleanPath,
          views: increment(1),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
    ]);
  } catch {
    // Silently fail so analytics never interrupts user experience
  }
}

export async function getAnalyticsSummary(): Promise<{
  daily: DailyAnalytics[];
  pages: PageStat[];
}> {
  if (!db) return { daily: [], pages: [] };

  const [dailySnap, pagesSnap] = await Promise.all([
    getDocs(collection(db, ANALYTICS_COLLECTION)),
    getDocs(collection(db, PAGE_STATS_COLLECTION)),
  ]);

  const daily: DailyAnalytics[] = [];
  dailySnap.forEach((d) => {
    const data = d.data();
    daily.push({
      date: String(data.date || d.id),
      views: Number(data.views || 0),
      uniqueVisitors: Number(data.uniqueVisitors || 0),
    });
  });

  const pages: PageStat[] = [];
  pagesSnap.forEach((d) => {
    const data = d.data();
    pages.push({
      id: d.id,
      path: String(data.path || "/"),
      views: Number(data.views || 0),
      updatedAt: normalizeTimestamp(data.updatedAt),
    });
  });

  daily.sort((a, b) => a.date.localeCompare(b.date));
  pages.sort((a, b) => b.views - a.views);

  return { daily, pages };
}

// ---------------------- SEEDING ----------------------

export async function seedInitialData(): Promise<{ productsCount: number; blogsCount: number }> {
  if (!db) throw new Error("Firebase Firestore is not configured yet.");
  
  for (const p of defaultProducts) {
    await saveProduct(p, p.id);
  }
  for (const b of defaultBlogs) {
    await saveBlog(b, b.id);
  }
  return { productsCount: defaultProducts.length, blogsCount: defaultBlogs.length };
}
