import type { TabooCard, CardGenerationOptions } from "../../types/taboo";
import {
  getCategoryColor,
  getCategoryTextColor,
} from "../constants/categories";
import {
  ensureEmbeddedFonts,
  ensureEmbeddedTechybaraImages,
} from "../utils/fontUtils";
import { layoutTitle, type TitleLayout } from "../utils/titleLayout";

const DEFAULT_OPTIONS: CardGenerationOptions = {
  baseColor: "#17424A",
  background: "#17424A",
  strokeColor: "#17424A",
  matchStrokeBackground: false,
  category: undefined,
  teacherImage: undefined,
  peekOutImage: undefined,
};

function toFontSrc(fontData: string | undefined, fallbackPath: string): string {
  if (fontData && fontData.startsWith("data:")) return fontData;
  if (fontData && /^(https?:|\/)/i.test(fontData)) return fontData;
  if (fontData) return `data:font/truetype;base64,${fontData}`;
  return fallbackPath;
}

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
};

// Custom cards can contain any text, which must not be read as markup
const escapeXml = (text: string) =>
  text.replace(/[&<>]/g, (char) => XML_ENTITIES[char]);

export async function generateCardSVG(
  card: TabooCard,
  options: Partial<CardGenerationOptions> = {},
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const { top, bottom } = card;

  // Ensure fonts are cached
  const fonts = await ensureEmbeddedFonts();

  // Ensure techybara images are embedded
  const techybaraImages = await ensureEmbeddedTechybaraImages();

  const monoFontSrc = toFontSrc(
    fonts.mono,
    "/assets/fonts/monospace/Monospace.ttf",
  );
  const monoBoldFontSrc = toFontSrc(
    fonts.monoBold || fonts.mono,
    "/assets/fonts/monospace/MonospaceBold.ttf",
  );
  const sometypeFontSrc = toFontSrc(
    fonts.sometypeMono,
    "/assets/fonts/Sometype_Mono/SometypeMono-VariableFont_wght.ttf",
  );

  const fontFaceCSS = `
    @font-face {
      font-family: 'Monospace';
      src: url('${monoFontSrc}') format('truetype');
      font-weight: 400;
      font-style: normal;
    }
    @font-face {
      font-family: 'Monospace';
      src: url('${monoBoldFontSrc}') format('truetype');
      font-weight: 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'Sometype Mono';
      src: url('${sometypeFontSrc}') format('truetype');
      font-weight: 100 900;
      font-style: normal;
    }
  `;

  // Determine colors based on category
  const categoryColor = opts.category ? getCategoryColor(opts.category) : null;
  const textColor = getCategoryTextColor(opts.category || "");

  // Use custom baseColor if provided (not default), otherwise use category color or default
  const baseColor =
    opts.baseColor !== DEFAULT_OPTIONS.baseColor
      ? opts.baseColor
      : categoryColor || opts.baseColor;
  const background =
    opts.background !== DEFAULT_OPTIONS.background
      ? opts.background
      : categoryColor || opts.background;

  // Wrap and size a title using the real width of the bold card font
  function getTitleLayout(text: string): TitleLayout {
    const ctx =
      typeof document === "undefined"
        ? null
        : document.createElement("canvas").getContext("2d");
    // Without a canvas, use the font's fixed character width
    if (!ctx) return layoutTitle(text, (t) => t.length * 0.605);
    ctx.font = `bold 100px Monospace, 'Sometype Mono', monospace`;
    return layoutTitle(text, (t) => ctx.measureText(t).width / 100);
  }

  function renderTitle(id: string, { lines, fontSize, lineY }: TitleLayout) {
    return lines
      .map(
        (line, i) =>
          `<text ${i === 0 ? `id="${id}" ` : ""}x="250" y="${lineY[i]}" text-anchor="middle" font-family="Monospace, 'Sometype Mono', monospace" font-size="${fontSize}" fill="${textColor}" font-weight="bold">${escapeXml(line)}</text>`,
      )
      .join("");
  }

  // Returns fontSize, lineSpacing, and startY so words are centered in the white box.
  // Box: y=boxY, height=boxHeight. Each taboo word is on its own line.
  function getTabooLayout(
    words: string[],
    boxY = 140,
    boxHeight = 250,
    maxWidth = 360,
  ): { fontSize: number; lineSpacing: number; startY: number } {
    const n = words.length;
    const padding = 20;
    const contentH = boxHeight - padding * 2;

    // Max font size that fits height: each slot is contentH/n, font fills ~72% of slot
    const slotH = contentH / n;
    const maxFontFromHeight = Math.floor(slotH * 0.72);

    // Max font size that fits width
    let maxFontFromWidth = maxFontFromHeight;
    try {
      if (typeof window !== "undefined" && typeof document !== "undefined") {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.font = `${maxFontFromHeight}px Monospace, 'Sometype Mono', monospace`;
          const widest = Math.max(
            ...words.map((w) => ctx.measureText(w).width),
          );
          if (widest > maxWidth) {
            maxFontFromWidth = Math.floor(
              maxFontFromHeight * (maxWidth / widest),
            );
          }
        }
      }
    } catch (_) {
      /* ignore */
    }

    const fontSize = Math.max(
      18,
      Math.min(maxFontFromHeight, maxFontFromWidth),
    );
    const lineSpacing = slotH;
    // Center the block: top of first glyph = boxY + padding + (contentH - n*lineSpacing)/2 + fontSize*0.8
    const blockTop = boxY + padding + (contentH - n * lineSpacing) / 2;
    const startY = Math.round(blockTop + lineSpacing * 0.5 + fontSize * 0.35);

    return { fontSize, lineSpacing: Math.round(lineSpacing), startY };
  }

  const teacherImageHref =
    techybaraImages.teacher || "/assets/techybara/teacher.png";
  const peekOutImageHref =
    techybaraImages.peekOut || "/assets/techybara/peek out.png";

  const topTextInfo = getTitleLayout(top.word);
  const bottomTextInfo = getTitleLayout(bottom.word);
  const topTabooLayout = getTabooLayout(top.taboo);
  const bottomTabooLayout = getTabooLayout(bottom.taboo);
  // Use the smaller font size for both halves so the card looks uniform
  const uniformTabooFontSize = Math.min(
    topTabooLayout.fontSize,
    bottomTabooLayout.fontSize,
  );
  topTabooLayout.fontSize = uniformTabooFontSize;
  bottomTabooLayout.fontSize = uniformTabooFontSize;

  // Generate unique IDs
  const uniqueId = `svg_${Math.random().toString(36).substr(2, 9)}`;
  const patternId = `binaryPattern_${uniqueId}`;
  const blurId = `blur_${uniqueId}`;

  // Generate the complete SVG markup
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="610" height="910" viewBox="0 0 610 910" version="1.1" shape-rendering="geometricPrecision" text-rendering="geometricPrecision">
  <defs>
    <style><![CDATA[
      ${fontFaceCSS}
    ]]></style>
    <pattern id="${patternId}" width="610" height="80" patternUnits="userSpaceOnUse">
      <text x="0" y="35" font-family="Monospace, 'Sometype Mono', monospace" font-size="28" fill="rgba(255, 255, 255, 0.18)">0101010011101010001110101001010100111010100011101010010101001110101000111010100101010011101010001110101001</text>
      <text x="0" y="70" font-family="Monospace, 'Sometype Mono', monospace" font-size="28" fill="rgba(255, 255, 255, 0.18)">1010100111010100011101010010101001110101000111010100101010011101010001110101001010100111010100011101010010</text>
    </pattern>
    <filter id="${blurId}"><feGaussianBlur stdDeviation="0.8"/></filter>
  </defs>
  <rect x="0" y="0" width="610" height="910" fill="${background}"/>
  <g transform="translate(55,50)">
    <rect x="0" y="0" width="500" height="810" rx="40" ry="40" fill="${baseColor}"/>
    <rect x="0" y="0" width="500" height="810" rx="40" ry="40" fill="url(#${patternId})" filter="url(#${blurId})"/>
    <g id="top-half">
      ${renderTitle("topWordText", topTextInfo)}
      <rect x="50" y="140" width="400" height="250" rx="20" ry="20" fill="white" opacity="0.85"/>
      ${top.taboo
        .map(
          (w, i) =>
            `<text x="250" y="${topTabooLayout.startY + i * topTabooLayout.lineSpacing}" text-anchor="middle" font-family="Monospace, 'Sometype Mono', monospace" font-size="${topTabooLayout.fontSize}" fill="#062E35">${escapeXml(w)}</text>`,
        )
        .join("")}
      <image href="${teacherImageHref}" x="400" y="320" width="80" height="80"/>
    </g>
    <g id="bottom-half" transform="translate(500,810) rotate(180)">
      ${renderTitle("bottomWordText", bottomTextInfo)}
      <rect x="50" y="140" width="400" height="250" rx="20" ry="20" fill="white" opacity="0.85"/>
      ${bottom.taboo
        .map(
          (w, i) =>
            `<text x="250" y="${bottomTabooLayout.startY + i * bottomTabooLayout.lineSpacing}" text-anchor="middle" font-family="Monospace, 'Sometype Mono', monospace" font-size="${bottomTabooLayout.fontSize}" fill="#062E35">${escapeXml(w)}</text>`,
        )
        .join("")}
      <image href="${peekOutImageHref}" x="420" y="280" width="90" height="70"/>
    </g>
  </g>
</svg>`;

  return svg;
}

export async function generateMultipleCardSVGs(
  cards: TabooCard[],
  options: Partial<CardGenerationOptions> = {},
): Promise<string[]> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Generate all SVGs in parallel
  const svgPromises = cards.map((card) => generateCardSVG(card, opts));
  return Promise.all(svgPromises);
}

// Backward compatibility exports
export const generateSVG = generateCardSVG;
export const generateMultipleSVGs = generateMultipleCardSVGs;
