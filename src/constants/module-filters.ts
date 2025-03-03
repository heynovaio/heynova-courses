export type ModuleFilter = "all" | "not-started" | "in-progress" | "completed";
export type ModuleFilterTranslated = "All" | "Not Started" | "In Progress" | "Completed";
const module_filters: Record<ModuleFilter, ModuleFilterTranslated> = {
  all : "All",
  "not-started" : "Not Started",
  "in-progress": "In Progress",
  completed: "Completed",
};

const module_filters_list: ModuleFilter[] = Object.keys(
  module_filters,
) as ModuleFilter[];

export { module_filters, module_filters_list };
