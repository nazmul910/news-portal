import { fieldsFor } from "@/server/fields";
import { requireUser } from "@/lib/auth";
import RecordForm from "@/components/dashboard/management/RecordForm";
export default async function CreateCategory() {
  await requireUser("taxonomy");
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3 compact:flex-wrap">
        <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">বিভাগ তৈরি</h1>
      </div>
      <RecordForm k="categories" fields={await fieldsFor("categories")} />
    </>
  );
}
