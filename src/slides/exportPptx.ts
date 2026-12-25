import PptxGenJS from 'pptxgenjs';
import { exportSvgElementToPngDataUrl } from '../components/CorrectedLt2Schematic';
import { AHT_LOGO_URL, type DeckContent } from './slideData';

const NAVY = '223A82';
const NAVY_DARK = '1B2A63';
const TEAL = '14919B';
const TEAL_LIGHT = '7BE3EA';
const INK = '141D33';
const BODY = '334155';
const SOFT = 'EFF3FA';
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
  const tagW = Math.max(2.2, Math.min(4.8, tag.length * 0.13 + 0.5));
  slide.addShape('rect', {
    x: 0.55,
    y: 0.34,
    w: tagW,
    h: 0.36,
    fill: { color: NAVY },
    line: { color: NAVY, width: 0 },
  });
  slide.addText(tag.toUpperCase(), {
    x: 0.55,
    y: 0.34,
    w: tagW,
    h: 0.36,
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
      y: 0.27,
      w: 1.3,
      h: 0.5,
      sizing: { type: 'contain', w: 1.3, h: 0.5 },
    });
  }
}

export async function exportDeckToPptx(
  deck: DeckContent,
  options?: { liveSldSvgEl?: SVGSVGElement | null; onProgress?: (msg: string) => void }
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
    s3Lt1Data,
    s3Lt2Data,
    s4ImgData,
    s5ImgData,
    s6Img1Data,
    s6Img2Data,
    s6Img3Data,
    s7ImgData,
  ] = await Promise.all([
    imageSrcToDataUrl(AHT_LOGO_URL),
    imageSrcToDataUrl(deck.s1Image),
    imageSrcToDataUrl(deck.s2Image),
    imageSrcToDataUrl(deck.s3Lt1Image),
    imageSrcToDataUrl(deck.s3Lt2Image),
    imageSrcToDataUrl(deck.s4Image),
    imageSrcToDataUrl(deck.s5Image),
    imageSrcToDataUrl(deck.s6Img1),
    imageSrcToDataUrl(deck.s6Img2),
    imageSrcToDataUrl(deck.s6Img3),
    imageSrcToDataUrl(deck.s7Image),
  ]);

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
      y: 0.92,
      w: 8.9,
      h: 0.9,
      fontFace: FONT,
      fontSize: 26,
      bold: true,
      color: INK,
      lineSpacingMultiple: 1.12,
    });
    slide.addText(deck.s2Body, {
      x: 0.55,
      y: 1.94,
      w: 5.15,
      h: 1.38,
      fontFace: FONT,
      fontSize: 13,
      color: BODY,
      lineSpacingMultiple: 1.35,
    });
    if (s2ImgData) {
      slide.addImage({
        data: s2ImgData,
        x: 0.55,
        y: 3.4,
        w: 5.15,
        h: 1.8,
        sizing: { type: 'cover', w: 5.15, h: 1.8 },
      });
    }
    deck.s2Kpis.slice(0, 3).forEach((kpi, i) => {
      const y = 1.94 + i * 1.13;
      slide.addShape('rect', { x: 6.0, y, w: 3.45, h: 1.0, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(kpi.value, {
        x: 6.26,
        y: y + 0.11,
        w: 2.95,
        h: 0.45,
        fontFace: FONT,
        fontSize: 28,
        bold: true,
        color: NAVY,
      });
      slide.addText(kpi.label, {
        x: 6.26,
        y: y + 0.58,
        w: 2.98,
        h: 0.34,
        fontFace: FONT,
        fontSize: 10.5,
        color: BODY,
      });
    });
  }

  /* ===== SLIDE 3: OVERALL ARCHITECTURE (EXACT REFERENCE + REAL LT1/LT2 PHOTOS) ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s3Tag, logoData);
    slide.addText(deck.s3Headline, {
      x: 0.55,
      y: 0.84,
      w: 8.9,
      h: 0.68,
      fontFace: FONT,
      fontSize: 22,
      bold: true,
      color: INK,
    });

    // Two room bars
    slide.addShape('rect', { x: 0.55, y: 1.62, w: 4.35, h: 0.34, fill: { color: NAVY }, line: { width: 0 } });
    slide.addText(deck.s3Lt1Label.toUpperCase(), {
      x: 0.55,
      y: 1.62,
      w: 4.35,
      h: 0.34,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: WHITE,
      align: 'center',
      valign: 'middle',
    });

    slide.addShape('rect', { x: 5.1, y: 1.62, w: 4.35, h: 0.34, fill: { color: NAVY_DARK }, line: { width: 0 } });
    slide.addText(deck.s3Lt2Label.toUpperCase(), {
      x: 5.1,
      y: 1.62,
      w: 4.35,
      h: 0.34,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: WHITE,
      align: 'center',
      valign: 'middle',
    });

    // 4 cabinet cards
    const cardXs = [0.55, 2.8, 5.1, 7.35];
    deck.s3Cabinets.slice(0, 4).forEach((c, i) => {
      const x = cardXs[i];
      slide.addShape('rect', { x, y: 2.06, w: 2.1, h: 1.88, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(c.ptb, { x: x + 0.14, y: 2.16, w: 1.82, h: 0.2, fontFace: FONT, fontSize: 9, bold: true, color: TEAL });
      slide.addText(c.cabinet, { x: x + 0.14, y: 2.36, w: 1.82, h: 0.28, fontFace: FONT, fontSize: 12.5, bold: true, color: INK });
      slide.addShape('line', { x: x + 0.14, y: 2.68, w: 1.82, h: 0, line: { color: BORDER, width: 0.75 } });
      slide.addText('Phụ tải', { x: x + 0.14, y: 2.74, w: 1.82, h: 0.16, fontFace: FONT, fontSize: 8, color: '64748B' });
      slide.addText(c.loads, { x: x + 0.14, y: 2.9, w: 1.82, h: 0.22, fontFace: FONT, fontSize: 10.5, bold: true, color: INK });
      slide.addText('Nguồn lưới', { x: x + 0.14, y: 3.16, w: 1.82, h: 0.16, fontFace: FONT, fontSize: 8, color: '64748B' });
      slide.addText(c.gridSource, { x: x + 0.14, y: 3.31, w: 1.82, h: 0.2, fontFace: FONT, fontSize: 9, color: BODY });
      slide.addText('Nguồn mạch vòng', { x: x + 0.14, y: 3.53, w: 1.82, h: 0.16, fontFace: FONT, fontSize: 8, color: '64748B' });
      slide.addText(c.ringSource, { x: x + 0.14, y: 3.68, w: 1.82, h: 0.2, fontFace: FONT, fontSize: 8.6, color: BODY });
    });

    // Two real LT room photo strips
    if (s3Lt1Data) {
      slide.addImage({
        data: s3Lt1Data,
        x: 0.55,
        y: 4.05,
        w: 4.35,
        h: 1.0,
        sizing: { type: 'cover', w: 4.35, h: 1.0 },
      });
      slide.addShape('rect', { x: 0.55, y: 4.77, w: 4.35, h: 0.28, fill: { color: '0F172A', transparency: 25 }, line: { width: 0 } });
      slide.addText(deck.s3Lt1ImageCap, { x: 0.65, y: 4.77, w: 4.15, h: 0.28, fontFace: FONT, fontSize: 8.2, color: WHITE, valign: 'middle' });
    }
    if (s3Lt2Data) {
      slide.addImage({
        data: s3Lt2Data,
        x: 5.1,
        y: 4.05,
        w: 4.35,
        h: 1.0,
        sizing: { type: 'cover', w: 4.35, h: 1.0 },
      });
      slide.addShape('rect', { x: 5.1, y: 4.77, w: 4.35, h: 0.28, fill: { color: '0F172A', transparency: 25 }, line: { width: 0 } });
      slide.addText(deck.s3Lt2ImageCap, { x: 5.2, y: 4.77, w: 4.15, h: 0.28, fontFace: FONT, fontSize: 8.2, color: WHITE, valign: 'middle' });
    }

    // Footnote
    slide.addText(deck.s3Footnote, {
      x: 0.55,
      y: 5.14,
      w: 8.9,
      h: 0.28,
      fontFace: FONT,
      fontSize: 9.5,
      color: BODY,
    });
  }

  /* ===== SLIDE 4: FULL-PAGE AS-BUILT LT1 ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s4Tag, logoData);
    slide.addText(deck.s4Headline, { x: 0.55, y: 0.8, w: 8.9, h: 0.42, fontFace: FONT, fontSize: 19, bold: true, color: INK });
    slide.addShape('rect', { x: 0.35, y: 1.26, w: 9.3, h: 3.96, fill: { color: WHITE }, line: { color: BORDER, width: 0.75 } });
    if (s4ImgData) {
      slide.addImage({
        data: s4ImgData,
        x: 0.4,
        y: 1.31,
        w: 9.2,
        h: 3.86,
        sizing: { type: 'contain', w: 9.2, h: 3.86 },
      });
    }
    slide.addText(deck.s4FooterRef, { x: 0.55, y: 5.27, w: 8.9, h: 0.24, fontFace: FONT, fontSize: 8.5, color: '64748B' });
  }

  /* ===== SLIDE 5: FULL-PAGE AS-BUILT LT2 (437 <-> 443 SWAPPED) ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s5Tag, logoData);
    slide.addText(deck.s5Headline, { x: 0.55, y: 0.8, w: 8.9, h: 0.42, fontFace: FONT, fontSize: 19, bold: true, color: INK });
    slide.addShape('rect', { x: 0.35, y: 1.26, w: 9.3, h: 3.96, fill: { color: WHITE }, line: { color: BORDER, width: 0.75 } });
    if (s5ImgData) {
      slide.addImage({
        data: s5ImgData,
        x: 0.4,
        y: 1.31,
        w: 9.2,
        h: 3.86,
        sizing: { type: 'contain', w: 9.2, h: 3.86 },
      });
    }
    slide.addText(deck.s5FooterRef, { x: 0.55, y: 5.27, w: 8.9, h: 0.24, fontFace: FONT, fontSize: 8.5, color: '64748B' });
  }

  /* ===== SLIDE 6: REAL ACB CABINETS ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s6Tag, logoData);
    slide.addText(deck.s6Headline, { x: 0.55, y: 0.88, w: 8.9, h: 0.54, fontFace: FONT, fontSize: 22, bold: true, color: INK });
    const cols = [
      { data: s6Img1Data, cap: deck.s6Img1Cap },
      { data: s6Img2Data, cap: deck.s6Img2Cap },
      { data: s6Img3Data, cap: deck.s6Img3Cap },
    ];
    cols.forEach((col, i) => {
      const x = 0.55 + i * 3.04;
      slide.addShape('rect', { x, y: 1.56, w: 2.82, h: 3.16, fill: { color: SOFT }, line: { color: BORDER, width: 0.75 } });
      if (col.data) {
        slide.addImage({
          data: col.data,
          x: x + 0.04,
          y: 1.6,
          w: 2.74,
          h: 3.08,
          sizing: { type: 'cover', w: 2.74, h: 3.08 },
        });
      }
      slide.addText(col.cap, {
        x,
        y: 4.8,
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
    slide.addText(deck.s7Headline, { x: 0.55, y: 0.86, w: 8.9, h: 0.7, fontFace: FONT, fontSize: 22, bold: true, color: INK });
    if (s7ImgData) {
      slide.addImage({
        data: s7ImgData,
        x: 0.55,
        y: 1.68,
        w: 4.95,
        h: 3.5,
        sizing: { type: 'cover', w: 4.95, h: 3.5 },
      });
      slide.addShape('rect', { x: 0.55, y: 4.68, w: 4.95, h: 0.5, fill: { color: '0F172A', transparency: 25 }, line: { width: 0 } });
      slide.addText(deck.s7ImageCaption, { x: 0.7, y: 4.72, w: 4.65, h: 0.42, fontFace: FONT, fontSize: 9.5, color: WHITE, valign: 'middle' });
    }
    slide.addText(deck.s7Body, { x: 5.75, y: 1.68, w: 3.7, h: 1.15, fontFace: FONT, fontSize: 11.2, color: BODY, lineSpacingMultiple: 1.3 });
    deck.s7Points.slice(0, 3).forEach((p, i) => {
      const y = 2.94 + i * 0.78;
      slide.addShape('rect', { x: 5.75, y, w: 3.7, h: 0.68, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(`${p.kicker.toUpperCase()}  ·  ${p.title}`, { x: 5.92, y: y + 0.08, w: 3.38, h: 0.24, fontFace: FONT, fontSize: 9.5, bold: true, color: NAVY });
      slide.addText(p.desc, { x: 5.92, y: y + 0.34, w: 3.38, h: 0.26, fontFace: FONT, fontSize: 9.2, color: BODY });
    });
  }

  /* ===== SLIDE 8: INTERLOCK & SAFETY OVERVIEW ===== */
  {
    const slide = pptx.addSlide();
    addSlideHeader(slide, deck.s8Tag, logoData);
    slide.addText(deck.s8Headline, { x: 0.55, y: 0.9, w: 8.9, h: 0.76, fontFace: FONT, fontSize: 23, bold: true, color: INK });
    deck.s8Cards.slice(0, 3).forEach((card, i) => {
      const x = 0.55 + i * 3.04;
      slide.addShape('rect', { x, y: 1.92, w: 2.82, h: 2.34, fill: { color: SOFT }, line: { width: 0 } });
      slide.addText(card.kicker.toUpperCase(), { x: x + 0.22, y: 2.12, w: 2.38, h: 0.25, fontFace: FONT, fontSize: 9.2, bold: true, color: TEAL });
      slide.addText(card.title, { x: x + 0.22, y: 2.42, w: 2.38, h: 0.55, fontFace: FONT, fontSize: 15, bold: true, color: NAVY });
      slide.addText(card.desc, { x: x + 0.22, y: 3.06, w: 2.38, h: 1.0, fontFace: FONT, fontSize: 10.5, color: BODY, lineSpacingMultiple: 1.32 });
    });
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
      y: 0.86,
      w: 8.9,
      h: 0.44,
      fontFace: FONT,
      fontSize: 20,
      bold: true,
      color: INK,
    });
    slide.addShape('rect', { x: 0.55, y: 1.4, w: 8.9, h: 3.4, fill: { color: 'F8FAFC' }, line: { color: BORDER, width: 0.75 } });
    if (liveSldPngData) {
      slide.addImage({
        data: liveSldPngData,
        x: 0.62,
        y: 1.46,
        w: 8.76,
        h: 3.28,
        sizing: { type: 'contain', w: 8.76, h: 3.28 },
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
    slide.addShape('rect', { x: 0.55, y: 4.9, w: 8.9, h: 0.44, fill: { color: SOFT }, line: { width: 0 } });
    slide.addText(
      [
        { text: 'Mở bản mô phỏng tương tác trực tiếp:  ', options: { bold: true, color: NAVY } },
        { text: simUrl, options: { color: TEAL, underline: { style: 'sng' }, hyperlink: { url: simUrl } } },
      ],
      { x: 0.72, y: 4.9, w: 8.55, h: 0.44, fontFace: FONT, fontSize: 10.5, valign: 'middle' }
    );
  }

  progress('Đang lưu file AHT_He_thong_mach_vong_LC.pptx...');
  await pptx.writeFile({ fileName: 'AHT_He_thong_mach_vong_LC.pptx' });
}
