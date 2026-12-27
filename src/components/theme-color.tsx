import { useTheme } from "next-themes";
import { useEffect } from "react";
import { THEME_COLORS } from "@/lib/theme-color";

/**
 * The meta tags in _document follow the system setting. This applies the mode chosen
 * in the app, so the status bar always has the color of the page.
 */
const ThemeColor = () => {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return;
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", THEME_COLORS[resolvedTheme]));
  }, [resolvedTheme]);

  return null;
};

export default ThemeColor;
