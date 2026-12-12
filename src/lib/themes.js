/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const LIGHT_CARD_SHADOW = "0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.02)";
const LIGHT_BTN_SHADOW = "inset 0 1px 0 rgba(255, 255, 255, 0.7)";
const LINEAR_CARD_SHADOW = "inset 0 0 0 1px rgba(255, 255, 255, 0.03), inset 0 1px 0 0 rgba(255, 255, 255, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.25)";
const LINEAR_BTN_SHADOW = "inset 0 0 0 1px rgba(255, 255, 255, 0.08)";
const THEME_EDITIONS = [
  {
    id: "emerald-signal",
    name: "Emerald Signal",
    description: "Deep forest-obsidian #050C0D canvas, dark pine surfaces, razor-sharp mint #5EFF88 accents.",
    isDark: true,
    swatches: ["#050C0D", "#112529", "#5EFF88"],
    vars: {
      bg: "#050C0D",
      surface: "#0A171A",
      surfaceAlt: "#112529",
      surfaceHover: "#173237",
      headerBg: "rgba(5, 12, 13, 0.86)",
      masthead: "#E8FFF0",
      text: "#E6F1EC",
      textSecondary: "#B2C8BE",
      textMuted: "#7B9589",
      border: "#1B3438",
      borderStrong: "#2D5258",
      accent: "#5EFF88",
      accentHover: "#43E66E",
      accentText: "#050C0D",
      accentSoft: "rgba(94, 255, 136, 0.12)",
      secondary: "#FFDEA6",
      secondarySoft: "rgba(255, 222, 166, 0.14)",
      success: "#5EFF88",
      warning: "#FFBD4A",
      danger: "#FF5C6C",
      cardShadow: "0 0 0 1px rgba(94, 255, 136, 0.06), 0 8px 24px rgba(0, 0, 0, 0.35)",
      btnShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)"
    },
    chart: {
      primary: "#5EFF88",
      secondary: "#FFDEA6",
      tertiary: "#38BDF8",
      grid: "#183034",
      tick: "#82988B",
      tooltipBg: "#0B1A1D",
      tooltipBorder: "#2D5258",
      tooltipText: "#E8FFF0",
      grades: {
        O: "#5EFF88",
        "A+": "#38D98A",
        A: "#2BB593",
        "B+": "#FFDEA6",
        B: "#F5B041",
        C: "#FB8C4E",
        P: "#7B9589",
        F: "#FF5C6C"
      }
    }
  },
  {
    id: "linear-dark",
    name: "Linear Dark",
    description: "Obsidian #08090A canvas, hairline glass surfaces, precision indigo & cyan signals.",
    isDark: true,
    swatches: ["#08090A", "#1B1C1D", "#747EE9"],
    vars: {
      bg: "#08090A",
      surface: "#121315",
      surfaceAlt: "#1B1C1D",
      surfaceHover: "#222427",
      headerBg: "linear-gradient(rgba(11, 11, 11, 0.84) 0%, rgba(11, 11, 11, 0.76) 100%)",
      masthead: "#F7F8F8",
      text: "#F7F8F8",
      textSecondary: "#D0D6E0",
      textMuted: "#8A8F98",
      border: "rgba(255, 255, 255, 0.08)",
      borderStrong: "#323439",
      accent: "#747EE9",
      accentHover: "#626DE0",
      accentText: "#FFFFFF",
      accentSoft: "rgba(116, 126, 233, 0.14)",
      secondary: "#00B8CC",
      secondarySoft: "rgba(0, 184, 204, 0.18)",
      success: "#16A34A",
      warning: "#F0BF00",
      danger: "#D9343F",
      cardShadow: LINEAR_CARD_SHADOW,
      btnShadow: LINEAR_BTN_SHADOW
    },
    chart: {
      primary: "#747EE9",
      secondary: "#00B8CC",
      tertiary: "#F0BF00",
      grid: "#23252A",
      tick: "#8A8F98",
      tooltipBg: "#1B1C1D",
      tooltipBorder: "#323439",
      tooltipText: "#F7F8F8",
      grades: {
        O: "#747EE9",
        "A+": "#00CEE2",
        A: "#5E6AD2",
        "B+": "#22C55E",
        B: "#F0BF00",
        C: "#FF8849",
        P: "#8A8F98",
        F: "#D9343F"
      }
    }
  },
  {
    id: "lavender-press",
    name: "Lavender Press",
    description: "The house edition: violet masthead, lilac stock, vermilion signal.",
    isDark: false,
    swatches: ["#2D1B69", "#EAE3F7", "#E0432D"],
    vars: {
      bg: "#F3EFFA",
      surface: "#FAF8FE",
      surfaceAlt: "#EAE3F7",
      surfaceHover: "#E2D8F5",
      headerBg: "rgba(243, 239, 250, 0.9)",
      masthead: "#2D1B69",
      text: "#1D1538",
      textSecondary: "#4E4178",
      textMuted: "#75689C",
      border: "#DCD2EF",
      borderStrong: "#B9A8DC",
      accent: "#E0432D",
      accentHover: "#C63520",
      accentText: "#FFFFFF",
      accentSoft: "rgba(224, 67, 45, 0.11)",
      secondary: "#5B3FD9",
      secondarySoft: "rgba(91, 63, 217, 0.11)",
      success: "#1D8F63",
      warning: "#C87A19",
      danger: "#D43628",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#5B3FD9",
      secondary: "#E0432D",
      tertiary: "#8B6FE8",
      grid: "#E0D7F1",
      tick: "#64578C",
      tooltipBg: "#FAF8FE",
      tooltipBorder: "#D4C7EC",
      tooltipText: "#1D1538",
      grades: {
        O: "#5B3FD9",
        "A+": "#745AE0",
        A: "#927CEB",
        "B+": "#E0432D",
        B: "#EA7462",
        C: "#C87A19",
        P: "#8478A8",
        F: "#B8281D"
      }
    }
  },
  {
    id: "newsprint",
    name: "Newsprint",
    description: "Warm uncoated stock, black masthead, cobalt and brick inks.",
    isDark: false,
    swatches: ["#141311", "#F6F2E9", "#1E4DD8"],
    vars: {
      bg: "#F6F2E9",
      surface: "#FBF9F4",
      surfaceAlt: "#ECE5D6",
      surfaceHover: "#E4DBC9",
      headerBg: "rgba(246, 242, 233, 0.9)",
      masthead: "#141311",
      text: "#181613",
      textSecondary: "#4A453C",
      textMuted: "#756E62",
      border: "#DDD5C4",
      borderStrong: "#BDB29C",
      accent: "#1E4DD8",
      accentHover: "#173EB3",
      accentText: "#FFFFFF",
      accentSoft: "rgba(30, 77, 216, 0.1)",
      secondary: "#B83B28",
      secondarySoft: "rgba(184, 59, 40, 0.1)",
      success: "#247350",
      warning: "#B87414",
      danger: "#B83B28",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#1E4DD8",
      secondary: "#B83B28",
      tertiary: "#4B72E4",
      grid: "#E2DAC9",
      tick: "#5F594E",
      tooltipBg: "#FBF9F4",
      tooltipBorder: "#D5CCB8",
      tooltipText: "#181613",
      grades: {
        O: "#1E4DD8",
        "A+": "#3E68E0",
        A: "#6487E8",
        "B+": "#B83B28",
        B: "#CE6250",
        C: "#B87414",
        P: "#7A7367",
        F: "#8F2618"
      }
    }
  },
  {
    id: "night-edition",
    name: "Night Edition",
    description: "Charcoal pages and an amber masthead for after-hours reading.",
    isDark: true,
    swatches: ["#131417", "#23262E", "#F5A623"],
    vars: {
      bg: "#131417",
      surface: "#1A1C21",
      surfaceAlt: "#23262E",
      surfaceHover: "#2B2F3A",
      headerBg: "rgba(19, 20, 23, 0.88)",
      masthead: "#F5A623",
      text: "#F1EFEA",
      textSecondary: "#B5B2AA",
      textMuted: "#82807A",
      border: "#2C2F39",
      borderStrong: "#434857",
      accent: "#F5A623",
      accentHover: "#E09212",
      accentText: "#141311",
      accentSoft: "rgba(245, 166, 35, 0.14)",
      secondary: "#60A5FA",
      secondarySoft: "rgba(96, 165, 250, 0.14)",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      cardShadow: LINEAR_CARD_SHADOW,
      btnShadow: LINEAR_BTN_SHADOW
    },
    chart: {
      primary: "#F5A623",
      secondary: "#60A5FA",
      tertiary: "#34D399",
      grid: "#292D36",
      tick: "#9A9890",
      tooltipBg: "#1D2027",
      tooltipBorder: "#353946",
      tooltipText: "#F1EFEA",
      grades: {
        O: "#F5A623",
        "A+": "#F7BC54",
        A: "#60A5FA",
        "B+": "#34D399",
        B: "#A78BFA",
        C: "#FB923C",
        P: "#8E92A0",
        F: "#F87171"
      }
    }
  },
  {
    id: "gazette-mono",
    name: "Gazette Mono",
    description: "Black on white; greys carry the data, labels carry the meaning.",
    isDark: false,
    swatches: ["#0D0D0D", "#E6E6E6", "#666666"],
    vars: {
      bg: "#FFFFFF",
      surface: "#FAFAFA",
      surfaceAlt: "#F0F0F0",
      surfaceHover: "#E8E8E8",
      headerBg: "rgba(255, 255, 255, 0.9)",
      masthead: "#0D0D0D",
      text: "#111111",
      textSecondary: "#474747",
      textMuted: "#737373",
      border: "#E2E2E2",
      borderStrong: "#B5B5B5",
      accent: "#111111",
      accentHover: "#2B2B2B",
      accentText: "#FFFFFF",
      accentSoft: "rgba(17, 17, 17, 0.08)",
      secondary: "#595959",
      secondarySoft: "rgba(89, 89, 89, 0.1)",
      success: "#2E2E2E",
      warning: "#595959",
      danger: "#111111",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#111111",
      secondary: "#6B6B6B",
      tertiary: "#9E9E9E",
      grid: "#E6E6E6",
      tick: "#595959",
      tooltipBg: "#FFFFFF",
      tooltipBorder: "#D4D4D4",
      tooltipText: "#111111",
      grades: {
        O: "#111111",
        "A+": "#303030",
        A: "#4F4F4F",
        "B+": "#6E6E6E",
        B: "#8C8C8C",
        C: "#A8A8A8",
        P: "#C2C2C2",
        F: "#000000"
      }
    }
  },
  {
    id: "swiss-poster",
    name: "Swiss Poster",
    description: "International Style red and black with one cobalt counterpoint.",
    isDark: false,
    swatches: ["#D91E18", "#0E0E0E", "#0E4BEF"],
    vars: {
      bg: "#F8F7F4",
      surface: "#FFFFFF",
      surfaceAlt: "#EFECE6",
      surfaceHover: "#E5E1D9",
      headerBg: "rgba(248, 247, 244, 0.9)",
      masthead: "#0E0E0E",
      text: "#0E0E0E",
      textSecondary: "#3E3D3A",
      textMuted: "#6E6C66",
      border: "#DFDCD4",
      borderStrong: "#1A1A1A",
      accent: "#D91E18",
      accentHover: "#B91611",
      accentText: "#FFFFFF",
      accentSoft: "rgba(217, 30, 24, 0.1)",
      secondary: "#0E4BEF",
      secondarySoft: "rgba(14, 75, 239, 0.1)",
      success: "#176B45",
      warning: "#C2780A",
      danger: "#D91E18",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#D91E18",
      secondary: "#0E4BEF",
      tertiary: "#111111",
      grid: "#E4E0D8",
      tick: "#4F4D48",
      tooltipBg: "#FFFFFF",
      tooltipBorder: "#CFCBC0",
      tooltipText: "#0E0E0E",
      grades: {
        O: "#D91E18",
        "A+": "#0E4BEF",
        A: "#111111",
        "B+": "#E25651",
        B: "#4876F3",
        C: "#6B6A66",
        P: "#9A9892",
        F: "#8C110D"
      }
    }
  },
  {
    id: "forest-ochre",
    name: "Forest & Ochre",
    description: "Field-guide greens, ochre and rust on oat-coloured paper.",
    isDark: false,
    swatches: ["#1F5736", "#C4841D", "#B24A2B"],
    vars: {
      bg: "#F3EFE4",
      surface: "#FAF8F1",
      surfaceAlt: "#E7E0CE",
      surfaceHover: "#DDD4BE",
      headerBg: "rgba(243, 239, 228, 0.9)",
      masthead: "#183C28",
      text: "#1A2D22",
      textSecondary: "#41594A",
      textMuted: "#697A6F",
      border: "#D7CEBC",
      borderStrong: "#B5A88F",
      accent: "#1F5736",
      accentHover: "#164228",
      accentText: "#FAF8F1",
      accentSoft: "rgba(31, 87, 54, 0.11)",
      secondary: "#C4841D",
      secondarySoft: "rgba(196, 132, 29, 0.14)",
      success: "#1F5736",
      warning: "#C4841D",
      danger: "#B24A2B",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#1F5736",
      secondary: "#C4841D",
      tertiary: "#B24A2B",
      grid: "#DFD7C5",
      tick: "#54685B",
      tooltipBg: "#FAF8F1",
      tooltipBorder: "#CFC5B0",
      tooltipText: "#1A2D22",
      grades: {
        O: "#1F5736",
        "A+": "#35744F",
        A: "#54916B",
        "B+": "#C4841D",
        B: "#D9A045",
        C: "#B24A2B",
        P: "#78847B",
        F: "#8D341B"
      }
    }
  },
  {
    id: "riso-pastel",
    name: "Riso Pastel",
    description: "Two-drum risograph: fluoro pink and medium blue on cream.",
    isDark: false,
    swatches: ["#FF3E8A", "#2C64D8", "#FDF8EE"],
    vars: {
      bg: "#FDF8EE",
      surface: "#FFFDF8",
      surfaceAlt: "#F4ECDA",
      surfaceHover: "#ECE1CA",
      headerBg: "rgba(253, 248, 238, 0.9)",
      masthead: "#1F3A8A",
      text: "#1B2754",
      textSecondary: "#475587",
      textMuted: "#7581A8",
      border: "#E7DEC9",
      borderStrong: "#C8BB9E",
      accent: "#FF3E8A",
      accentHover: "#E62773",
      accentText: "#FFFFFF",
      accentSoft: "rgba(255, 62, 138, 0.12)",
      secondary: "#2C64D8",
      secondarySoft: "rgba(44, 100, 216, 0.12)",
      success: "#1D8A6B",
      warning: "#D97B16",
      danger: "#E02D6F",
      cardShadow: LIGHT_CARD_SHADOW,
      btnShadow: LIGHT_BTN_SHADOW
    },
    chart: {
      primary: "#2C64D8",
      secondary: "#FF3E8A",
      tertiary: "#6A92E6",
      grid: "#ECE3D0",
      tick: "#5A6794",
      tooltipBg: "#FFFDF8",
      tooltipBorder: "#DFD4BC",
      tooltipText: "#1B2754",
      grades: {
        O: "#2C64D8",
        "A+": "#5482E3",
        A: "#80A4ED",
        "B+": "#FF3E8A",
        B: "#FF70A8",
        C: "#FF9CC2",
        P: "#8A93B5",
        F: "#C71F61"
      }
    }
  }
];
function getThemeEdition(id) {
  return THEME_EDITIONS.find((edition) => edition.id === id) ?? THEME_EDITIONS.find((edition) => edition.id === "emerald-signal") ?? THEME_EDITIONS[0];
}
function applyThemeToDocument(edition) {
  const root = document.documentElement;
  root.dataset.theme = edition.id;
  if (edition.isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  const { vars } = edition;
  root.style.setProperty("--t-bg", vars.bg);
  root.style.setProperty("--t-surface", vars.surface);
  root.style.setProperty("--t-surface-alt", vars.surfaceAlt);
  root.style.setProperty("--t-surface-hover", vars.surfaceHover);
  root.style.setProperty("--t-header-bg", vars.headerBg);
  root.style.setProperty("--t-masthead", vars.masthead);
  root.style.setProperty("--t-text", vars.text);
  root.style.setProperty("--t-text-secondary", vars.textSecondary);
  root.style.setProperty("--t-text-muted", vars.textMuted);
  root.style.setProperty("--t-border", vars.border);
  root.style.setProperty("--t-border-strong", vars.borderStrong);
  root.style.setProperty("--t-accent", vars.accent);
  root.style.setProperty("--t-accent-hover", vars.accentHover);
  root.style.setProperty("--t-accent-text", vars.accentText);
  root.style.setProperty("--t-accent-soft", vars.accentSoft);
  root.style.setProperty("--t-secondary", vars.secondary);
  root.style.setProperty("--t-secondary-soft", vars.secondarySoft);
  root.style.setProperty("--t-success", vars.success);
  root.style.setProperty("--t-warning", vars.warning);
  root.style.setProperty("--t-danger", vars.danger);
  root.style.setProperty("--t-card-shadow", vars.cardShadow);
  root.style.setProperty("--t-btn-shadow", vars.btnShadow);
}
export {
  THEME_EDITIONS,
  applyThemeToDocument,
  getThemeEdition
};
