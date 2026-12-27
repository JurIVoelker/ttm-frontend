import { cn } from "@/lib/utils";
import AppSidebar from "./sidebar/app-sidebar";
import { SidebarProvider } from "./ui/sidebar";
import Navbar from "./navbar";
import Refresher from "./refresher";

const Layout = ({
  children,
  hideSidebar,
}: {
  children?: React.ReactNode;
  hideSidebar?: boolean;
}) => {
  return (
    <SidebarProvider>
      <Refresher />
      {!hideSidebar && <AppSidebar />}
      <div
        className={cn("w-full mx-auto flex flex-col min-h-screen")}
        style={{
          maxWidth: "min(100vw, 1200px)",
        }}
      >
        {!hideSidebar && <Navbar />}
        <div className={cn("px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pt-0 relative top-32 md:top-16")}>
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
