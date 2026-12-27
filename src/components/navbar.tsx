import { Button } from "./ui/button";
import { Menu01Icon } from "hugeicons-react";
import { useSidebar } from "./ui/sidebar";
import Brand from "./brand";
import { ProgressiveBlur } from "./ui/progressive-blur";

interface NavbarProps {
  menuHidden?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ menuHidden = false }) => {
  const { toggleSidebar } = useSidebar();
  return (
    <nav className="p-6 flex justify-between items-center fixed top-0 left-0 right-0 md:hidden z-50 bg-glassy-b overflow-hidden">
      <ProgressiveBlur
        position="top"
        height="100%"
        blurLevels={[2, 4, 6, 8, 16, 20, 24, 64]}
      />
      <div className="relative z-20">
        {!menuHidden && (
          <Button
            onClick={toggleSidebar}
            variant="ghost"
            size="icon-lg"
            aria-label="Menü öffnen"
          >
            <Menu01Icon size={24} />
          </Button>
        )}
      </div>
      <Brand className="relative z-20 h-10" />
    </nav>
  );
};

export default Navbar;
