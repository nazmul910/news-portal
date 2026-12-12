import { PublicationTimeProvider } from "@/components/common/PublicationTime";
import { allowed, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import Sidebar from "@/components/dashboard/layout/Sidebar";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "নিউজরুম",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const u = await requireUser("dashboard"),
    cats = await db.category.findMany({
      select: { id: true, name: true, parentId: true, slug: true },
      orderBy: { position: "asc" },
    });
  const review = allowed(u, "article.manage")
    ? await db.article.findMany({
        where: { status: "IN_REVIEW" },
        orderBy: { updatedAt: "desc" },
        take: 6,
        select: { id: true, title: true },
      })
    : [];
  return (
    <PublicationTimeProvider now={new Date().getTime()}>
      <Sidebar
        review={review}
        rows={cats}
        perms={u.role.permissions}
        name={u.name}
        portrait={u.portrait}
      >
        {children}
      </Sidebar>
    </PublicationTimeProvider>
  );
}
