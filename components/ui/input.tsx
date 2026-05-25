import * as React from "react";
import { cn } from "@/lib/utils";
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input type={type} className={cn("flex h-11 w-full rounded-xl border border-[#C8DDE3] bg-white px-4 py-2 text-base text-[#3D4A52] placeholder:text-[#9AADB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B9EA8] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props} />
));
Input.displayName = "Input";
export { Input };
