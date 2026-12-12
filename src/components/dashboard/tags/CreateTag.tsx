import { fieldsFor } from "@/server/fields";
import { requireUser } from "@/lib/auth";
import RecordForm from "@/components/dashboard/management/RecordForm";
export default async function CreateTag() {
  await requireUser("taxonomy");
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3 compact:flex-wrap">
        <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">ট্যাগ তৈরি</h1>
      </div>
      <RecordForm k="tags" fields={await fieldsFor("tags")} />
    </>
  );
}
