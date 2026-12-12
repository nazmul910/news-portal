export async function uploadMedia(file: File): Promise<string> {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch("/api/media", { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok || !result.url)
    throw new Error(result.error || "আপলোড করা যায়নি।");
  return result.url;
}
