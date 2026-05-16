// =================== AI COLOR GENERATION ALGORITHM ===================
// Generates HSL colors based on bot parts, stats, and archetype

// Helper: Convert hex to HSL
function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Helper: Convert HSL to hex
function hslToHex(h, s, l) {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// Helper: Convert HSL to CSS string
function hslToCss(h, s, l) {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

// Main AI Color Generation Algorithm
function generateHSLFromParts(parts, stats, archetype) {
  // Base archetype color mappings (HSL)
  const archetypeBase = {
    base: { h: 210, s: 60, l: 50 },
    ai: { h: 35, s: 85, l: 50 },
    warrior: { h: 0, s: 80, l: 55 },
    warbot: { h: 270, s: 70, l: 60 },
    speedster: { h: 45, s: 90, l: 55 },
    tank: { h: 210, s: 20, l: 60 },
    scientist: { h: 145, s: 70, l: 50 },
    stealth: { h: 185, s: 75, l: 45 }
  };
  
  const base = archetypeBase[archetype] || archetypeBase.base;
  let h = base.h, s = base.s, l = base.l;
  
  // Collect all part colors
  const partColors = [];
  parts.forEach(id => {
    const item = findItem(id);
    if (item && item.col) {
      const hsl = hexToHsl(item.col);
      partColors.push(hsl);
    }
  });
  
  // Weighted average of part colors (if parts exist)
  if (partColors.length > 0) {
    let totalH = 0, totalS = 0, totalL = 0;
    let hValues = [];
    
    partColors.forEach(c => {
      hValues.push(c.h);
      totalS += c.s;
      totalL += c.l;
    });
    
    // Circular average for hue
    let sinSum = 0, cosSum = 0;
    hValues.forEach(hue => {
      const rad = (hue * Math.PI) / 180;
      sinSum += Math.sin(rad);
      cosSum += Math.cos(rad);
    });
    const avgH = (Math.atan2(sinSum / hValues.length, cosSum / hValues.length) * 180) / Math.PI;
    h = (h * 0.4 + avgH * 0.6) % 360;
    s = (s * 0.3 + (totalS / partColors.length) * 0.7);
    l = (l * 0.3 + (totalL / partColors.length) * 0.7);
  }
  
  // Adjust based on stats
  const maxStat = Math.max(stats.atk || 0, stats.def || 0, stats.spd || 0, stats.int || 0, 1);
  const statRatio = {
    atk: (stats.atk || 0) / maxStat,
    def: (stats.def || 0) / maxStat,
    spd: (stats.spd || 0) / maxStat,
    int: (stats.int || 0) / maxStat
  };
  
  // Hue shifts based on dominant stat
  if (statRatio.atk > 0.4) {
    h = (h + statRatio.atk * 15) % 360; // Shift toward red/orange
    s = Math.min(100, s + statRatio.atk * 20); // More saturated for high attack
  }
  if (statRatio.def > 0.4) {
    h = (h - statRatio.def * 10) % 360; // Shift toward blue/green
    l = Math.max(20, l - statRatio.def * 15); // Darker for defense
  }
  if (statRatio.spd > 0.4) {
    h = (h + statRatio.spd * 20) % 360; // Shift toward yellow
    s = Math.min(100, s + statRatio.spd * 15);
  }
  if (statRatio.int > 0.4) {
    h = (h + statRatio.int * 25) % 360; // Shift toward purple/cyan
    s = Math.min(100, s + statRatio.int * 10);
  }
  
  // Adjust saturation based on part count
  const partCount = parts.length;
  if (partCount > 0) {
    s = Math.min(100, s + Math.min(partCount * 2, 20)); // More parts = more vibrant
  }
  
  // Adjust lightness based on total power
  const totalPower = (stats.atk || 0) + (stats.def || 0) + (stats.spd || 0) + (stats.int || 0);
  if (totalPower > 100) {
    l = Math.min(70, l + Math.min((totalPower - 100) / 10, 15)); // Brighter for powerful bots
  } else {
    l = Math.max(30, l - (100 - totalPower) / 20); // Darker for weaker bots
  }
  
  // Ensure values are in valid ranges
  h = ((h % 360) + 360) % 360;
  s = Math.max(10, Math.min(100, s));
  l = Math.max(20, Math.min(80, l));
  
  return { h, s, l };
}

// Generate full color palette from HSL
function generateColorPalette(baseHSL) {
  const { h, s, l } = baseHSL;
  
  return {
    // Primary accent (main color)
    primary: hslToCss(h, s, l),
    primaryHex: hslToHex(h, s, l),
    
    // Secondary accent (complementary or shifted)
    secondary: hslToCss((h + 30) % 360, Math.min(100, s + 10), Math.min(80, l + 10)),
    secondaryHex: hslToHex((h + 30) % 360, Math.min(100, s + 10), Math.min(80, l + 10)),
    
    // Dark variant (for backgrounds)
    dark: hslToCss(h, Math.min(100, s + 20), Math.max(15, l - 40)),
    darkHex: hslToHex(h, Math.min(100, s + 20), Math.max(15, l - 40)),
    
    // Light variant (for highlights)
    light: hslToCss(h, Math.max(30, s - 20), Math.min(90, l + 30)),
    lightHex: hslToHex(h, Math.max(30, s - 20), Math.min(90, l + 30)),
    
    // Muted variant (for borders/shadows)
    muted: hslToCss(h, Math.max(20, s - 40), Math.max(40, l - 20)),
    mutedHex: hslToHex(h, Math.max(20, s - 40), Math.max(40, l - 20)),
    
    // Glow color (for effects)
    glow: hslToCss(h, s, Math.min(90, l + 20)),
    glowHex: hslToHex(h, s, Math.min(90, l + 20))
  };
}

// Main function to get AI-generated colors
function getAIColors(parts) {
  const stats = calcStats(parts);
  const archetype = getArchetype(parts);
  const baseHSL = generateHSLFromParts(parts, stats, archetype);
  return generateColorPalette(baseHSL);
}
