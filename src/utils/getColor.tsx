export function getColor(progress: number | undefined): string {
  if (progress === undefined) return "#BB4A4C";

  if (progress === 0) return "#BB4A4C";
  if (progress === 100) return "#94E0F8";
  return "#693F8A";
}
