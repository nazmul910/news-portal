import type { Module } from "./modules";

export const navigationLabels: Record<Module, string> = {
  locations: "Locations",
  epaper: "E-paper",
  assignments: "Assignments",
  articles: "Articles",
  categories: "Categories",
  tags: "Tags",
  media: "Media Library",
  sections: "Homepage Sections",
  menus: "Navigation",
  pages: "Pages",
  ads: "Advertisements",
  users: "Users",
  roles: "Roles",
  inbox: "Reader Messages",
  commenters: "Verified Commenters",
  subscribers: "Subscribers",
  settings: "Settings",
  audit: "Activity Log",
};

export const createActions: Partial<Record<Module, string>> = {
  locations: "Create Location",
  epaper: "Create Edition",
  assignments: "Create Assignment",
  articles: "Create Article",
  categories: "Create Category",
  tags: "Create Tag",
  media: "Upload Media",
  sections: "Create Section",
  menus: "Create Menu Item",
  pages: "Create Page",
  ads: "Create Ad",
  users: "Create User",
  roles: "Create Role",
};

export const englishStatuses: Record<string, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  IN_REVIEW: "In Review",
  CHANGES_REQUESTED: "Changes Requested",
  APPROVED: "Approved",
  SCHEDULED: "Scheduled",
  ARCHIVED: "Archived",
  TRASHED: "Trash",
};
