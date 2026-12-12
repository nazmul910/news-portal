import { requireUser } from "@/lib/auth";
import { modules, type Module } from "@/lib/modules";
import { fieldsFor } from "@/server/fields";
import TagMerge from "@/components/dashboard/tags/TagMerge";
import { db } from "@/lib/db";
import EditorDialog from "./EditorDialog";
import RecordForm from "./RecordForm";
import ArticleWorkspace from "@/components/dashboard/articles/ArticleWorkspace";
import MediaUpload from "@/components/dashboard/media/MediaUpload";
import { notFound } from "next/navigation";
export default async function EditorPage({
  k,
  id,
}: {
  k: Module;
  id?: string;
}) {
  await requireUser(modules[k][1]);
  if (k === "articles") return <ArticleWorkspace id={id} />;
  if (k === "media" && !id) return <MediaUpload />;
  if (
    ["subscribers", "audit", "commenters"].includes(k) ||
    (!id && ["inbox", "settings"].includes(k))
  )
    notFound();
  return (
    <EditorDialog
      title={modules[k][0] + (id ? " সম্পাদনা" : " তৈরি")}
      back={"/dashboard/" + k}
    >
      <RecordForm k={k} id={id} fields={await fieldsFor(k, id)} />
      {k === "tags" && id && (
        <TagMerge
          id={id}
          options={await db.tag.findMany({ select: { id: true, name: true } })}
        />
      )}
    </EditorDialog>
  );
}
