import type { Metadata } from "next";
import { defaultBlogs } from "../../lib/defaultData";
import { getAllBlogsForBuild, getBlogBySlugForBuild } from "../../lib/blogs-build";
import { normalizeImageUrl } from "../../lib/imageUtils";
import BlogDetailClient from "./BlogDetailClient";

export async function generateStaticParams() {
  try {
    const blogs = await getAllBlogsForBuild();
    const uniqueSlugs = Array.from(new Set(blogs.map((b) => b.id)));
    return uniqueSlugs.map((slug) => ({ slug }));
  } catch {
    return defaultBlogs.map((b) => ({ slug: b.id }));
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlugForBuild(slug);

  if (!post) {
    return {
      title: "Article Not Found",
      description: "The requested engineering article could not be located.",
    };
  }

  const canonicalUrl = `https://sandaruwanbandara.dev/blog/${slug}`;
  const ogImage = post.imageUrl
    ? normalizeImageUrl(post.imageUrl, 1200)
    : "https://sandaruwanbandara.dev/images/og-cover.png";

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${post.title} — Sandaruwan Bandara`,
      description: post.excerpt,
      url: canonicalUrl,
      siteName: "Sandaruwan Bandara",
      type: "article",
      authors: ["Sandaruwan Bandara"],
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlugForBuild(slug);

  const ogImage = post?.imageUrl
    ? normalizeImageUrl(post.imageUrl, 1200)
    : "https://sandaruwanbandara.dev/images/og-cover.png";

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            image: ogImage,
            url: `https://sandaruwanbandara.dev/blog/${slug}`,
            datePublished: post.createdAt
              ? new Date(post.createdAt).toISOString()
              : undefined,
            keywords: post.tags?.join(", "),
            author: {
              "@type": "Person",
              name: "Sandaruwan Bandara",
              url: "https://sandaruwanbandara.dev",
            },
            publisher: {
              "@type": "Person",
              name: "Sandaruwan Bandara",
              url: "https://sandaruwanbandara.dev",
            },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://sandaruwanbandara.dev",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Writing",
                item: "https://sandaruwanbandara.dev/blog",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: post.title,
                item: `https://sandaruwanbandara.dev/blog/${slug}`,
              },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <BlogDetailClient slug={slug} />
    </>
  );
}
