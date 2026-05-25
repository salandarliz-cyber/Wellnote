import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const badgeVariants = cva("inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors", {
  variants: {
    variant: {
      default: "bg-[#EDF5F7] text-[#3D4A52]",
      blue: "bg-[#C8DDE3] text-[#3D4A52]",
      sage: "bg-[#D4E4D1] text-[#3D4A52]",
      lavender: "bg-[#E8E4F0] text-[#3D4A52]",
      tan: "bg-[#F0E0D0] text-[#3D4A52]",
      outline: "border border-[#C8DDE3] text-[#6B7F88]",
    },
  },
  defaultVariants: { variant: "default" },
});
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}
function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { Badge, badgeVariants };
