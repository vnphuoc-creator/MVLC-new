import React, { useMemo, useState } from 'react';
import { BookOpen, RotateCcw } from 'lucide-react';
import { BvhcNotesModal } from './components/BvhcNotesModal';
import { ControlDrawer } from './components/ControlDrawer';
import { PanelsView } from './components/PanelsView';
import { RoomLayoutView } from './components/RoomLayoutView';
import { SldDiagram } from './components/SldDiagram';
import { applySimAction, computePowerFlow, createNormalState } from './sim/engine';
import { SCENARIOS } from './sim/scenarios';
import type { BreakerId, LogEntry, SimAction, SimState, ViewMode } from './sim/types';

function nowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString('vi-VN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function App() {
  const [simState, setSimState] = useState<SimState>(() => createNormalState());
  const [viewMode, setViewMode] = useState<ViewMode>('sld');
  const [panelCabinet, setPanelCabinet] = useState<'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7'>('MTS-LC1&3');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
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

  const pushLog = (type: LogEntry['type'], title: string, detail = '') => {
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: nowTime(), type, title, detail },
      ...prev.slice(0, 79),
    ]);
  };

  const handleAction = (action: SimAction) => {
    const res = applySimAction(simState, action);
    if (!res.ok) {
      setLastAlert({ type: 'blocked', title: res.message, detail: res.blockedReason ?? '' });
      pushLog('blocked', res.message, res.blockedReason ?? '');
      return;
    }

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
        const nextIdx = stepIndex + 1;
        setStepIndex(nextIdx);
        if (nextIdx >= activeScenario.steps.length) {
          pushLog('scenario', `Hoàn thành kịch bản: ${activeScenario.shortTitle}`, activeScenario.completionText);
        }
      }
    }
  };

  const handleExecuteCurrentStep = () => {
    if (!activeScenario || !currentStep) return;
    const res = applySimAction(simState, currentStep.action);
    if (!res.ok) {
      setLastAlert({ type: 'blocked', title: res.message, detail: res.blockedReason ?? '' });
      pushLog('blocked', res.message, res.blockedReason ?? '');
      return;
    }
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
      pushLog('scenario', `Hoàn thành kịch bản: ${activeScenario.shortTitle}`, activeScenario.completionText);
    }
  };

  const handleSelectScenario = (id: string | null) => {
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
    const preset = activeScenario.setupPreset ? activeScenario.setupPreset() : createNormalState();
    setSimState(preset);
    setStepIndex(0);
    setLastAlert(null);
    pushLog('scenario', `Đặt lại kịch bản: ${activeScenario.shortTitle}`);
  };

  const handleGlobalReset = () => {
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
                  <span className="font-mono text-sky-700 whitespace-nowrap">
                    Bước {currentStep.stepNumber}/{activeScenario?.steps.length}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              className="text-xs font-medium text-amber-800 hover:text-amber-950 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Đối chiếu BVHC (4 lưu ý)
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
            onRestartScenario={handleRestartScenario}
            onClearSelection={() => {
              setSelectedBreaker(null);
              setSpecialModal(null);
            }}
          />
        </div>
      </main>

      <BvhcNotesModal open={notesOpen} onClose={() => setNotesOpen(false)} />
    </div>
  );
}
