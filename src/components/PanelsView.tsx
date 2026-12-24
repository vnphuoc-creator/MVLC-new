import React, { useState } from 'react';
import { BREAKER_META, originLabel } from '../sim/engine';
import type { BreakerId, BusId, PowerFlowResult, PowerOrigin, SimAction, SimState, SpecialDeviceKind } from '../sim/types';

type CabinetId = 'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  initialCabinet?: CabinetId;
  highlightBreaker?: BreakerId | null;
  highlightDevice?: SpecialDeviceKind | null;
  onAction: (action: SimAction) => void;
  onSelectBreaker: (id: BreakerId) => void;
};

function PilotLamps({ lit, label }: { lit: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1" title={label}>
      <span
        className={`w-2.5 h-2.5 rounded-full border ${
          lit ? 'bg-red-500 border-red-700 shadow-[0_0_5px_rgba(239,68,68,0.7)]' : 'bg-red-950/20 border-slate-400'
        }`}
      />
      <span
        className={`w-2.5 h-2.5 rounded-full border ${
          lit ? 'bg-amber-400 border-amber-600 shadow-[0_0_5px_rgba(251,191,36,0.7)]' : 'bg-amber-950/20 border-slate-400'
        }`}
      />
      <span
        className={`w-2.5 h-2.5 rounded-full border ${
          lit ? 'bg-emerald-500 border-emerald-700 shadow-[0_0_5px_rgba(16,185,129,0.7)]' : 'bg-emerald-950/20 border-slate-400'
        }`}
      />
    </div>
  );
}

