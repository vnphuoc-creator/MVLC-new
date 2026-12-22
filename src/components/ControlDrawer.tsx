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
  Zap,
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

  useEffect(() => {
    if (tab === 'guide' && activeStepRef.current) {
      activeStepRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [stepIndex, activeScenarioId, tab]);

  const groupedScenarios = {
    transfer: scenarios.filter((s) => s.category === 'transfer'),
    restore: scenarios.filter((s) => s.category === 'restore'),
    maintenance: scenarios.filter((s) => s.category === 'maintenance'),
  };

  const renderDeviceInspector = () => {
    if (specialModal === 'RING_KEYS') {
      return (
        <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> 02 Chìa khóa mạch vòng LC
              </div>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Dùng chung giữa 52S1 (LT1) và 52S10 (LT2). Chống hòa đồng bộ trái phép.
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
                className={`py-2 px-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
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
        <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> 01 Khóa liên động TX-UC
              </div>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Phải cắt/rút máy cắt đang giữ khóa trước khi chuyển sang máy cắt còn lại.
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
                className={`py-2 px-2 rounded text-xs font-mono font-semibold transition-colors ${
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
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">Máy phát số 2 (Phòng GEN)</div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Trạng thái: <strong className={state.gen2Running ? 'text-amber-700' : 'text-slate-600'}>{state.gen2Running ? 'ĐANG CHẠY (RUN)' : 'ĐÃ DỪNG (STOP)'}</strong>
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
              className={`py-2 rounded text-xs font-semibold ${
                state.gen2Running ? 'bg-amber-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              RUN MF #2
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_GEN2', running: false })}
              className={`py-2 rounded text-xs font-semibold ${
                !state.gen2Running ? 'bg-slate-800 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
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
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">ATS-TMNB (Thang máy nội bộ)</div>
              <p className="text-[11px] text-slate-600 mt-0.5 font-mono">
                {state.atsMode} · Vị trí: {state.atsPosition} · TM: {state.elevatorPoweredOff ? 'OFF' : 'ON'}
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <button
            type="button"
            onClick={() => onAction({ type: 'SET_ELEVATOR_OFF', off: !state.elevatorPoweredOff })}
            className="w-full py-1.5 px-2.5 rounded text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
          >
            {state.elevatorPoweredOff ? 'Xác nhận ON lại thang máy' : 'Bước 1: Xác nhận OFF thang máy'}
          </button>
          <div className="grid grid-cols-3 gap-1.5">
            {(['SI', 'OFF', 'SII'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onAction({ type: 'SWITCH_ATS', position: p })}
                className={`py-1.5 rounded text-xs font-mono font-semibold ${
                  state.atsPosition === p ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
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
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-slate-900">{meta.label}</span>
              <span className="text-[11px] font-mono text-slate-500">{meta.panel}</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">{meta.description}</div>
            <div className="text-[10.5px] font-mono text-slate-500 mt-1">
              {meta.rating} · Đầu vào: {originLabel(topOrigin)} · Đầu ra: {originLabel(botOrigin)}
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
            className={`py-2 px-2.5 rounded text-xs font-semibold transition-colors ${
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
            className={`py-2 px-2.5 rounded text-xs font-semibold transition-colors ${
              !br.closed
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            Cắt (OFF)
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'RACK_IN', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded text-xs font-medium transition-colors ${
              br.position === 'CONNECTED'
                ? 'bg-sky-700 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-sky-50'
            }`}
          >
            Quay vào (Connected)
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'RACK_OUT', id: selectedBreaker })}
            className={`py-1.5 px-2.5 rounded text-xs font-medium transition-colors ${
              br.position === 'DISCONNECTED'
                ? 'bg-slate-600 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            Quay ra (Ngắt)
          </button>
        </div>

        {/* Shortcut key button for interlocked breakers */}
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
              className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
            >
              {state.ringKeyLocation === selectedBreaker ? 'Thu hồi về AOC' : `Cắm vào ${selectedBreaker}`}
            </button>
          </div>
        )}
        {meta.requiresGenKey && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-600">
              Khóa liên động: <strong className="font-mono text-amber-800">{state.genKeyLocation}</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'SET_GEN_KEY',
                  target: selectedBreaker as '52S2' | '52S3',
                })
              }
              className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
            >
              Chuyển khóa → {selectedBreaker}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="flex flex-col h-full bg-white border-l border-slate-200 overflow-hidden">
      {/* Compact System Summary */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-sky-600" />
            Phụ tải LC có điện: <span className="font-mono tabular-nums">{flow.energizedLcCount}/7</span>
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {flow.isolatedPtb.length > 0 ? `Cô lập: PTB-${flow.isolatedPtb.join(', ')}` : '4 PTB đang chạy'}
          </span>
        </div>
        {flow.unpoweredLcs.length > 0 && (
          <div className="mt-1.5 text-[11px] font-medium text-amber-800">
            Đang mất điện tạm thời: {flow.unpoweredLcs.join(', ')}
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-1 rounded bg-sky-600 inline-block" /> LT1
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-1 rounded bg-emerald-600 inline-block" /> LT2
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-1 rounded bg-amber-600 inline-block" /> MF #2
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-1 rounded bg-slate-400 inline-block" /> Mất điện
          </span>
        </div>
      </div>

      {/* Feedback alert banner */}
      {lastAlert && (
        <div
          className={`mx-4 mt-3 px-3 py-2 rounded-md border text-xs flex items-start gap-2 ${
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
          <div className="leading-snug">
            <div className="font-semibold">{lastAlert.title}</div>
            {lastAlert.detail && <div className="opacity-90 mt-0.5">{lastAlert.detail}</div>}
          </div>
        </div>
      )}

      {/* Selected device inspector */}
      {(selectedBreaker || specialModal) && (
        <div className="mx-4 mt-3">{renderDeviceInspector()}</div>
      )}

      {/* Panel Tabs */}
      <div className="px-4 pt-3 pb-2 flex items-center gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('guide')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'guide' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Kịch bản thao tác
        </button>
        <button
          type="button"
          onClick={() => setTab('log')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'log' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Nhật ký ({logs.length})
        </button>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 thin-scroll space-y-4">
        {tab === 'guide' ? (
          activeScenario ? (
            <div className="space-y-3">
              {/* Active Scenario Header */}
              <div className="pb-2.5 border-b border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScenario(null)}
                    className="text-[11px] font-medium text-sky-700 hover:underline whitespace-nowrap"
                  >
                    ← Chọn kịch bản khác
                  </button>
                  <button
                    type="button"
                    onClick={onRestartScenario}
                    className="text-[11px] font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" /> Làm lại
                  </button>
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-1.5">{activeScenario.title}</h2>
                <div className="text-[11px] font-mono text-slate-500 mt-0.5">{activeScenario.reference}</div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{activeScenario.summary}</p>
                {activeScenario.caveat && (
                  <div className="mt-2 px-2.5 py-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span>{activeScenario.caveat}</span>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 mb-1">
                  <span>Tiến độ phiếu thao tác</span>
                  <span className="tabular-nums">
                    {Math.min(stepIndex, activeScenario.steps.length)}/{activeScenario.steps.length}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-transform origin-left"
                    style={{
                      transform: `scaleX(${Math.min(1, stepIndex / activeScenario.steps.length)})`,
                    }}
                  />
                </div>
              </div>

              {/* Current Action Callout */}
              {completed ? (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Hoàn thành quy trình
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">{activeScenario.completionText}</p>
                  <button
                    type="button"
                    onClick={() => onSelectScenario(null)}
                    className="mt-1 w-full py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Quay về danh sách kịch bản
                  </button>
                </div>
              ) : (
                currentStep && (
                  <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-200 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-sky-800">
                      <span>Bước {currentStep.stepNumber} · {currentStep.room}</span>
                      <span className="truncate max-w-[160px]">{currentStep.phase}</span>
                    </div>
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
                        title="Quay lại bước trước"
                        className="py-2 px-2.5 rounded-md border border-sky-300 bg-white hover:bg-sky-100 disabled:opacity-40 disabled:cursor-not-allowed text-sky-900 text-xs font-semibold flex items-center gap-1 transition-colors shrink-0"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Lùi
                      </button>
                      <button
                        type="button"
                        onClick={onExecuteCurrentStep}
                        className="flex-1 py-2 px-2.5 rounded-md bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Thực hiện bước
                      </button>
                      <button
                        type="button"
                        onClick={onToggleAutoPlay}
                        title={autoPlaying ? 'Tạm dừng tự chạy' : 'Tự chạy từng bước'}
                        className={`py-2 px-2.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 ${
                          autoPlaying
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'border border-sky-300 bg-white hover:bg-sky-100 text-sky-900'
                        }`}
                      >
                        {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {autoPlaying ? 'Dừng' : 'Tự chạy'}
                      </button>
                    </div>
                  </div>
                )
              )}

              {/* Step list */}
              <div className="space-y-1 pt-1">
                {activeScenario.steps.map((st, idx) => {
                  const done = idx < stepIndex;
                  const active = idx === stepIndex && !completed;
                  return (
                    <div
                      key={st.id}
                      ref={active ? activeStepRef : null}
                      className={`px-2.5 py-2 rounded-md border text-[11.5px] flex items-start gap-2 ${
                        active
                          ? 'bg-white border-sky-400 text-slate-900 font-medium'
                          : done
                          ? 'bg-slate-50 border-slate-100 text-slate-400'
                          : 'bg-white border-slate-100 text-slate-600'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10.5px] w-5 shrink-0 pt-0.5 tabular-nums ${
                          done ? 'text-emerald-600 font-semibold' : active ? 'text-sky-700 font-bold' : 'text-slate-400'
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
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Chọn một kịch bản để thực hành theo từng bước có kiểm tra liên động, hoặc tự nhấn trực tiếp lên máy cắt trên sơ đồ để thao tác tự do.
              </p>

              {/* Group 1: Transfer */}
              <div>
                <h3 className="text-[11px] font-semibold text-slate-500 mb-1.5">
                  Chuyển nguồn &amp; cô lập phòng điện
                </h3>
                <div className="space-y-1.5">
                  {groupedScenarios.transfer.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onSelectScenario(sc.id)}
                      className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{sc.title}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {sc.steps.length} bước · {sc.reference}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Group 2: Restore */}
              <div>
                <h3 className="text-[11px] font-semibold text-slate-500 mb-1.5">
                  Tái lập về trạng thái vận hành bình thường
                </h3>
                <div className="space-y-1.5">
                  {groupedScenarios.restore.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onSelectScenario(sc.id)}
                      className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{sc.title}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {sc.steps.length} bước · {sc.reference}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Group 3: Individual PTB Maintenance */}
              <div>
                <h3 className="text-[11px] font-semibold text-slate-500 mb-1.5">
                  Bảo trì riêng 1 nhánh PTB (theo BVHC)
                </h3>
                <div className="space-y-1.5">
                  {groupedScenarios.maintenance.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onSelectScenario(sc.id)}
                      className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{sc.title}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {sc.steps.length} bước · {sc.reference}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2">
            {logs.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">
                Chưa có thao tác nào được ghi nhận.
              </div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`px-3 py-2 rounded-md border text-xs ${
                    entry.type === 'blocked'
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : entry.type === 'scenario'
                      ? 'bg-sky-50/70 border-sky-200 text-sky-900'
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
        )}
      </div>

      {/* Bottom quick status of 4 PTBs */}
      <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 grid grid-cols-4 gap-1.5 text-center">
        {([
          { id: '01', bus: 'BUS_PTB01' as const },
          { id: '02', bus: 'BUS_PTB02' as const },
          { id: '04', bus: 'BUS_PTB04' as const },
          { id: '03', bus: 'BUS_PTB03' as const },
        ]).map((p) => {
          const orig = flow.busOrigin[p.bus];
          return (
            <div key={p.id} className={`py-1 px-1 rounded border text-[10px] font-mono ${originBgClass(orig)}`}>
              <div className="font-semibold">PTB-{p.id}</div>
              <div className="text-[9px]">{orig === 'NONE' ? 'CẮT' : 'ĐIỆN'}</div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
