import { Button } from "./ui/button";
import { Menu01Icon } from "hugeicons-react";
import { useSidebar } from "./ui/sidebar";
import { ProgressiveBlur } from "./ui/progressive-blur";

/** Menu bar on phones; the logo is only shown in the sidebar. */
const Navbar = () => {
  const { toggleSidebar } = useSidebar();
  return (
    <nav className="p-6 flex items-center fixed top-0 left-0 right-0 md:hidden z-50 bg-glassy-b overflow-hidden">
      <ProgressiveBlur
        position="top"
        height="100%"
        blurLevels={[2, 4, 6, 8, 16, 20, 24, 64]}
      />
      <div className="relative z-20">
        <Button
          onClick={toggleSidebar}
          variant="ghost"
          size="icon-lg"
          aria-label="Menü öffnen"
        >
          <Menu01Icon size={24} />
        </Button>
      </div>
    </nav>
  );
};

export default Navbar;
