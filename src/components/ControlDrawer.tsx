import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { BREAKER_META, originBgClass, originLabel } from '../sim/engine';
import type {
  BreakerId,
  LogEntry,
  PowerFlowResult,
  ScenarioDef,
  SimAction,
  SimState,
} from '../sim/types';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  scenarios: ScenarioDef[];
  activeScenarioId: string | null;
  stepIndex: number;
  selectedBreaker: BreakerId | null;
  specialModal: 'GEN2' | 'ATS_TMNB' | 'RING_KEYS' | 'GEN_KEY' | null;
  lastAlert: { type: 'ok' | 'blocked'; title: string; detail: string } | null;
  logs: LogEntry[];
  onSelectScenario: (id: string | null) => void;
  onAction: (action: SimAction) => void;
  onExecuteCurrentStep: () => void;
  onPrevStep: () => void;
  onToggleAutoPlay: () => void;
  onRestartScenario: () => void;
  onClearSelection: () => void;
  canGoBack: boolean;
  autoPlaying: boolean;
};

function getKickerLabel(sc: ScenarioDef): string {
  if (sc.id === 'lt1-to-lt2') return 'LT1 → LT2 · CHUYỂN NGUỒN';
  if (sc.id === 'restore-lt1-to-lt2') return 'LT1 → LT2 · TÁI LẬP';
  if (sc.id === 'lt2-to-lt1') return 'LT2 → LT1 · CHUYỂN NGUỒN';
  if (sc.id === 'restore-lt2-to-lt1') return 'LT2 → LT1 · TÁI LẬP';
  if (sc.id === 'mf-to-all') return 'MÁY PHÁT → LT1 & LT2 · CHUYỂN NGUỒN';
  if (sc.id === 'restore-mf') return 'MÁY PHÁT → LT1 & LT2 · TÁI LẬP';
  return `${sc.shortTitle.toUpperCase()} · CÔ LẬP`;
}

