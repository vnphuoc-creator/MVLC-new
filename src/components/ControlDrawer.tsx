import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { BREAKER_META, MV_BAY_META, originBgClass, originLabel } from '../sim/engine';
import type {
  BreakerId,
  LogEntry,
  MainBreakerId,
  MvBayId,
  PowerFlowResult,
  PtbId,
  ScenarioDef,
  SimAction,
  SimState,
  SpecialModalKind,
} from '../sim/types';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  scenarios: ScenarioDef[];
  activeScenarioId: string | null;
  stepIndex: number;
  selectedBreaker: BreakerId | null;
  specialModal: SpecialModalKind;
  lastAlert: { type: 'ok' | 'blocked'; title: string; detail: string } | null;
  logs: LogEntry[];
  onAction: (action: SimAction) => void;
  onClearSelection: () => void;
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
  onAction,
  onClearSelection,
}: Props) {
  const [tab, setTab] = useState<'guide' | 'log'>('guide');
  const activeStepRef = useRef<HTMLDivElement | null>(null);
  const activeScenario = scenarios.find((s) => s.id === activeScenarioId) ?? null;
  const completed = activeScenario ? stepIndex >= activeScenario.steps.length : false;

  useEffect(() => {
    if (tab === 'guide' && activeStepRef.current) {
      activeStepRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [stepIndex, activeScenarioId, tab]);

  const renderDeviceInspector = () => {
    // 1. Medium-voltage bay inspector (441, 435, 437, 443)
    if (
      specialModal === 'MV_441' ||
      specialModal === 'MV_435' ||
      specialModal === 'MV_437' ||
      specialModal === 'MV_443'
    ) {
      const bayId = specialModal.replace('MV_', '') as MvBayId;
      const bay = state.mvBays[bayId];
      const meta = MV_BAY_META[bayId];
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#223A82]">
                <Zap className="w-3.5 h-3.5" /> Ngăn trung thế {bayId} ({meta.transformer})
              </div>
              <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                {bay.controlMode} · {bay.closed ? 'ON' : 'OFF'} · {bay.position === 'CONNECTED' ? 'WORK' : 'ISOL'} · ES: {bay.earthClosed ? 'ĐÓNG' : 'MỞ'}
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_MV_MODE', bay: bayId, mode: 'REMOTE' })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.controlMode === 'REMOTE' ? 'bg-sky-700 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              Khóa → Remote
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_MV_MODE', bay: bayId, mode: 'LOCAL' })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.controlMode === 'LOCAL' ? 'bg-slate-700 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              Khóa → Local
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'CLOSE_MV', bay: bayId })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.closed ? 'bg-red-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-red-50'
              }`}
            >
              Đóng SCADA
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'OPEN_MV', bay: bayId })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                !bay.closed ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50'
              }`}
            >
              Cắt SCADA
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'RACK_IN_MV', bay: bayId })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.position === 'CONNECTED' ? 'bg-[#223A82] text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              Quay vào
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'RACK_OUT_MV', bay: bayId })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.position === 'DISCONNECTED' ? 'bg-slate-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
              }`}
            >
              Quay cách ly
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_MV_EARTH', bay: bayId, closed: !bay.earthClosed })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.earthClosed ? 'bg-amber-600 text-white' : 'bg-white border border-amber-300 text-amber-900 hover:bg-amber-50'
              }`}
            >
              {bay.earthClosed ? 'Mở tiếp địa' : 'Đóng tiếp địa'}
            </button>
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'SET_MV_TAGS',
                  bay: bayId,
                  grounded: !(bay.taggedGrounded && bay.taggedDoNotClose),
                  doNotClose: !(bay.taggedGrounded && bay.taggedDoNotClose),
                })
              }
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                bay.taggedGrounded && bay.taggedDoNotClose
                  ? 'bg-red-700 text-white'
                  : 'bg-white border border-red-300 text-red-800 hover:bg-red-50'
              }`}
            >
              {bay.taggedGrounded && bay.taggedDoNotClose ? 'Tháo bảng' : 'Treo bảng'}
            </button>
          </div>
        </div>
      );
    }

    // 2. Non-LC PTB load group inspector
    if (
      specialModal === 'LOAD_PTB01' ||
      specialModal === 'LOAD_PTB02' ||
      specialModal === 'LOAD_PTB04' ||
      specialModal === 'LOAD_PTB03'
    ) {
      const ptb = specialModal.replace('LOAD_PTB', '') as PtbId;
      const shed = state.ptbOtherLoadsShed[ptb];
      const live = flow.otherLoadOrigin[ptb] !== 'NONE';
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#223A82]">Nhóm phụ tải khác · NMB-PTB-{ptb}</div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Nối trực tiếp thanh cái chính (không nối mạch vòng LC). Trạng thái:{' '}
                <strong className={live ? 'text-red-700' : shed ? 'text-amber-700' : 'text-slate-600'}>
                  {live ? 'CÓ ĐIỆN' : shed ? 'ĐÃ SA THẢI' : 'MẤT ĐIỆN'}
                </strong>
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_PTB_LOADS', ptb, shed: true })}
              className={`py-1.5 rounded-lg text-xs font-semibold ${
                shed ? 'bg-amber-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-amber-50'
              }`}
            >
              Sa thải tải
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_PTB_LOADS', ptb, shed: false })}
              className={`py-1.5 rounded-lg text-xs font-semibold ${
                !shed ? 'bg-red-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-red-50'
              }`}
            >
              Tái lập tải
            </button>
          </div>
        </div>
      );
    }

    // 3. ATS-UPS / BA Controller inspector (LT1 or LT2, used in MF -> LT)
    if (specialModal === 'ATS_UPS_LT1' || specialModal === 'ATS_UPS_LT2') {
      const room = specialModal === 'ATS_UPS_LT1' ? 'LT1' : 'LT2';
      const mode = room === 'LT1' ? state.atsBusControl.lt1Mode : state.atsBusControl.lt2Mode;
      const done = room === 'LT1' ? state.atsBusControl.lt1BaResetDone : state.atsBusControl.lt2BaResetDone;
      return (
        <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#223A82]">
                ATS &amp; BA Controller · {room === 'LT1' ? 'LT1 (UPS-LTG)' : 'LT2 (UPS-EQPT)'}
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Chỉ thao tác ở kịch bản <strong>MF → LT</strong>. Chế độ hiện tại:{' '}
                <strong className="font-mono">{mode === 'STOP_MAN' ? 'STOP/MAN' : 'AUTO'}</strong>
                {done ? ' (BA reset OK)' : ''}
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_ATS_BUS_MODE', room, mode: 'STOP_MAN' })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                mode === 'STOP_MAN' ? 'bg-amber-600 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-amber-50'
              }`}
            >
              ATS → Stop/Man
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'RESET_BA_CONTROLLER', room })}
              className={`py-1.5 rounded-lg text-[11px] font-semibold ${
                done && mode === 'AUTO' ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50'
              }`}
            >
              BA: N → Auto
            </button>
          </div>
        </div>
      );
    }

    // 4. Prep Checklist inspector (MF -> LT)
    if (specialModal === 'CHECKLIST') {
      const items: { key: keyof SimState['prepChecklist']; label: string }[] = [
        { key: 'bay471Local', label: 'Ngăn 471 (Phòng HT) → Local' },
        { key: 'bay412Local', label: 'Ngăn 412 (Phòng HT) → Local' },
        { key: 'syncManual', label: 'Master SYNC → Manual' },
        { key: 'gcm10Man', label: 'Bộ GCM10 máy #2 → Man' },
        { key: 'cooldown3Min', label: 'Cooldown MF #2: 0 → 3 phút' },
      ];
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#223A82]">
              <ClipboardCheck className="w-3.5 h-3.5" /> Checklist chuẩn bị (MF → LT)
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="space-y-1">
            {items.map((it) => {
              const checked = state.prepChecklist[it.key];
              return (
                <button
                  key={it.key}
                  type="button"
                  onClick={() => onAction({ type: 'SET_PREP_CHECK', field: it.key, value: !checked })}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center justify-between ${
                    checked
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{it.label}</span>
                  <span className="font-mono text-[10px] font-bold">{checked ? 'OK' : 'CHƯA'}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 5. Built-in Busbar Interlock Keys (MF -> LT)
    if (specialModal === 'BUS_KEYS') {
      const groups: {
        group: 'PTB1' | 'PTB2' | 'PTB4' | 'PTB3';
        label: string;
        a: string;
        b: string;
        loc: string;
      }[] = [
        { group: 'PTB1', label: 'PTB-01 (2 chìa)', a: '52T11', b: '52S1', loc: state.ptb1KeyLoc },
        { group: 'PTB2', label: 'PTB-02 (1 chìa)', a: '52T5', b: '52B1', loc: state.ptb2KeyLoc },
        { group: 'PTB4', label: 'PTB-04 (2 chìa)', a: '52T7', b: '52S10', loc: state.ptb4KeyLoc },
        { group: 'PTB3', label: 'PTB-03 (1 chìa)', a: '52T13', b: '52B2', loc: state.ptb3KeyLoc },
      ];
      return (
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> Khóa ngăn MC (MF → LT)
              </div>
              <p className="text-[10.5px] text-amber-800/90 mt-0.5">
                Cắt &amp; rút MC giữ chìa trước khi chuyển.
              </p>
            </div>
            <button type="button" onClick={onClearSelection} className="text-[11px] text-slate-500 hover:text-slate-900">
              Đóng
            </button>
          </div>
          <div className="space-y-1.5">
            {groups.map((g) => (
              <div key={g.group} className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="text-slate-700 font-medium">{g.label}</span>
                <div className="flex items-center gap-1">
                  {[g.a, g.b].map((target) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => onAction({ type: 'SET_BUS_KEY', group: g.group, target })}
                      className={`px-2 py-1 rounded font-mono font-semibold ${
                        g.loc === target ? 'bg-amber-600 text-white' : 'bg-white border border-amber-300 text-slate-800 hover:bg-amber-100'
                      }`}
                    >
                      {target}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 6. LC Ring Keys (LT1 <-> LT2 & PTB maintenance)
    if (specialModal === 'RING_KEYS') {
      return (
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <KeyRound className="w-3.5 h-3.5" /> 02 Chìa khóa mạch vòng LC
              </div>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                Dùng riêng cho LT1 ↔ LT2 &amp; bảo trì lẻ PTB.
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

    // 7. TX-UC Gen Key (52S2 <-> 52S3)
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

    // 8. Generator #2
    if (specialModal === 'GEN2') {
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">Máy phát số 2 (D2)</div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Trạng thái:{' '}
                <strong className={state.gen2Running ? 'text-red-700' : 'text-emerald-700'}>
                  {state.gen2Running ? 'RUN' : 'STOP'}
                </strong>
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

    // 9. ATS-TMNB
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
    const isMain =
      selectedBreaker === '52T11' ||
      selectedBreaker === '52T5' ||
      selectedBreaker === '52T7' ||
      selectedBreaker === '52T13';
    const isTagged = isMain && state.breakerDoNotCloseTags[selectedBreaker as MainBreakerId];

    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#223A82]">{meta.label}</span>
              <span className="text-[11px] font-mono text-slate-500 truncate">{meta.panel}</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">{meta.description}</div>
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
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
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
            className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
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
            className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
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
            className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
              br.position === 'DISCONNECTED'
                ? 'bg-slate-600 text-white'
                : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            Quay ra (Ngắt)
          </button>
        </div>

        {isMain && (
          <button
            type="button"
            onClick={() =>
              onAction({ type: 'SET_BREAKER_TAG', id: selectedBreaker as MainBreakerId, tagged: !isTagged })
            }
            className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors ${
              isTagged
                ? 'bg-red-700 text-white'
                : 'bg-white border border-red-300 text-red-800 hover:bg-red-50'
            }`}
          >
            {isTagged ? 'Tháo bảng "Cấm đóng điện"' : 'Treo bảng "Cấm đóng điện"'}
          </button>
        )}

        {meta.requiresRingKeys && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-600">
              2 chìa LC: <strong className="font-mono text-amber-800">{state.ringKeyLocation}</strong>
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
              {state.ringKeyLocation === selectedBreaker ? 'Thu hồi AOC' : `Cắm ${selectedBreaker}`}
            </button>
          </div>
        )}

        {meta.busKeyGroup && (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-600">
              Khóa ngăn: <strong className="font-mono text-amber-800">
                {meta.busKeyGroup === 'PTB1'
                  ? state.ptb1KeyLoc
                  : meta.busKeyGroup === 'PTB2'
                  ? state.ptb2KeyLoc
                  : meta.busKeyGroup === 'PTB4'
                  ? state.ptb4KeyLoc
                  : state.ptb3KeyLoc}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onAction({ type: 'SET_BUS_KEY', group: meta.busKeyGroup!, target: selectedBreaker })}
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
            >
              Chuyển → {selectedBreaker}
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
      {lastAlert && (
        <div
          className={`mx-3 mt-3 px-3 py-2 rounded-lg border text-xs flex items-start gap-2 shrink-0 ${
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

      {(selectedBreaker || specialModal) ? (
        <div className="mx-3 mt-3 shrink-0">{renderDeviceInspector()}</div>
      ) : (
        <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-[#F4F7FC] border border-slate-200 text-[11px] text-slate-600 shrink-0">
          Nhấn vào máy cắt, ngăn trung thế (441/435/437/443), nhóm tải PTB, ATS hoặc chìa khóa trên sơ đồ để thao tác.
        </div>
      )}

      <div className="px-3 pt-2.5 pb-2 flex items-center gap-1 border-b border-slate-200 shrink-0">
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

      <div className="flex-1 overflow-y-auto px-3 py-2.5 thin-scroll space-y-2">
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
      <div className="px-3 py-2 border-t border-slate-200 bg-[#F4F7FC] grid grid-cols-4 gap-1.5 text-center shrink-0">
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
