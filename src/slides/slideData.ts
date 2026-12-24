import substationImg from '../assets/images/substation_switchgear_room_1798092960436.jpg';

const BASE = import.meta.env.BASE_URL;

export const SLIDE_GALLERY = [
  { id: 'cover_airport', label: 'Toàn cảnh Nhà ga QT Đà Nẵng (Bìa)', src: `${BASE}assets/slides/cover_airport_hd.jpg` },
  { id: 'gen_room', label: 'Phòng máy phát điện CAT (Thực tế)', src: `${BASE}assets/slides/gen_room_hd.jpg` },
  { id: 'mts_lc13', label: 'Tủ MTS-LC1&3 & 52S4 (Thực tế)', src: `${BASE}assets/slides/mts_lc13_hd.jpg` },
  { id: 'mts_lc56', label: 'Tủ MTS-LC5&6 & 52S10 (Thực tế)', src: `${BASE}assets/slides/mts_lc56_hd.jpg` },
  { id: 'acb_closeup', label: 'Cận cảnh ACB LC01/LC03 & 52S4', src: `${BASE}assets/slides/acb_closeup_hd.jpg` },
  { id: 'bvhc_lt1', label: 'Bản vẽ hoàn công LT1 (HLP-AHT-LC-03)', src: `${BASE}assets/slides/bvhc_lt1_after.png` },
  { id: 'bvhc_lt2_raw', label: 'Bản vẽ hoàn công LT2 gốc (tham khảo)', src: `${BASE}assets/slides/bvhc_lt2_after.png` },
  { id: 'substation', label: 'Minh họa phòng MBA & tủ trung thế', src: substationImg },
] as const;

export const AHT_LOGO_URL = `${BASE}assets/aistudio/logo_cty_852b3327.jpg`;

export type SlideKpi = { value: string; label: string };
export type SlideCard = { kicker: string; title: string; desc: string };

export type DeckContent = {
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

  // Slide 3: Overall Architecture
  s3Tag: string;
  s3Headline: string;
  s3LeftTitle: string;
  s3LeftLine1: string;
  s3LeftLine2: string;
  s3LeftLine3: string;
  s3MidLabel: string;
  s3MidSub: string;
  s3RightTitle: string;
  s3RightLine1: string;
  s3RightLine2: string;
  s3RightLine3: string;
  s3Image: string;
  s3ImageCaption: string;
  s3Stats: SlideKpi[];

  // Slide 4: As-built LT1
  s4Tag: string;
  s4Headline: string;
  s4Image: string;
  s4Notes: SlideCard[];
  s4FooterRef: string;

  // Slide 5: As-built LT2 (Corrected vector!)
  s5Tag: string;
  s5Headline: string;
  s5Notes: SlideCard[];
  s5FooterRef: string;

  // Slide 6: Real Equipment Photos (MTS-LC1&3 & MTS-LC5&6 & ACB close-up)
  s6Tag: string;
  s6Headline: string;
  s6Img1: string;
  s6Img1Cap: string;
  s6Img2: string;
  s6Img2Cap: string;
  s6Img3: string;
  s6Img3Cap: string;

  // Slide 7: Backup Generator Overview (NO switching steps!)
  s7Tag: string;
  s7Headline: string;
  s7Body: string;
  s7Image: string;
  s7ImageCaption: string;
  s7Points: SlideCard[];

  // Slide 8: Interlock Overview & Safety Concept (NO switching steps!)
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
  { id: 'bvhc-lt2', label: 'Sơ đồ LT2 (đã hiệu chỉnh)' },
  { id: 'real-acb', label: 'Thiết bị thực tế ACB' },
  { id: 'gen2', label: 'Nguồn dự phòng Máy phát' },
  { id: 'interlock', label: 'Tổng quan liên động & An toàn' },
  { id: 'live-sim', label: 'Mô phỏng vận hành' },
] as const;

export const STORAGE_KEY = 'aht_lc_deck_content_v2';

