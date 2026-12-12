import { articleReadingClasses } from "@/components/article/prose-classes";
import { Fragment } from "react";
import AdSlot from "@/components/layouts/AdSlot";
export default function ArticleBody({
  body,
  ads,
  category,
}: {
  body: string;
  ads: boolean;
  category: string;
}) {
  const parts = body.split(/<div data-demu-ad="true">বিজ্ঞাপন<\/div>/g);
  return (
    <div className={articleReadingClasses}>
      {parts.map((html, index) => (
        <Fragment key={index}>
          {index > 0 && ads && (
            <AdSlot placement="inline" category={category} />
          )}
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </Fragment>
      ))}
    </div>
  );
}
