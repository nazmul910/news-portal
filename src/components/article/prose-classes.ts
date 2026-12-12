// Published HTML and the editor render the same article nodes.
export const articleProseClasses = [
  "[&_p]:mb-[1em] [&_h2]:text-[1.45em] [&_h2]:font-bold",
  "[&_:is(ul,ol)]:list-[revert] [&_:is(ul,ol)]:pl-[1.6em]",
  "[&_a]:text-[#a51330] [&_a]:underline",
  "[&_iframe]:aspect-video [&_iframe]:max-w-full [&_video]:w-full [&_video.video]:aspect-video [&_video.video]:object-cover",
  "[&_table]:w-full [&_table]:border-collapse [&_:is(td,th)]:border [&_:is(td,th)]:border-[#ddd] [&_:is(td,th)]:p-1.5",
  "[&_blockquote]:border-l-4 [&_blockquote]:border-news-red [&_blockquote]:bg-news-soft [&_blockquote]:px-4 [&_blockquote]:py-2",
].join(" ");

export const articleReadingClasses =
  articleProseClasses +
  " reading-body my-[23px] max-w-[760px] font-news-sans text-[length:var(--reading-size,22px)] leading-[1.98] wrap-anywhere compact:text-[length:var(--reading-size,20px)]";
