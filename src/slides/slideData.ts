const BASE = import.meta.env.BASE_URL;

export const SLIDE_GALLERY = [
  { id: 'cover_airport', label: 'Toàn cảnh Nhà ga QT Đà Nẵng (Bìa)', src: `${BASE}assets/slides/cover_airport_hd.jpg` },
  { id: 'gen_room', label: 'Phòng máy phát điện CAT (Thực tế)', src: `${BASE}assets/slides/gen_room_hd.jpg` },
  { id: 'mts_lc13', label: 'Phòng điện LT1 · Tủ MTS-LC1&3 & 52S4', src: `${BASE}assets/slides/mts_lc13_hd.jpg` },
  { id: 'mts_lc56', label: 'Phòng điện LT2 · Tủ MTS-LC5&6 & 52S10', src: `${BASE}assets/slides/mts_lc56_hd.jpg` },
  { id: 'acb_closeup', label: 'Cận cảnh ACB LC01/LC03 & 52S4', src: `${BASE}assets/slides/acb_closeup_hd.jpg` },
  { id: 'bvhc_lt1_full', label: 'Bản vẽ hoàn công LT1 (bỏ khung tên)', src: `${BASE}assets/slides/bvhc_lt1_full.png?v=4` },
  { id: 'bvhc_lt2_full', label: 'Bản vẽ hoàn công LT2 (437-T7-PTB04 / 443-T13-PTB03)', src: `${BASE}assets/slides/bvhc_lt2_full.png?v=4` },
] as const;

export const AHT_LOGO_URL = `${BASE}assets/aistudio/logo_cty_852b3327.jpg`;

export type SlideKpi = { value: string; label: string };
export type SlideCard = { kicker: string; title: string; desc: string };
export type BlockOffset = { x: number; y: number };

export type ArchCabinet = {
  ptb: string;
  cabinet: string;
  loads: string;
  gridSource: string;
  ringSource: string;
};

export type DeckContent = {
  // User-dragged block positions (virtual 1280x720 px offsets)
  offsets: Record<string, BlockOffset>;

  // Slide 1: Cover
  s1Kicker: string;
  s1TitleLine1: string;
  s1TitleLine2: string;
  s1Subtitle: string;
  s1Footer: string;
  s1Image: string;

  // Slide 2: Purpose & Meaning
  s2Tag: string;
  s2Headline: string;
  s2Body: string;
  s2Image: string;
  s2Kpis: SlideKpi[];

  // Slide 3: Overall Architecture (matches reference layout + real LT1/LT2 photos)
  s3Tag: string;
  s3Headline: string;
  s3Lt1Label: string;
  s3Lt2Label: string;
  s3Cabinets: ArchCabinet[];
  s3Lt1Image: string;
  s3Lt1ImageCap: string;
  s3Lt2Image: string;
  s3Lt2ImageCap: string;
  s3Footnote: string;

  // Slide 4: Full As-built LT1
  s4Tag: string;
  s4Headline: string;
  s4Image: string;
  s4FooterRef: string;

  // Slide 5: Full As-built LT2 (Original CAD with 437 <-> 443 swapped)
  s5Tag: string;
  s5Headline: string;
  s5Image: string;
  s5FooterRef: string;

  // Slide 6: Real Equipment Photos
  s6Tag: string;
  s6Headline: string;
  s6Img1: string;
  s6Img1Cap: string;
  s6Img2: string;
  s6Img2Cap: string;
  s6Img3: string;
  s6Img3Cap: string;

  // Slide 7: Backup Generator Overview
  s7Tag: string;
  s7Headline: string;
  s7Body: string;
  s7Image: string;
  s7ImageCaption: string;
  s7Points: SlideCard[];

  // Slide 8: Interlock Overview & Safety Concept
  s8Tag: string;
  s8Headline: string;
  s8Cards: SlideCard[];
  s8BannerLabel: string;
  s8BannerText: string;
};

export const SLIDE_META = [
  { id: 'cover', label: 'Trang bìa' },
  { id: 'purpose', label: 'Mục đích & Ý nghĩa' },
  { id: 'architecture', label: 'Cấu trúc tổng thể' },
  { id: 'bvhc-lt1', label: 'Sơ đồ LT1 hoàn công' },
  { id: 'bvhc-lt2', label: 'Sơ đồ LT2 hoàn công' },
  { id: 'real-acb', label: 'Thiết bị thực tế ACB' },
  { id: 'gen2', label: 'Nguồn dự phòng Máy phát' },
  { id: 'interlock', label: 'Tổng quan liên động & An toàn' },
  { id: 'live-sim', label: 'Mô phỏng vận hành' },
] as const;

