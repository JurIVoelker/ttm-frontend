import { useEffect, useState } from "react";
import { PaintbrushIcon } from "lucide-react";
import { Palette, PALETTES, getPalette, setPalette } from "@/lib/palette";
import { track } from "@/lib/umami";
import { SidebarMenuButton } from "./ui/sidebar";

const PaletteToggle = () => {
  // Only known on the client (localStorage)
  const [palette, setCurrent] = useState<Palette>();
  useEffect(() => setCurrent(getPalette()), []);

  const onClick = () => {
    const keys = Object.keys(PALETTES) as Palette[];
    const next = keys[(keys.indexOf(getPalette()) + 1) % keys.length];
    setPalette(next);
    setCurrent(next);
    track("palette-toggle", { palette: next });
  };

  return (
    <SidebarMenuButton onClick={onClick}>
      <PaintbrushIcon aria-hidden="true" />
      Farbe: {palette && PALETTES[palette]}
    </SidebarMenuButton>
  );
};

export default PaletteToggle;
