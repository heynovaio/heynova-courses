export function getButtonVariants(variant: string | undefined): string {
  switch (variant) {
    case "Primary":
      return "btn-primary";
    case "Secondary":
      return "btn-secondary";
    case "Underline":
      return "underline underline-offset-4 link";
    case "Icon Only":
    default:
      return "";
  }
}
