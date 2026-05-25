import * as React from "react";
import { cn } from "@/lib/utils";
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea className={cn("flex min-h-[100px] w-full rounded-xl border border-[#C8DDE3] bg-white px-4 py-3 text-base text-[#3D4A52] placeholder:text-[#9AADB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B9EA8] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 resize-none", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";
export { Textarea };
