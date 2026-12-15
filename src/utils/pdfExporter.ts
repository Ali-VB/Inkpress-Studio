import { jsPDF } from 'jspdf';
import { ComicPage, ComicPanel, ComicProject, SpeechBubble } from '../types/comic';
import { COMIC_STYLES } from '../data/studioData';

const PAGE_W = 1400;
const PAGE_H = 1980;
const MARGIN = 68;
const GUTTER = 24;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Handle unusually long single tokens
      if (ctx.measureText(word).width > maxWidth) {
        let slice = '';
        for (const ch of word) {
          if (ctx.measureText(slice + ch).width > maxWidth && slice) {
            lines.push(slice);
            slice = ch;
          } else {
            slice += ch;
          }
        }
        current = slice;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawStarburstPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  spikes = 14
) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes;
    const factor = i % 2 === 0 ? 1.08 : 0.88;
    const px = cx + Math.cos(angle) * rx * factor;
    const py = cy + Math.sin(angle) * ry * factor;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computePanelRects(
  page: ComicPage,
  areaX: number,
  areaY: number,
  areaW: number,
  areaH: number,
  isRtl: boolean
): Rect[] {
  const count = page.panels.length;
  if (count === 1) {
    return [{ x: areaX, y: areaY, w: areaW, h: areaH }];
  }

  if (count === 2) {
    const rowH = (areaH - GUTTER) / 2;
    return [
      { x: areaX, y: areaY, w: areaW, h: rowH },
      { x: areaX, y: areaY + rowH + GUTTER, w: areaW, h: rowH },
    ];
  }

  if (count === 3) {
    if (page.layout === 'hero-top') {
      const topH = areaH * 0.52;
      const botH = areaH - topH - GUTTER;
      const halfW = (areaW - GUTTER) / 2;
      const leftRect = { x: areaX, y: areaY + topH + GUTTER, w: halfW, h: botH };
      const rightRect = { x: areaX + halfW + GUTTER, y: areaY + topH + GUTTER, w: halfW, h: botH };
      return [
        { x: areaX, y: areaY, w: areaW, h: topH },
        isRtl ? rightRect : leftRect,
        isRtl ? leftRect : rightRect,
      ];
    }
    const rowH = (areaH - GUTTER * 2) / 3;
    return [0, 1, 2].map((i) => ({
      x: areaX,
      y: areaY + i * (rowH + GUTTER),
      w: areaW,
      h: rowH,
    }));
  }

  // Default 4 panels (2x2 grid)
  const colW = (areaW - GUTTER) / 2;
  const rowH = (areaH - GUTTER) / 2;
  const c0 = isRtl ? areaX + colW + GUTTER : areaX;
  const c1 = isRtl ? areaX : areaX + colW + GUTTER;

  const rects: Rect[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 2);
    const col = i % 2;
    rects.push({
      x: col === 0 ? c0 : c1,
      y: areaY + row * (rowH + GUTTER),
      w: colW,
      h: rowH,
    });
  }
  return rects;
}

