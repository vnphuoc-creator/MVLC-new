import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  ExternalLink,
  ImagePlus,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { CorrectedLt2Schematic } from './CorrectedLt2Schematic';
import { SldDiagram } from './SldDiagram';
import { exportDeckToPptx } from '../slides/exportPptx';
import {
  AHT_LOGO_URL,
  getDefaultDeckContent,
  loadDeckContent,
  saveDeckContent,
  SLIDE_GALLERY,
  SLIDE_META,
  type DeckContent,
} from '../slides/slideData';
import type {
  BreakerId,
  PowerFlowResult,
  ScenarioDef,
  SimState,
  SpecialModalKind,
} from '../sim/types';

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

type ImageFieldKey = 's1Image' | 's2Image' | 's3Image' | 's4Image' | 's6Img1' | 's6Img2' | 's6Img3' | 's7Image';

function EditableText({
  value,
  editing,
  onChange,
  className = '',
  multiline = false,
  placeholder = '',
  darkBg = false,
}: {
  value: string;
  editing: boolean;
  onChange: (next: string) => void;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  darkBg?: boolean;
}) {
  if (!editing) {
    return <span className={className}>{value}</span>;
  }
  const baseEdit = darkBg
    ? 'bg-white/15 border border-dashed border-[#7BE3EA]/70 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#7BE3EA]'
    : 'bg-sky-50/80 border border-dashed border-[#223A82]/50 text-inherit focus:outline-none focus:ring-2 focus:ring-[#223A82]/40';

  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={Math.max(2, Math.min(5, Math.ceil(value.length / 55)))}
        className={`w-full rounded px-2 py-1 resize-none leading-inherit ${baseEdit} ${className}`}
      />
    );
  }
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded px-2 py-0.5 leading-inherit ${baseEdit} ${className}`}
    />
  );
}

function SlideHeader({
  tag,
  editing,
  onChangeTag,
}: {
  tag: string;
  editing: boolean;
  onChangeTag: (val: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 shrink-0">
      <div className="bg-[#223A82] text-white px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wider uppercase whitespace-nowrap min-w-[140px]">
        <EditableText value={tag} editing={editing} onChange={onChangeTag} darkBg />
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
  useEffect(() => {
    setFailed(false);
  }, [src]);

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

function ImageEditOverlay({
  onPick,
}: {
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onPick();
      }}
      className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap"
    >
      <ImagePlus className="w-3.5 h-3.5" />
      Đổi ảnh
    </button>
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
  const [deck, setDeck] = useState<DeckContent>(() => loadDeckContent());
  const [editing, setEditing] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomAsset, setZoomAsset] = useState<{ src?: string; isCorrectedLt2?: boolean; title: string; subtitle: string } | null>(null);
  const [pickerField, setPickerField] = useState<ImageFieldKey | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exportingMsg, setExportingMsg] = useState<string | null>(null);
  const [exportDoneToast, setExportDoneToast] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenLt2Ref = useRef<HTMLDivElement | null>(null);
  const hiddenSldRef = useRef<HTMLDivElement | null>(null);

  const totalSlides = SLIDE_META.length;
  const currentStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;

  useEffect(() => {
    saveDeckContent(deck);
  }, [deck]);

  const updateDeck = <K extends keyof DeckContent>(key: K, value: DeckContent[K]) => {
    setDeck((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (zoomAsset || pickerField) {
        if (e.key === 'Escape') {
          setZoomAsset(null);
          setPickerField(null);
        }
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (editing || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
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
  }, [totalSlides, zoomAsset, pickerField, editing]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Safe fallback inside restricted iframes
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pickerField) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDeck(pickerField, reader.result);
        setPickerField(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportPptx = async () => {
    if (exportingMsg) return;
    setExportDoneToast(false);
    setExportingMsg('Đang khởi tạo file PPTX...');
    try {
      const lt2SvgEl = hiddenLt2Ref.current?.querySelector('svg') as SVGSVGElement | null;
      const liveSldSvgEl = hiddenSldRef.current?.querySelector('svg') as SVGSVGElement | null;
      await exportDeckToPptx(deck, {
        lt2SvgEl,
        liveSldSvgEl,
        onProgress: (m) => setExportingMsg(m),
      });
      setExportDoneToast(true);
      window.setTimeout(() => setExportDoneToast(false), 3500);
    } catch {
      setExportDoneToast(false);
    } finally {
      setExportingMsg(null);
    }
  };

  const handleResetDeck = () => {
    const fresh = getDefaultDeckContent();
    setDeck(fresh);
    saveDeckContent(fresh);
  };

  const renderSlide = () => {
    switch (slideIdx) {
      /* ==================== SLIDE 1: COVER (Real Aerial Terminal Photo) ==================== */
      case 0:
        return (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-[54%_46%] overflow-hidden bg-[#223A82]">
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:p-14 text-white min-w-0">
              <div className="inline-flex bg-white px-5 py-2.5 w-fit shadow-sm">
                <SafeImage src={AHT_LOGO_URL} alt="Logo AHT" className="h-9 sm:h-11 w-auto object-contain" />
              </div>

              <div className="my-auto py-6 max-w-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full bg-[#19C4CF] shrink-0" aria-hidden="true" />
                  <EditableText
                    value={deck.s1Kicker}
                    editing={editing}
                    onChange={(v) => updateDeck('s1Kicker', v)}
                    darkBg
                    className="text-sm sm:text-base font-bold tracking-[0.14em] text-[#7BE3EA] uppercase"
                  />
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold leading-[1.06] tracking-tight text-white space-y-1">
                  <div>
                    <EditableText
                      value={deck.s1TitleLine1}
                      editing={editing}
                      onChange={(v) => updateDeck('s1TitleLine1', v)}
                      darkBg
                    />
                  </div>
                  <div>
                    <EditableText
                      value={deck.s1TitleLine2}
                      editing={editing}
                      onChange={(v) => updateDeck('s1TitleLine2', v)}
                      darkBg
                    />
                  </div>
                </h1>
                <div className="text-lg sm:text-xl lg:text-2xl font-normal text-white/90 leading-relaxed max-w-xl">
                  <EditableText
                    value={deck.s1Subtitle}
                    editing={editing}
                    onChange={(v) => updateDeck('s1Subtitle', v)}
                    multiline
                    darkBg
                  />
                </div>
              </div>

              <div className="text-sm sm:text-base font-medium text-white/85">
                <EditableText
                  value={deck.s1Footer}
                  editing={editing}
                  onChange={(v) => updateDeck('s1Footer', v)}
                  darkBg
                />
              </div>
            </div>

            <div className="hidden lg:block relative h-full overflow-hidden bg-slate-900">
              <SafeImage
                src={deck.s1Image}
                alt="Toàn cảnh Nhà ga Quốc tế Đà Nẵng"
                className="w-full h-full object-cover object-center"
              />
              {editing && <ImageEditOverlay onPick={() => setPickerField('s1Image')} />}
            </div>
          </div>
        );

      /* ==================== SLIDE 2: PURPOSE & MEANING ==================== */
      case 1:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-11 lg:p-13 overflow-hidden">
            <SlideHeader tag={deck.s2Tag} editing={editing} onChangeTag={(v) => updateDeck('s2Tag', v)} />

            <h2 className="mt-5 sm:mt-6 text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight max-w-5xl [text-wrap:balance]">
              <EditableText
                value={deck.s2Headline}
                editing={editing}
                onChange={(v) => updateDeck('s2Headline', v)}
                multiline={editing}
              />
            </h2>

            <div className="mt-6 sm:mt-8 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-10 items-stretch">
              <div className="flex flex-col justify-between gap-5 min-h-0">
                <div className="text-lg sm:text-xl text-[#334155] leading-relaxed max-w-2xl">
                  <EditableText
                    value={deck.s2Body}
                    editing={editing}
                    onChange={(v) => updateDeck('s2Body', v)}
                    multiline
                  />
                </div>
                <div className="relative flex-1 min-h-[160px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <SafeImage
                    src={deck.s2Image}
                    alt="Tủ máy cắt mạch vòng LC thực tế"
                    className="w-full h-full object-cover object-center"
                  />
                  {editing && <ImageEditOverlay onPick={() => setPickerField('s2Image')} />}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4">
                {deck.s2Kpis.map((item, idx) => (
                  <div key={idx} className="flex-1 bg-[#EDF1F8] rounded-md px-7 py-5 flex flex-col justify-center">
                    <div className="text-4xl sm:text-5xl font-extrabold text-[#223A82] tabular-nums tracking-tight leading-none">
                      <EditableText
                        value={item.value}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s2Kpis];
                          next[idx] = { ...next[idx], value: v };
                          updateDeck('s2Kpis', next);
                        }}
                      />
                    </div>
                    <div className="mt-2.5 text-sm sm:text-base font-medium text-[#334155]">
                      <EditableText
                        value={item.label}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s2Kpis];
                          next[idx] = { ...next[idx], label: v };
                          updateDeck('s2Kpis', next);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 3: OVERALL ARCHITECTURE ==================== */
      case 2:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-11 lg:p-13 overflow-hidden">
            <SlideHeader tag={deck.s3Tag} editing={editing} onChangeTag={(v) => updateDeck('s3Tag', v)} />

            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              <EditableText value={deck.s3Headline} editing={editing} onChange={(v) => updateDeck('s3Headline', v)} multiline={editing} />
            </h2>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.18fr_0.82fr] gap-8 items-stretch">
              <div className="flex flex-col justify-between gap-5 min-h-0">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 flex-1">
                  <div className="bg-white border border-slate-200 rounded-lg p-5 h-full flex flex-col justify-center">
                    <div className="text-xs font-bold text-[#14919B] uppercase tracking-wider">Phòng LT1</div>
                    <div className="mt-1 text-xl font-extrabold text-[#223A82]">
                      <EditableText value={deck.s3LeftTitle} editing={editing} onChange={(v) => updateDeck('s3LeftTitle', v)} />
                    </div>
                    <div className="mt-2 text-sm text-slate-600 tabular-nums">
                      <EditableText value={deck.s3LeftLine1} editing={editing} onChange={(v) => updateDeck('s3LeftLine1', v)} />
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-800">
                      <EditableText value={deck.s3LeftLine2} editing={editing} onChange={(v) => updateDeck('s3LeftLine2', v)} />
                    </div>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-xs font-mono text-slate-600">
                      <EditableText value={deck.s3LeftLine3} editing={editing} onChange={(v) => updateDeck('s3LeftLine3', v)} />
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center justify-center gap-1.5 px-2">
                    <div className="h-0.5 w-10 sm:w-12 bg-[#223A82]" />
                    <div className="bg-[#223A82] text-white px-3 py-1.5 rounded text-sm font-bold font-mono whitespace-nowrap">
                      <EditableText value={deck.s3MidLabel} editing={editing} onChange={(v) => updateDeck('s3MidLabel', v)} darkBg />
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                      <EditableText value={deck.s3MidSub} editing={editing} onChange={(v) => updateDeck('s3MidSub', v)} />
                    </div>
                    <div className="h-0.5 w-10 sm:w-12 bg-[#223A82]" />
                  </div>

                  <div className="bg-white border border-slate-200 rounded-lg p-5 h-full flex flex-col justify-center">
                    <div className="text-xs font-bold text-[#14919B] uppercase tracking-wider">Phòng LT2</div>
                    <div className="mt-1 text-xl font-extrabold text-[#223A82]">
                      <EditableText value={deck.s3RightTitle} editing={editing} onChange={(v) => updateDeck('s3RightTitle', v)} />
                    </div>
                    <div className="mt-2 text-sm text-slate-600 tabular-nums">
                      <EditableText value={deck.s3RightLine1} editing={editing} onChange={(v) => updateDeck('s3RightLine1', v)} />
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-800">
                      <EditableText value={deck.s3RightLine2} editing={editing} onChange={(v) => updateDeck('s3RightLine2', v)} />
                    </div>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-xs font-mono text-slate-600">
                      <EditableText value={deck.s3RightLine3} editing={editing} onChange={(v) => updateDeck('s3RightLine3', v)} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {deck.s3Stats.map((s, idx) => (
                    <div key={idx} className="bg-[#EDF1F8] rounded-md px-5 py-4">
                      <div className="text-lg sm:text-xl font-extrabold text-[#223A82] font-mono tabular-nums">
                        <EditableText
                          value={s.value}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s3Stats];
                            next[idx] = { ...next[idx], value: v };
                            updateDeck('s3Stats', next);
                          }}
                        />
                      </div>
                      <div className="mt-1 text-xs sm:text-sm text-[#334155] font-medium">
                        <EditableText
                          value={s.label}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s3Stats];
                            next[idx] = { ...next[idx], label: v };
                            updateDeck('s3Stats', next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 min-h-[200px] relative">
                <SafeImage
                  src={deck.s3Image}
                  alt="Phòng máy biến áp và tủ trung thế"
                  className="w-full h-full object-cover"
                />
                {editing && <ImageEditOverlay onPick={() => setPickerField('s3Image')} />}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4">
                  <div className="text-white text-sm font-semibold">
                    <EditableText value={deck.s3ImageCaption} editing={editing} onChange={(v) => updateDeck('s3ImageCaption', v)} darkBg />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 4: AS-BUILT DRAWING LT1 ==================== */
      case 3:
        return (
          <div className="w-full h-full bg-white flex flex-col p-6 sm:p-10 lg:p-11 overflow-hidden">
            <SlideHeader tag={deck.s4Tag} editing={editing} onChangeTag={(v) => updateDeck('s4Tag', v)} />

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-[#141D33] leading-tight tracking-tight flex-1 min-w-[260px]">
                <EditableText value={deck.s4Headline} editing={editing} onChange={(v) => updateDeck('s4Headline', v)} />
              </h2>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: deck.s4Image,
                    title: deck.s4Headline,
                    subtitle: deck.s4FooterRef,
                  })
                }
                className="px-4 py-2 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_285px] gap-6 items-stretch">
              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  !editing &&
                  setZoomAsset({
                    src: deck.s4Image,
                    title: deck.s4Headline,
                    subtitle: deck.s4FooterRef,
                  })
                }
                onKeyDown={(e) => {
                  if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                    setZoomAsset({ src: deck.s4Image, title: deck.s4Headline, subtitle: deck.s4FooterRef });
                  }
                }}
                className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-2 hover:border-[#223A82] transition-colors min-h-0 cursor-pointer"
              >
                <SafeImage
                  src={deck.s4Image}
                  alt="Bản vẽ hoàn công phòng điện LT1 sau cải tạo"
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
                {editing ? (
                  <ImageEditOverlay onPick={() => setPickerField('s4Image')} />
                ) : (
                  <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                    <Expand className="w-3.5 h-3.5" />
                    Nhấn để xem chi tiết
                  </span>
                )}
              </div>

              <div className="flex flex-col justify-between gap-3">
                {deck.s4Notes.map((note, idx) => (
                  <div key={idx} className="flex-1 bg-[#EDF1F8] rounded-md p-5 flex flex-col justify-center">
                    <div className="text-xs font-mono font-bold text-[#14919B]">{note.kicker}</div>
                    <div className="mt-1 text-base font-bold text-[#223A82]">
                      <EditableText
                        value={note.title}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s4Notes];
                          next[idx] = { ...next[idx], title: v };
                          updateDeck('s4Notes', next);
                        }}
                      />
                    </div>
                    <div className="mt-1.5 text-sm text-[#334155] leading-snug">
                      <EditableText
                        value={note.desc}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s4Notes];
                          next[idx] = { ...next[idx], desc: v };
                          updateDeck('s4Notes', next);
                        }}
                        multiline
                      />
                    </div>
                  </div>
                ))}
                <div className="text-xs font-mono text-slate-500 px-1">
                  <EditableText value={deck.s4FooterRef} editing={editing} onChange={(v) => updateDeck('s4FooterRef', v)} />
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 5: AS-BUILT DRAWING LT2 (CORRECTED 437->PTB04 / 443->PTB03!) ==================== */
      case 4:
        return (
          <div className="w-full h-full bg-white flex flex-col p-6 sm:p-10 lg:p-11 overflow-hidden">
            <SlideHeader tag={deck.s5Tag} editing={editing} onChangeTag={(v) => updateDeck('s5Tag', v)} />

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-[#141D33] leading-tight tracking-tight flex-1 min-w-[260px]">
                <EditableText value={deck.s5Headline} editing={editing} onChange={(v) => updateDeck('s5Headline', v)} />
              </h2>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    isCorrectedLt2: true,
                    title: deck.s5Headline,
                    subtitle: deck.s5FooterRef,
                  })
                }
                className="px-4 py-2 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_285px] gap-6 items-stretch">
              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  setZoomAsset({
                    isCorrectedLt2: true,
                    title: deck.s5Headline,
                    subtitle: deck.s5FooterRef,
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setZoomAsset({ isCorrectedLt2: true, title: deck.s5Headline, subtitle: deck.s5FooterRef });
                  }
                }}
                className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center p-1 hover:border-[#223A82] transition-colors min-h-0 cursor-pointer"
              >
                <CorrectedLt2Schematic />
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                  <Expand className="w-3.5 h-3.5" />
                  Nhấn để xem chi tiết
                </span>
              </div>

              <div className="flex flex-col justify-between gap-3">
                {deck.s5Notes.map((note, idx) => (
                  <div key={idx} className="flex-1 bg-[#EDF1F8] rounded-md p-5 flex flex-col justify-center">
                    <div className="text-xs font-mono font-bold text-[#14919B]">{note.kicker}</div>
                    <div className="mt-1 text-base font-bold text-[#223A82]">
                      <EditableText
                        value={note.title}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s5Notes];
                          next[idx] = { ...next[idx], title: v };
                          updateDeck('s5Notes', next);
                        }}
                      />
                    </div>
                    <div className="mt-1.5 text-sm text-[#334155] leading-snug">
                      <EditableText
                        value={note.desc}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s5Notes];
                          next[idx] = { ...next[idx], desc: v };
                          updateDeck('s5Notes', next);
                        }}
                        multiline
                      />
                    </div>
                  </div>
                ))}
                <div className="text-xs font-mono text-slate-500 px-1">
                  <EditableText value={deck.s5FooterRef} editing={editing} onChange={(v) => updateDeck('s5FooterRef', v)} />
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 6: REAL ACB CABINETS (ENHANCED PHOTOS!) ==================== */
      case 5:
        return (
          <div className="w-full h-full bg-white flex flex-col p-6 sm:p-10 lg:p-12 overflow-hidden">
            <SlideHeader tag={deck.s6Tag} editing={editing} onChangeTag={(v) => updateDeck('s6Tag', v)} />

            <h2 className="mt-4 sm:mt-5 text-2xl sm:text-3xl lg:text-[38px] font-extrabold text-[#141D33] leading-tight tracking-tight [text-wrap:balance]">
              <EditableText value={deck.s6Headline} editing={editing} onChange={(v) => updateDeck('s6Headline', v)} />
            </h2>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {(
                [
                  { imgKey: 's6Img1', capKey: 's6Img1Cap', src: deck.s6Img1, cap: deck.s6Img1Cap },
                  { imgKey: 's6Img2', capKey: 's6Img2Cap', src: deck.s6Img2, cap: deck.s6Img2Cap },
                  { imgKey: 's6Img3', capKey: 's6Img3Cap', src: deck.s6Img3, cap: deck.s6Img3Cap },
                ] as const
              ).map((col) => (
                <div key={col.imgKey} className="flex flex-col min-h-0 gap-2.5">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !editing && setZoomAsset({ src: col.src, title: col.cap, subtitle: 'Ảnh thực tế thiết bị tại Nhà ga Quốc tế Đà Nẵng' })}
                    onKeyDown={(e) => {
                      if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                        setZoomAsset({ src: col.src, title: col.cap, subtitle: 'Ảnh thực tế thiết bị tại Nhà ga Quốc tế Đà Nẵng' });
                      }
                    }}
                    className="group relative flex-1 min-h-[180px] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 cursor-pointer"
                  >
                    <SafeImage
                      src={col.src}
                      alt={col.cap}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-200"
                    />
                    {editing ? (
                      <ImageEditOverlay onPick={() => setPickerField(col.imgKey)} />
                    ) : (
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded bg-slate-900/75 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        <ZoomIn className="w-3 h-3" />
                        Phóng to
                      </span>
                    )}
                  </div>
                  <div className="text-center text-sm font-bold text-[#141D33] leading-snug px-1">
                    <EditableText value={col.cap} editing={editing} onChange={(v) => updateDeck(col.capKey, v)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      /* ==================== SLIDE 7: GENERATOR BACKUP OVERVIEW (NO SWITCHING STEPS!) ==================== */
      case 6:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-11 lg:p-13 overflow-hidden">
            <SlideHeader tag={deck.s7Tag} editing={editing} onChangeTag={(v) => updateDeck('s7Tag', v)} />

            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              <EditableText value={deck.s7Headline} editing={editing} onChange={(v) => updateDeck('s7Headline', v)} multiline={editing} />
            </h2>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 items-stretch">
              <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-200 relative min-h-[220px]">
                <SafeImage
                  src={deck.s7Image}
                  alt="Phòng máy phát điện dự phòng thực tế"
                  className="w-full h-full object-cover object-center"
                />
                {editing && <ImageEditOverlay onPick={() => setPickerField('s7Image')} />}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-4">
                  <div className="text-white text-sm font-semibold">
                    <EditableText value={deck.s7ImageCaption} editing={editing} onChange={(v) => updateDeck('s7ImageCaption', v)} darkBg />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div className="text-base sm:text-lg text-[#334155] leading-relaxed">
                  <EditableText value={deck.s7Body} editing={editing} onChange={(v) => updateDeck('s7Body', v)} multiline />
                </div>

                <div className="flex flex-col gap-3 flex-1 justify-end">
                  {deck.s7Points.map((pt, idx) => (
                    <div key={idx} className="bg-[#EDF1F8] rounded-md px-5 py-4">
                      <div className="text-xs font-mono font-bold text-[#14919B] uppercase">
                        <EditableText
                          value={pt.kicker}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s7Points];
                            next[idx] = { ...next[idx], kicker: v };
                            updateDeck('s7Points', next);
                          }}
                        />
                      </div>
                      <div className="mt-0.5 text-lg font-extrabold text-[#223A82]">
                        <EditableText
                          value={pt.title}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s7Points];
                            next[idx] = { ...next[idx], title: v };
                            updateDeck('s7Points', next);
                          }}
                        />
                      </div>
                      <div className="mt-1 text-sm text-[#334155]">
                        <EditableText
                          value={pt.desc}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s7Points];
                            next[idx] = { ...next[idx], desc: v };
                            updateDeck('s7Points', next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 8: INTERLOCK & SAFETY OVERVIEW (NO SWITCHING STEPS!) ==================== */
      case 7:
        return (
          <div className="w-full h-full bg-white flex flex-col p-8 sm:p-11 lg:p-13 overflow-hidden">
            <SlideHeader tag={deck.s8Tag} editing={editing} onChangeTag={(v) => updateDeck('s8Tag', v)} />

            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight [text-wrap:balance]">
              <EditableText value={deck.s8Headline} editing={editing} onChange={(v) => updateDeck('s8Headline', v)} multiline={editing} />
            </h2>

            <div className="mt-8 flex-1 min-h-0 flex flex-col justify-between gap-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                {deck.s8Cards.map((card, idx) => (
                  <div key={idx} className="bg-[#EDF1F8] rounded-lg p-7 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#14919B] uppercase">
                        <EditableText
                          value={card.kicker}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s8Cards];
                            next[idx] = { ...next[idx], kicker: v };
                            updateDeck('s8Cards', next);
                          }}
                        />
                      </div>
                      <div className="mt-2 text-2xl font-extrabold text-[#223A82] leading-snug">
                        <EditableText
                          value={card.title}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s8Cards];
                            next[idx] = { ...next[idx], title: v };
                            updateDeck('s8Cards', next);
                          }}
                        />
                      </div>
                      <div className="mt-3 text-base text-[#334155] leading-relaxed">
                        <EditableText
                          value={card.desc}
                          editing={editing}
                          onChange={(v) => {
                            const next = [...deck.s8Cards];
                            next[idx] = { ...next[idx], desc: v };
                            updateDeck('s8Cards', next);
                          }}
                          multiline
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#223A82] text-white rounded-lg px-7 py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm font-bold tracking-wider uppercase text-[#7BE3EA] shrink-0">
                  <EditableText
                    value={deck.s8BannerLabel}
                    editing={editing}
                    onChange={(v) => updateDeck('s8BannerLabel', v)}
                    darkBg
                  />
                </div>
                <div className="text-sm sm:text-base font-medium text-white/95 flex-1 min-w-[260px]">
                  <EditableText
                    value={deck.s8BannerText}
                    editing={editing}
                    onChange={(v) => updateDeck('s8BannerText', v)}
                    darkBg
                  />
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
    <div className="flex-1 min-h-0 flex flex-col bg-[#E8EEF7] overflow-hidden relative">
      {/* Offscreen high-DPI SVG render targets for PPTX export (always mounted so export works from any slide!) */}
      <div ref={hiddenLt2Ref} className="fixed -left-[9999px] top-0 w-[1400px] h-[990px] pointer-events-none" aria-hidden="true">
        <CorrectedLt2Schematic />
      </div>
      <div ref={hiddenSldRef} className="fixed -left-[9999px] top-0 w-[1388px] h-[672px] pointer-events-none" aria-hidden="true">
        <SldDiagram
          state={simState}
          flow={flow}
          selectedBreaker={null}
          onSelectBreaker={() => {}}
          onSelectSpecial={() => {}}
          compact
        />
      </div>

      {/* Hidden local file input for custom image uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Slim Slide Utility Bar: Edit Mode + Reset + Export PPTX */}
      <div className="px-4 py-1.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-[#223A82]">{SLIDE_META[slideIdx]?.label}</span>
          {editing && (
            <span className="text-amber-700 font-medium">
              · Đang sửa trực tiếp trên slide (tự động lưu trên trình duyệt)
            </span>
          )}
          {exportingMsg && (
            <span className="text-[#14919B] font-semibold flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {exportingMsg}
            </span>
          )}
          {exportDoneToast && !exportingMsg && (
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Đã tải file PPTX thành công
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {editing && (
            <button
              type="button"
              onClick={handleResetDeck}
              className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục mặc định
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              editing
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'border border-slate-300 bg-white hover:bg-slate-50 text-[#223A82]'
            }`}
          >
            {editing ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
            {editing ? 'Xong chỉnh sửa' : 'Chỉnh sửa slide'}
          </button>
          <button
            type="button"
            onClick={handleExportPptx}
            disabled={Boolean(exportingMsg)}
            className="px-3.5 py-1 rounded-md bg-[#223A82] hover:bg-[#1B2E69] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            {exportingMsg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Xuất file PPTX
          </button>
        </div>
      </div>

      {/* Main Slide Stage */}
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
            {SLIDE_META[slideIdx]?.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {SLIDE_META.map((s, idx) => (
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

      {/* Image Picker Modal (Upload from computer OR pick built-in gallery) */}
      {pickerField && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setPickerField(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#223A82]">Chọn hoặc tải ảnh mới</h3>
                <p className="text-xs text-slate-500">Chọn từ kho ảnh thực tế có sẵn hoặc tải ảnh từ máy tính của bạn.</p>
              </div>
              <button
                type="button"
                onClick={() => setPickerField(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 thin-scroll">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3.5 rounded-lg border-2 border-dashed border-[#223A82]/40 bg-[#F4F7FC] hover:bg-[#EEF2FB] text-[#223A82] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Tải ảnh từ máy tính (JPG / PNG / WebP)
              </button>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SLIDE_GALLERY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      updateDeck(pickerField, item.src);
                      setPickerField(null);
                    }}
                    className="group text-left border border-slate-200 hover:border-[#223A82] rounded-lg overflow-hidden bg-white transition-colors"
                  >
                    <div className="h-28 bg-slate-100 overflow-hidden">
                      <SafeImage src={item.src} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="px-2.5 py-2 text-xs font-semibold text-slate-800 line-clamp-2">
                      {item.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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
            {zoomAsset.isCorrectedLt2 ? (
              <div className="w-full h-full max-w-[1400px] flex items-center justify-center">
                <CorrectedLt2Schematic />
              </div>
            ) : (
              zoomAsset.src && (
                <SafeImage
                  src={zoomAsset.src}
                  alt={zoomAsset.title}
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
