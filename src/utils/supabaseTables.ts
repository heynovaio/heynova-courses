export const table = (name: string): string => {
  const prefix = process.env.NEXT_PUBLIC_SUPABASE_TABLE_PREFIX ?? "";
  return `${prefix}${name}`;
};
