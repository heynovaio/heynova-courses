export type ModuleFilter = "all" | "not-started" | "active" | "completed";
export type ModuleFilterTranslated = "All" | "Not Started" | "In Progress" | "Completed";

export const defaultModuleFilters: Record<ModuleFilter, ModuleFilterTranslated> = {
  all: "All",
  active: "In Progress",
  completed: "Completed",
  "not-started": "Not Started",
};

export const module_filters_list: ModuleFilter[] = Object.keys(
  defaultModuleFilters
) as ModuleFilter[];