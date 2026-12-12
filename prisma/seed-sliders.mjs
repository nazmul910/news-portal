const sections = [
  {
    slug: "culture-and-creativity",
    title: "সংস্কৃতি ও সৃজন",
    layout: "feature-slider",
    categorySlugs: ["culture", "technology"],
    position: -1,
    limit: 5,
    showSummary: true,
  },
  {
    slug: "life-and-work",
    title: "জীবন ও জীবিকা",
    layout: "carousel",
    categorySlugs: ["economy", "education", "lifestyle", "environment"],
    position: 2,
    limit: 8,
    showSummary: true,
  },
  {
    slug: "through-the-lens",
    title: "ছবিতে বাংলাদেশ",
    layout: "photo-slider",
    categorySlugs: ["national", "culture", "economy", "sports", "environment"],
    position: 5,
    limit: 9,
  },
];

export function seedSliders(tx) {
  return tx.block.createMany({
    data: sections.map((section) => ({ kind: "sections", ...section })),
    skipDuplicates: true,
  });
}