export function ControlDrawer({
  state,
  flow,
  scenarios,
  activeScenarioId,
  stepIndex,
  selectedBreaker,
  specialModal,
  lastAlert,
  logs,
  onSelectScenario,
  onAction,
  onExecuteCurrentStep,
  onPrevStep,
  onToggleAutoPlay,
  onRestartScenario,
  onClearSelection,
  canGoBack,
  autoPlaying,
}: Props) {
  const [tab, setTab] = useState<'guide' | 'log'>('guide');
  const activeStepRef = useRef<HTMLDivElement | null>(null);
  const activeScenario = scenarios.find((s) => s.id === activeScenarioId) ?? null;
  const currentStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;
  const completed = activeScenario ? stepIndex >= activeScenario.steps.length : false;
  const totalSteps = activeScenario?.steps.length ?? 0;

  useEffect(() => {
    if (tab === 'guide' && activeStepRef.current) {
      activeStepRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [stepIndex, activeScenarioId, tab]);

  const renderDeviceInspector = () => {
    if (specialModal === 'RING_KEYS') {
      return (
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> 02 Chìa khóa mạch vòng LC
              </div>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Dùng chung 52S1 (LT1) ↔ 52S10 (LT2).
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'AOC', label: 'Lưu AOC' },
              { id: '52S1', label: 'Cắm 52S1' },
              { id: '52S10', label: 'Cắm 52S10' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onAction({ type: 'SET_RING_KEYS', target: t.id })}
                className={`py-1.5 px-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  state.ringKeyLocation === t.id
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-amber-300 text-slate-800 hover:bg-amber-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (specialModal === 'GEN_KEY') {
      return (
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> 01 Khóa liên động TX-UC
              </div>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Cắt &amp; rút máy cắt giữ khóa trước khi chuyển.
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['52S2', '52S3'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onAction({ type: 'SET_GEN_KEY', target: t })}
                className={`py-1.5 px-2 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  state.genKeyLocation === t
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-amber-300 text-slate-800 hover:bg-amber-100'
                }`}
              >
                Chuyển → {t}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (specialModal === 'GEN2') {
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">Máy phát số 2 (D2)</div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Trạng thái: <strong className={state.gen2Running ? 'text-red-700' : 'text-emerald-700'}>{state.gen2Running ? 'RUN' : 'STOP'}</strong>
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_GEN2', running: true })}
              className={`py-1.5 rounded-lg text-xs font-semibold ${
                state.gen2Running ? 'bg-red-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-red-50'
              }`}
            >
              RUN MF #2
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_GEN2', running: false })}
              className={`py-1.5 rounded-lg text-xs font-semibold ${
                !state.gen2Running ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50'
              }`}
            >
              STOP MF #2
            </button>
          </div>
        </div>
      );
    }

    if (specialModal === 'ATS_TMNB') {
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">ATS-TMNB (Thang máy nội bộ)</div>
              <p className="text-[11px] text-slate-600 mt-0.5 font-mono">
                {state.atsMode} · {state.atsPosition} · TM: {state.elevatorPoweredOff ? 'OFF' : 'ON'}
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <button
            type="button"
            onClick={() => onAction({ type: 'SET_ELEVATOR_OFF', off: !state.elevatorPoweredOff })}
            className="w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
          >
            {state.elevatorPoweredOff ? 'Xác nhận ON lại thang máy' : 'Bước 1: Xác nhận OFF thang máy'}
          </button>
          <div className="grid grid-cols-3 gap-1.5">
            {(['SI', 'OFF', 'SII'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onAction({ type: 'SWITCH_ATS', position: p })}
                className={`py-1.5 rounded-lg text-xs font-mono font-semibold ${
                  state.atsPosition === p ? 'bg-[#223A82] text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (!selectedBreaker) return null;

    const meta = BREAKER_META[selectedBreaker];
    const br = state.breakers[selectedBreaker];
    const topOrigin = flow.breakerLiveTop[selectedBreaker];
    const botOrigin = flow.breakerLiveBottom[selectedBreaker];

    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#223A82]">{meta.label}</span>
              <span className="text-[11px] font-mono text-slate-500">{meta.panel}</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">{meta.description}</div>
            <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">
              {meta.rating} · Vào: {originLabel(topOrigin)} · Ra: {originLabel(botOrigin)}
            </div>
          </div>
          <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900 shrink-0">
            Đóng
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onAction({ type: 'CLOSE_BREAKER', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
              br.closed
                ? 'bg-red-600 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-red-50 hover:border-red-300'
            }`}
          >
            Đóng (ON)
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'OPEN_BREAKER', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
              !br.closed
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50'
            }`}
          >
            Cắt (OFF)
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'RACK_IN', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
              br.position === 'CONNECTED'
                ? 'bg-[#223A82] text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            Quay vào
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'RACK_OUT', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
              br.position === 'DISCONNECTED'
                ? 'bg-slate-600 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            Quay ra (Ngắt)
          </button>
        </div>

        {meta.requiresRingKeys && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-600">
              2 chìa mạch vòng: <strong className="font-mono text-amber-800">{state.ringKeyLocation}</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'SET_RING_KEYS',
                  target: state.ringKeyLocation === selectedBreaker ? 'AOC' : (selectedBreaker as '52S1' | '52S10'),
                })
              }
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
            >
              {state.ringKeyLocation === selectedBreaker ? 'Thu hồi về AOC' : `Cắm ${selectedBreaker}`}
            </button>
          </div>
        )}
        {meta.requiresGenKey && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-600">
              Khóa TX-UC: <strong className="font-mono text-amber-800">{state.genKeyLocation}</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'SET_GEN_KEY',
                  target: selectedBreaker as '52S2' | '52S3',
                })
              }
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
            >
              Chuyển → {selectedBreaker}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="flex flex-col h-full bg-white border-l border-slate-200 overflow-hidden">
      {/* Signature AHT Top Step Controller Card (matching user's reference mockup) */}
      <div className="p-3.5 bg-[#F4F7FC] border-b border-slate-200 shrink-0">
        {activeScenario ? (
          <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-wider text-[#14919B] uppercase truncate">
                  {getKickerLabel(activeScenario)}
                </div>
                <div className="text-[19px] font-bold text-[#223A82] leading-tight mt-0.5 tabular-nums">
                  {completed
                    ? `Hoàn thành · ${totalSteps} bước`
                    : stepIndex === 0
                    ? `Chưa bắt đầu · ${totalSteps} bước`
                    : `Bước ${currentStep?.stepNumber ?? stepIndex + 1}/${totalSteps} · ${currentStep?.room ?? ''}`}
                </div>
              </div>
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={onRestartScenario}
                  title="Làm lại từ đầu kịch bản"
                  aria-label="Làm lại từ đầu kịch bản"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#223A82] hover:bg-slate-100 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {completed ? (
              <>
                <p className="text-xs text-emerald-800 leading-snug">{activeScenario.completionText}</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onPrevStep}
                    disabled={!canGoBack}
                    className="py-2 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Lùi
                  </button>
                  <button
                    type="button"
                    onClick={onRestartScenario}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Làm lại kịch bản
                  </button>
                </div>
              </>
            ) : stepIndex === 0 ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onExecuteCurrentStep}
                    className="py-2 px-3.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    Nhấn Tiếp để bắt đầu
                  </button>
                  <button
                    type="button"
                    onClick={onToggleAutoPlay}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors ${
                      autoPlaying
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'border border-slate-300 bg-white hover:bg-slate-50 text-[#223A82]'
                    }`}
                  >
                    {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoPlaying ? 'Dừng' : 'Tự chạy'}
                  </button>
                </div>
                {currentStep && (
                  <div className="text-[11.5px] text-slate-600 leading-snug pt-0.5">
                    Bước 1 ({currentStep.room}): <span className="font-medium text-slate-800">{currentStep.instruction}</span>
                  </div>
                )}
              </div>
            ) : (
              currentStep && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-900 leading-snug">
                    {currentStep.instruction}
                  </div>
                  {currentStep.note && (
                    <div className="text-[11px] text-slate-600 leading-snug">{currentStep.note}</div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onPrevStep}
                      disabled={!canGoBack}
                      className="py-2 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-semibold flex items-center gap-1 shrink-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Lùi
                    </button>
                    <button
                      type="button"
                      onClick={onExecuteCurrentStep}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                    >
                      Tiếp
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onToggleAutoPlay}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors ${
                        autoPlaying
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'border border-slate-300 bg-white hover:bg-slate-50 text-[#223A82]'
                      }`}
                    >
                      {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {autoPlaying ? 'Dừng' : 'Tự chạy'}
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Slim progress bar inside card */}
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-transform origin-left ${completed ? 'bg-emerald-600' : 'bg-[#223A82]'}`}
                style={{ transform: `scaleX(${totalSteps ? Math.min(1, stepIndex / totalSteps) : 0})` }}
              />
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm">
            <div className="text-[11px] font-bold tracking-wider text-[#14919B] uppercase">CHẾ ĐỘ TỰ DO</div>
            <div className="text-[17px] font-bold text-[#223A82] mt-0.5">Nhấn thiết bị để thao tác</div>
            <button
              type="button"
              onClick={() => onSelectScenario('lt1-to-lt2')}
              className="mt-2 py-1.5 px-3 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold"
            >
              Mở kịch bản LT1 → LT2
            </button>
          </div>
        )}
      </div>

      {/* Feedback alert banner */}
      {lastAlert && (
        <div
          className={`mx-3.5 mt-2.5 px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${
            lastAlert.type === 'blocked'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {lastAlert.type === 'blocked' ? (
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          )}
          <div className="leading-snug min-w-0">
            <div className="font-semibold">{lastAlert.title}</div>
            {lastAlert.detail && <div className="opacity-90 mt-0.5">{lastAlert.detail}</div>}
          </div>
        </div>
      )}

      {/* Selected device inspector */}
      {(selectedBreaker || specialModal) && (
        <div className="mx-3.5 mt-2.5">{renderDeviceInspector()}</div>
      )}

      {/* Tabs */}
      <div className="px-3.5 pt-2.5 pb-2 flex items-center gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('guide')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            tab === 'guide' ? 'bg-[#223A82] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Danh sách bước
        </button>
        <button
          type="button"
          onClick={() => setTab('log')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            tab === 'log' ? 'bg-[#223A82] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Nhật ký ({logs.length})
        </button>
      </div>

      {/* Scrollable Checklist / Log */}
      <div className="flex-1 overflow-y-auto px-3.5 py-2.5 thin-scroll space-y-2">
        {tab === 'guide' ? (
          activeScenario ? (
            <>
              {activeScenario.caveat && (
                <div className="px-2.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                  <span>{activeScenario.caveat}</span>
                </div>
              )}
              <div className="text-[10.5px] font-mono text-slate-500 px-0.5">
                {activeScenario.reference}
              </div>
              <div className="space-y-1">
                {activeScenario.steps.map((st, idx) => {
                  const done = idx < stepIndex;
                  const active = idx === stepIndex && !completed;
                  return (
                    <div
                      key={st.id}
                      ref={active ? activeStepRef : null}
                      className={`px-2.5 py-2 rounded-lg border text-[11.5px] flex items-start gap-2 ${
                        active
                          ? 'bg-[#EEF2FB] border-[#223A82]/50 text-slate-900 font-medium'
                          : done
                          ? 'bg-slate-50 border-slate-100 text-slate-400'
                          : 'bg-white border-slate-100 text-slate-600'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10.5px] w-5 shrink-0 pt-0.5 tabular-nums ${
                          done ? 'text-emerald-600 font-semibold' : active ? 'text-[#223A82] font-bold' : 'text-slate-400'
                        }`}
                      >
                        {done ? '✓' : st.stepNumber}
                      </span>
                      <div className="flex-1 min-w-0 leading-snug">
                        <span className={done ? 'line-through' : ''}>{st.instruction}</span>
                        <span className="ml-1.5 text-[10px] font-mono text-slate-400">{st.room}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-500 py-6 text-center">
              Chọn kịch bản ở thanh trên cùng để xem toàn bộ danh sách bước.
            </div>
          )
        ) : logs.length === 0 ? (
          <div className="text-xs text-slate-500 py-6 text-center">
            Chưa có thao tác nào được ghi nhận.
          </div>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className={`px-3 py-2 rounded-lg border text-xs ${
                entry.type === 'blocked'
                  ? 'bg-red-50/70 border-red-200 text-red-900'
                  : entry.type === 'scenario'
                  ? 'bg-[#EEF2FB] border-[#223A82]/25 text-[#223A82]'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{entry.title}</span>
                <span className="font-mono text-[10px] text-slate-500 tabular-nums">{entry.timestamp}</span>
              </div>
              {entry.detail && <div className="text-[11px] opacity-85 mt-0.5">{entry.detail}</div>}
            </div>
          ))
        )}
      </div>

      {/* Bottom quick status of 4 PTBs in exact confirmed order: 01, 02, 04, 03 */}
      <div className="px-3.5 py-2.5 border-t border-slate-200 bg-[#F4F7FC] grid grid-cols-4 gap-1.5 text-center shrink-0">
        {([
          { id: '01', bus: 'BUS_PTB01' as const },
          { id: '02', bus: 'BUS_PTB02' as const },
          { id: '04', bus: 'BUS_PTB04' as const },
          { id: '03', bus: 'BUS_PTB03' as const },
        ]).map((p) => {
          const orig = flow.busOrigin[p.bus];
          return (
            <div key={p.id} className={`py-1 px-1 rounded-lg border text-[10px] font-mono ${originBgClass(orig)}`}>
              <div className="font-semibold">PTB-{p.id}</div>
              <div className="text-[9px]">{orig === 'NONE' ? 'CẮT' : 'ĐIỆN'}</div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
