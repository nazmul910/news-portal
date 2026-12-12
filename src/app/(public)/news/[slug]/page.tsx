import ArticleDetail from "@/components/article/ArticleDetail";
import { loadArticle as load } from "@/server/read-article";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const a = await load(decodeURIComponent((await params).slug));
  return {
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.summary,
    robots: { index: !a.noindex, follow: true },
    alternates: { canonical: a.canonical || "/news/" + a.slug },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.summary,
      images: a.image ? [a.image] : [],
    },
  };
}
export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ArticleDetail params={params} />;
}
