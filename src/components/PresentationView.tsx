import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react';
import airportTerminalImg from '../assets/images/airport_terminal_night_1798092958651.jpg';
import substationImg from '../assets/images/substation_switchgear_room_1798092960436.jpg';
import generatorImg from '../assets/images/backup_diesel_generator_1798092960279.jpg';
import { SldDiagram } from './SldDiagram';
import type {
  BreakerId,
  PowerFlowResult,
  ScenarioDef,
  SimState,
  SpecialModalKind,
} from '../sim/types';

const BASE = import.meta.env.BASE_URL;
const AHT_LOGO_URL = `${BASE}assets/aistudio/logo_cty_852b3327.jpg`;
const ACB_REAL_URL = `${BASE}assets/aistudio/ACB_56b30dad.jpg`;
const BVHC_LT1_URL = `${BASE}assets/slides/bvhc_lt1_after.png`;
const BVHC_LT2_URL = `${BASE}assets/slides/bvhc_lt2_after.png`;

type SlideMeta = {
  id: string;
  label: string;
};

const SLIDES: SlideMeta[] = [
  { id: 'cover', label: 'Trang bìa' },
  { id: 'purpose', label: 'Mục đích & Ý nghĩa' },
  { id: 'architecture', label: 'Cấu trúc tổng thể' },
  { id: 'bvhc-lt1', label: 'Sơ đồ LT1 hoàn công' },
  { id: 'bvhc-lt2', label: 'Sơ đồ LT2 hoàn công' },
  { id: 'real-acb', label: 'Thiết bị thực tế ACB' },
  { id: 'gen2', label: 'Dự phòng Máy phát #2' },
  { id: 'interlock', label: 'Khóa liên động & An toàn' },
  { id: 'live-sim', label: 'Mô phỏng vận hành' },
];

type Props = {
  simState: SimState;
  flow: PowerFlowResult;
  activeScenario: ScenarioDef | null;
  stepIndex: number;
  totalSteps: number;
  completed: boolean;
  autoPlaying: boolean;
  selectedBreaker: BreakerId | null;
  onSelectBreaker: (id: BreakerId) => void;
  onSelectSpecial: (kind: Exclude<SpecialModalKind, null>) => void;
  onSelectScenarioId: (id: string) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onToggleAutoPlay: () => void;
  onRestartScenario: () => void;
  onOpenStandaloneSim: () => void;
};

function SlideHeader({ tag }: { tag: string }) {
  return (
    <div className="flex items-center justify-between gap-4 shrink-0">
      <div className="bg-[#223A82] text-white px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wider uppercase whitespace-nowrap">
        {tag}
      </div>
      <img
        src={AHT_LOGO_URL}
        alt="AHT"
        referrerPolicy="no-referrer"
        className="h-8 sm:h-10 w-auto object-contain shrink-0"
      />
    </div>
  );
}

