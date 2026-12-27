import { cn } from "@/lib/utils";

/** App logo with name; the logo follows the active design (see designs.css). */
const Brand = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2.5", className)}>
    <span className="brand-mark" aria-hidden="true" />
    <span className="brand-name">TT-Manager</span>
  </div>
);

export default Brand;
