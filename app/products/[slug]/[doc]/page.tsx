import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { defaultProducts } from "../../../lib/defaultData";
import {
  getAllProductsForBuild,
  getProductBySlugForBuild,
} from "../../../lib/products-build";
import {
  PRODUCT_DOC_META,
  VALID_PRODUCT_DOCS,
  isValidProductDocType,
} from "../../../lib/productDocs";
import ProductDocClient from "./ProductDocClient";

export async function generateStaticParams() {
  let slugs: string[];
  try {
    const products = await getAllProductsForBuild();
    slugs = Array.from(new Set(products.map((p) => p.id)));
  } catch {
    slugs = defaultProducts.map((p) => p.id);
  }

  return slugs.flatMap((slug) =>
    VALID_PRODUCT_DOCS.map((doc) => ({ slug, doc }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; doc: string }>;
}): Promise<Metadata> {
  const { slug, doc } = await params;
  if (!isValidProductDocType(doc)) {
    return { title: "Document Not Found — Sandaruwan Bandara" };
  }

  const product = await getProductBySlugForBuild(slug);
  const meta = PRODUCT_DOC_META[doc];
  const productName = product?.title || slug;
  const canonicalUrl = `https://sandaruwanbandara.dev/products/${slug}/${doc}`;

  return {
    title: `${meta.title} — ${productName}`,
    description: `${meta.title} for ${productName}. ${meta.subtitle}`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${meta.title} — ${productName}`,
      description: `${meta.title} for ${productName}.`,
      url: canonicalUrl,
      type: "article",
    },
  };
}

export default async function ProductDocPage({
  params,
}: {
  params: Promise<{ slug: string; doc: string }>;
}) {
  const { slug, doc } = await params;
  if (!isValidProductDocType(doc)) {
    notFound();
  }

  const initialProduct = await getProductBySlugForBuild(slug);
  return (
    <ProductDocClient
      slug={slug}
      docType={doc}
      initialProduct={initialProduct}
    />
  );
}
