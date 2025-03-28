export type ModuleFilter = "all" | "not-started" | "active" | "completed";
export type ModuleFilterTranslated =
  | "All"
  | "Not Started"
  | "In Progress"
  | "Completed";
const module_filters: Record<ModuleFilter, ModuleFilterTranslated> = {
  all: "All",
  active: "In Progress",
  completed: "Completed",
  "not-started": "Not Started",
};

const module_filters_list: ModuleFilter[] = Object.keys(
  module_filters,
) as ModuleFilter[];

export { module_filters, module_filters_list };
