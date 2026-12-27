import { useEffect, useState } from "react";
import { PaintbrushIcon } from "lucide-react";
import { Accent, ACCENTS, getAccent, setAccent } from "@/lib/accent";
import { track } from "@/lib/umami";
import { SidebarMenuButton } from "./ui/sidebar";

const AccentToggle = () => {
  // Only known on the client (localStorage)
  const [accent, setCurrent] = useState<Accent>();
  useEffect(() => setCurrent(getAccent()), []);

  const onClick = () => {
    const keys = Object.keys(ACCENTS) as Accent[];
    const next = keys[(keys.indexOf(getAccent()) + 1) % keys.length];
    setAccent(next);
    setCurrent(next);
    track("accent-toggle", { accent: next });
  };

  return (
    <SidebarMenuButton onClick={onClick}>
      <PaintbrushIcon aria-hidden="true" />
      Akzent: {accent && ACCENTS[accent]}
    </SidebarMenuButton>
  );
};

export default AccentToggle;
