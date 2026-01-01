export const hexToHsl = (hex: string): { h: number; s: number; l: number } => {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }

  // Parse r, g, b values and normalize to [0, 1]
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60; // Convert to degrees
  }

  return { h, s: s * 100, l: l * 100 };
};

const hslToHex = (h: number, s: number, l: number): string => {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;

  if (h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  // Convert to [0, 255] and then to hex
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

interface ColorSchema {
  primary: string;
  secondary: string;
}

export const generateHueRotationPalette = (
  schema: ColorSchema,
  count = 8,
): string[] => {
  const primaryHSL = hexToHsl(schema.primary);
  const secondaryHSL = hexToHsl(schema.secondary);
  // Base off of the more "colorful" of the schema
  const baseHSL = primaryHSL.s > secondaryHSL.s ? primaryHSL : secondaryHSL;
  const plotColors: string[] = [];
  const hueStep = 360 / count;

  // Generate 'count' colors by rotating the hue
  const SATURATION_MAX = 50;
  for (let i = 0; i < count; i++) {
    const newHue = (baseHSL.h + i * hueStep) % 360;
    const newColor = hslToHex(
      newHue,
      Math.min(baseHSL.s, SATURATION_MAX),
      baseHSL.l,
    );
    plotColors.push(newColor);
  }

  return plotColors;
};

export function generateMonochromaticPalette(
  schema: ColorSchema,
  count: number,
  lightnessMin = 15,
  lightnessMax = 85,
): string[] {
  const primaryHSL = hexToHsl(schema.primary);
  const secondaryHSL = hexToHsl(schema.secondary);
  // Base off of the more "colorful" of the schema
  const baseHSL = primaryHSL.s > secondaryHSL.s ? primaryHSL : secondaryHSL;

  const { h, s } = baseHSL;

  const colors: string[] = [hslToHex(baseHSL.h, baseHSL.s, baseHSL.l)];
  for (let i = 1; i < count; i++) {
    const t = i / (count - 1);
    const newL = lightnessMin + (lightnessMax - lightnessMin) * t;

    let saturationAdjustment;
    if (i % 3 === 0) {
      saturationAdjustment = 0;
    } else if (i % 3 === 1) {
      saturationAdjustment = 10;
    } else {
      saturationAdjustment = -10;
    }
    const newS = Math.min(s + saturationAdjustment, 100);

    let hueAdjustment;
    if (i % 3 === 0) {
      hueAdjustment = 0;
    } else if (i % 3 === 1) {
      hueAdjustment = -10;
    } else {
      hueAdjustment = 10;
    }
    const newH = (h + hueAdjustment) % 360;

    colors.push(hslToHex(newH, newS, newL));
  }

  return colors;
}