export function getDefaultDeckContent(): DeckContent {
  return {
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
      'Hệ thống mạch vòng LC duy trì cấp điện cho các phụ tải thiết yếu tại khu vực khai thác như chiếu sáng, quầy thuê và văn phòng — giúp chủ động bảo dưỡng thiết bị hạ thế mà không gián đoạn hoạt động bay 24/7.',
    s2Image: `${BASE}assets/slides/mts_lc13_hd.jpg`,
    s2Kpis: [
      { value: '07', label: 'trục phụ tải LC kết nối vào mạch vòng dự phòng' },
      { value: '24/7', label: 'duy trì cấp điện liên tục cho khu vực khai thác' },
      { value: '02', label: 'phòng điện LT1 – LT2 liên thông qua máy cắt 52S4' },
    ],

    // Slide 3
    s3Tag: 'Cấu trúc tổng thể',
    s3Headline: 'Kết nối liên thông hai phòng điện LT1 – LT2 và nguồn dự phòng MF #2',
    s3LeftTitle: 'PTB-01 · PTB-02',
    s3LeftLine1: 'MBA 11T (441) · 5T (435)',
    s3LeftLine2: 'LC1, LC3 · LC2, LC4 · TMNB',
    s3LeftLine3: '52S1 · 52B1 · 52T11 · 52T5',
    s3MidLabel: '52S4',
    s3MidSub: '3×1C-300sq×4',
    s3RightTitle: 'PTB-04 · PTB-03',
    s3RightLine1: 'MBA 7T (437) · 13T (443)',
    s3RightLine2: 'LC5, LC6 · LC7 · DP LC8',
    s3RightLine3: '52S10 · 52B2 · 52T7 · 52T13',
    s3Image: substationImg,
    s3ImageCaption: '4 máy biến áp khô 1.500 kVA cấp cho 4 thanh cái phân phối chính NMB-PTB',
    s3Stats: [
      { value: '4 × 1.500 kVA', label: 'Máy biến áp khô 22/0,4 kV' },
      { value: '16c × 150 mm²', label: 'Cáp mạch vòng mỗi phòng' },
      { value: 'MF #2 → 52S3', label: 'Nguồn dự phòng trực tiếp' },
    ],

    // Slide 4
    s4Tag: 'Bản vẽ hoàn công · Phòng LT1',
    s4Headline: 'Sơ đồ nguyên lý sau cải tạo tại phòng điện LT1',
    s4Image: `${BASE}assets/slides/bvhc_lt1_after.png`,
    s4Notes: [
      { kicker: '01', title: 'Tủ MTS-LC1&3', desc: 'Đấu nối vào NMB-PTB-01 (441 · 11T · 52T11).' },
      { kicker: '02', title: 'Tủ MTS-LC2&4 & TMNB', desc: 'Đấu nối vào NMB-PTB-02 (435 · 5T · 52T5).' },
      { kicker: '03', title: 'Máy cắt 52S1 & 52S4', desc: '52S1 đầu trái PTB-01; 52S4 liên thông sang LT2.' },
    ],
    s4FooterRef: 'Hồ sơ: HLP-AHT-LC-03 · Hoàn công 2026',

    // Slide 5
    s5Tag: 'Bản vẽ hoàn công · Phòng LT2 (Đã hiệu chỉnh)',
    s5Headline: 'Sơ đồ nguyên lý sau cải tạo tại phòng điện LT2',
    s5Notes: [
      { kicker: '01', title: 'Nhánh NMB-PTB-04', desc: 'Cấp từ ngăn 437 → 7T → 52T7 cho tủ MTS-LC5&6.' },
      { kicker: '02', title: 'Nhánh NMB-PTB-03', desc: 'Cấp từ ngăn 443 → 13T → 52T13 cho MTS-LC7 & DP LC8.' },
      { kicker: '03', title: 'Máy cắt 52S10', desc: 'Bố trí đầu trái PTB-04 theo đúng form phòng LT1.' },
    ],
    s5FooterRef: 'HLP-AHT-LC-05 (R02) · Hiệu chỉnh 437→PTB-04 / 443→PTB-03',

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
    return { ...getDefaultDeckContent(), ...parsed };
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
