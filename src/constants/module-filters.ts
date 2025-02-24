export type ModuleFilter = "all" | "not-started" | "in-progress" | "completed";

const module_filters: Record<ModuleFilter, ModuleFilter> = {
  "all": "all",
  "not-started": "not-started",
  "in-progress": "in-progress",
  "completed": "completed",
};

const module_filters_list: ModuleFilter[] = Object.keys(module_filters) as ModuleFilter[];

export {
  module_filters,
  module_filters_list,
}
