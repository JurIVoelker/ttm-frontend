import { cn } from "@/lib/utils";

/** Racket with a pimpled rubber; colors come from design.css */
const Racket = () => (
  <svg className="title-art" viewBox="0 0 190 140" aria-hidden="true">
    <defs>
      <pattern id="title-pimples" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle className="racket-pimple" cx="6" cy="6" r="2.3" />
      </pattern>
    </defs>
    <g transform="rotate(24 70 70)">
      <path
        className="racket-wood"
        d="M112 24C124 38 136 56 152 56H250V84H152C136 84 124 102 112 116Z"
      />
      {["racket-rubber", "racket-pimples"].map((name) => (
        <path key={name} className={name} d="M116 28A62 62 0 1 0 116 112Z" />
      ))}
    </g>
  </svg>
);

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
      <Racket />
    </div>
  );
};

export default Title;
