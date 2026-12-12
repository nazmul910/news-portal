export type SectionStyle = {
  columns: string;
  mobileColumns: string;
  surface: string;
  divider: string;
  viewAll: boolean;
};
export function sectionStyle(source: string): SectionStyle {
  let style: Partial<SectionStyle> = {};
  try {
    style = JSON.parse(source) || {};
  } catch {}
  return {
    columns: ["2", "3", "4", "5"].includes(style.columns || "")
      ? style.columns!
      : "4",
    mobileColumns: style.mobileColumns === "1" ? "1" : "2",
    surface: ["paper", "muted", "dark"].includes(style.surface || "")
      ? style.surface!
      : "paper",
    divider: style.divider === "single" ? "single" : "double",
    viewAll: style.viewAll !== false,
  };
}
