import { blocks } from "@/lib/news";
import AdBanner from "./AdBanner";
export default async function AdSlot({
  placement,
  category,
}: {
  placement: string;
  category?: string;
}) {
  const ads = (await blocks("ads")).filter(
    (x) =>
      x.target === placement &&
      (!x.categorySlugs.length ||
        (category && x.categorySlugs.includes(category))),
  );
  if (!ads.length) return null;
  const ad = ads[Math.floor(new Date().getTime() / 60000) % ads.length];
  return (
    <AdBanner id={ad.id} title={ad.title} image={ad.image} device={ad.device} />
  );
}
