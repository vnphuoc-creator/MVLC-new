import PptxGenJS from 'pptxgenjs';
import { exportSvgElementToPngDataUrl } from '../components/CorrectedLt2Schematic';
import { AHT_LOGO_URL, type DeckContent } from './slideData';

const NAVY = '223A82';
const TEAL = '14919B';
const TEAL_LIGHT = '7BE3EA';
const INK = '141D33';
const BODY = '334155';
const SOFT = 'EDF1F8';
const BORDER = 'CBD5E1';
const WHITE = 'FFFFFF';
const FONT = 'Arial';

async function imageSrcToDataUrl(src: string): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith('data:image/')) return src;
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function addSlideHeader(slide: PptxGenJS.Slide, tag: string, logoData: string | null) {
  slide.background = { color: WHITE };
  slide.addShape('rect', {
    x: 0.55,
    y: 0.38,
    w: Math.max(2.2, Math.min(4.8, tag.length * 0.13 + 0.5)),
    h: 0.38,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  slide.addText(tag.toUpperCase(), {
    x: 0.55,
    y: 0.38,
    w: Math.max(2.2, Math.min(4.8, tag.length * 0.13 + 0.5)),
    h: 0.38,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: WHITE,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  if (logoData) {
    slide.addImage({
      data: logoData,
      x: 8.15,
      y: 0.3,
      w: 1.3,
      h: 0.52,
      sizing: { type: 'contain', w: 1.3, h: 0.52 },
    });
  }
}

export async function exportDeckToPptx(
  deck: DeckContent,
  options?: { lt2SvgEl?: SVGSVGElement | null; liveSldSvgEl?: SVGSVGElement | null; onProgress?: (msg: string) => void }
): Promise<void> {
  const progress = options?.onProgress ?? (() => {});
  progress('Đang chuẩn bị hình ảnh chất lượng cao...');

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'AHT - Đội Điện nước Công trình';
  pptx.company = 'Công ty CP ĐTKT Nhà ga Quốc tế Đà Nẵng (AHT)';
  pptx.subject = 'Giới thiệu tổng quan hệ thống mạch vòng LC';
  pptx.title = 'Hệ thống Mạch vòng LC - AHT';

  const [
    logoData,
    s1ImgData,
    s2ImgData,
    s3ImgData,
    s4ImgData,
    s6Img1Data,
    s6Img2Data,
    s6Img3Data,
    s7ImgData,
  ] = await Promise.all([
    imageSrcToDataUrl(AHT_LOGO_URL),
    imageSrcToDataUrl(deck.s1Image),
    imageSrcToDataUrl(deck.s2Image),
    imageSrcToDataUrl(deck.s3Image),
    imageSrcToDataUrl(deck.s4Image),
    imageSrcToDataUrl(deck.s6Img1),
    imageSrcToDataUrl(deck.s6Img2),
    imageSrcToDataUrl(deck.s6Img3),
    imageSrcToDataUrl(deck.s7Image),
  ]);

  let lt2PngData: string | null = null;
  if (options?.lt2SvgEl) {
    progress('Đang xuất sơ đồ LT2 đã hiệu chỉnh...');
    try {
      lt2PngData = await exportSvgElementToPngDataUrl(options.lt2SvgEl, 2100, 1485);
    } catch {
      lt2PngData = null;
    }
  }

  let liveSldPngData: string | null = null;
  if (options?.liveSldSvgEl) {
    progress('Đang chụp sơ đồ mô phỏng...');
    try {
      liveSldPngData = await exportSvgElementToPngDataUrl(options.liveSldSvgEl, 2080, 1008);
    } catch {
      liveSldPngData = null;
    }
  }

  progress('Đang đóng gói các trang slide...');

  /* ===== SLIDE 1: COVER ===== */
  {
    const slide = pptx.addSlide();
    slide.background = { color: NAVY };
    // Right photo area (42%)
    if (s1ImgData) {
      slide.addImage({
        data: s1ImgData,
        x: 5.55,
        y: 0,
        w: 4.45,
        h: 5.625,
        sizing: { type: 'cover', w: 4.45, h: 5.625 },
      });
    }
    // Logo white badge
    slide.addShape('rect', { x: 0.6, y: 0.55, w: 1.95, h: 0.72, fill: { color: WHITE }, line: { color: WHITE, width: 0 } });
    if (logoData) {
      slide.addImage({
        data: logoData,
        x: 0.72,
        y: 0.64,
        w: 1.71,
        h: 0.54,
        sizing: { type: 'contain', w: 1.71, h: 0.54 },
      });
    }
    // Kicker dot + text
    slide.addShape('ellipse', { x: 0.6, y: 1.95, w: 0.22, h: 0.22, fill: { color: '19C4CF' }, line: { color: '19C4CF', width: 0 } });
    slide.addText(deck.s1Kicker.toUpperCase(), {
      x: 0.92,
      y: 1.9,
      w: 4.3,
      h: 0.34,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: TEAL_LIGHT,
    });
    // Hero Title
    slide.addText(`${deck.s1TitleLine1}\n${deck.s1TitleLine2}`, {
      x: 0.6,
      y: 2.28,
      w: 4.75,
      h: 1.65,
      fontFace: FONT,
      fontSize: 40,
      bold: true,
      color: WHITE,
      lineSpacingMultiple: 1.05,
    });
    // Subtitle
    slide.addText(deck.s1Subtitle, {
      x: 0.6,
      y: 3.98,
      w: 4.65,
      h: 0.85,
      fontFace: FONT,
      fontSize: 14,
      color: 'E2E8F0',
      lineSpacingMultiple: 1.25,
    });
    // Footer
    slide.addText(deck.s1Footer, {
      x: 0.6,
      y: 4.98,
      w: 4.75,
      h: 0.35,
      fontFace: FONT,
      fontSize: 10,
      color: 'CBD5E1',
    });
  }

  /* ===== SLIDE 2: PURPOSE & MEANING ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s2Tag, logoData);
    slide.addText(deck.s2Headline, {
      x: 0.55,
      y: 0.98,
      w: 8.9,
      h: 0.95,
      fontFace: FONT,
      fontSize: 27,
      bold: true,
      color: INK,
      lineSpacingMultiple: 1.12,
    });
    slide.addText(deck.s2Body, {
      x: 0.55,
      y: 2.02,
      w: 5.15,
      h: 1.45,
      fontFace: FONT,
      fontSize: 13.5,
      color: BODY,
      lineSpacingMultiple: 1.35,
    });
    if (s2ImgData) {
      slide.addImage({
        data: s2ImgData,
        x: 0.55,
        y: 3.55,
        w: 5.15,
        h: 1.65,
        sizing: { type: 'cover', w: 5.15, h: 1.65 },
      });
    }
    deck.s2Kpis.slice(0, 3).forEach((kpi, i) => {
      const y = 2.05 + i * 1.1;
      slide.addShape('rect', { x: 6.05, y, w: 3.4, h: 0.95, fill: { color: SOFT }, line: { color: SOFT, width: 0 } });
      slide.addText(kpi.value, {
        x: 6.3,
        y: y + 0.1,
        w: 2.9,
        h: 0.45,
        fontFace: FONT,
        fontSize: 28,
        bold: true,
        color: NAVY,
      });
      slide.addText(kpi.label, {
        x: 6.3,
        y: y + 0.56,
        w: 2.95,
        h: 0.34,
        fontFace: FONT,
        fontSize: 10.5,
        color: BODY,
      });
    });
  }

  /* ===== SLIDE 3: OVERALL ARCHITECTURE ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s3Tag, logoData);
    slide.addText(deck.s3Headline, {
      x: 0.55,
      y: 0.95,
      w: 8.9,
      h: 0.82,
      fontFace: FONT,
      fontSize: 24,
      bold: true,
      color: INK,
    });
    // Left LT1 block
    slide.addShape('rect', { x: 0.55, y: 1.98, w: 2.25, h: 1.85, fill: { color: SOFT }, line: { color: BORDER, width: 0.75 } });
    slide.addText('PHÒNG LT1', { x: 0.72, y: 2.12, w: 1.9, h: 0.25, fontFace: FONT, fontSize: 9.5, bold: true, color: TEAL });
    slide.addText(deck.s3LeftTitle, { x: 0.72, y: 2.38, w: 1.9, h: 0.35, fontFace: FONT, fontSize: 14, bold: true, color: NAVY });
    slide.addText(`${deck.s3LeftLine1}\n${deck.s3LeftLine2}\n${deck.s3LeftLine3}`, {
      x: 0.72,
      y: 2.8,
      w: 1.95,
      h: 0.9,
      fontFace: FONT,
      fontSize: 10,
      color: BODY,
      lineSpacingMultiple: 1.35,
    });
    // Center 52S4 bridge
    slide.addShape('line', { x: 2.8, y: 2.9, w: 0.22, h: 0, line: { color: NAVY, width: 2 } });
    slide.addShape('rect', { x: 3.02, y: 2.68, w: 0.75, h: 0.44, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
    slide.addText(deck.s3MidLabel, { x: 3.02, y: 2.68, w: 0.75, h: 0.44, fontFace: FONT, fontSize: 11, bold: true, color: WHITE, align: 'center', valign: 'middle' });
    slide.addText(deck.s3MidSub, { x: 2.82, y: 3.16, w: 1.15, h: 0.25, fontFace: FONT, fontSize: 7.5, color: BODY, align: 'center' });
    slide.addShape('line', { x: 3.77, y: 2.9, w: 0.22, h: 0, line: { color: NAVY, width: 2 } });
    // Right LT2 block
    slide.addShape('rect', { x: 3.99, y: 1.98, w: 2.25, h: 1.85, fill: { color: SOFT }, line: { color: BORDER, width: 0.75 } });
    slide.addText('PHÒNG LT2', { x: 4.16, y: 2.12, w: 1.9, h: 0.25, fontFace: FONT, fontSize: 9.5, bold: true, color: TEAL });
    slide.addText(deck.s3RightTitle, { x: 4.16, y: 2.38, w: 1.9, h: 0.35, fontFace: FONT, fontSize: 14, bold: true, color: NAVY });
    slide.addText(`${deck.s3RightLine1}\n${deck.s3RightLine2}\n${deck.s3RightLine3}`, {
      x: 4.16,
      y: 2.8,
      w: 1.95,
      h: 0.9,
      fontFace: FONT,
      fontSize: 10,
      color: BODY,
      lineSpacingMultiple: 1.35,
    });
    // Bottom 3 stats
    deck.s3Stats.slice(0, 3).forEach((s, i) => {
      const x = 0.55 + i * 1.95;
      slide.addShape('rect', { x, y: 4.1, w: 1.8, h: 1.02, fill: { color: SOFT }, line: { color: SOFT, width: 0 } });
      slide.addText(s.value, { x: x + 0.14, y: 4.24, w: 1.54, h: 0.38, fontFace: FONT, fontSize: 13.5, bold: true, color: NAVY });
      slide.addText(s.label, { x: x + 0.14, y: 4.64, w: 1.54, h: 0.4, fontFace: FONT, fontSize: 9.5, color: BODY });
    });
    // Right photo
    if (s3ImgData) {
      slide.addImage({
        data: s3ImgData,
        x: 6.52,
        y: 1.98,
        w: 2.93,
        h: 3.14,
        sizing: { type: 'cover', w: 2.93, h: 3.14 },
      });
      slide.addShape('rect', { x: 6.52, y: 4.54, w: 2.93, h: 0.58, fill: { color: '0F172A', transparency: 25 }, line: { width: 0 } });
      slide.addText(deck.s3ImageCaption, { x: 6.64, y: 4.58, w: 2.7, h: 0.5, fontFace: FONT, fontSize: 8.5, color: WHITE, valign: 'middle' });
    }
  }

  /* ===== SLIDE 4: AS-BUILT LT1 ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s4Tag, logoData);
    slide.addText(deck.s4Headline, { x: 0.55, y: 0.9, w: 8.9, h: 0.52, fontFace: FONT, fontSize: 22, bold: true, color: INK });
    if (s4ImgData) {
      slide.addShape('rect', { x: 0.55, y: 1.5, w: 6.35, h: 3.72, fill: { color: WHITE }, line: { color: BORDER, width: 0.75 } });
      slide.addImage({
        data: s4ImgData,
        x: 0.62,
        y: 1.56,
        w: 6.2,
        h: 3.6,
        sizing: { type: 'contain', w: 6.2, h: 3.6 },
      });
    }
    deck.s4Notes.slice(0, 3).forEach((n, i) => {
      const y = 1.5 + i * 1.13;
      slide.addShape('rect', { x: 7.12, y, w: 2.33, h: 1.0, fill: { color: SOFT }, line: { color: SOFT, width: 0 } });
      slide.addText(n.kicker, { x: 7.28, y: y + 0.1, w: 2.0, h: 0.2, fontFace: FONT, fontSize: 9, bold: true, color: TEAL });
      slide.addText(n.title, { x: 7.28, y: y + 0.3, w: 2.0, h: 0.28, fontFace: FONT, fontSize: 12, bold: true, color: NAVY });
      slide.addText(n.desc, { x: 7.28, y: y + 0.58, w: 2.02, h: 0.38, fontFace: FONT, fontSize: 9.5, color: BODY });
    });
    slide.addText(deck.s4FooterRef, { x: 7.12, y: 4.95, w: 2.35, h: 0.28, fontFace: FONT, fontSize: 8.2, color: '64748B' });
  }

  /* ===== SLIDE 5: AS-BUILT LT2 (CORRECTED!) ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s5Tag, logoData);
    slide.addText(deck.s5Headline, { x: 0.55, y: 0.9, w: 8.9, h: 0.52, fontFace: FONT, fontSize: 22, bold: true, color: INK });
    slide.addShape('rect', { x: 0.55, y: 1.5, w: 6.35, h: 3.72, fill: { color: WHITE }, line: { color: BORDER, width: 0.75 } });
    if (lt2PngData) {
      slide.addImage({
        data: lt2PngData,
        x: 0.62,
        y: 1.56,
        w: 6.2,
        h: 3.6,
        sizing: { type: 'contain', w: 6.2, h: 3.6 },
      });
    } else {
      slide.addText('Sơ đồ LT2 (đã hiệu chỉnh: 437 → 7T → 52T7 → PTB-04 · 443 → 13T → 52T13 → PTB-03)', {
        x: 0.9,
        y: 2.8,
        w: 5.6,
        h: 0.9,
        fontFace: FONT,
        fontSize: 13,
        color: NAVY,
        align: 'center',
      });
    }
    deck.s5Notes.slice(0, 3).forEach((n, i) => {
      const y = 1.5 + i * 1.13;
      slide.addShape('rect', { x: 7.12, y, w: 2.33, h: 1.0, fill: { color: SOFT }, line: { color: SOFT, width: 0 } });
      slide.addText(n.kicker, { x: 7.28, y: y + 0.1, w: 2.0, h: 0.2, fontFace: FONT, fontSize: 9, bold: true, color: TEAL });
      slide.addText(n.title, { x: 7.28, y: y + 0.3, w: 2.0, h: 0.28, fontFace: FONT, fontSize: 12, bold: true, color: NAVY });
      slide.addText(n.desc, { x: 7.28, y: y + 0.58, w: 2.02, h: 0.38, fontFace: FONT, fontSize: 9.5, color: BODY });
    });
    slide.addText(deck.s5FooterRef, { x: 7.12, y: 4.95, w: 2.35, h: 0.28, fontFace: FONT, fontSize: 8.2, color: '64748B' });
  }

  /* ===== SLIDE 6: REAL ACB CABINETS ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s6Tag, logoData);
    slide.addText(deck.s6Headline, { x: 0.55, y: 0.92, w: 8.9, h: 0.58, fontFace: FONT, fontSize: 23, bold: true, color: INK });
    const cols = [
      { data: s6Img1Data, cap: deck.s6Img1Cap },
      { data: s6Img2Data, cap: deck.s6Img2Cap },
      { data: s6Img3Data, cap: deck.s6Img3Cap },
    ];
    cols.forEach((col, i) => {
      const x = 0.55 + i * 3.04;
      slide.addShape('rect', { x, y: 1.62, w: 2.82, h: 3.12, fill: { color: SOFT }, line: { color: BORDER, width: 0.75 } });
      if (col.data) {
        slide.addImage({
          data: col.data,
          x: x + 0.04,
          y: 1.66,
          w: 2.74,
          h: 3.04,
          sizing: { type: 'cover', w: 2.74, h: 3.04 },
        });
      }
      slide.addText(col.cap, {
        x,
        y: 4.82,
        w: 2.82,
        h: 0.45,
        fontFace: FONT,
        fontSize: 9.5,
        bold: true,
        color: INK,
        align: 'center',
      });
    });
  }

  /* ===== SLIDE 7: GENERATOR BACKUP OVERVIEW ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s7Tag, logoData);
    slide.addText(deck.s7Headline, { x: 0.55, y: 0.92, w: 8.9, h: 0.72, fontFace: FONT, fontSize: 23, bold: true, color: INK });
    if (s7ImgData) {
      slide.addImage({
        data: s7ImgData,
        x: 0.55,
        y: 1.76,
        w: 4.95,
        h: 3.45,
        sizing: { type: 'cover', w: 4.95, h: 3.45 },
      });
      slide.addShape('rect', { x: 0.55, y: 4.72, w: 4.95, h: 0.49, fill: { color: '0F172A', transparency: 25 }, line: { width: 0 } });
      slide.addText(deck.s7ImageCaption, { x: 0.7, y: 4.76, w: 4.65, h: 0.41, fontFace: FONT, fontSize: 9.5, color: WHITE, valign: 'middle' });
    }
    slide.addText(deck.s7Body, { x: 5.75, y: 1.76, w: 3.7, h: 1.15, fontFace: FONT, fontSize: 11.5, color: BODY, lineSpacingMultiple: 1.3 });
    deck.s7Points.slice(0, 3).forEach((p, i) => {
      const y = 3.0 + i * 0.76;
      slide.addShape('rect', { x: 5.75, y, w: 3.7, h: 0.67, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(`${p.kicker.toUpperCase()}  ·  ${p.title}`, { x: 5.92, y: y + 0.08, w: 3.38, h: 0.24, fontFace: FONT, fontSize: 9.5, bold: true, color: NAVY });
      slide.addText(p.desc, { x: 5.92, y: y + 0.32, w: 3.38, h: 0.28, fontFace: FONT, fontSize: 9.5, color: BODY });
    });
  }

  /* ===== SLIDE 8: INTERLOCK & SAFETY OVERVIEW ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s8Tag, logoData);
    slide.addText(deck.s8Headline, { x: 0.55, y: 0.95, w: 8.9, h: 0.78, fontFace: FONT, fontSize: 24, bold: true, color: INK });
    deck.s8Cards.slice(0, 3).forEach((card, i) => {
      const x = 0.55 + i * 3.04;
      slide.addShape('rect', { x, y: 1.98, w: 2.82, h: 2.28, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(card.kicker.toUpperCase(), { x: x + 0.22, y: 2.18, w: 2.38, h: 0.25, fontFace: FONT, fontSize: 9.2, bold: true, color: TEAL });
      slide.addText(card.title, { x: x + 0.22, y: 2.48, w: 2.38, h: 0.55, fontFace: FONT, fontSize: 15, bold: true, color: NAVY });
      slide.addText(card.desc, { x: x + 0.22, y: 3.12, w: 2.38, h: 0.98, fontFace: FONT, fontSize: 10.5, color: BODY, lineSpacingMultiple: 1.32 });
    });
    // Bottom navy callout banner
    slide.addShape('rect', { x: 0.55, y: 4.5, w: 8.9, h: 0.72, fill: { color: NAVY }, line: { width: 0 } });
    slide.addText(deck.s8BannerLabel.toUpperCase(), {
      x: 0.75,
      y: 4.58,
      w: 2.3,
      h: 0.56,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: TEAL_LIGHT,
      valign: 'middle',
    });
    slide.addText(deck.s8BannerText, {
      x: 3.1,
      y: 4.58,
      w: 6.1,
      h: 0.56,
      fontFace: FONT,
      fontSize: 10.8,
      color: WHITE,
      valign: 'middle',
    });
  }

  /* ===== SLIDE 9: INTERACTIVE SIMULATOR SNAPSHOT & LINK ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, 'Mô phỏng vận hành trực tiếp', logoData);
    slide.addText('Mô phỏng trực quan các kịch bản chuyển nguồn mạch vòng LC', {
      x: 0.55,
      y: 0.88,
      w: 8.9,
      h: 0.48,
      fontFace: FONT,
      fontSize: 21,
      bold: true,
      color: INK,
    });
    slide.addShape('rect', { x: 0.55, y: 1.44, w: 8.9, h: 3.35, fill: { color: 'F8FAFC' }, line: { color: BORDER, width: 0.75 } });
    if (liveSldPngData) {
      slide.addImage({
        data: liveSldPngData,
        x: 0.62,
        y: 1.5,
        w: 8.76,
        h: 3.23,
        sizing: { type: 'contain', w: 8.76, h: 3.23 },
      });
    } else {
      slide.addText('Sơ đồ mô phỏng tương tác trực tiếp trên web', {
        x: 1,
        y: 2.8,
        w: 8,
        h: 0.6,
        fontFace: FONT,
        fontSize: 16,
        color: NAVY,
        align: 'center',
      });
    }
    const simUrl = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://vnphuoc-creator.github.io/MVLC-new/';
    slide.addShape('rect', { x: 0.55, y: 4.88, w: 8.9, h: 0.46, fill: { color: SOFT }, line: { width: 0 } });
    slide.addText(
      [
        { text: 'Mở bản mô phỏng tương tác trực tiếp:  ', options: { bold: true, color: NAVY } },
        { text: simUrl, options: { color: TEAL, underline: { style: 'sng' }, hyperlink: { url: simUrl } } },
      ],
      { x: 0.72, y: 4.88, w: 8.55, h: 0.46, fontFace: FONT, fontSize: 10.5, valign: 'middle' }
    );
  }

  progress('Đang lưu file AHT_He_thong_mach_vong_LC.pptx...');
  await pptx.writeFile({ fileName: 'AHT_He_thong_mach_vong_LC.pptx' });
}
