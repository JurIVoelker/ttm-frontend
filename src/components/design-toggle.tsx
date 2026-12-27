import { useEffect, useState } from "react";
import { PaintbrushIcon } from "lucide-react";
import { Design, DESIGNS, getDesign, setDesign } from "@/lib/design";
import { track } from "@/lib/umami";
import { SidebarMenuButton } from "./ui/sidebar";

const DesignToggle = () => {
  // Only known on the client (localStorage)
  const [design, setCurrent] = useState<Design>();
  useEffect(() => setCurrent(getDesign()), []);

  const onClick = () => {
    const keys = Object.keys(DESIGNS) as Design[];
    const next = keys[(keys.indexOf(getDesign()) + 1) % keys.length];
    setDesign(next);
    setCurrent(next);
    track("design-toggle", { design: next });
  };

  return (
    <SidebarMenuButton onClick={onClick}>
      <PaintbrushIcon aria-hidden="true" />
      Design: {design && DESIGNS[design]}
    </SidebarMenuButton>
  );
};

export default DesignToggle;
