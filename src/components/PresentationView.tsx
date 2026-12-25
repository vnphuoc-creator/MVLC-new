import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  Move,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { SldDiagram } from './SldDiagram';
import { exportDeckToPptx } from '../slides/exportPptx';
import {
  AHT_LOGO_URL,
  getDefaultDeckContent,
  loadDeckContent,
  saveDeckContent,
  SLIDE_GALLERY,
  SLIDE_META,
  type BlockOffset,
  type DeckContent,
} from '../slides/slideData';
import type {
  BreakerId,
  PowerFlowResult,
  ScenarioDef,
  SimState,
  SpecialModalKind,
} from '../sim/types';

const STAGE_W = 1280;
const STAGE_H = 720;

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

type ImageFieldKey =
  | 's1Image'
  | 's2Image'
  | 's3Lt1Image'
  | 's3Lt2Image'
  | 's4Image'
  | 's5Image'
  | 's6Img1'
  | 's6Img2'
  | 's6Img3'
  | 's7Image';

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

/**
 * Draggable content wrapper active only in Edit Mode.
 * Uses CSS transform offset in virtual 1280x720 coordinates so drag feels 1:1 at any screen scale.
 */
function DraggableBlock({
  id,
  editing,
  offset,
  scale,
  onMove,
  className = '',
  darkHandle = false,
  children,
}: {
  id: string;
  editing: boolean;
  offset?: BlockOffset;
  scale: number;
  onMove: (id: string, next: BlockOffset) => void;
  className?: string;
  darkHandle?: boolean;
  children: React.ReactNode;
}) {
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const x = offset?.x ?? 0;
  const y = offset?.y ?? 0;

  const startDrag = (e: React.PointerEvent) => {
    if (!editing) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: x, origY: y };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = (e.clientX - dragRef.current.startX) / Math.max(0.2, scale);
    const dy = (e.clientY - dragRef.current.startY) / Math.max(0.2, scale);
    onMove(id, {
      x: Math.round(dragRef.current.origX + dx),
      y: Math.round(dragRef.current.origY + dy),
    });
  };

  const endDrag = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = null;
    setDragging(false);
  };

  const onOuterPointerDown = (e: React.PointerEvent) => {
    if (!editing) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT' || (e.target as HTMLElement).closest('button')) {
      return;
    }
    startDrag(e);
  };

  return (
    <div
      style={x !== 0 || y !== 0 ? { transform: `translate(${x}px, ${y}px)` } : undefined}
      onPointerDown={onOuterPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`relative ${editing ? `cursor-move rounded-md outline-1 outline-dashed ${darkHandle ? 'outline-[#7BE3EA]/70' : 'outline-[#223A82]/40'} ${dragging ? 'z-30 shadow-xl ring-2 ring-[#14919B]' : 'hover:z-20'}` : ''} ${className}`}
    >
      {editing && (
        <button
          type="button"
          onPointerDown={startDrag}
          title="Kéo để di chuyển khối này"
          className={`absolute -top-3 -left-3 z-30 w-6 h-6 rounded-full shadow flex items-center justify-center cursor-grab active:cursor-grabbing ${
            darkHandle ? 'bg-[#19C4CF] text-slate-950' : 'bg-[#223A82] text-white'
          }`}
        >
          <Move className="w-3.5 h-3.5" />
        </button>
      )}
      {children}
    </div>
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
      <div className="bg-[#223A82] text-white px-5 py-1.5 text-[14px] font-bold tracking-wider uppercase whitespace-nowrap min-w-[160px]">
        <EditableText value={tag} editing={editing} onChange={onChangeTag} darkBg />
      </div>
      <img
        src={AHT_LOGO_URL}
        alt="AHT"
        referrerPolicy="no-referrer"
        className="h-10 w-auto object-contain shrink-0"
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
      draggable={false}
    />
  );
}