function drawBubbleOnCanvas(
  ctx: CanvasRenderingContext2D,
  bubble: SpeechBubble,
  panelRect: Rect,
  isRtl: boolean,
  captionHeightOffsetTop: number,
  captionHeightOffsetBottom: number
) {
  if (!bubble.text.trim()) return;

  const fontFamily = isRtl
    ? '"Vazirmatn", sans-serif'
    : '"Plus Jakarta Sans", "Bricolage Grotesque", sans-serif';
  const fontSize = Math.max(19, Math.min(24, Math.round(panelRect.w * 0.034)));
  const lineHeight = fontSize * 1.38;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  ctx.direction = isRtl ? 'rtl' : 'ltr';

  const maxBubbleW = Math.min(panelRect.w * 0.62, 390);
  const padX = 22;
  const padY = 16;
  const lines = wrapTextLines(ctx, bubble.text, maxBubbleW - padX * 2);
  if (lines.length === 0) {
    ctx.restore();
    return;
  }

  let widestLine = 0;
  for (const line of lines) {
    widestLine = Math.max(widestLine, ctx.measureText(line).width);
  }

  const boxW = Math.max(130, Math.min(maxBubbleW, widestLine + padX * 2));
  const boxH = lines.length * lineHeight + padY * 2;
  const inset = 18;

  let bx = panelRect.x + inset;
  if (bubble.position === 'top-right' || bubble.position === 'bottom-right') {
    bx = panelRect.x + panelRect.w - boxW - inset;
  }

  let by = panelRect.y + inset + captionHeightOffsetTop;
  if (bubble.position === 'bottom-left' || bubble.position === 'bottom-right') {
    by = panelRect.y + panelRect.h - boxH - inset - captionHeightOffsetBottom;
  }

  // Clamp inside panel
  bx = Math.max(panelRect.x + 12, Math.min(bx, panelRect.x + panelRect.w - boxW - 12));
  by = Math.max(panelRect.y + 12, Math.min(by, panelRect.y + panelRect.h - boxH - 12));

  // Offset comic ink shadow
  ctx.fillStyle = 'rgba(20, 20, 19, 0.16)';
  if (bubble.type === 'shout') {
    drawStarburstPath(ctx, bx + boxW / 2 + 4, by + boxH / 2 + 4, boxW * 0.56, boxH * 0.62);
    ctx.fill();
  } else {
    drawRoundedRectPath(ctx, bx + 4, by + 4, boxW, boxH, bubble.type === 'thought' ? 28 : 20);
    ctx.fill();
  }

  // Bubble shape + pointer
  ctx.fillStyle = bubble.type === 'shout' ? '#FEF08A' : '#FFFFFF';
  ctx.strokeStyle = '#141413';
  ctx.lineWidth = 3;

  if (bubble.type === 'shout') {
    drawStarburstPath(ctx, bx + boxW / 2, by + boxH / 2, boxW * 0.56, boxH * 0.62);
    ctx.fill();
    ctx.stroke();
  } else {
    drawRoundedRectPath(ctx, bx, by, boxW, boxH, bubble.type === 'thought' ? 28 : 20);
    ctx.fill();
    ctx.stroke();

    const isTop = bubble.position.startsWith('top');
    const isLeft = bubble.position.endsWith('left');
    const anchorX = isLeft ? bx + Math.min(48, boxW * 0.32) : bx + boxW - Math.min(48, boxW * 0.32);

    if (bubble.type === 'speech') {
      const tipY = isTop ? by + boxH + 18 : by - 18;
      const baseY = isTop ? by + boxH - 2 : by + 2;
      const tipX = isLeft ? anchorX + 12 : anchorX - 12;

      ctx.beginPath();
      ctx.moveTo(anchorX - 10, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(anchorX + 12, baseY);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // Cover inner stroke seamlessly and draw tail sides
      ctx.beginPath();
      ctx.moveTo(anchorX - 10, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(anchorX + 12, baseY);
      ctx.stroke();
    } else if (bubble.type === 'thought') {
      const dirY = isTop ? 1 : -1;
      const startY = isTop ? by + boxH + 9 : by - 9;
      ctx.beginPath();
      ctx.arc(anchorX, startY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(anchorX + (isLeft ? 8 : -8), startY + 12 * dirY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Text inside bubble
  ctx.fillStyle = '#141413';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textCenterX = bx + boxW / 2;
  const firstLineY = by + boxH / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, textCenterX, firstLineY + idx * lineHeight);
  });

  ctx.restore();
}

function drawCaptionOnCanvas(
  ctx: CanvasRenderingContext2D,
  panel: ComicPanel,
  panelRect: Rect,
  isRtl: boolean
): { topOffset: number; bottomOffset: number } {
  const caption = panel.caption?.trim();
  if (!caption) return { topOffset: 0, bottomOffset: 0 };

  const fontFamily = isRtl
    ? '"Vazirmatn", sans-serif'
    : '"Plus Jakarta Sans", sans-serif';
  const fontSize = Math.max(18, Math.min(22, Math.round(panelRect.w * 0.03)));
  const lineHeight = fontSize * 1.35;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  ctx.direction = isRtl ? 'rtl' : 'ltr';

  const maxCapW = panelRect.w - 36;
  const padX = 16;
  const padY = 10;
  const lines = wrapTextLines(ctx, caption, maxCapW - padX * 2);

  let widest = 0;
  for (const line of lines) widest = Math.max(widest, ctx.measureText(line).width);

  const boxW = Math.min(maxCapW, widest + padX * 2);
  const boxH = lines.length * lineHeight + padY * 2;
  const inset = 14;
  const bx = isRtl ? panelRect.x + panelRect.w - boxW - inset : panelRect.x + inset;
  const isBottom = panel.captionPosition === 'bottom';
  const by = isBottom ? panelRect.y + panelRect.h - boxH - inset : panelRect.y + inset;

  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#141413';
  ctx.lineWidth = 2.5;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeRect(bx, by, boxW, boxH);

  ctx.fillStyle = '#141413';
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.textBaseline = 'middle';
  const textX = isRtl ? bx + boxW - padX : bx + padX;
  const firstY = by + padY + lineHeight / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, textX, firstY + idx * lineHeight);
  });

  ctx.restore();
  return isBottom
    ? { topOffset: 0, bottomOffset: boxH + 10 }
    : { topOffset: boxH + 10, bottomOffset: 0 };
}

