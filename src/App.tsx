import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { BvhcNotesModal } from './components/BvhcNotesModal';
import { ControlDrawer } from './components/ControlDrawer';
import { PanelsView } from './components/PanelsView';
import { RoomLayoutView } from './components/RoomLayoutView';
import { SldDiagram } from './components/SldDiagram';
import { BREAKER_META, applySimAction, computePowerFlow, createNormalState } from './sim/engine';
import { SCENARIOS } from './sim/scenarios';
import type { BreakerId, LogEntry, SimAction, SimState, ViewMode } from './sim/types';

function nowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString('vi-VN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function App() {
  const [simState, setSimState] = useState<SimState>(() => createNormalState());
  const [history, setHistory] = useState<SimState[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('sld');
  const [panelCabinet, setPanelCabinet] = useState<'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7'>('MTS-LC1&3');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [selectedBreaker, setSelectedBreaker] = useState<BreakerId | null>(null);
  const [specialModal, setSpecialModal] = useState<'GEN2' | 'ATS_TMNB' | 'RING_KEYS' | 'GEN_KEY' | null>(null);
  const [lastAlert, setLastAlert] = useState<{ type: 'ok' | 'blocked'; title: string; detail: string } | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [notesOpen, setNotesOpen] = useState(false);

  const flow = useMemo(() => computePowerFlow(simState), [simState]);
  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );
  const currentStep = activeScenario ? activeScenario.steps[stepIndex] ?? null : null;
  const completed = activeScenario ? stepIndex >= activeScenario.steps.length : false;

  const pushLog = useCallback((type: LogEntry['type'], title: string, detail = '') => {
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: nowTime(), type, title, detail },
      ...prev.slice(0, 79),
    ]);
  }, []);

  const handleAction = (action: SimAction) => {
    setAutoPlaying(false);
    const res = applySimAction(simState, action);
    if (!res.ok) {
      setLastAlert({ type: 'blocked', title: res.message, detail: res.blockedReason ?? '' });
      pushLog('blocked', res.message, res.blockedReason ?? '');
      return;
    }

    const prevState = simState;
    setSimState(res.nextState);
    setLastAlert({ type: 'ok', title: res.message, detail: '' });
    pushLog('action', res.message);

    // Advance guided step if the performed action satisfies the current step
    if (activeScenario && currentStep && currentStep.verify(res.nextState)) {
      const actionMatches =
        currentStep.action.type === action.type &&
        (('id' in currentStep.action && 'id' in action && currentStep.action.id === action.id) ||
          !('id' in currentStep.action));
      if (actionMatches || currentStep.action.type !== 'CHECK_ISOLATED') {
        setHistory((h) => [...h, prevState]);
        const nextIdx = stepIndex + 1;
        setStepIndex(nextIdx);
        if (nextIdx >= activeScenario.steps.length) {
          pushLog('scenario', `Hoàn thành kịch bản: ${activeScenario.shortTitle}`, activeScenario.completionText);
        }
      }
    }
  };

  const executeStepRef = useRef<() => void>(() => {});

  const handleExecuteCurrentStep = useCallback(() => {
    if (!activeScenario || !currentStep) {
      setAutoPlaying(false);
      return;
    }
    const res = applySimAction(simState, currentStep.action);
    if (!res.ok) {
      setAutoPlaying(false);
      setLastAlert({ type: 'blocked', title: res.message, detail: res.blockedReason ?? '' });
      pushLog('blocked', res.message, res.blockedReason ?? '');
      return;
    }
    setHistory((h) => [...h, simState]);
    setSimState(res.nextState);
    setLastAlert({ type: 'ok', title: `Bước ${currentStep.stepNumber}: ${res.message}`, detail: '' });
    pushLog('action', `[Bước ${currentStep.stepNumber}] ${res.message}`);

    // Focus view/inspector neatly on target device
    if (currentStep.targetBreaker) {
      setSelectedBreaker(currentStep.targetBreaker);
      setSpecialModal(null);
    } else if (
      currentStep.targetDevice === 'RING_KEYS' ||
      currentStep.targetDevice === 'GEN_KEY' ||
      currentStep.targetDevice === 'GEN2' ||
      currentStep.targetDevice === 'ATS_TMNB'
    ) {
      setSpecialModal(currentStep.targetDevice);
      setSelectedBreaker(null);
    } else if (currentStep.targetDevice === 'ELEVATOR') {
      setSpecialModal('ATS_TMNB');
      setSelectedBreaker(null);
    }

    const nextIdx = stepIndex + 1;
    setStepIndex(nextIdx);
    if (nextIdx >= activeScenario.steps.length) {
      setAutoPlaying(false);
      pushLog('scenario', `Hoàn thành kịch bản: ${activeScenario.shortTitle}`, activeScenario.completionText);
    }
  }, [activeScenario, currentStep, pushLog, simState, stepIndex]);

  useEffect(() => {
    executeStepRef.current = handleExecuteCurrentStep;
  }, [handleExecuteCurrentStep]);

  // Auto-play timer for guided walkthroughs
  useEffect(() => {
    if (!autoPlaying) return;
    if (!activeScenario || completed) {
      setAutoPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      executeStepRef.current();
    }, 1050);
    return () => window.clearInterval(timer);
  }, [autoPlaying, activeScenario, completed]);

  const handlePrevStep = () => {
    if (!activeScenario || stepIndex <= 0 || history.length === 0) return;
    setAutoPlaying(false);
    const prevState = history[history.length - 1];
    const nextIdx = stepIndex - 1;
    setHistory((h) => h.slice(0, -1));
    setSimState(prevState);
    setStepIndex(nextIdx);
    const prevStep = activeScenario.steps[nextIdx];
    if (prevStep?.targetBreaker) {
      setSelectedBreaker(prevStep.targetBreaker);
      setSpecialModal(null);
    } else if (prevStep?.targetDevice === 'ELEVATOR') {
      setSpecialModal('ATS_TMNB');
      setSelectedBreaker(null);
    } else if (prevStep?.targetDevice) {
      setSpecialModal(prevStep.targetDevice);
      setSelectedBreaker(null);
    }
    setLastAlert({ type: 'ok', title: `Đã quay lại bước ${nextIdx + 1}.`, detail: '' });
  };

  const handleToggleAutoPlay = () => {
    if (!activeScenario || completed) return;
    setAutoPlaying((v) => !v);
  };

  const handleSelectScenario = (id: string | null) => {
    setAutoPlaying(false);
    setHistory([]);
    setActiveScenarioId(id);
    setStepIndex(0);
    setLastAlert(null);
    setSelectedBreaker(null);
    setSpecialModal(null);

    if (id) {
      const sc = SCENARIOS.find((s) => s.id === id);
      if (sc) {
        const preset = sc.setupPreset ? sc.setupPreset() : createNormalState();
        setSimState(preset);
        pushLog('scenario', `Bắt đầu: ${sc.shortTitle}`, sc.reference);
      }
    }
  };

  const handleRestartScenario = () => {
    if (!activeScenario) return;
    setAutoPlaying(false);
    setHistory([]);
    const preset = activeScenario.setupPreset ? activeScenario.setupPreset() : createNormalState();
    setSimState(preset);
    setStepIndex(0);
    setLastAlert(null);
    setSelectedBreaker(null);
    setSpecialModal(null);
    pushLog('scenario', `Đặt lại kịch bản: ${activeScenario.shortTitle}`);
  };

  const handleGlobalReset = () => {
    setAutoPlaying(false);
    setHistory([]);
    setSimState(createNormalState());
    setActiveScenarioId(null);
    setStepIndex(0);
    setSelectedBreaker(null);
    setSpecialModal(null);
    setLastAlert({ type: 'ok', title: 'Đã đặt lại toàn bộ về trạng thái vận hành bình thường.', detail: '' });
    pushLog('info', 'Đặt lại hệ thống về bình thường (LT1, LT2 độc lập; 2 chìa khóa ở AOC).');
  };

  const handleSelectBreaker = (id: BreakerId) => {
    setSelectedBreaker(id);
    setSpecialModal(null);
  };

  const handleSelectSpecial = (kind: 'GEN2' | 'ATS_TMNB' | 'RING_KEYS' | 'GEN_KEY') => {
    setSpecialModal(kind);
    setSelectedBreaker(null);
  };

  const handleOpenPanelView = (cabinetId: 'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7') => {
    setPanelCabinet(cabinetId);
    setViewMode('panels');
  };

  const renderBottomDock = () => {
    // 1. Active Guided Scenario Dock (always visible, zero scrolling)
    if (activeScenario) {
      const pct = Math.min(1, stepIndex / Math.max(1, activeScenario.steps.length));
      return (
        <div className="bg-white border-t border-slate-200 shrink-0">
          <div className="h-1 w-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full transition-transform origin-left ${completed ? 'bg-emerald-600' : 'bg-sky-600'}`}
              style={{ transform: `scaleX(${pct})` }}
            />
          </div>

          {completed ? (
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-emerald-50/70">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-emerald-900">
                    Hoàn thành: {activeScenario.shortTitle}
                  </div>
                  <div className="text-[11.5px] text-emerald-800 truncate">{activeScenario.completionText}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={history.length === 0}
                  className="px-3 py-2 rounded-md border border-emerald-300 bg-white hover:bg-emerald-50 disabled:opacity-40 text-emerald-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Quay lại
                </button>
                <button
                  type="button"
                  onClick={handleRestartScenario}
                  className="px-3 py-2 rounded-md border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Làm lại
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectScenario(null)}
                  className="px-3.5 py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap"
                >
                  Kịch bản khác
                </button>
              </div>
            </div>
          ) : (
            currentStep && (
              <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-sky-800">
                    <span className="font-bold tabular-nums">
                      Bước {currentStep.stepNumber}/{activeScenario.steps.length}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>{currentStep.room}</span>
                    {currentStep.phase && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
                        <span className="text-slate-500 truncate hidden sm:inline">{currentStep.phase}</span>
                      </>
                    )}
                  </div>
                  <div className="text-[13px] font-semibold text-slate-900 leading-snug mt-0.5 truncate">
                    {currentStep.instruction}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={stepIndex === 0 || history.length === 0}
                    className="px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleAutoPlay}
                    className={`px-3 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      autoPlaying
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoPlaying ? 'Tạm dừng' : 'Tự chạy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteCurrentStep}
                    className="px-4 py-2 rounded-md bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    Thực hiện bước
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartScenario}
                    title="Làm lại từ đầu kịch bản"
                    aria-label="Làm lại từ đầu kịch bản"
                    className="p-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      );
    }

    // 2. Free mode: quick selected breaker bar
    if (selectedBreaker) {
      const meta = BREAKER_META[selectedBreaker];
      const br = simState.breakers[selectedBreaker];
      return (
        <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-slate-900">{meta.label}</span>
              <span className="text-slate-500 font-mono text-[11px]">{meta.panel}</span>
              <span className="text-slate-300">·</span>
              <span className={`font-mono text-[11px] font-semibold ${br.closed ? 'text-red-700' : 'text-slate-600'}`}>
                {br.closed ? 'ĐANG ĐÓNG (ON)' : br.position === 'CONNECTED' ? 'MỞ (OFF)' : 'RÚT RA (RACK)'}
              </span>
            </div>
            <div className="text-[11.5px] text-slate-600 truncate mt-0.5">{meta.description}</div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleAction({ type: 'CLOSE_BREAKER', id: selectedBreaker })}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                br.closed ? 'bg-red-600 text-white' : 'border border-slate-300 bg-white hover:bg-red-50 text-slate-800'
              }`}
            >
              Đóng (ON)
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'OPEN_BREAKER', id: selectedBreaker })}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                !br.closed ? 'bg-slate-800 text-white' : 'border border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
              }`}
            >
              Cắt (OFF)
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'RACK_IN', id: selectedBreaker })}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                br.position === 'CONNECTED'
                  ? 'bg-sky-700 text-white'
                  : 'border border-slate-300 bg-white hover:bg-sky-50 text-slate-800'
              }`}
            >
              Quay vào
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'RACK_OUT', id: selectedBreaker })}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                br.position === 'DISCONNECTED'
                  ? 'bg-slate-600 text-white'
                  : 'border border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
              }`}
            >
              Quay ra
            </button>
            {meta.requiresRingKeys && (
              <button
                type="button"
                onClick={() =>
                  handleAction({
                    type: 'SET_RING_KEYS',
                    target: simState.ringKeyLocation === selectedBreaker ? 'AOC' : (selectedBreaker as '52S1' | '52S10'),
                  })
                }
                className="px-2.5 py-1.5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {simState.ringKeyLocation === selectedBreaker ? 'Rút chìa' : 'Cắm chìa'}
              </button>
            )}
            {meta.requiresGenKey && (
              <button
                type="button"
                onClick={() =>
                  handleAction({
                    type: 'SET_GEN_KEY',
                    target: selectedBreaker as '52S2' | '52S3',
                  })
                }
                className="px-2.5 py-1.5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Chuyển khóa
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedBreaker(null)}
              aria-label="Đóng thanh thao tác nhanh"
              className="p-1.5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    }

    // 3. Free mode: quick special device bar
    if (specialModal) {
      return (
        <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {specialModal === 'RING_KEYS' && (
            <>
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                02 Chìa khóa mạch vòng LC · Hiện tại: <span className="font-mono">{simState.ringKeyLocation}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['AOC', '52S1', '52S10'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleAction({ type: 'SET_RING_KEYS', target: t })}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                      simState.ringKeyLocation === t ? 'bg-amber-600 text-white' : 'border border-amber-300 bg-white text-slate-800 hover:bg-amber-50'
                    }`}
                  >
                    {t === 'AOC' ? 'Lưu AOC' : `Cắm ${t}`}
                  </button>
                ))}
                <button type="button" onClick={() => setSpecialModal(null)} aria-label="Đóng" className="p-1.5 text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
          {specialModal === 'GEN_KEY' && (
            <>
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                Khóa liên động TX-UC · Hiện ở: <span className="font-mono">{simState.genKeyLocation}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['52S2', '52S3'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleAction({ type: 'SET_GEN_KEY', target: t })}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold whitespace-nowrap ${
                      simState.genKeyLocation === t ? 'bg-amber-600 text-white' : 'border border-amber-300 bg-white text-slate-800 hover:bg-amber-50'
                    }`}
                  >
                    → {t}
                  </button>
                ))}
                <button type="button" onClick={() => setSpecialModal(null)} aria-label="Đóng" className="p-1.5 text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
          {specialModal === 'GEN2' && (
            <>
              <div className="text-xs font-semibold text-slate-900">
                Máy phát số 2 (D2) · <span className="font-mono text-amber-800">{simState.gen2Running ? 'ĐANG CHẠY' : 'ĐÃ DỪNG'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAction({ type: 'SET_GEN2', running: true })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                    simState.gen2Running ? 'bg-amber-600 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-amber-50'
                  }`}
                >
                  RUN MF #2
                </button>
                <button
                  type="button"
                  onClick={() => handleAction({ type: 'SET_GEN2', running: false })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                    !simState.gen2Running ? 'bg-slate-800 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  STOP MF #2
                </button>
                <button type="button" onClick={() => setSpecialModal(null)} aria-label="Đóng" className="p-1.5 text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
          {specialModal === 'ATS_TMNB' && (
            <>
              <div className="text-xs font-semibold text-slate-900">
                ATS-TMNB · <span className="font-mono">{simState.atsMode} · {simState.atsPosition} · TM: {simState.elevatorPoweredOff ? 'OFF' : 'ON'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAction({ type: 'SET_ELEVATOR_OFF', off: !simState.elevatorPoweredOff })}
                  className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap"
                >
                  {simState.elevatorPoweredOff ? 'ON lại thang máy' : 'OFF thang máy'}
                </button>
                {(['SI', 'OFF', 'SII'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleAction({ type: 'SWITCH_ATS', position: p })}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold whitespace-nowrap ${
                      simState.atsPosition === p ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button type="button" onClick={() => setSpecialModal(null)} aria-label="Đóng" className="p-1.5 text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      );
    }

    // 4. Free mode default quick-start scenario picker
    return (
      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <label htmlFor="quick-scenario" className="text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
            Bắt đầu nhanh:
          </label>
          <select
            id="quick-scenario"
            value=""
            onChange={(e) => {
              if (e.target.value) handleSelectScenario(e.target.value);
            }}
            className="text-xs bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 max-w-md flex-1 min-w-[200px]"
          >
            <option value="">Chọn kịch bản thao tác từng bước...</option>
            <optgroup label="Chuyển nguồn & cô lập phòng điện">
              {SCENARIOS.filter((s) => s.category === 'transfer').map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortTitle} ({s.steps.length} bước)
                </option>
              ))}
            </optgroup>
            <optgroup label="Tái lập về bình thường">
              {SCENARIOS.filter((s) => s.category === 'restore').map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortTitle} ({s.steps.length} bước)
                </option>
              ))}
            </optgroup>
            <optgroup label="Bảo trì riêng 1 nhánh PTB">
              {SCENARIOS.filter((s) => s.category === 'maintenance').map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortTitle} ({s.steps.length} bước)
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <span className="text-[11.5px] text-slate-500 whitespace-nowrap hidden sm:inline">
          Hoặc nhấn trực tiếp máy cắt trên sơ đồ để thao tác
        </span>
      </div>
    );
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F4F6F9] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="h-14 px-5 bg-white border-b border-slate-200 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <div className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Mạch Vòng LC · AHT
        </div>

        {/* Zone 2: Clean single-line navigation tabs */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          {(
            [
              { id: 'sld', label: 'Sơ đồ nguyên lý' },
              { id: 'room', label: 'Mặt bằng phòng điện' },
              { id: 'panels', label: 'Tủ MTS & ATS' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setViewMode(item.id)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === item.id
                  ? 'border-sky-700 text-sky-800 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleGlobalReset}
            className="px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Interactive Stage (Left) + Control & Procedure Deck (Right) */}
      <main className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_370px]">
        {/* Interactive Stage */}
        <section className="flex-1 min-h-[420px] min-w-0 flex flex-col overflow-hidden">
          {/* Compact Workspace Sub-toolbar */}
          <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 text-slate-600 min-w-0">
              <span className="font-medium text-slate-900 truncate">
                {activeScenario ? `Đang chạy: ${activeScenario.shortTitle}` : 'Chế độ tự do (Nhấn máy cắt để thao tác)'}
              </span>
              {currentStep && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-sky-700 whitespace-nowrap tabular-nums">
                    Bước {currentStep.stepNumber}/{activeScenario?.steps.length}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              className="text-xs font-medium text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Cấu hình đã xác nhận
            </button>
          </div>

          {/* Active Visual Canvas */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {viewMode === 'sld' && (
              <SldDiagram
                state={simState}
                flow={flow}
                selectedBreaker={selectedBreaker}
                highlightBreaker={currentStep?.targetBreaker ?? null}
                highlightDevice={currentStep?.targetDevice ?? null}
                onSelectBreaker={handleSelectBreaker}
                onSelectSpecial={handleSelectSpecial}
              />
            )}

            {viewMode === 'room' && (
              <RoomLayoutView
                state={simState}
                flow={flow}
                highlightBreaker={currentStep?.targetBreaker ?? null}
                highlightDevice={currentStep?.targetDevice ?? null}
                onSelectBreaker={handleSelectBreaker}
                onSelectSpecial={handleSelectSpecial}
                onOpenPanelView={handleOpenPanelView}
              />
            )}

            {viewMode === 'panels' && (
              <PanelsView
                state={simState}
                flow={flow}
                initialCabinet={panelCabinet}
                highlightBreaker={currentStep?.targetBreaker ?? null}
                highlightDevice={currentStep?.targetDevice ?? null}
                onAction={handleAction}
                onSelectBreaker={handleSelectBreaker}
              />
            )}
          </div>

          {/* Persistent Bottom Action & Step Bar */}
          {renderBottomDock()}
        </section>

        {/* Right Control & Procedure Deck */}
        <div className="h-[340px] lg:h-full min-h-0 shrink-0">
          <ControlDrawer
            state={simState}
            flow={flow}
            scenarios={SCENARIOS}
            activeScenarioId={activeScenarioId}
            stepIndex={stepIndex}
            selectedBreaker={selectedBreaker}
            specialModal={specialModal}
            lastAlert={lastAlert}
            logs={logs}
            onSelectScenario={handleSelectScenario}
            onAction={handleAction}
            onExecuteCurrentStep={handleExecuteCurrentStep}
            onPrevStep={handlePrevStep}
            onToggleAutoPlay={handleToggleAutoPlay}
            onRestartScenario={handleRestartScenario}
            onClearSelection={() => {
              setSelectedBreaker(null);
              setSpecialModal(null);
            }}
            canGoBack={stepIndex > 0 && history.length > 0}
            autoPlaying={autoPlaying}
          />
        </div>
      </main>

      <BvhcNotesModal open={notesOpen} onClose={() => setNotesOpen(false)} />
    </div>
  );
}