function ImageEditOverlay({ onPick }: { onPick: () => void }) {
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
  const [zoomAsset, setZoomAsset] = useState<{ src: string; title: string; subtitle: string } | null>(null);
  const [pickerField, setPickerField] = useState<ImageFieldKey | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exportingMsg, setExportingMsg] = useState<string | null>(null);
  const [exportDoneToast, setExportDoneToast] = useState(false);
  const [stageScale, setStageScale] = useState(1);

  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenSldRef = useRef<HTMLDivElement | null>(null);

  const totalSlides = SLIDE_META.length;
  const currentStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;

  useEffect(() => {
    saveDeckContent(deck);
  }, [deck]);

  // Measure outer stage box so the 1280x720 slide scales cleanly with ZERO overflow/shift in normal & fullscreen modes
  useLayoutEffect(() => {
    const el = stageWrapperRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const pad = 16;
      const availW = Math.max(320, rect.width - pad);
      const availH = Math.max(180, rect.height - pad);
      setStageScale(Math.min(availW / STAGE_W, availH / STAGE_H));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isFullscreen, editing, slideIdx]);

  const updateDeck = <K extends keyof DeckContent>(key: K, value: DeckContent[K]) => {
    setDeck((prev) => ({ ...prev, [key]: value }));
  };

  const updateOffset = (id: string, next: BlockOffset) => {
    setDeck((prev) => ({
      ...prev,
      offsets: {
        ...prev.offsets,
        [id]: next,
      },
    }));
  };

  const hasAnyOffsets = Object.keys(deck.offsets).length > 0;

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
      const liveSldSvgEl = hiddenSldRef.current?.querySelector('svg') as SVGSVGElement | null;
      await exportDeckToPptx(deck, {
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

  const dragProps = (id: string, darkHandle = false) => ({
    id,
    editing,
    offset: deck.offsets[id],
    scale: stageScale,
    onMove: updateOffset,
    darkHandle,
  });

  const renderScaledSlide = () => {
    switch (slideIdx) {
      /* ==================== SLIDE 1: COVER (Real Aerial Terminal Photo) ==================== */
      case 0:
        return (
          <div className="w-[1280px] h-[720px] grid grid-cols-[690px_590px] overflow-hidden bg-[#223A82]">
            <div className="flex flex-col justify-between p-14 text-white min-w-0">
              <DraggableBlock {...dragProps('s1-logo', true)} className="w-fit">
                <div className="inline-flex bg-white px-5 py-2.5 w-fit shadow-sm">
                  <SafeImage src={AHT_LOGO_URL} alt="Logo AHT" className="h-11 w-auto object-contain" />
                </div>
              </DraggableBlock>

              <DraggableBlock {...dragProps('s1-hero', true)} className="my-auto py-4 max-w-[560px] space-y-5">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full bg-[#19C4CF] shrink-0" aria-hidden="true" />
                  <EditableText
                    value={deck.s1Kicker}
                    editing={editing}
                    onChange={(v) => updateDeck('s1Kicker', v)}
                    darkBg
                    className="text-[16px] font-bold tracking-[0.14em] text-[#7BE3EA] uppercase"
                  />
                </div>
                <h1 className="text-[64px] font-extrabold leading-[1.06] tracking-tight text-white space-y-1">
                  <div>
                    <EditableText value={deck.s1TitleLine1} editing={editing} onChange={(v) => updateDeck('s1TitleLine1', v)} darkBg />
                  </div>
                  <div>
                    <EditableText value={deck.s1TitleLine2} editing={editing} onChange={(v) => updateDeck('s1TitleLine2', v)} darkBg />
                  </div>
                </h1>
                <div className="text-[22px] font-normal text-white/90 leading-relaxed max-w-[500px]">
                  <EditableText
                    value={deck.s1Subtitle}
                    editing={editing}
                    onChange={(v) => updateDeck('s1Subtitle', v)}
                    multiline
                    darkBg
                  />
                </div>
              </DraggableBlock>

              <DraggableBlock {...dragProps('s1-footer', true)} className="w-fit">
                <div className="text-[15px] font-medium text-white/85">
                  <EditableText value={deck.s1Footer} editing={editing} onChange={(v) => updateDeck('s1Footer', v)} darkBg />
                </div>
              </DraggableBlock>
            </div>

            <div className="relative h-full overflow-hidden bg-slate-900">
              <SafeImage
                src={deck.s1Image}
                alt="Toàn cảnh Nhà ga Quốc tế Đà Nẵng"
                className="w-full h-full object-cover object-center"
              />
              {editing && <ImageEditOverlay onPick={() => setPickerField('s1Image')} />}
            </div>
          </div>
        );

      /* ==================== SLIDE 2: PURPOSE & MEANING (FIXED 1280x720 PROPORTIONS!) ==================== */
      case 1:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-14 py-10 overflow-hidden">
            <SlideHeader tag={deck.s2Tag} editing={editing} onChangeTag={(v) => updateDeck('s2Tag', v)} />

            <DraggableBlock {...dragProps('s2-head')} className="mt-6 max-w-[1060px]">
              <h2 className="text-[46px] font-extrabold text-[#141D33] leading-[1.12] tracking-tight">
                <EditableText
                  value={deck.s2Headline}
                  editing={editing}
                  onChange={(v) => updateDeck('s2Headline', v)}
                  multiline={editing}
                />
              </h2>
            </DraggableBlock>

            <div className="mt-7 flex-1 min-h-0 grid grid-cols-[670px_460px] gap-10 items-stretch">
              <div className="flex flex-col gap-6 min-h-0">
                <DraggableBlock {...dragProps('s2-body')}>
                  <div className="text-[20px] text-[#334155] leading-[1.55]">
                    <EditableText
                      value={deck.s2Body}
                      editing={editing}
                      onChange={(v) => updateDeck('s2Body', v)}
                      multiline
                    />
                  </div>
                </DraggableBlock>

                <DraggableBlock {...dragProps('s2-img')} className="flex-1 min-h-0">
                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                    <SafeImage
                      src={deck.s2Image}
                      alt="Tủ máy cắt mạch vòng LC thực tế"
                      className="w-full h-full object-cover object-center"
                    />
                    {editing && <ImageEditOverlay onPick={() => setPickerField('s2Image')} />}
                  </div>
                </DraggableBlock>
              </div>

              <div className="flex flex-col justify-between gap-4 min-h-0">
                {deck.s2Kpis.map((item, idx) => (
                  <DraggableBlock key={idx} {...dragProps(`s2-kpi-${idx}`)} className="flex-1 min-h-0">
                    <div className="w-full h-full bg-[#EFF3FA] rounded-lg px-8 py-5 flex flex-col justify-center">
                      <div className="text-[50px] font-extrabold text-[#223A82] tabular-nums tracking-tight leading-none">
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
                      <div className="mt-2.5 text-[16px] font-medium text-[#334155] leading-snug">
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
                  </DraggableBlock>
                ))}
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 3: OVERALL ARCHITECTURE (MATCHES USER REFERENCE + REAL LT1/LT2 PHOTOS, NO MBA KHÔ) ==================== */
      case 2:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-14 py-9 overflow-hidden">
            <SlideHeader tag={deck.s3Tag} editing={editing} onChangeTag={(v) => updateDeck('s3Tag', v)} />

            <DraggableBlock {...dragProps('s3-head')} className="mt-4 max-w-[1120px]">
              <h2 className="text-[40px] font-extrabold text-[#141D33] leading-[1.12] tracking-tight">
                <EditableText
                  value={deck.s3Headline}
                  editing={editing}
                  onChange={(v) => updateDeck('s3Headline', v)}
                  multiline={editing}
                />
              </h2>
            </DraggableBlock>

            {/* Two room header bars */}
            <div className="mt-5 grid grid-cols-2 gap-5 shrink-0">
              <DraggableBlock {...dragProps('s3-bar-lt1', true)}>
                <div className="bg-[#223A82] text-white text-center py-2.5 text-[15px] font-extrabold tracking-[0.06em] uppercase">
                  <EditableText value={deck.s3Lt1Label} editing={editing} onChange={(v) => updateDeck('s3Lt1Label', v)} darkBg />
                </div>
              </DraggableBlock>
              <DraggableBlock {...dragProps('s3-bar-lt2', true)}>
                <div className="bg-[#1B2A63] text-white text-center py-2.5 text-[15px] font-extrabold tracking-[0.06em] uppercase">
                  <EditableText value={deck.s3Lt2Label} editing={editing} onChange={(v) => updateDeck('s3Lt2Label', v)} darkBg />
                </div>
              </DraggableBlock>
            </div>

            {/* 4 Cabinet Cards matching reference */}
            <div className="mt-3.5 grid grid-cols-4 gap-5 shrink-0">
              {deck.s3Cabinets.slice(0, 4).map((cab, idx) => (
                <DraggableBlock key={idx} {...dragProps(`s3-cab-${idx}`)}>
                  <div className="bg-[#EFF3FA] px-5 py-4 h-[238px] flex flex-col">
                    <div className="text-[13px] font-bold text-[#14919B] tracking-wide uppercase">
                      <EditableText
                        value={cab.ptb}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s3Cabinets];
                          next[idx] = { ...next[idx], ptb: v };
                          updateDeck('s3Cabinets', next);
                        }}
                      />
                    </div>
                    <div className="mt-1 text-[22px] font-extrabold text-[#141D33] leading-tight">
                      <EditableText
                        value={cab.cabinet}
                        editing={editing}
                        onChange={(v) => {
                          const next = [...deck.s3Cabinets];
                          next[idx] = { ...next[idx], cabinet: v };
                          updateDeck('s3Cabinets', next);
                        }}
                      />
                    </div>

                    <div className="my-3 h-px bg-slate-300/80" />

                    <div className="space-y-2.5 text-[13.5px]">
                      <div>
                        <div className="text-[11.5px] font-medium text-slate-500">Phụ tải</div>
                        <div className="text-[16px] font-extrabold text-[#141D33] leading-tight">
                          <EditableText
                            value={cab.loads}
                            editing={editing}
                            onChange={(v) => {
                              const next = [...deck.s3Cabinets];
                              next[idx] = { ...next[idx], loads: v };
                              updateDeck('s3Cabinets', next);
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="text-[11.5px] font-medium text-slate-500">Nguồn lưới</div>
                        <div className="text-[14px] font-semibold text-slate-800 leading-tight">
                          <EditableText
                            value={cab.gridSource}
                            editing={editing}
                            onChange={(v) => {
                              const next = [...deck.s3Cabinets];
                              next[idx] = { ...next[idx], gridSource: v };
                              updateDeck('s3Cabinets', next);
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="text-[11.5px] font-medium text-slate-500">Nguồn mạch vòng</div>
                        <div className="text-[13.5px] font-semibold text-slate-800 leading-tight">
                          <EditableText
                            value={cab.ringSource}
                            editing={editing}
                            onChange={(v) => {
                              const next = [...deck.s3Cabinets];
                              next[idx] = { ...next[idx], ringSource: v };
                              updateDeck('s3Cabinets', next);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </DraggableBlock>
              ))}
            </div>

            {/* Real LT1 & LT2 room photos */}
            <div className="mt-4 flex-1 min-h-0 grid grid-cols-2 gap-5">
              {(
                [
                  { id: 's3-img-lt1', key: 's3Lt1Image', capKey: 's3Lt1ImageCap', src: deck.s3Lt1Image, cap: deck.s3Lt1ImageCap },
                  { id: 's3-img-lt2', key: 's3Lt2Image', capKey: 's3Lt2ImageCap', src: deck.s3Lt2Image, cap: deck.s3Lt2ImageCap },
                ] as const
              ).map((item) => (
                <DraggableBlock key={item.id} {...dragProps(item.id)} className="h-full min-h-0">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !editing && setZoomAsset({ src: item.src, title: item.cap, subtitle: 'Ảnh thực tế tại Nhà ga Quốc tế Đà Nẵng' })}
                    onKeyDown={(e) => {
                      if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                        setZoomAsset({ src: item.src, title: item.cap, subtitle: 'Ảnh thực tế tại Nhà ga Quốc tế Đà Nẵng' });
                      }
                    }}
                    className="group relative w-full h-full rounded-lg overflow-hidden bg-slate-900 border border-slate-200 cursor-pointer"
                  >
                    <SafeImage src={item.src} alt={item.cap} className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-200" />
                    {editing && <ImageEditOverlay onPick={() => setPickerField(item.key)} />}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent px-4 py-2.5">
                      <div className="text-[13.5px] font-semibold text-white">
                        <EditableText value={item.cap} editing={editing} onChange={(v) => updateDeck(item.capKey, v)} darkBg />
                      </div>
                    </div>
                  </div>
                </DraggableBlock>
              ))}
            </div>

            {/* Bottom footnote matching reference */}
            <DraggableBlock {...dragProps('s3-foot')} className="mt-3 shrink-0">
              <div className="text-[14.5px] font-medium text-[#334155]">
                <EditableText value={deck.s3Footnote} editing={editing} onChange={(v) => updateDeck('s3Footnote', v)} />
              </div>
            </DraggableBlock>
          </div>
        );

      /* ==================== SLIDE 4: FULL-PAGE AS-BUILT DRAWING LT1 ==================== */
      case 3:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-10 py-6 overflow-hidden">
            <SlideHeader tag={deck.s4Tag} editing={editing} onChangeTag={(v) => updateDeck('s4Tag', v)} />

            <div className="mt-2.5 flex items-center justify-between gap-4 shrink-0">
              <DraggableBlock {...dragProps('s4-head')} className="flex-1 min-w-0">
                <h2 className="text-[28px] font-extrabold text-[#141D33] leading-tight tracking-tight">
                  <EditableText value={deck.s4Headline} editing={editing} onChange={(v) => updateDeck('s4Headline', v)} />
                </h2>
              </DraggableBlock>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: deck.s4Image,
                    title: deck.s4Headline,
                    subtitle: deck.s4FooterRef,
                  })
                }
                className="px-4 py-1.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <DraggableBlock {...dragProps('s4-draw')} className="mt-2.5 flex-1 min-h-0">
              <div
                role="button"
                tabIndex={0}
                onClick={() => !editing && setZoomAsset({ src: deck.s4Image, title: deck.s4Headline, subtitle: deck.s4FooterRef })}
                onKeyDown={(e) => {
                  if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                    setZoomAsset({ src: deck.s4Image, title: deck.s4Headline, subtitle: deck.s4FooterRef });
                  }
                }}
                className="group relative w-full h-full bg-white border border-slate-300 rounded-lg overflow-hidden flex items-center justify-center p-1 hover:border-[#223A82] transition-colors cursor-pointer"
              >
                <SafeImage
                  src={deck.s4Image}
                  alt="Bản vẽ hoàn công phòng điện LT1 sau cải tạo"
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
                {editing ? (
                  <ImageEditOverlay onPick={() => setPickerField('s4Image')} />
                ) : (
                  <span className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                    <Expand className="w-3.5 h-3.5" />
                    Nhấn để xem phóng to
                  </span>
                )}
              </div>
            </DraggableBlock>

            <DraggableBlock {...dragProps('s4-ref')} className="mt-2 shrink-0">
              <div className="text-[12px] font-mono text-slate-500">
                <EditableText value={deck.s4FooterRef} editing={editing} onChange={(v) => updateDeck('s4FooterRef', v)} />
              </div>
            </DraggableBlock>
          </div>
        );

      /* ==================== SLIDE 5: FULL-PAGE AS-BUILT DRAWING LT2 (ORIGINAL CAD, 437 <-> 443 SWAPPED!) ==================== */
      case 4:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-10 py-6 overflow-hidden">
            <SlideHeader tag={deck.s5Tag} editing={editing} onChangeTag={(v) => updateDeck('s5Tag', v)} />

            <div className="mt-2.5 flex items-center justify-between gap-4 shrink-0">
              <DraggableBlock {...dragProps('s5-head')} className="flex-1 min-w-0">
                <h2 className="text-[28px] font-extrabold text-[#141D33] leading-tight tracking-tight">
                  <EditableText value={deck.s5Headline} editing={editing} onChange={(v) => updateDeck('s5Headline', v)} />
                </h2>
              </DraggableBlock>
              <button
                type="button"
                onClick={() =>
                  setZoomAsset({
                    src: deck.s5Image,
                    title: deck.s5Headline,
                    subtitle: deck.s5FooterRef,
                  })
                }
                className="px-4 py-1.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to bản vẽ
              </button>
            </div>

            <DraggableBlock {...dragProps('s5-draw')} className="mt-2.5 flex-1 min-h-0">
              <div
                role="button"
                tabIndex={0}
                onClick={() => !editing && setZoomAsset({ src: deck.s5Image, title: deck.s5Headline, subtitle: deck.s5FooterRef })}
                onKeyDown={(e) => {
                  if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                    setZoomAsset({ src: deck.s5Image, title: deck.s5Headline, subtitle: deck.s5FooterRef });
                  }
                }}
                className="group relative w-full h-full bg-white border border-slate-300 rounded-lg overflow-hidden flex items-center justify-center p-1 hover:border-[#223A82] transition-colors cursor-pointer"
              >
                <SafeImage
                  src={deck.s5Image}
                  alt="Bản vẽ hoàn công phòng điện LT2 sau cải tạo (hoán đổi 437 và 443)"
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
                {editing ? (
                  <ImageEditOverlay onPick={() => setPickerField('s5Image')} />
                ) : (
                  <span className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-md bg-slate-900/75 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                    <Expand className="w-3.5 h-3.5" />
                    Nhấn để xem phóng to
                  </span>
                )}
              </div>
            </DraggableBlock>

            <DraggableBlock {...dragProps('s5-ref')} className="mt-2 shrink-0">
              <div className="text-[12px] font-mono text-slate-500">
                <EditableText value={deck.s5FooterRef} editing={editing} onChange={(v) => updateDeck('s5FooterRef', v)} />
              </div>
            </DraggableBlock>
          </div>
        );

      /* ==================== SLIDE 6: REAL ACB CABINETS ==================== */
      case 5:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-12 py-9 overflow-hidden">
            <SlideHeader tag={deck.s6Tag} editing={editing} onChangeTag={(v) => updateDeck('s6Tag', v)} />

            <DraggableBlock {...dragProps('s6-head')} className="mt-4 shrink-0">
              <h2 className="text-[38px] font-extrabold text-[#141D33] leading-tight tracking-tight">
                <EditableText value={deck.s6Headline} editing={editing} onChange={(v) => updateDeck('s6Headline', v)} />
              </h2>
            </DraggableBlock>

            <div className="mt-5 flex-1 min-h-0 grid grid-cols-3 gap-6 items-stretch">
              {(
                [
                  { id: 's6-c1', imgKey: 's6Img1', capKey: 's6Img1Cap', src: deck.s6Img1, cap: deck.s6Img1Cap },
                  { id: 's6-c2', imgKey: 's6Img2', capKey: 's6Img2Cap', src: deck.s6Img2, cap: deck.s6Img2Cap },
                  { id: 's6-c3', imgKey: 's6Img3', capKey: 's6Img3Cap', src: deck.s6Img3, cap: deck.s6Img3Cap },
                ] as const
              ).map((col) => (
                <DraggableBlock key={col.imgKey} {...dragProps(col.id)} className="h-full min-h-0">
                  <div className="flex flex-col h-full min-h-0 gap-2.5">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => !editing && setZoomAsset({ src: col.src, title: col.cap, subtitle: 'Ảnh thực tế thiết bị tại Nhà ga Quốc tế Đà Nẵng' })}
                      onKeyDown={(e) => {
                        if (!editing && (e.key === 'Enter' || e.key === ' ')) {
                          setZoomAsset({ src: col.src, title: col.cap, subtitle: 'Ảnh thực tế thiết bị tại Nhà ga Quốc tế Đà Nẵng' });
                        }
                      }}
                      className="group relative flex-1 min-h-0 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 cursor-pointer"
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
                    <div className="text-center text-[15px] font-bold text-[#141D33] leading-snug px-1 shrink-0">
                      <EditableText value={col.cap} editing={editing} onChange={(v) => updateDeck(col.capKey, v)} />
                    </div>
                  </div>
                </DraggableBlock>
              ))}
            </div>
          </div>
        );

      /* ==================== SLIDE 7: GENERATOR BACKUP OVERVIEW (FIXED 1280x720 PROPORTIONS!) ==================== */
      case 6:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-14 py-10 overflow-hidden">
            <SlideHeader tag={deck.s7Tag} editing={editing} onChangeTag={(v) => updateDeck('s7Tag', v)} />

            <DraggableBlock {...dragProps('s7-head')} className="mt-5 max-w-[1100px]">
              <h2 className="text-[40px] font-extrabold text-[#141D33] leading-[1.14] tracking-tight">
                <EditableText
                  value={deck.s7Headline}
                  editing={editing}
                  onChange={(v) => updateDeck('s7Headline', v)}
                  multiline={editing}
                />
              </h2>
            </DraggableBlock>

            <div className="mt-6 flex-1 min-h-0 grid grid-cols-[620px_500px] gap-10 items-stretch">
              <DraggableBlock {...dragProps('s7-img')} className="h-full min-h-0">
                <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  <SafeImage
                    src={deck.s7Image}
                    alt="Phòng máy phát điện dự phòng thực tế"
                    className="w-full h-full object-cover object-center"
                  />
                  {editing && <ImageEditOverlay onPick={() => setPickerField('s7Image')} />}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-4">
                    <div className="text-white text-[15px] font-semibold">
                      <EditableText value={deck.s7ImageCaption} editing={editing} onChange={(v) => updateDeck('s7ImageCaption', v)} darkBg />
                    </div>
                  </div>
                </div>
              </DraggableBlock>

              <div className="flex flex-col justify-between gap-4 min-h-0">
                <DraggableBlock {...dragProps('s7-body')}>
                  <div className="text-[17.5px] text-[#334155] leading-[1.5]">
                    <EditableText value={deck.s7Body} editing={editing} onChange={(v) => updateDeck('s7Body', v)} multiline />
                  </div>
                </DraggableBlock>

                <div className="flex flex-col gap-3 flex-1 justify-end min-h-0">
                  {deck.s7Points.map((pt, idx) => (
                    <DraggableBlock key={idx} {...dragProps(`s7-pt-${idx}`)}>
                      <div className="bg-[#EFF3FA] rounded-lg px-5 py-3.5">
                        <div className="text-[11.5px] font-mono font-bold text-[#14919B] uppercase">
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
                        <div className="mt-0.5 text-[19px] font-extrabold text-[#223A82] leading-tight">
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
                        <div className="mt-1 text-[14.5px] text-[#334155] leading-snug">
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
                    </DraggableBlock>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* ==================== SLIDE 8: INTERLOCK & SAFETY OVERVIEW ==================== */
      case 7:
      default:
        return (
          <div className="w-[1280px] h-[720px] bg-white flex flex-col px-14 py-10 overflow-hidden">
            <SlideHeader tag={deck.s8Tag} editing={editing} onChangeTag={(v) => updateDeck('s8Tag', v)} />

            <DraggableBlock {...dragProps('s8-head')} className="mt-5 max-w-[1060px]">
              <h2 className="text-[42px] font-extrabold text-[#141D33] leading-[1.15] tracking-tight">
                <EditableText
                  value={deck.s8Headline}
                  editing={editing}
                  onChange={(v) => updateDeck('s8Headline', v)}
                  multiline={editing}
                />
              </h2>
            </DraggableBlock>

            <div className="mt-8 flex-1 min-h-0 flex flex-col justify-between gap-6">
              <div className="grid grid-cols-3 gap-7 flex-1">
                {deck.s8Cards.map((card, idx) => (
                  <DraggableBlock key={idx} {...dragProps(`s8-card-${idx}`)} className="h-full">
                    <div className="bg-[#EFF3FA] rounded-lg p-8 h-full flex flex-col justify-between">
                      <div>
                        <div className="text-[12.5px] font-mono font-bold text-[#14919B] uppercase">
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
                        <div className="mt-2.5 text-[24px] font-extrabold text-[#223A82] leading-snug">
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
                        <div className="mt-3.5 text-[16.5px] text-[#334155] leading-relaxed">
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
                  </DraggableBlock>
                ))}
              </div>

              <DraggableBlock {...dragProps('s8-banner', true)}>
                <div className="bg-[#223A82] text-white rounded-lg px-8 py-5 flex items-center justify-between gap-6">
                  <div className="text-[14px] font-bold tracking-wider uppercase text-[#7BE3EA] shrink-0">
                    <EditableText
                      value={deck.s8BannerLabel}
                      editing={editing}
                      onChange={(v) => updateDeck('s8BannerLabel', v)}
                      darkBg
                    />
                  </div>
                  <div className="text-[17px] font-medium text-white/95 flex-1">
                    <EditableText
                      value={deck.s8BannerText}
                      editing={editing}
                      onChange={(v) => updateDeck('s8BannerText', v)}
                      darkBg
                    />
                  </div>
                </div>
              </DraggableBlock>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#E8EEF7] overflow-hidden relative">
      {/* Offscreen live SLD render target for PPTX export */}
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

      {/* Slim Slide Utility Bar */}
      <div className="px-4 py-1.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-[#223A82]">{SLIDE_META[slideIdx]?.label}</span>
          {editing && (
            <span className="text-amber-700 font-medium">
              · Sửa chữ trực tiếp hoặc kéo khối để di chuyển (tự động lưu)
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
          {editing && hasAnyOffsets && (
            <button
              type="button"
              onClick={() => updateDeck('offsets', {})}
              className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 whitespace-nowrap"
            >
              <Move className="w-3.5 h-3.5" />
              Đặt lại vị trí
            </button>
          )}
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
          {slideIdx < 8 && (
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
          )}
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
      <div
        ref={stageWrapperRef}
        className="flex-1 min-h-0 overflow-hidden flex items-center justify-center p-2"
      >
        {slideIdx === 8 ? (
          <div className="w-full h-full max-w-[1680px] bg-[#F4F7FC] shadow-md rounded-lg overflow-hidden border border-slate-200/80 flex flex-col">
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
        ) : (
          <div
            style={{
              width: Math.round(STAGE_W * stageScale),
              height: Math.round(STAGE_H * stageScale),
            }}
            className="relative shrink-0 shadow-lg rounded-lg overflow-hidden border border-slate-200/80 bg-white"
          >
            <div
              style={{
                width: STAGE_W,
                height: STAGE_H,
                transform: `scale(${stageScale})`,
                transformOrigin: 'top left',
              }}
            >
              {renderScaledSlide()}
            </div>
          </div>
        )}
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

      {/* Image Picker Modal */}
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
