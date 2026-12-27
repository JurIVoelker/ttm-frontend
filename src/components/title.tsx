import { cn } from "@/lib/utils";

const Title = ({
  children,
  className,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div data-slot="title" className={cn("title-board", className)}>
      <h1 {...props}>{children}</h1>
      <span className="title-art" aria-hidden="true" />
    </div>
  );
};

export default Title;
