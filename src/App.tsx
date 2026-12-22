import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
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
import { BREAKER_META, applySimAction, computePowerFlow, createNormalState, originLabel } from './sim/engine';
import { SCENARIOS } from './sim/scenarios';
import type { BreakerId, LogEntry, SimAction, SimState, ViewMode } from './sim/types';

const AHT_LOGO_URL = `${import.meta.env.BASE_URL}assets/aistudio/logo_cty_852b3327.jpg`;

function nowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString('vi-VN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

type ScenarioGroupKey = 'lt1-lt2' | 'lt2-lt1' | 'mf' | 'ptb';
type FlowMode = 'transfer' | 'restore';

function resolveScenarioId(group: ScenarioGroupKey, mode: FlowMode, ptbId: string): string {
  if (group === 'lt1-lt2') return mode === 'transfer' ? 'lt1-to-lt2' : 'restore-lt1-to-lt2';
  if (group === 'lt2-lt1') return mode === 'transfer' ? 'lt2-to-lt1' : 'restore-lt2-to-lt1';
  if (group === 'mf') return mode === 'transfer' ? 'mf-to-all' : 'restore-mf';
  return ptbId;
}

const PTB_OPTIONS = [
  { id: 'maint-ptb01', label: 'Bảo trì PTB-01', detail: 'MBA 11T (441) · LC1, LC3' },
  { id: 'maint-ptb02', label: 'Bảo trì PTB-02', detail: 'MBA 5T (435) · LC2, LC4, TMNB' },
  { id: 'maint-ptb04', label: 'Bảo trì PTB-04', detail: 'MBA T7 (437) · LC5, LC6' },
  { id: 'maint-ptb03', label: 'Bảo trì PTB-03', detail: 'MBA T13 (443) · LC7, DP LC8' },
] as const;

export default function App() {
  const [simState, setSimState] = useState<SimState>(() => createNormalState());
  const [history, setHistory] = useState<SimState[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('sld');
  const [panelCabinet, setPanelCabinet] = useState<'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7'>('MTS-LC1&3');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>('lt1-to-lt2');
  const [scenarioGroup, setScenarioGroup] = useState<ScenarioGroupKey>('lt1-lt2');
  const [flowMode, setFlowMode] = useState<FlowMode>('transfer');
  const [ptbScenarioId, setPtbScenarioId] = useState<string>('maint-ptb01');
  const [ptbMenuOpen, setPtbMenuOpen] = useState(false);
  const ptbMenuRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ptbMenuRef.current && !ptbMenuRef.current.contains(e.target as Node)) {
        setPtbMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
      if (id === 'lt1-to-lt2') {
        setScenarioGroup('lt1-lt2');
        setFlowMode('transfer');
      } else if (id === 'restore-lt1-to-lt2') {
        setScenarioGroup('lt1-lt2');
        setFlowMode('restore');
      } else if (id === 'lt2-to-lt1') {
        setScenarioGroup('lt2-lt1');
        setFlowMode('transfer');
      } else if (id === 'restore-lt2-to-lt1') {
        setScenarioGroup('lt2-lt1');
        setFlowMode('restore');
      } else if (id === 'mf-to-all') {
        setScenarioGroup('mf');
        setFlowMode('transfer');
      } else if (id === 'restore-mf') {
        setScenarioGroup('mf');
        setFlowMode('restore');
      } else if (id.startsWith('maint-ptb')) {
        setScenarioGroup('ptb');
        setPtbScenarioId(id);
      }

      const sc = SCENARIOS.find((s) => s.id === id);
      if (sc) {
        const preset = sc.setupPreset ? sc.setupPreset() : createNormalState();
        setSimState(preset);
        pushLog('scenario', `Bắt đầu: ${sc.shortTitle}`, sc.reference);
      }
    }
  };

  const handleSelectGroup = (group: ScenarioGroupKey) => {
    setPtbMenuOpen(false);
    const nextMode = group === 'ptb' ? 'transfer' : flowMode;
    const id = resolveScenarioId(group, nextMode, ptbScenarioId);
    handleSelectScenario(id);
  };

  const handleSelectFlowMode = (mode: FlowMode) => {
    if (scenarioGroup === 'ptb') return;
    setFlowMode(mode);
    const id = resolveScenarioId(scenarioGroup, mode, ptbScenarioId);
    handleSelectScenario(id);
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
    setScenarioGroup('lt1-lt2');
    setFlowMode('transfer');
    setActiveScenarioId('lt1-to-lt2');
    setStepIndex(0);
    setSelectedBreaker(null);
    setSpecialModal(null);
    setLastAlert({ type: 'ok', title: 'Đã đặt lại về trạng thái vận hành bình thường.', detail: '' });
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

  const ringLt1Origin = flow.busOrigin.BUS_RING_LT1;
  const ringLt2Origin = flow.busOrigin.BUS_RING_LT2;
  const ringLt1Live = ringLt1Origin !== 'NONE';
  const ringLt2Live = ringLt2Origin !== 'NONE';

  const renderBottomDock = () => {
    if (selectedBreaker) {
      const meta = BREAKER_META[selectedBreaker];
      const br = simState.breakers[selectedBreaker];
      return (
        <div className="px-4 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#223A82]">{meta.label}</span>
              <span className="text-slate-500 font-mono text-[11px]">{meta.panel}</span>
              <span className="text-slate-300">·</span>
              <span className={`font-mono text-[11px] font-semibold ${br.closed ? 'text-red-700' : 'text-emerald-700'}`}>
                {br.closed ? 'ĐANG ĐÓNG (ON)' : br.position === 'CONNECTED' ? 'MỞ (OFF)' : 'RÚT RA (RACK)'}
              </span>
            </div>
            <div className="text-[11px] text-slate-600 truncate">{meta.description}</div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleAction({ type: 'CLOSE_BREAKER', id: selectedBreaker })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                br.closed ? 'bg-red-600 text-white' : 'border border-slate-300 bg-white hover:bg-red-50 text-slate-800'
              }`}
            >
              Đóng (ON)
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'OPEN_BREAKER', id: selectedBreaker })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                !br.closed ? 'bg-emerald-700 text-white' : 'border border-slate-300 bg-white hover:bg-emerald-50 text-slate-800'
              }`}
            >
              Cắt (OFF)
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'RACK_IN', id: selectedBreaker })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                br.position === 'CONNECTED'
                  ? 'bg-[#223A82] text-white'
                  : 'border border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
              }`}
            >
              Quay vào
            </button>
            <button
              type="button"
              onClick={() => handleAction({ type: 'RACK_OUT', id: selectedBreaker })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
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
                className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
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
                className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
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

    if (specialModal) {
      return (
        <div className="px-4 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap ${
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
                Máy phát số 2 (D2) · <span className={`font-mono ${simState.gen2Running ? 'text-red-700' : 'text-emerald-700'}`}>{simState.gen2Running ? 'RUN' : 'STOP'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAction({ type: 'SET_GEN2', running: true })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    simState.gen2Running ? 'bg-red-600 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-red-50'
                  }`}
                >
                  RUN MF #2
                </button>
                <button
                  type="button"
                  onClick={() => handleAction({ type: 'SET_GEN2', running: false })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    !simState.gen2Running ? 'bg-emerald-700 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-emerald-50'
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
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap"
                >
                  {simState.elevatorPoweredOff ? 'ON lại thang máy' : 'OFF thang máy'}
                </button>
                {(['SI', 'OFF', 'SII'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleAction({ type: 'SWITCH_ATS', position: p })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap ${
                      simState.atsPosition === p ? 'bg-[#223A82] text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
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

    if (activeScenario) {
      return (
        <div className="px-4 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {completed ? (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 min-w-0 flex-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">{activeScenario.completionText}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={history.length === 0}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Quay lại
                </button>
                <button
                  type="button"
                  onClick={handleRestartScenario}
                  className="px-3 py-1.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Làm lại
                </button>
              </div>
            </>
          ) : (
            currentStep && (
              <>
                <div className="min-w-0 flex-1 flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#223A82] whitespace-nowrap tabular-nums">
                    Bước {currentStep.stepNumber}/{activeScenario.steps.length}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-[#14919B] whitespace-nowrap">{currentStep.room}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-medium text-slate-800 truncate">{currentStep.instruction}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={stepIndex === 0 || history.length === 0}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Lùi
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleAutoPlay}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors ${
                      autoPlaying
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'border border-slate-300 bg-white hover:bg-slate-50 text-[#223A82]'
                    }`}
                  >
                    {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoPlaying ? 'Tạm dừng' : 'Tự chạy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteCurrentStep}
                    className="px-3.5 py-1.5 rounded-lg bg-[#223A82] hover:bg-[#1B2E69] text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
                  >
                    {stepIndex === 0 ? 'Bắt đầu' : 'Tiếp'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F4F7FC] text-slate-900">
      {/* AHT Corporate Navy Header Bar (matches user's attached mockup) */}
      <header className="h-16 px-5 bg-[#223A82] text-white flex items-center justify-between gap-4 shrink-0 shadow-sm">
        {/* Left: AHT Logo badge + Title */}
        <div className="flex items-center gap-3.5 min-w-0 shrink-0">
          <div className="bg-white rounded-lg px-3 py-1.5 shadow-sm flex items-center justify-center shrink-0">
            <img
              src={AHT_LOGO_URL}
              alt="Logo Công ty Cổ phần Đầu tư Khai thác Nhà ga Quốc tế Đà Nẵng (AHT)"
              className="h-7 w-auto object-contain block"
            />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white whitespace-nowrap truncate">
            Mô phỏng vận hành mạch vòng LC
          </h1>
        </div>

        {/* Middle: Clean View Switcher */}
        <nav className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-xl shrink-0">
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
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === item.id
                  ? 'bg-white text-[#223A82] shadow-sm'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Config notes + Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setNotesOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cấu hình</span>
          </button>
          <button
            type="button"
            onClick={handleGlobalReset}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#223A82] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Left (Scenario Strip + Canvas + Bottom Dock) + Right (AHT Step Card + Checklist) */}
      <main className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_370px]">
        <section className="flex-1 min-h-[420px] min-w-0 flex flex-col overflow-hidden">
          {/* AHT Scenario Selector & Live SCADA Status Bar (matching user's mockup) */}
          <div className="px-4 py-3 bg-[#F4F7FC] border-b border-slate-200 space-y-2.5 shrink-0">
            {/* Row 1: 4 Primary Scenario Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectGroup('lt1-lt2')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    scenarioGroup === 'lt1-lt2'
                      ? 'bg-[#223A82] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-900 hover:border-[#223A82]/50'
                  }`}
                >
                  LT1 → LT2
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGroup('lt2-lt1')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    scenarioGroup === 'lt2-lt1'
                      ? 'bg-[#223A82] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-900 hover:border-[#223A82]/50'
                  }`}
                >
                  LT2 → LT1
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGroup('mf')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    scenarioGroup === 'mf'
                      ? 'bg-[#223A82] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-900 hover:border-[#223A82]/50'
                  }`}
                >
                  Máy phát → LT1 &amp; LT2
                </button>

                {/* Dropdown for single PTB maintenance */}
                <div className="relative" ref={ptbMenuRef}>
                  <button
                    type="button"
                    onClick={() => setPtbMenuOpen((v) => !v)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      scenarioGroup === 'ptb'
                        ? 'bg-[#223A82] text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-900 hover:border-[#223A82]/50'
                    }`}
                  >
                    {scenarioGroup === 'ptb'
                      ? PTB_OPTIONS.find((p) => p.id === ptbScenarioId)?.label ?? 'Bảo trì nhánh PTB'
                      : 'Bảo trì nhánh PTB'}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {ptbMenuOpen && (
                    <div className="absolute left-0 top-full mt-1.5 w-64 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30">
                      {PTB_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPtbMenuOpen(false);
                            setPtbScenarioId(opt.id);
                            setScenarioGroup('ptb');
                            handleSelectScenario(opt.id);
                          }}
                          className={`w-full text-left px-3.5 py-2 hover:bg-[#F4F7FC] transition-colors ${
                            scenarioGroup === 'ptb' && ptbScenarioId === opt.id ? 'bg-[#EEF2FB]' : ''
                          }`}
                        >
                          <div className="text-xs font-bold text-[#223A82]">{opt.label}</div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">{opt.detail}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile view switcher */}
              <div className="flex md:hidden items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg">
                {(
                  [
                    { id: 'sld', label: 'Sơ đồ' },
                    { id: 'room', label: 'Mặt bằng' },
                    { id: 'panels', label: 'Tủ MTS' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setViewMode(item.id)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold ${
                      viewMode === item.id ? 'bg-white text-[#223A82]' : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Transfer/Restore Segmented Toggle + Live SCADA Status Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Segmented toggle */}
              <div className={`inline-flex items-center p-1 rounded-xl bg-slate-200/80 shrink-0 ${scenarioGroup === 'ptb' ? 'opacity-50' : ''}`}>
                <button
                  type="button"
                  disabled={scenarioGroup === 'ptb'}
                  onClick={() => handleSelectFlowMode('transfer')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    flowMode === 'transfer' || scenarioGroup === 'ptb'
                      ? 'bg-white text-[#223A82] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Chuyển nguồn
                </button>
                <button
                  type="button"
                  disabled={scenarioGroup === 'ptb'}
                  onClick={() => handleSelectFlowMode('restore')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    flowMode === 'restore' && scenarioGroup !== 'ptb'
                      ? 'bg-white text-[#223A82] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 disabled:cursor-not-allowed'
                  }`}
                >
                  Tái lập
                </button>
              </div>

              {/* 4 Live Status Chips (SCADA convention matching mockup: Green = off/stopped, Red = live/running) */}
              <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap ${
                    ringLt1Live ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${ringLt1Live ? 'bg-red-600' : 'bg-emerald-600'}`} />
                  Mạch vòng LT1: {ringLt1Live ? `có điện (${originLabel(ringLt1Origin)})` : 'mất điện'}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap ${
                    ringLt2Live ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${ringLt2Live ? 'bg-red-600' : 'bg-emerald-600'}`} />
                  Mạch vòng LT2: {ringLt2Live ? `có điện (${originLabel(ringLt2Origin)})` : 'mất điện'}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap ${
                    simState.gen2Running ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${simState.gen2Running ? 'bg-red-600' : 'bg-emerald-600'}`} />
                  Máy phát số 2: {simState.gen2Running ? 'RUN' : 'STOP'}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap tabular-nums ${
                    flow.energizedLcCount === 7
                      ? 'bg-red-100 text-red-800'
                      : flow.energizedLcCount > 0
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      flow.energizedLcCount === 7
                        ? 'bg-red-600'
                        : flow.energizedLcCount > 0
                        ? 'bg-amber-600'
                        : 'bg-emerald-600'
                    }`}
                  />
                  Phụ tải có điện: {flow.energizedLcCount}/7
                </span>
              </div>
            </div>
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

          {/* Bottom Quick Action & Step Dock */}
          {renderBottomDock()}
        </section>

        {/* Right AHT Step Controller Card + Checklist Deck */}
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