export const STORAGE_KEY = 'aht_lc_deck_content_v4';

export function getDefaultDeckContent(): DeckContent {
  return {
    offsets: {},

    // Slide 1
    s1Kicker: 'Tài liệu giới thiệu tổng quan',
    s1TitleLine1: 'HỆ THỐNG',
    s1TitleLine2: 'MẠCH VÒNG LC',
    s1Subtitle: 'Mục đích, cấu trúc tổng thể, sơ đồ hoàn công và mô phỏng vận hành',
    s1Footer: 'Tháng 12/2026 · Đội Điện nước Công trình · Nhà ga Quốc tế Đà Nẵng',
    s1Image: `${BASE}assets/slides/cover_airport_hd.jpg`,

    // Slide 2
    s2Tag: 'Mục đích & Ý nghĩa',
    s2Headline: 'Mạch vòng LC giữ điện liên tục, bảo trì không cần dừng nhà ga',
    s2Body:
      'Hệ thống mạch vòng LC giúp duy trì cấp điện liên tục cho các phụ tải thiết yếu tại khu vực khai thác như chiếu sáng, quầy thuê, văn phòng và các phụ tải liên quan — tạo điều kiện bảo trì hạ thế chủ động mà không gián đoạn hoạt động bay 24/7.',
    s2Image: `${BASE}assets/slides/mts_lc13_hd.jpg`,
    s2Kpis: [
      { value: '07', label: 'trục phụ tải LC được cấp điện từ mạch vòng' },
      { value: '24/7', label: 'cấp điện liên tục, không ảnh hưởng đến các trục LC' },
      { value: '3 phút', label: 'gián đoạn tối đa, chỉ trong giai đoạn chuyển nguồn' },
    ],

    // Slide 3 (Exact structure of reference image + real LT1/LT2 photos, NO MBA khô!)
    s3Tag: 'Cấu trúc tổng thể',
    s3Headline: 'Bốn tủ MTS-LC nuôi bảy trục phụ tải, chia hai phòng điện',
    s3Lt1Label: 'PHÒNG ĐIỆN LT1',
    s3Lt2Label: 'PHÒNG ĐIỆN LT2',
    s3Cabinets: [
      {
        ptb: 'NMB-PTB-01',
        cabinet: 'Tủ MTS-LC1&3',
        loads: 'LC1, LC3',
        gridSource: '52T11 (ACB tổng)',
        ringSource: '52S1 (phía trước ACB)',
      },
      {
        ptb: 'NMB-PTB-02',
        cabinet: 'Tủ MTS-LC2&4',
        loads: 'LC2, LC4',
        gridSource: '52T5 (ACB tổng)',
        ringSource: 'Cáp CXV 150mm² từ 52S1',
      },
      {
        ptb: 'NMB-PTB-04',
        cabinet: 'Tủ MTS-LC5&6',
        loads: 'LC5, LC6',
        gridSource: '52T7 (ACB tổng)',
        ringSource: '52S10 (phía trước ACB)',
      },
      {
        ptb: 'NMB-PTB-03',
        cabinet: 'Tủ MTS-LC7',
        loads: 'LC7',
        gridSource: '52T13 (ACB tổng)',
        ringSource: 'Cáp CXV 150mm² từ 52S10',
      },
    ],
    s3Lt1Image: `${BASE}assets/slides/mts_lc13_hd.jpg`,
    s3Lt1ImageCap: 'Thực tế phòng điện LT1 · Tủ MTS-LC1&3 & ngăn 52S4',
    s3Lt2Image: `${BASE}assets/slides/mts_lc56_hd.jpg`,
    s3Lt2ImageCap: 'Thực tế phòng điện LT2 · Tủ MTS-LC5&6 & ngăn 52S10',
    s3Footnote:
      'Bảy trục LC, bốn tủ MTS-LC và bốn phân đoạn PTB nối với nhau bằng thanh cái mạch vòng và các ACB 52S1, 52S4, 52S10.',

    // Slide 4 (Full-page original BVHC LT1 without right title block)
    s4Tag: 'Bản vẽ hoàn công · Phòng LT1',
    s4Headline: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT1',
    s4Image: `${BASE}assets/slides/bvhc_lt1_full.png?v=4`,
    s4FooterRef: 'Bản vẽ gốc HLP-AHT-LC-03 (bỏ khung tên, tăng độ tương phản đồng đều chữ & đường nét)',

    // Slide 5 (Full-page original BVHC LT2 with full branch pairing corrected)
    s5Tag: 'Bản vẽ hoàn công · Phòng LT2',
    s5Headline: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT2',
    s5Image: `${BASE}assets/slides/bvhc_lt2_full.png?v=4`,
    s5FooterRef: 'Bản vẽ gốc HLP-AHT-LC-05 (đã hiệu chỉnh đúng cụm: 437–7T–52T7–PTB-04 | 443–13T–52T13–PTB-03)',

    // Slide 6
    s6Tag: 'Hình ảnh thiết bị thực tế',
    s6Headline: 'Tủ máy cắt ACB mạch vòng LC tại LT1 và LT2',
    s6Img1: `${BASE}assets/slides/mts_lc13_hd.jpg`,
    s6Img1Cap: 'Tủ MTS-LC1&3 & ngăn liên thông 52S4 (Phòng LT1)',
    s6Img2: `${BASE}assets/slides/mts_lc56_hd.jpg`,
    s6Img2Cap: 'Tủ MTS-LC5&6 & ngăn cầu 52S10 (Phòng LT2)',
    s6Img3: `${BASE}assets/slides/acb_closeup_hd.jpg`,
    s6Img3Cap: 'Cận cảnh ACB LC01/LC03, PM5350 & rơ-le O/C, E/F',

    // Slide 7
    s7Tag: 'Nguồn dự phòng Máy phát',
    s7Headline: 'Tổ máy phát số 2 bảo đảm nguồn dự phòng khi cô lập lưới',
    s7Body:
      'Trong các đợt bảo dưỡng toàn phần lưới trung thế hoặc máy biến áp tại LT1 và LT2, nguồn máy phát điện dự phòng tại trạm TX-UC được đấu nối trực tiếp vào mạch vòng để duy trì cấp điện cho 4 thanh cái chính NMB-PTB.',
    s7Image: `${BASE}assets/slides/gen_room_hd.jpg`,
    s7ImageCaption: 'Phòng tổ máy phát điện diesel dự phòng CAT tại Nhà ga Quốc tế Đà Nẵng',
    s7Points: [
      { kicker: 'Nguồn cấp', title: 'Tổ máy phát D2 (MF #2)', desc: 'Cấp qua cáp mạch vòng TX-UC và máy cắt 52S3.' },
      { kicker: 'Phạm vi', title: 'Toàn bộ 4 thanh cái PTB', desc: 'Cung cấp điện đồng bộ cho cả LT1 và LT2 khi mất lưới.' },
      { kicker: 'Giám sát', title: 'Đo lường & liên động an toàn', desc: 'Chi tiết trình tự chuyển nguồn xem tại mục Mô phỏng.' },
    ],

    // Slide 8
    s8Tag: 'Tổng quan liên động & An toàn',
    s8Headline: 'Hai hệ khóa cơ khí độc lập ngăn ngừa nguy cơ hòa đồng bộ',
    s8Cards: [
      {
        kicker: 'Liên động mạch vòng',
        title: '02 Chìa khóa mạch vòng LC',
        desc: 'Quản lý tại AOC, dùng chung giữa 52S1 (LT1) và 52S10 (LT2) khi dự phòng chéo giữa hai phòng điện.',
      },
      {
        kicker: 'Liên động nguồn lưới',
        title: '01 Khóa TX-UC (52S2 ↔ 52S3)',
        desc: 'Đảm bảo nguồn lưới T4 và nguồn máy phát số 2 không bao giờ đóng song song vào cùng thanh cái.',
      },
      {
        kicker: 'Liên động thanh cái',
        title: 'Khóa cơ khí ngăn máy cắt',
        desc: 'Bố trí sẵn trên các cặp 52T11↔52S1, 52T5↔52B1, 52T7↔52S10 và 52T13↔52B2 khi cấp bằng MF #2.',
      },
    ],
    s8BannerLabel: 'Trình tự thao tác chi tiết',
    s8BannerText: 'Toàn bộ các bước kiểm tra, sa thải, đóng cắt và tái lập được trình diễn trực quan tại trang Mô phỏng vận hành kế tiếp →',
  };
}

export function loadDeckContent(): DeckContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultDeckContent();
    const parsed = JSON.parse(raw) as Partial<DeckContent>;
    const defaults = getDefaultDeckContent();
    return {
      ...defaults,
      ...parsed,
      offsets: parsed.offsets ?? {},
    };
  } catch {
    return getDefaultDeckContent();
  }
}

export function saveDeckContent(data: DeckContent): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors if user uploads huge inline image
  }
}