function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`bg-[#EDF1F8] flex items-center justify-center text-slate-500 text-sm font-semibold p-4 ${className}`}>
        {fallbackTitle ?? alt}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function PresentationView({
  simState,
  flow,
  activeScenario,
  stepIndex,
  totalSteps,
  completed,
  autoPlaying,
  selectedBreaker,
  onSelectBreaker,
  onSelectSpecial,
  onSelectScenarioId,
  onPrevStep,
  onNextStep,
  onToggleAutoPlay,
  onRestartScenario,
  onOpenStandaloneSim,
}: Props) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomAsset, setZoomAsset] = useState<{ src: string; title: string; subtitle: string } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalSlides = SLIDES.length;
  const currentStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (zoomAsset) {
        if (e.key === 'Escape') setZoomAsset(null);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setSlideIdx((i) => Math.min(totalSlides - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Home') {
        setSlideIdx(0);
      } else if (e.key === 'End') {
        setSlideIdx(totalSlides - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [totalSlides, zoomAsset]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Safe fallback inside restricted iframe environments
    }
  };

  const renderSlide = () => {
    switch (slideIdx) {
      /* ==================== SLIDE 1: COVER (Exact match to sample #2) ==================== */
      case 0:
        return (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-[58%_42%] overflow-hidden bg-[#223A82]">
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:p-14 text-white">
              <div className="inline-flex bg-white px-5 py-2.5 w-fit shadow-sm">
                <SafeImage
                  src={AHT_LOGO_URL}
                  alt="Logo AHT"
                  className="h-9 sm:h-11 w-auto object-contain"
                />
              </div>

              <div className="my-auto py-8 max-w-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-5 h-5 rounded-full bg-[#19C4CF] shrink-0" aria-hidden="true" />
                  <span className="text-sm sm:text-base font-bold tracking-[0.14em] text-[#7BE3EA] uppercase">
                    Tài liệu đào tạo vận hành
                  </span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-extrabold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
                  HỆ THỐNG
                  <br />
                  MẠCH VÒNG LC
                </h1>
                <p className="mt-6 text-lg sm:text-xl lg:text-2xl font-normal text-white/90 leading-relaxed max-w-xl">
                  Mục đích, nguyên lý cấp điện, cấu trúc tổng thể và mô phỏng vận hành
                </p>
              </div>

              <div className="text-sm sm:text-base font-medium text-white/85 flex flex-wrap items-center gap-3">
                <span>Tháng 12/2026</span>
                <span aria-hidden="true">·</span>
                <span>Đội Điện nước Công trình · Nhà ga Quốc tế Đà Nẵng</span>
              </div>
            </div>

            <div className="hidden lg:block relative h-full overflow-hidden bg-slate-900">
              <SafeImage
                src={ACB_REAL_URL}
                alt="Tủ máy cắt mạch vòng LC thực tế tại AHT"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        );

      /* ==================== SLIDE 2: PURPOSE (Exact match to sample #3) ==================== */
      case 1:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-12 lg:p-14 overflow-hidden">
            <SlideHeader tag="Mục đích & Ý nghĩa" />

            <h2 className="mt-6 sm:mt-8 text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight max-w-5xl [text-wrap:balance]">
              Mạch vòng LC giữ điện liên tục, bảo trì không cần dừng nhà ga
            </h2>

            <div className="mt-8 sm:mt-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-stretch">
              <div className="flex flex-col justify-between gap-6 min-h-0">
                <p className="text-lg sm:text-xl text-[#334155] leading-relaxed max-w-2xl">
                  Duy trì cấp điện liên tục cho các phụ tải thiết yếu như chiếu sáng, quầy thuê, văn phòng và khu vực khai thác 24/7 — giúp chủ động cô lập bảo dưỡng tủ hạ thế mà không gián đoạn hoạt động bay.
                </p>
                <div className="flex-1 min-h-[160px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <SafeImage
                    src={airportTerminalImg}
                    alt="Nhà ga hành khách quốc tế ban đêm luôn đảm bảo chiếu sáng liên tục"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4">
                {[
                  { value: '07', desc: 'trục phụ tải LC được cấp điện từ mạch vòng' },
                  { value: '24/7', desc: 'cấp điện liên tục, không ảnh hưởng khai thác' },
                  { value: '3 phút', desc: 'gián đoạn tối đa, chỉ khi thao tác chuyển nguồn' },
                ].map((item) => (
                  <div
                    key={item.value}
                    className="flex-1 bg-[#EDF1F8] rounded-md px-7 py-5 flex flex-col justify-center"
                  >
                    <div className="text-4xl sm:text-5xl font-extrabold text-[#223A82] tabular-nums tracking-tight leading-none">
                      {item.value}
                    </div>
                    <div className="mt-2.5 text-sm sm:text-base font-medium text-[#334155]">
                      {item.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 3: SYSTEM ARCHITECTURE ==================== */
      case 2:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-12 lg:p-14 overflow-hidden">
            <SlideHeader tag="Cấu trúc tổng thể" />

            <h2 className="mt-5 sm:mt-7 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              Liên thông hai phòng điện LT1 – LT2 và nguồn dự phòng MF #2
            </h2>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch">
              <div className="flex flex-col justify-between gap-5 min-h-0">
                {/* Clean visual topology diagram */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center bg-[#F8FAFC] border border-slate-200 rounded-xl p-5">
                  <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <div className="text-xs font-bold text-[#14919B] uppercase tracking-wider">Phòng LT1</div>
                    <div className="mt-1 text-lg font-extrabold text-[#223A82]">PTB-01 · PTB-02</div>
                    <div className="mt-2 text-sm text-slate-600 tabular-nums">11T (441) · 5T (435)</div>
                    <div className="mt-1 text-sm font-semibold text-slate-800">LC1, LC3 · LC2, LC4 · TMNB</div>
                    <div className="mt-2 pt-2 border-t border-slate-100 text-xs font-mono text-slate-600">52S1 · 52B1 · 52T11 · 52T5</div>
                  </div>

                  <div className="flex sm:flex-col items-center justify-center gap-1.5 px-2">
                    <div className="h-0.5 w-10 sm:w-12 bg-[#223A82]" />
                    <div className="bg-[#223A82] text-white px-3 py-1.5 rounded text-xs font-bold font-mono whitespace-nowrap">
                      52S4
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap">3×1C-300sq×4</div>
                    <div className="h-0.5 w-10 sm:w-12 bg-[#223A82]" />
                  </div>

                  <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <div className="text-xs font-bold text-[#14919B] uppercase tracking-wider">Phòng LT2</div>
                    <div className="mt-1 text-lg font-extrabold text-[#223A82]">PTB-04 · PTB-03</div>
                    <div className="mt-2 text-sm text-slate-600 tabular-nums">T7 (437) · T13 (443)</div>
                    <div className="mt-1 text-sm font-semibold text-slate-800">LC5, LC6 · LC7 · DP LC8</div>
                    <div className="mt-2 pt-2 border-t border-slate-100 text-xs font-mono text-slate-600">52S10 · 52B2 · 52T7 · 52T13</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {[
                    { num: '4 × 1.500 kVA', cap: 'MBA khô 22/0.4 kV' },
                    { num: '16c × 150 mm²', cap: 'Cáp mạch vòng mỗi phòng' },
                    { num: 'MF #2 → 52S3', cap: 'Cấp trực tiếp 4 PTB' },
                  ].map((s) => (
                    <div key={s.num} className="bg-[#EDF1F8] rounded-md px-5 py-4">
                      <div className="text-lg sm:text-xl font-extrabold text-[#223A82] font-mono tabular-nums">
                        {s.num}
                      </div>
                      <div className="mt-1 text-xs sm:text-sm text-[#334155] font-medium">{s.cap}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 min-h-[200px] relative">
                <SafeImage
                  src={substationImg}
                  alt="Phòng máy biến áp khô và tủ điện hạ thế trung thế hiện đại"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4">
                  <div className="text-white text-sm font-semibold">
                    Hệ thống 4 máy biến áp 1.500 kVA &amp; dãy tủ phân phối chính NMB-PTB
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 4: AS-BUILT DRAWING LT1 ==================== */
      case 3:
        return (
          <div className="w-full h-full bg-white flex flex-col p-6 sm:p-10 lg:p-12 overflow-hidden">
            <SlideHeader tag="Bản vẽ hoàn công · Phòng LT1" />

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold text-[#141D33] leading-tight tracking-tight">
                Sơ đồ nguyên lý sau cải tạo tại phòng điện LT1
              </h2>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: BVHC_LT1_URL,
                    title: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT1',
                    subtitle: 'Bản vẽ hoàn công số HLP-AHT-LC-03 (06/09/2026)',
                  })
                }
                className="px-4 py-2 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-stretch">
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: BVHC_LT1_URL,
                    title: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT1',
                    subtitle: 'Bản vẽ hoàn công số HLP-AHT-LC-03 (06/09/2026)',
                  })
                }
                className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-2 hover:border-[#223A82] transition-colors min-h-0"
              >
                <SafeImage
                  src={BVHC_LT1_URL}
                  alt="Bản vẽ hoàn công sơ đồ nguyên lý sau cải tạo phòng điện LT1"
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                  <Expand className="w-3.5 h-3.5" />
                  Nhấn để xem chi tiết
                </span>
              </button>

              <div className="flex flex-col justify-between gap-3">
                {[
                  {
                    title: 'Bổ sung tủ MTS-LC1&3',
                    detail: 'Kết nối vào NMB-PTB-01 qua ACB Q1.1/Q1.2 và Q3.1/Q3.2.',
                  },
                  {
                    title: 'Bổ sung tủ MTS-LC2&4',
                    detail: 'Kết nối vào NMB-PTB-02 kèm nhánh ATS-TMNB (4c×35mm²).',
                  },
                  {
                    title: 'Cầu mạch vòng 52S1 & 52S4',
                    detail: '52S1 đặt đầu trái PTB-01; 52S4 liên thông sang LT2.',
                  },
                ].map((note, idx) => (
                  <div key={note.title} className="flex-1 bg-[#EDF1F8] rounded-md p-5 flex flex-col justify-center">
                    <div className="text-xs font-mono font-bold text-[#14919B]">0{idx + 1}.</div>
                    <div className="mt-1 text-base font-bold text-[#223A82]">{note.title}</div>
                    <div className="mt-1.5 text-sm text-[#334155] leading-snug">{note.detail}</div>
                  </div>
                ))}
                <div className="text-xs font-mono text-slate-500 px-1">
                  Hồ sơ: HLP-AHT-LC-03 · Hoàn công 2026
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 5: AS-BUILT DRAWING LT2 ==================== */
      case 4:
        return (
          <div className="w-full h-full bg-white flex flex-col p-6 sm:p-10 lg:p-12 overflow-hidden">
            <SlideHeader tag="Bản vẽ hoàn công · Phòng LT2" />

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold text-[#141D33] leading-tight tracking-tight">
                Sơ đồ nguyên lý sau cải tạo tại phòng điện LT2
              </h2>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: BVHC_LT2_URL,
                    title: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT2',
                    subtitle: 'Bản vẽ hoàn công số HLP-AHT-LC-05 (06/09/2026)',
                  })
                }
                className="px-4 py-2 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-stretch">
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: BVHC_LT2_URL,
                    title: 'Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT2',
                    subtitle: 'Bản vẽ hoàn công số HLP-AHT-LC-05 (06/09/2026)',
                  })
                }
                className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-2 hover:border-[#223A82] transition-colors min-h-0"
              >
                <SafeImage
                  src={BVHC_LT2_URL}
                  alt="Bản vẽ hoàn công sơ đồ nguyên lý sau cải tạo phòng điện LT2"
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                  <Expand className="w-3.5 h-3.5" />
                  Nhấn để xem chi tiết
                </span>
              </button>

              <div className="flex flex-col justify-between gap-3">
                {[
                  {
                    title: 'Thứ tự PTB-04 → PTB-03',
                    detail: 'T7 (437) cấp NMB-PTB-04; T13 (443) cấp NMB-PTB-03.',
                  },
                  {
                    title: 'Tủ MTS-LC5&6 và MTS-LC7',
                    detail: 'LC5, LC6 thuộc PTB-04; LC7 thuộc PTB-03 kèm ngăn dự phòng LC8.',
                  },
                  {
                    title: 'Cầu mạch vòng 52S10',
                    detail: 'Đặt đầu trái PTB-04, tiếp nhận nguồn dự phòng từ 52S4.',
                  },
                ].map((note, idx) => (
                  <div key={note.title} className="flex-1 bg-[#EDF1F8] rounded-md p-5 flex flex-col justify-center">
                    <div className="text-xs font-mono font-bold text-[#14919B]">0{idx + 1}.</div>
                    <div className="mt-1 text-base font-bold text-[#223A82]">{note.title}</div>
                    <div className="mt-1.5 text-sm text-[#334155] leading-snug">{note.detail}</div>
                  </div>
                ))}
                <div className="text-xs font-mono text-slate-500 px-1">
                  Hồ sơ: HLP-AHT-LC-05 · Hoàn công 2026
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 6: REAL ACB CABINET PHOTO ==================== */
      case 5:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-12 lg:p-14 overflow-hidden">
            <SlideHeader tag="Thiết bị thực tế" />

            <h2 className="mt-5 sm:mt-6 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              Tủ máy cắt ACB mạch vòng LC và ngăn liên thông 52S4
            </h2>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch">
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: ACB_REAL_URL,
                    title: 'Ảnh thực tế tủ máy cắt ACB mạch vòng LC & 52S4',
                    subtitle: 'Tủ Blokset · Schneider MasterPact MTZ · Ngăn LC01/LC03 và 52S4',
                  })
                }
                className="group relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 min-h-[240px]"
              >
                <SafeImage
                  src={ACB_REAL_URL}
                  alt="Ảnh thực tế tủ máy cắt ACB LC01-QM1, LC01-QM2, LC03-QM2, LC03-QM1 và 52S4"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-4 flex items-end justify-between">
                  <span className="text-white text-sm font-semibold">
                    Ngăn tủ thực tế LC01 · LC03 và máy cắt liên thông 52S4
                  </span>
                  <span className="text-white/90 text-xs font-semibold flex items-center gap-1 whitespace-nowrap">
                    <ZoomIn className="w-3.5 h-3.5" />
                    Phóng to
                  </span>
                </div>
              </button>

              <div className="flex flex-col justify-between gap-4">
                {[
                  {
                    spec: 'ACB 4P · 800A',
                    title: 'Máy cắt nhánh QM1 / QM2',
                    desc: 'Schneider MasterPact MTZ lắp tại MTS-LC1&3, LC2&4, LC5&6, LC7.',
                  },
                  {
                    spec: 'ACB 4P · 2500A',
                    title: 'Máy cắt mạch vòng 52S1 / 52S10 / 52S4',
                    desc: 'Dòng cắt 65 kA, thao tác rút kéo (Draw-out) kèm liên động chìa.',
                  },
                  {
                    spec: 'PM5350 · 50/51',
                    title: 'Đo lường & bảo vệ quá dòng',
                    desc: 'Đồng hồ đa năng giám sát dòng/áp từng pha và rơ-le bảo vệ O/C, E/F.',
                  },
                ].map((card) => (
                  <div key={card.title} className="flex-1 bg-[#EDF1F8] rounded-md px-6 py-5 flex flex-col justify-center">
                    <div className="text-xs font-mono font-bold text-[#14919B]">{card.spec}</div>
                    <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#223A82]">{card.title}</div>
                    <div className="mt-1.5 text-sm sm:text-base text-[#334155] leading-snug">{card.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 7: GENERATOR BACKUP (MF #2 -> LT) ==================== */
      case 6:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-12 lg:p-14 overflow-hidden">
            <SlideHeader tag="Dự phòng Máy phát số 2" />

            <h2 className="mt-5 sm:mt-6 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              Cấp trực tiếp 4 thanh cái PTB qua MF #2 khi cô lập lưới
            </h2>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 items-stretch">
              <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-200 relative min-h-[220px]">
                <SafeImage
                  src={generatorImg}
                  alt="Tổ máy phát điện diesel dự phòng số 2 trong nhà trạm nguồn"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-4">
                  <div className="text-white text-sm font-semibold">
                    Tổ máy phát dự phòng D2 (MF #2) · Theo phiếu LT-MF/20/09/2026
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                {[
                  {
                    step: '01',
                    title: 'Chuẩn bị & chạy MF #2',
                    desc: '471/412 Local · SYNC Manual · GCM10 Man · Cooldown 0→3 phút.',
                  },
                  {
                    step: '02',
                    title: 'Cô lập nguồn lưới TX-UC',
                    desc: 'Cắt & cách ly 52S2, chuyển 01 chìa sang 52S3, đóng 52S3.',
                  },
                  {
                    step: '03',
                    title: 'Đóng lần lượt 4 thanh cái PTB',
                    desc: '52S1 (PTB-01) → 52B1 (PTB-02) → 52S4 → 52S10 (PTB-04) → 52B2 (PTB-03).',
                  },
                  {
                    step: '04',
                    title: 'Giữ nguyên nhánh LC',
                    desc: 'LC1–LC7 giữ ở QM1; ATS-TMNB giữ SI; đặt lại BA Controller Auto.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex-1 bg-[#EDF1F8] rounded-md px-5 py-3.5 flex items-center gap-4">
                    <div className="text-2xl font-extrabold text-[#223A82] font-mono tabular-nums shrink-0">
                      {item.step}
                    </div>
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[#141D33]">{item.title}</div>
                      <div className="text-sm text-[#334155] mt-0.5 leading-snug">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 8: INTERLOCKS & SAFETY ==================== */
      case 7:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-12 lg:p-14 overflow-hidden">
            <SlideHeader tag="Khóa liên động & An toàn" />

            <h2 className="mt-5 sm:mt-7 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              Hai hệ khóa cơ khí độc lập loại trừ nguy cơ hòa đồng bộ
            </h2>

            <div className="mt-8 flex-1 min-h-0 flex flex-col justify-between gap-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                <div className="bg-[#EDF1F8] rounded-lg p-7 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono font-bold text-[#14919B] uppercase">Hệ 1 · LT1 ↔ LT2</div>
                    <div className="mt-2 text-2xl font-extrabold text-[#223A82]">02 Chìa mạch vòng LC</div>
                    <p className="mt-3 text-base text-[#334155] leading-relaxed">
                      Lưu tại AOC. Chỉ được cắm vào <strong>52S1</strong> hoặc <strong>52S10</strong> khi chuyển nguồn LT1 ↔ LT2 hoặc bảo trì lẻ nhánh PTB.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-300/60 text-sm font-mono font-semibold text-[#223A82]">
                    AOC ↔ 52S1 ↔ 52S10
                  </div>
                </div>

                <div className="bg-[#EDF1F8] rounded-lg p-7 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono font-bold text-[#14919B] uppercase">Liên động TX-UC</div>
                    <div className="mt-2 text-2xl font-extrabold text-[#223A82]">01 Khóa 52S2 ↔ 52S3</div>
                    <p className="mt-3 text-base text-[#334155] leading-relaxed">
                      Cắt và rút cách ly <strong>52S2</strong> mới rút được chìa cắm vào <strong>52S3</strong> — chống hòa ngược máy phát số 2 vào lưới T4.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-300/60 text-sm font-mono font-semibold text-[#223A82]">
                    52S2 (T4) ↔ 52S3 (MF #2)
                  </div>
                </div>

                <div className="bg-[#EDF1F8] rounded-lg p-7 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono font-bold text-[#14919B] uppercase">Hệ 2 · MF #2 → LT</div>
                    <div className="mt-2 text-2xl font-extrabold text-[#223A82]">Khóa sẵn ngăn MC</div>
                    <ul className="mt-3 space-y-1.5 text-sm sm:text-base font-mono text-[#1E293B] font-semibold">
                      <li>52T11 ↔ 52S1 (2 chìa)</li>
                      <li>52T5 ↔ 52B1 (1 chìa)</li>
                      <li>52T7 ↔ 52S10 (2 chìa)</li>
                      <li>52T13 ↔ 52B2 (1 chìa)</li>
                    </ul>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-300/60 text-sm font-mono font-semibold text-[#223A82]">
                    Cắt &amp; cách ly trước khi rút
                  </div>
                </div>
              </div>

              <div className="bg-[#223A82] text-white rounded-lg px-7 py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm font-bold tracking-wider uppercase text-[#7BE3EA] shrink-0">
                  Quy trình an toàn cô lập
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-base font-semibold">
                  <span>Sa thải phụ tải</span>
                  <span className="text-white/50">→</span>
                  <span>Cắt / cách ly 52Tx</span>
                  <span className="text-white/50">→</span>
                  <span>Treo &ldquo;Cấm đóng điện&rdquo;</span>
                  <span className="text-white/50">→</span>
                  <span>Ngăn TT: SCADA cắt → Tiếp địa → &ldquo;Đã nối đất&rdquo;</span>
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 9: LIVE INTERACTIVE SIMULATOR ==================== */
      case 8:
      default:
        return (
          <div className="w-full h-full bg-[#F4F7FC] flex flex-col overflow-hidden">
            {/* Compact top presentation control strip */}
            <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#223A82] text-white px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase whitespace-nowrap">
                  Mô phỏng trực tiếp
                </span>
                {(
                  [
                    { id: 'lt2-to-lt1', label: 'LT2 → LT1' },
                    { id: 'lt1-to-lt2', label: 'LT1 → LT2' },
                    { id: 'mf-to-all', label: 'MF #2 → LT' },
                    { id: 'maint-ptb02', label: 'Bảo trì PTB-02' },
                  ] as const
                ).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectScenarioId(sc.id)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      activeScenario?.id === sc.id
                        ? 'bg-[#223A82] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenStandaloneSim}
                className="px-3 py-1 rounded-md border border-[#223A82] text-[#223A82] hover:bg-[#EEF2FB] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Mở bản mô phỏng đầy đủ
              </button>
            </div>

            {/* Live full-width SLD canvas */}
            <div className="flex-1 min-h-0 overflow-hidden">
              <SldDiagram
                state={simState}
                flow={flow}
                selectedBreaker={selectedBreaker}
                highlightBreaker={currentStep?.targetBreaker ?? null}
                highlightDevice={currentStep?.targetDevice ?? null}
                onSelectBreaker={onSelectBreaker}
                onSelectSpecial={onSelectSpecial}
                compact
              />
            </div>

            {/* Compact interactive step bar */}
            {activeScenario && (
              <div className="px-4 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="min-w-0 flex-1 flex items-center gap-3">
                  <span className="text-xs font-bold text-[#223A82] tabular-nums whitespace-nowrap shrink-0">
                    {completed ? `Hoàn thành · ${totalSteps} bước` : `Bước ${currentStep?.stepNumber ?? stepIndex + 1}/${totalSteps}`}
                  </span>
                  <span className="text-xs sm:text-[13px] font-medium text-slate-700 truncate">
                    {completed ? activeScenario.completionText : currentStep?.instruction ?? ''}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onPrevStep}
                    disabled={stepIndex === 0}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-800 flex items-center gap-1 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Lùi
                  </button>
                  <button
                    type="button"
                    onClick={completed ? onRestartScenario : onNextStep}
                    className="px-3.5 py-1.5 rounded-md bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                  >
                    {completed ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        Làm lại
                      </>
                    ) : (
                      <>
                        {stepIndex === 0 ? 'Bắt đầu' : 'Tiếp'}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  {!completed && (
                    <button
                      type="button"
                      onClick={onToggleAutoPlay}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 whitespace-nowrap ${
                        autoPlaying
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'border border-slate-300 bg-white hover:bg-slate-50 text-[#223A82]'
                      }`}
                    >
                      {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {autoPlaying ? 'Dừng' : 'Tự chạy'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#E8EEF7] overflow-hidden">
      {/* Main slide stage fills viewport */}
      <div className="flex-1 min-h-0 overflow-hidden flex items-center justify-center p-2 sm:p-3">
        <div className="w-full h-full max-w-[1600px] bg-white shadow-md rounded-lg overflow-hidden border border-slate-200/80">
          {renderSlide()}
        </div>
      </div>

      {/* Bottom Slide Navigation Dock */}
      <footer className="h-12 px-4 bg-[#223A82] text-white flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs sm:text-sm font-mono font-bold tabular-nums whitespace-nowrap shrink-0">
            {String(slideIdx + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
          <span className="text-white/40 hidden sm:inline">|</span>
          <span className="text-xs sm:text-sm font-medium text-white/90 truncate hidden sm:inline">
            {SLIDES[slideIdx]?.label}
          </span>
        </div>

        {/* Slide Jump Dots */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              title={`${idx + 1}. ${s.label}`}
              aria-label={`Chuyển đến trang ${idx + 1}: ${s.label}`}
              className={`h-2 rounded-full transition-all shrink-0 ${
                idx === slideIdx ? 'w-7 bg-[#33C1CA]' : 'w-2 bg-white/35 hover:bg-white/65'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            disabled={slideIdx === 0}
            className="px-2.5 py-1 rounded bg-white/12 hover:bg-white/22 disabled:opacity-35 text-xs sm:text-sm font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Trước</span>
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.min(totalSlides - 1, i + 1))}
            disabled={slideIdx === totalSlides - 1}
            className="px-3 py-1 rounded bg-white hover:bg-slate-100 disabled:opacity-35 text-[#223A82] text-xs sm:text-sm font-bold flex items-center gap-1 whitespace-nowrap transition-colors"
          >
            <span className="hidden sm:inline">Sau</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Thoát toàn màn hình' : 'Trình chiếu toàn màn hình'}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Trình chiếu toàn màn hình'}
            className="p-1.5 rounded bg-white/12 hover:bg-white/22 text-white transition-colors shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </footer>

      {/* High-resolution Drawing / Photo Lightbox */}
      {zoomAsset && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex flex-col p-4 sm:p-6"
          onClick={() => setZoomAsset(null)}
        >
          <div className="flex items-center justify-between gap-4 text-white mb-3 shrink-0" onClick={(e) => e.stopPropagation()}>
            <div className="min-w-0">
              <div className="text-base sm:text-lg font-bold truncate">{zoomAsset.title}</div>
              <div className="text-xs sm:text-sm text-white/75 truncate">{zoomAsset.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={() => setZoomAsset(null)}
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div
            className="flex-1 min-h-0 bg-white rounded-xl overflow-auto flex items-center justify-center p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={zoomAsset.src}
              alt={zoomAsset.title}
              className="max-w-full max-h-full w-auto h-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
