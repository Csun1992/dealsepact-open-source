"use client";

import {
  generateHueRotationPalette,
  generateMonochromaticPalette,
} from "~/lib/utils/color";

export default function ColorPage() {
  const blueTheme = {
    primary: "#113F61",
    secondary: "#195B8C",
  };
  const danTheme = {
    primary: "#3C3A35",
    secondary: "#FFA400",
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center gap-12">
      {[blueTheme, blueTheme, danTheme].map((theme, themeIdx) => {
        const plotColors =
          themeIdx !== 0
            ? generateHueRotationPalette(theme, 8)
            : [
                "#024873",
                "#03658C",
                "#0388A6",
                "#04ADBF",
                "#1E3A76",
                "#3C6C9F",
                "#6BA2B8",
                "#A3D5E6",
              ];

        const monochromaticColors =
          themeIdx !== 0
            ? generateMonochromaticPalette(theme, 8)
            : [
                "#024873",
                "#03658C",
                "#0388A6",
                "#04ADBF",
                "#1E3A76",
                "#3C6C9F",
                "#6BA2B8",
                "#A3D5E6",
              ];

        return (
          <div key={themeIdx} className="flex gap-4">
            {[
              [theme.primary, theme.secondary, ...plotColors],
              [theme.primary, theme.secondary, ...monochromaticColors],
            ].map((colors, colorsIdx) => (
              <div key={colorsIdx} className="flex flex-col gap-2">
                {colors.map((c, idx) => (
                  <div
                    key={`${colorsIdx}-${idx}`}
                    className="h-12 w-12"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
