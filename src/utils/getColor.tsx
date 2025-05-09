export function getColor(progress: number | undefined): string {
  if (progress === undefined) return "var(--color-highlight)";

  if (progress === 0) return "var(--color-highlight)";
  if (progress === 100) return "var(--color-primary)";
  return "var(--color-secondary)";
}