function AcbUnit({
  id,
  sourceText,
  inputOrigin,
  outputOrigin,
  amps,
  showMeter,
  state,
  highlighted,
  onAction,
  onSelect,
}: {
  id: BreakerId;
  sourceText: string;
  inputOrigin: PowerOrigin;
  outputOrigin: PowerOrigin;
  amps: number;
  showMeter: boolean;
  state: SimState;
  highlighted: boolean;
  onAction: (action: SimAction) => void;
  onSelect: () => void;
}) {
  const br = state.breakers[id];
  const meta = BREAKER_META[id];

  return (
    <div
      className={`rounded-md border p-3 transition-colors ${
        highlighted
          ? 'guide-step-active border-orange-500 ring-2 ring-orange-400/70'
          : 'bg-[#ECEFF3] border-slate-300'
      }`}
    >
      {/* Top nameplate + input phase lamps */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-300">
        <div>
          <button
            type="button"
            onClick={onSelect}
            className="font-mono text-xs font-semibold text-slate-900 hover:text-sky-700 whitespace-nowrap"
          >
            {id} <span className="text-slate-500 font-normal">({meta.sldTag})</span>
          </button>
          <div className="text-[11px] text-slate-600">{sourceText}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[9.5px] text-slate-500">Vào</span>
            <PilotLamps lit={inputOrigin !== 'NONE'} label={`Nguồn vào: ${originLabel(inputOrigin)}`} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9.5px] text-slate-500">Ra</span>
            <PilotLamps lit={outputOrigin !== 'NONE'} label={`Đầu ra phụ tải: ${originLabel(outputOrigin)}`} />
          </div>
        </div>
      </div>

      {/* ACB faceplate + Meter column */}
      <div className="grid grid-cols-[1fr_104px] gap-2.5 items-stretch">
        <div className="bg-[#2B3038] text-slate-100 rounded p-2.5 flex flex-col justify-between gap-2 border border-slate-700">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-300">ACB 800A</span>
            <span
              className={
                br.closed
                  ? 'text-red-300 font-semibold'
                  : br.position === 'CONNECTED'
                  ? 'text-emerald-300 font-semibold'
                  : 'text-amber-300 font-semibold'
              }
            >
              {br.closed ? 'I · ON' : 'O · OFF'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-[#1D2127] px-2 py-1.5 rounded text-[10px] font-mono">
            <span className="text-slate-400">Vị trí:</span>
            <span className={br.position === 'CONNECTED' ? 'text-sky-300' : 'text-slate-300'}>
              {br.position === 'CONNECTED' ? 'CONNECTED' : 'DISCONN.'}
            </span>
          </div>

          {/* Interactive mini buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onAction(br.closed ? { type: 'OPEN_BREAKER', id } : { type: 'CLOSE_BREAKER', id })}
              className={`py-1.5 px-2 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                br.closed
                  ? 'bg-slate-600 hover:bg-slate-500 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {br.closed ? 'Cắt (OFF)' : 'Đóng (ON)'}
            </button>
            <button
              type="button"
              onClick={() => onAction(br.position === 'CONNECTED' ? { type: 'RACK_OUT', id } : { type: 'RACK_IN', id })}
              className="py-1.5 px-2 rounded text-[11px] font-medium bg-slate-200 hover:bg-white text-slate-900 transition-colors whitespace-nowrap"
            >
              {br.position === 'CONNECTED' ? 'Quay ra' : 'Quay vào'}
            </button>
          </div>
        </div>

        {/* PM5350 Meter + Relay block */}
        <div className="bg-slate-800 rounded p-2 flex flex-col justify-between border border-slate-700 font-mono">
          {showMeter ? (
            <>
              <div>
                <div className="text-[9px] text-slate-400">PM5350</div>
                <div className="bg-[#0B2239] text-sky-200 rounded px-1.5 py-1 mt-0.5 text-right tabular-nums">
                  <div className="text-xs font-semibold">{outputOrigin !== 'NONE' ? `${amps} A` : '0 A'}</div>
                  <div className="text-[9px] text-sky-300/80">{outputOrigin !== 'NONE' ? '400 V' : '0 V'}</div>
                </div>
              </div>
              <div className="mt-1.5 pt-1.5 border-t border-slate-700">
                <div className="text-[9px] text-slate-400">O/C &amp; E/F</div>
                <div className="bg-slate-950 text-amber-400 text-[10px] rounded px-1.5 py-0.5 text-center mt-0.5">
                  {outputOrigin !== 'NONE' ? 'OK' : 'STBY'}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-[9.5px] text-slate-400 px-1">
              <span>Đo lường chung</span>
              <span className="mt-1 text-slate-300">{originLabel(inputOrigin)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const CABINETS: { id: CabinetId; room: string; note: string }[] = [
  { id: 'MTS-LC1&3', room: 'LT1', note: 'Cạnh NMB-PTB-01 · LC1 & LC3' },
  { id: 'MTS-LC2&4', room: 'LT1', note: 'Cạnh NMB-PTB-02 · LC2, LC4 & ATS-TMNB' },
  { id: 'MTS-LC5&6', room: 'LT2', note: 'Cạnh NMB-PTB-04 · LC5 & LC6' },
  { id: 'MTS-LC7', room: 'LT2', note: 'Cạnh NMB-PTB-03 · LC7 (+ ngăn dự phòng)' },
];

export function PanelsView({
  state,
  flow,
  initialCabinet = 'MTS-LC1&3',
  highlightBreaker,
  highlightDevice,
  onAction,
  onSelectBreaker,
}: Props) {
  const [cabinet, setCabinet] = useState<CabinetId>(initialCabinet);
  const b = flow.busOrigin;

  React.useEffect(() => {
    setCabinet(initialCabinet);
  }, [initialCabinet]);

  const renderPair = (
    title: string,
    qm1: BreakerId,
    qm2: BreakerId,
    qm1Src: string,
    qm2Src: string,
    loadBus: BusId,
    loadKey: string
  ) => {
    const meta1 = BREAKER_META[qm1];
    const meta2 = BREAKER_META[qm2];
    const loadOrig = b[loadBus];
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {originLabel(loadOrig)} · {loadOrig !== 'NONE' ? `${flow.loadAmps[loadKey]} A` : 'Mất điện'}
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-600 tabular-nums">
            Liên động cơ khí QM1 ↔ QM2
          </span>
        </div>

        <AcbUnit
          id={qm1}
          sourceText={qm1Src}
          inputOrigin={b[meta1.sourceBus as BusId]}
          outputOrigin={state.breakers[qm1].closed ? loadOrig : 'NONE'}
          amps={flow.loadAmps[loadKey]}
          showMeter={false}
          state={state}
          highlighted={highlightBreaker === qm1}
          onAction={onAction}
          onSelect={() => onSelectBreaker(qm1)}
        />
        <AcbUnit
          id={qm2}
          sourceText={qm2Src}
          inputOrigin={b[meta2.sourceBus as BusId]}
          outputOrigin={state.breakers[qm2].closed ? loadOrig : 'NONE'}
          amps={flow.loadAmps[loadKey]}
          showMeter={true}
          state={state}
          highlighted={highlightBreaker === qm2}
          onAction={onAction}
          onSelect={() => onSelectBreaker(qm2)}
        />
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-auto p-5 bg-[#F4F6F9] thin-scroll">
      {/* Cabinet switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {CABINETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCabinet(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                cabinet === c.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c.id} <span className="text-slate-400">({c.room})</span>
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500">
          {CABINETS.find((c) => c.id === cabinet)?.note}
        </div>
      </div>

      {/* Cabinet body */}
      {cabinet === 'MTS-LC1&3' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderPair('Trục phụ tải LC1', 'LC1-QM1', 'LC1-QM2', 'Nguồn lưới · NMB-PTB-01 (52T11)', 'Nguồn mạch vòng · LT1 Ring Bus', 'LOAD_LC1', 'LOAD_LC1')}
          {renderPair('Trục phụ tải LC3', 'LC3-QM1', 'LC3-QM2', 'Nguồn lưới · NMB-PTB-01 (52T11)', 'Nguồn mạch vòng · LT1 Ring Bus', 'LOAD_LC3', 'LOAD_LC3')}
        </div>
      )}

      {cabinet === 'MTS-LC2&4' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {renderPair('Trục phụ tải LC2', 'LC2-QM1', 'LC2-QM2', 'Nguồn lưới · NMB-PTB-02 (52T5)', 'Nguồn mạch vòng · 16c×CXV-150mm²', 'LOAD_LC2', 'LOAD_LC2')}
            {renderPair('Trục phụ tải LC4', 'LC4-QM1', 'LC4-QM2', 'Nguồn lưới · NMB-PTB-02 (52T5)', 'Nguồn mạch vòng · 16c×CXV-150mm²', 'LOAD_LC4', 'LOAD_LC4')}
          </div>

          {/* ATS-TMNB module (ATS 4P 100A · ATSNSX010F4FTM) */}
          <div
            className={`bg-white border rounded-lg p-4 ${
              highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR'
                ? 'guide-step-active border-orange-500 ring-2 ring-orange-400/70'
                : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Bộ chuyển nguồn ATS-TMNB (Thang máy nội bộ)
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  ATS 4P 100A · ATSNSX010F4FTM · Cáp 4c×CXV-35mm² · Lắp dưới đáy tủ MTS-LC2&amp;4
                </p>
              </div>
              <span className="text-xs font-medium text-amber-800">
                Bắt buộc duy trì chế độ MAN (AHTHD25C Ch.4)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
              {/* Step 1: Elevator power confirmation */}
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900">1. Phối hợp Đội Cơ điện</div>
                  <div className="text-xs text-slate-600 mt-1">
                    Trạng thái thang máy nội bộ:{' '}
                    <span className={state.elevatorPoweredOff ? 'font-semibold text-red-700' : 'font-semibold text-emerald-700'}>
                      {state.elevatorPoweredOff ? 'ĐÃ OFF NGUỒN' : 'ĐANG VẬN HÀNH'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'SET_ELEVATOR_OFF', off: !state.elevatorPoweredOff })}
                  className={`w-full py-2 px-3 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                    state.elevatorPoweredOff
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {state.elevatorPoweredOff ? 'Xác nhận ON lại & chạy thử' : 'Xác nhận OFF thang máy'}
                </button>
              </div>

              {/* Step 2: Mode lever */}
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900">2. Cần gạt chế độ (Auto/Man/Lock)</div>
                  <div className="text-xs text-slate-600 mt-1 font-mono">
                    Hiện tại: <strong className="text-slate-900">{state.atsMode}</strong>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['MAN', 'AUTO', 'LOCK'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onAction({ type: 'SET_ATS_MODE', mode: m })}
                      className={`py-2 rounded text-xs font-mono font-semibold transition-colors ${
                        state.atsMode === m
                          ? 'bg-amber-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Manual switch */}
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900">3. Chuyển chìa cơ (SI ↔ SII)</div>
                  <div className="text-xs text-slate-600 mt-1">
                    SI: {originLabel(b.BUS_PTB02)} · SII: {originLabel(b.BUS_RING_LT1)}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['SI', 'OFF', 'SII'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => onAction({ type: 'SWITCH_ATS', position: pos })}
                      className={`py-2 rounded text-xs font-mono font-semibold transition-colors ${
                        state.atsPosition === pos
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {cabinet === 'MTS-LC5&6' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderPair('Trục phụ tải LC5', 'LC5-QM1', 'LC5-QM2', 'Nguồn lưới · NMB-PTB-04 (T7 / 437 / 52T7)', 'Nguồn mạch vòng · 16c×CXV-150mm²', 'LOAD_LC5', 'LOAD_LC5')}
          {renderPair('Trục phụ tải LC6', 'LC6-QM1', 'LC6-QM2', 'Nguồn lưới · NMB-PTB-04 (T7 / 437 / 52T7)', 'Nguồn mạch vòng · 16c×CXV-150mm²', 'LOAD_LC6', 'LOAD_LC6')}
        </div>
      )}

      {cabinet === 'MTS-LC7' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderPair('Trục phụ tải LC7', 'LC7-QM1', 'LC7-QM2', 'Nguồn lưới · NMB-PTB-03 (T13 / 443 / 52T13)', 'Nguồn mạch vòng · 16c×CXV-150mm²', 'LOAD_LC7', 'LOAD_LC7')}
          <div className="bg-slate-100/80 border border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-center min-h-[240px]">
            <div className="font-mono text-sm font-semibold text-slate-600">Ngăn dự phòng LC8 (Q8.1 / Q8.2)</div>
            <p className="text-xs text-slate-500 mt-1.5 max-w-xs">
              Dự phòng lấy nguồn chính từ nhánh NMB-PTB-03 (MBA T13, ngăn 443) — hiện để trống, chưa lắp đặt thiết bị đóng cắt.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