async function renderCoverCanvas(comic: ComicProject): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  const isRtl = comic.language === 'fa';
  const displayFont = isRtl
    ? '"Vazirmatn", sans-serif'
    : '"Bricolage Grotesque", sans-serif';
  const bodyFont = isRtl
    ? '"Vazirmatn", sans-serif'
    : '"Plus Jakarta Sans", sans-serif';

  // Archival paper base
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  const artX = MARGIN;
  const artY = MARGIN;
  const artW = PAGE_W - MARGIN * 2;
  const artH = PAGE_H - MARGIN * 2;

  ctx.fillStyle = '#141413';
  ctx.fillRect(artX, artY, artW, artH);

  const fallbackImg = comic.coverImageDataUrl || comic.pages[0]?.panels[0]?.imageDataUrl;
  if (fallbackImg) {
    try {
      const img = await loadImage(fallbackImg);
      ctx.save();
      ctx.beginPath();
      ctx.rect(artX, artY, artW, artH);
      ctx.clip();
      drawImageCover(ctx, img, artX, artY, artW, artH);
      ctx.restore();
    } catch {
      // keep solid dark backing
    }
  }

  // Editorial top & bottom contrast scrims
  const topGrad = ctx.createLinearGradient(0, artY, 0, artY + 620);
  topGrad.addColorStop(0, 'rgba(20, 20, 19, 0.90)');
  topGrad.addColorStop(0.7, 'rgba(20, 20, 19, 0.55)');
  topGrad.addColorStop(1, 'rgba(20, 20, 19, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(artX, artY, artW, 620);

  const botGrad = ctx.createLinearGradient(0, artY + artH - 420, 0, artY + artH);
  botGrad.addColorStop(0, 'rgba(20, 20, 19, 0)');
  botGrad.addColorStop(0.5, 'rgba(20, 20, 19, 0.65)');
  botGrad.addColorStop(1, 'rgba(20, 20, 19, 0.92)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(artX, artY + artH - 420, artW, 420);

  // Outer comic border
  ctx.strokeStyle = '#141413';
  ctx.lineWidth = 6;
  ctx.strokeRect(artX, artY, artW, artH);

  ctx.save();
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = isRtl ? 'right' : 'left';
  const textAnchorX = isRtl ? artX + artW - 64 : artX + 64;
  const maxTextW = artW - 128;

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 84px ${displayFont}`;
  const titleLines = wrapTextLines(ctx, comic.title, maxTextW);
  let cursorY = artY + 135;
  for (const line of titleLines) {
    ctx.fillText(line, textAnchorX, cursorY);
    cursorY += 102;
  }

  // Subtitle
  if (comic.subtitle) {
    ctx.fillStyle = '#FCD34D';
    ctx.font = `600 32px ${bodyFont}`;
    const subLines = wrapTextLines(ctx, comic.subtitle, maxTextW);
    cursorY += 14;
    for (const line of subLines) {
      ctx.fillText(line, textAnchorX, cursorY);
      cursorY += 44;
    }
  }

  // Bottom Synopsis & Colophon
  const styleObj = COMIC_STYLES.find((s) => s.id === comic.styleId);
  const styleLabel =
    comic.styleId === 'custom'
      ? comic.customStylePrompt?.slice(0, 32) || 'Custom Style'
      : styleObj
      ? styleObj.name
      : comic.styleId;
  const metaText =
    comic.language === 'fa'
      ? `${styleLabel}  ·  ${comic.pages.length} صفحه`
      : `${styleLabel}  ·  ${comic.pages.length} Pages`;

  if (comic.synopsis) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = `400 26px ${bodyFont}`;
    const synLines = wrapTextLines(ctx, comic.synopsis, maxTextW).slice(0, 4);
    let synY = artY + artH - 110 - synLines.length * 38;
    for (const line of synLines) {
      ctx.fillText(line, textAnchorX, synY);
      synY += 38;
    }
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = `600 22px ${bodyFont}`;
  ctx.fillText(metaText, textAnchorX, artY + artH - 54);

  ctx.restore();
  return canvas;
}

async function renderComicPageCanvas(
  comic: ComicProject,
  page: ComicPage,
  totalPages: number
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  const isRtl = comic.language === 'fa';
  const bodyFont = isRtl
    ? '"Vazirmatn", sans-serif'
    : '"Plus Jakarta Sans", sans-serif';

  // Crisp comic paper sheet
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Header metadata
  ctx.save();
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.fillStyle = '#5C5B57';
  ctx.font = `600 20px ${bodyFont}`;
  ctx.textBaseline = 'middle';

  const headerY = 44;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillText(comic.title, isRtl ? PAGE_W - MARGIN : MARGIN, headerY);

  const pageLabel = isRtl
    ? `صفحه ${page.pageNumber} از ${totalPages}`
    : `Page ${page.pageNumber} of ${totalPages}`;
  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillText(pageLabel, isRtl ? MARGIN : PAGE_W - MARGIN, headerY);
  ctx.restore();

  const areaX = MARGIN;
  const areaY = 78;
  const areaW = PAGE_W - MARGIN * 2;
  const areaH = PAGE_H - areaY - MARGIN;

  const rects = computePanelRects(page, areaX, areaY, areaW, areaH, isRtl);

  for (let i = 0; i < page.panels.length; i++) {
    const panel = page.panels[i];
    const rect = rects[i];
    if (!rect) continue;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    if (panel.imageDataUrl) {
      try {
        const img = await loadImage(panel.imageDataUrl);
        drawImageCover(ctx, img, rect.x, rect.y, rect.w, rect.h);
      } catch {
        ctx.fillStyle = '#F3F1EC';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      }
    } else {
      ctx.fillStyle = '#F3F1EC';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.fillStyle = '#787670';
      ctx.font = `500 22px ${bodyFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(panel.shotType, rect.x + rect.w / 2, rect.y + rect.h / 2);
    }

    const capOffsets = drawCaptionOnCanvas(ctx, panel, rect, isRtl);
    for (const bubble of panel.bubbles) {
      drawBubbleOnCanvas(
        ctx,
        bubble,
        rect,
        isRtl,
        capOffsets.topOffset,
        capOffsets.bottomOffset
      );
    }

    ctx.restore();

    // Crisp comic ink panel border
    ctx.strokeStyle = '#141413';
    ctx.lineWidth = 4;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  }

  return canvas;
}

export async function exportComicToPdf(
  comic: ComicProject,
  options: { includeCover: boolean }
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  let addedFirstPage = false;

  if (options.includeCover) {
    const coverCanvas = await renderCoverCanvas(comic);
    const coverData = coverCanvas.toDataURL('image/jpeg', 0.93);
    pdf.addImage(coverData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    addedFirstPage = true;
  }

  for (let i = 0; i < comic.pages.length; i++) {
    const page = comic.pages[i];
    if (addedFirstPage) {
      pdf.addPage('a4', 'portrait');
    }
    const pageCanvas = await renderComicPageCanvas(
      comic,
      page,
      comic.pages.length
    );
    const imgData = pageCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    addedFirstPage = true;
  }

  const safeTitle =
    comic.title
      .replace(/[^\p{L}\p{N}\-_ ]+/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 48) || 'inkpress-comic';

  pdf.save(`${safeTitle}.pdf`);
}
