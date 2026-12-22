import React from 'react';
import { originColor } from '../sim/engine';
import type { BreakerId, PowerFlowResult, PowerOrigin, SimState } from '../sim/types';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  highlightBreaker?: BreakerId | null;
  highlightDevice?: 'RING_KEYS' | 'GEN_KEY' | 'GEN2' | 'ATS_TMNB' | 'ELEVATOR' | null;
  onSelectBreaker: (id: BreakerId) => void;
  onSelectSpecial: (kind: 'GEN2' | 'ATS_TMNB' | 'RING_KEYS' | 'GEN_KEY') => void;
  onOpenPanelView: (cabinetId: 'MTS-LC1&3' | 'MTS-LC2&4' | 'MTS-LC5&6' | 'MTS-LC7') => void;
};

function statusFill(origin: PowerOrigin): string {
  if (origin === 'LT1') return '#E0F2FE';
  if (origin === 'LT2') return '#D1FAE5';
  if (origin === 'GEN2') return '#FEF3C7';
  return '#F1F5F9';
}

export function RoomLayoutView({
  state,
  flow,
  highlightBreaker,
  highlightDevice,
  onSelectBreaker,
  onSelectSpecial,
  onOpenPanelView,
}: Props) {
  const b = flow.busOrigin;
  const hlIn = (ids: BreakerId[]) => (highlightBreaker ? ids.includes(highlightBreaker) : false);

  return (
    <div className="w-full h-full overflow-auto lg:overflow-hidden drafting-grid thin-scroll flex items-center justify-center p-1">
      <svg
        viewBox="0 0 1240 660"
        preserveAspectRatio="xMidYMid meet"
        className="min-w-[860px] lg:min-w-0 w-full h-auto lg:h-full max-w-full max-h-full select-none block"
        aria-label="Mặt bằng bố trí phòng điện LT1, LT2 và TX-UC theo bản vẽ hoàn công"
      >
        {/* Architectural zone: CAFE (above rooms per BVHC sheet 15 & 18) */}
        <rect x={24} y={20} width={572} height={70} rx={4} fill="#F1F5F9" stroke="#CBD5E1" strokeDasharray="6 4" />
        <text x={310} y={60} textAnchor="middle" fontSize={14} fontWeight={600} fill="#94A3B8" letterSpacing={6}>
          CAFE
        </text>
        <rect x={644} y={20} width={572} height={70} rx={4} fill="#F1F5F9" stroke="#CBD5E1" strokeDasharray="6 4" />
        <text x={930} y={60} textAnchor="middle" fontSize={14} fontWeight={600} fill="#94A3B8" letterSpacing={6}>
          CAFE
        </text>

        {/* LT1 ROOM */}
        <rect x={24} y={90} width={572} height={352} rx={6} fill="#FFFFFF" stroke="#475569" strokeWidth={2.5} />
        <text x={42} y={118} fontSize={13} fontWeight={700} fill="#0F172A">
          Phòng điện LT1 (Mặt bằng BVHC tờ 15/18)
        </text>
        {/* Existing overhead cable tray */}
        <rect x={42} y={136} width={536} height={24} rx={3} fill="#E2E8F0" stroke="#94A3B8" strokeDasharray="4 2" />
        <path
          d="M 100 148 L 535 148"
          stroke={originColor(b.BUS_RING_LT1)}
          strokeWidth={5}
          className={b.BUS_RING_LT1 !== 'NONE' ? 'flow-animated' : ''}
        />
        <text x={310} y={132} textAnchor="middle" fontSize={9} fontWeight={600} fill="#475569" fontFamily="IBM Plex Mono, monospace">
          Máng cáp mạch vòng hiện hữu (16c×CXV-150mm²)
        </text>

        {/* Row of cabinets in LT1: MTS-LC1&3 | NMB-PTB-01 | NMB-PTB-02 | MTS-LC2&4 */}
        {/* MTS-LC1&3 */}
        <g transform="translate(46, 174)" onClick={() => onOpenPanelView('MTS-LC1&3')} className="cursor-pointer">
          <rect
            width={102}
            height={146}
            rx={4}
            fill={hlIn(['LC1-QM1', 'LC1-QM2', 'LC3-QM1', 'LC3-QM2']) ? '#E0F2FE' : statusFill(b.LOAD_LC1)}
            stroke={hlIn(['LC1-QM1', 'LC1-QM2', 'LC3-QM1', 'LC3-QM2']) ? '#0284C7' : '#334155'}
            strokeWidth={hlIn(['LC1-QM1', 'LC1-QM2', 'LC3-QM1', 'LC3-QM2']) ? 2.6 : 1.8}
            className={hlIn(['LC1-QM1', 'LC1-QM2', 'LC3-QM1', 'LC3-QM2']) ? 'guide-highlight' : ''}
          />
          <text x={51} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MTS-LC1&amp;3
          </text>
          <text x={51} y={40} textAnchor="middle" fontSize={8} fill="#475569">
            700×1000×2200
          </text>
          <rect x={12} y={54} width={78} height={34} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC1)} strokeWidth={1.4} />
          <text x={51} y={70} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC1: {state.breakers['LC1-QM2'].closed ? 'QM2' : state.breakers['LC1-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <text x={51} y={82} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {flow.loadAmps.LOAD_LC1} A
          </text>
          <rect x={12} y={96} width={78} height={34} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC3)} strokeWidth={1.4} />
          <text x={51} y={112} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC3: {state.breakers['LC3-QM2'].closed ? 'QM2' : state.breakers['LC3-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <text x={51} y={124} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {flow.loadAmps.LOAD_LC3} A
          </text>
        </g>

        {/* NMB-PTB-01 + 52S1 / 52S4 */}
        <g transform="translate(154, 174)">
          <rect
            width={150}
            height={146}
            rx={4}
            fill={statusFill(b.BUS_PTB01)}
            stroke={hlIn(['52T11', '52S1', '52S4']) ? '#0284C7' : '#334155'}
            strokeWidth={hlIn(['52T11', '52S1', '52S4']) ? 2.6 : 1.8}
          />
          <text x={75} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            NMB-PTB-01
          </text>
          <text x={75} y={39} textAnchor="middle" fontSize={8.5} fill="#475569">
            MBA 11T (1500kVA)
          </text>

          <g onClick={() => onSelectBreaker('52S1')} className="cursor-pointer">
            <rect x={10} y={50} width={60} height={38} rx={3} fill={state.breakers['52S1'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52S1']) ? '#0284C7' : '#64748B'} strokeWidth={hlIn(['52S1']) ? 2.2 : 1.2} />
            <text x={40} y={67} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52S1
            </text>
            <text x={40} y={80} textAnchor="middle" fontSize={7.8} fill={state.breakers['52S1'].closed ? '#B91C1C' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
              {state.breakers['52S1'].closed ? 'ON' : state.breakers['52S1'].position === 'CONNECTED' ? 'OFF' : 'RACK'}
            </text>
          </g>

          <g onClick={() => onSelectBreaker('52S4')} className="cursor-pointer">
            <rect x={80} y={50} width={60} height={38} rx={3} fill={state.breakers['52S4'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52S4']) ? '#0284C7' : '#64748B'} strokeWidth={hlIn(['52S4']) ? 2.2 : 1.2} />
            <text x={110} y={67} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52S4
            </text>
            <text x={110} y={80} textAnchor="middle" fontSize={7.8} fill={state.breakers['52S4'].closed ? '#B91C1C' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
              {state.breakers['52S4'].closed ? 'ON' : state.breakers['52S4'].position === 'CONNECTED' ? 'OFF' : 'RACK'}
            </text>
          </g>

          <g onClick={() => onSelectBreaker('52T11')} className="cursor-pointer">
            <rect x={28} y={98} width={94} height={34} rx={3} fill={state.breakers['52T11'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52T11']) ? '#0284C7' : '#64748B'} strokeWidth={hlIn(['52T11']) ? 2.2 : 1.2} />
            <text x={75} y={114} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52T11 · {state.breakers['52T11'].closed ? 'ON' : 'OFF'}
            </text>
            <text x={75} y={125} textAnchor="middle" fontSize={7.5} fill="#64748B">
              {b.BUS_PTB01 === 'NONE' ? 'Đã cắt điện' : 'Có điện'}
            </text>
          </g>
        </g>

        {/* Bus coupler 52B1 */}
        <g transform="translate(309, 224)" onClick={() => onSelectBreaker('52B1')} className="cursor-pointer">
          <rect width={22} height={46} rx={3} fill={state.breakers['52B1'].closed ? '#DC2626' : '#E2E8F0'} stroke="#334155" strokeWidth={1.2} />
          <text x={11} y={26} textAnchor="middle" fontSize={7} fontWeight={700} fill={state.breakers['52B1'].closed ? '#FFFFFF' : '#334155'} transform="rotate(-90 11 26)" fontFamily="IBM Plex Mono, monospace">
            52B1
          </text>
        </g>

        {/* NMB-PTB-02 */}
        <g transform="translate(336, 174)">
          <rect
            width={130}
            height={146}
            rx={4}
            fill={statusFill(b.BUS_PTB02)}
            stroke={hlIn(['52T5']) ? '#0284C7' : '#334155'}
            strokeWidth={hlIn(['52T5']) ? 2.6 : 1.8}
          />
          <text x={65} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            NMB-PTB-02
          </text>
          <text x={65} y={39} textAnchor="middle" fontSize={8.5} fill="#475569">
            MBA 5T (1500kVA)
          </text>
          <text x={65} y={65} textAnchor="middle" fontSize={8.5} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            Nhánh: LC2, LC4
          </text>
          <text x={65} y={79} textAnchor="middle" fontSize={8} fill="#64748B">
            + Nguồn I ATS-TMNB
          </text>
          <g onClick={() => onSelectBreaker('52T5')} className="cursor-pointer">
            <rect x={18} y={98} width={94} height={34} rx={3} fill={state.breakers['52T5'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52T5']) ? '#0284C7' : '#64748B'} strokeWidth={hlIn(['52T5']) ? 2.2 : 1.2} />
            <text x={65} y={114} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52T5 · {state.breakers['52T5'].closed ? 'ON' : 'OFF'}
            </text>
            <text x={65} y={125} textAnchor="middle" fontSize={7.5} fill="#64748B">
              {b.BUS_PTB02 === 'NONE' ? 'Đã cắt điện' : 'Có điện'}
            </text>
          </g>
        </g>

        {/* MTS-LC2&4 + ATS-TMNB */}
        <g transform="translate(472, 174)" onClick={() => onOpenPanelView('MTS-LC2&4')} className="cursor-pointer">
          <rect
            width={106}
            height={146}
            rx={4}
            fill={hlIn(['LC2-QM1', 'LC2-QM2', 'LC4-QM1', 'LC4-QM2']) || highlightDevice === 'ATS_TMNB' ? '#E0F2FE' : statusFill(b.LOAD_LC2)}
            stroke={hlIn(['LC2-QM1', 'LC2-QM2', 'LC4-QM1', 'LC4-QM2']) || highlightDevice === 'ATS_TMNB' ? '#0284C7' : '#334155'}
            strokeWidth={hlIn(['LC2-QM1', 'LC2-QM2', 'LC4-QM1', 'LC4-QM2']) || highlightDevice === 'ATS_TMNB' ? 2.6 : 1.8}
          />
          <text x={53} y={24} textAnchor="middle" fontSize={10.2} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MTS-LC2&amp;4
          </text>
          <rect x={10} y={36} width={86} height={30} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC2)} strokeWidth={1.3} />
          <text x={53} y={54} textAnchor="middle" fontSize={9} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC2: {state.breakers['LC2-QM2'].closed ? 'QM2' : state.breakers['LC2-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <rect x={10} y={71} width={86} height={30} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC4)} strokeWidth={1.3} />
          <text x={53} y={89} textAnchor="middle" fontSize={9} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC4: {state.breakers['LC4-QM2'].closed ? 'QM2' : state.breakers['LC4-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <rect x={10} y={107} width={86} height={28} rx={3} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.3} />
          <text x={53} y={125} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#92400E" fontFamily="IBM Plex Mono, monospace">
            ATS: {state.atsPosition} ({state.atsMode})
          </text>
        </g>

        {/* Intermediate cable box TĐ-TG LC-03 per BVHC sheet 11 & 15 */}
        <rect x={156} y={358} width={144} height={46} rx={4} fill="#F8FAFC" stroke="#64748B" strokeDasharray="3 2" />
        <text x={228} y={378} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          TĐ-TG LC-03
        </text>
        <text x={228} y={393} textAnchor="middle" fontSize={8} fill="#64748B">
          Tủ trung gian nối cáp (350×500)
        </text>
        <line x1={228} y1={320} x2={228} y2={358} stroke="#94A3B8" strokeWidth={2} strokeDasharray="3 2" />

        {/* Click hint */}
        <text x={46} y={422} fontSize={9.5} fill="#64748B">
          Nhấn vào tủ MTS để mở mặt trước tủ · Nhấn trực tiếp máy cắt (52S1, 52S4, 52T11...) để thao tác
        </text>

        {/* LT2 ROOM (BVHC Sheet 18/18) */}
        <rect x={644} y={90} width={572} height={352} rx={6} fill="#FFFFFF" stroke="#475569" strokeWidth={2.5} />
        <text x={662} y={118} fontSize={13} fontWeight={700} fill="#0F172A">
          Phòng điện LT2 (Mặt bằng BVHC tờ 18/18)
        </text>
        <rect x={662} y={136} width={536} height={24} rx={3} fill="#E2E8F0" stroke="#94A3B8" strokeDasharray="4 2" />
        <path
          d="M 710 148 L 1148 148"
          stroke={originColor(b.BUS_RING_LT2)}
          strokeWidth={5}
          className={b.BUS_RING_LT2 !== 'NONE' ? 'flow-animated' : ''}
        />
        <text x={930} y={132} textAnchor="middle" fontSize={9} fontWeight={600} fill="#475569" fontFamily="IBM Plex Mono, monospace">
          Máng cáp lắp bổ sung (tuyến cáp mạch vòng sang MTS-LC7)
        </text>

        {/* MTS-LC5&6 */}
        <g transform="translate(666, 174)" onClick={() => onOpenPanelView('MTS-LC5&6')} className="cursor-pointer">
          <rect
            width={106}
            height={146}
            rx={4}
            fill={hlIn(['LC5-QM1', 'LC5-QM2', 'LC6-QM1', 'LC6-QM2']) ? '#D1FAE5' : statusFill(b.LOAD_LC5)}
            stroke={hlIn(['LC5-QM1', 'LC5-QM2', 'LC6-QM1', 'LC6-QM2']) ? '#059669' : '#334155'}
            strokeWidth={hlIn(['LC5-QM1', 'LC5-QM2', 'LC6-QM1', 'LC6-QM2']) ? 2.6 : 1.8}
          />
          <text x={53} y={24} textAnchor="middle" fontSize={10.2} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MTS-LC5&amp;6
          </text>
          <text x={53} y={40} textAnchor="middle" fontSize={8} fill="#475569">
            700×1000×2200
          </text>
          <rect x={12} y={54} width={82} height={34} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC5)} strokeWidth={1.4} />
          <text x={53} y={70} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC5: {state.breakers['LC5-QM2'].closed ? 'QM2' : state.breakers['LC5-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <text x={53} y={82} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {flow.loadAmps.LOAD_LC5} A
          </text>
          <rect x={12} y={96} width={82} height={34} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC6)} strokeWidth={1.4} />
          <text x={53} y={112} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC6: {state.breakers['LC6-QM2'].closed ? 'QM2' : state.breakers['LC6-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <text x={53} y={124} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {flow.loadAmps.LOAD_LC6} A
          </text>
        </g>

        {/* NMB-PTB-04 + 52S10 */}
        <g transform="translate(778, 174)">
          <rect
            width={142}
            height={146}
            rx={4}
            fill={statusFill(b.BUS_PTB04)}
            stroke={hlIn(['52T7', '52S10']) ? '#059669' : '#334155'}
            strokeWidth={hlIn(['52T7', '52S10']) ? 2.6 : 1.8}
          />
          <text x={71} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            NMB-PTB-04
          </text>
          <text x={71} y={39} textAnchor="middle" fontSize={8.5} fill="#475569">
            MBA T7 (437) · LC5, LC6
          </text>
          <g onClick={() => onSelectBreaker('52S10')} className="cursor-pointer">
            <rect x={24} y={50} width={94} height={38} rx={3} fill={state.breakers['52S10'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52S10']) ? '#059669' : '#64748B'} strokeWidth={hlIn(['52S10']) ? 2.2 : 1.2} />
            <text x={71} y={67} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52S10
            </text>
            <text x={71} y={80} textAnchor="middle" fontSize={7.8} fill={state.breakers['52S10'].closed ? '#B91C1C' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
              {state.breakers['52S10'].closed ? 'ON' : state.breakers['52S10'].position === 'CONNECTED' ? 'OFF' : 'RACK'}
            </text>
          </g>
          <g onClick={() => onSelectBreaker('52T7')} className="cursor-pointer">
            <rect x={24} y={98} width={94} height={34} rx={3} fill={state.breakers['52T7'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52T7']) ? '#059669' : '#64748B'} strokeWidth={hlIn(['52T7']) ? 2.2 : 1.2} />
            <text x={71} y={114} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52T7 · {state.breakers['52T7'].closed ? 'ON' : 'OFF'}
            </text>
            <text x={71} y={125} textAnchor="middle" fontSize={7.5} fill="#64748B">
              {b.BUS_PTB04 === 'NONE' ? 'Đã cắt điện' : 'Có điện'}
            </text>
          </g>
        </g>

        {/* Bus coupler 52B2 */}
        <g transform="translate(925, 224)" onClick={() => onSelectBreaker('52B2')} className="cursor-pointer">
          <rect width={22} height={46} rx={3} fill={state.breakers['52B2'].closed ? '#DC2626' : '#E2E8F0'} stroke="#334155" strokeWidth={1.2} />
          <text x={11} y={26} textAnchor="middle" fontSize={7} fontWeight={700} fill={state.breakers['52B2'].closed ? '#FFFFFF' : '#334155'} transform="rotate(-90 11 26)" fontFamily="IBM Plex Mono, monospace">
            52B2
          </text>
        </g>

        {/* NMB-PTB-03 */}
        <g transform="translate(952, 174)">
          <rect
            width={134}
            height={146}
            rx={4}
            fill={statusFill(b.BUS_PTB03)}
            stroke={hlIn(['52T13']) ? '#059669' : '#334155'}
            strokeWidth={hlIn(['52T13']) ? 2.6 : 1.8}
          />
          <text x={67} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            NMB-PTB-03
          </text>
          <text x={67} y={39} textAnchor="middle" fontSize={8.5} fill="#475569">
            MBA T13 (443)
          </text>
          <text x={67} y={68} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            LC7 · DP LC8
          </text>
          <text x={67} y={82} textAnchor="middle" fontSize={7.8} fill="#64748B">
            (đã xác nhận)
          </text>
          <g onClick={() => onSelectBreaker('52T13')} className="cursor-pointer">
            <rect x={20} y={98} width={94} height={34} rx={3} fill={state.breakers['52T13'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52T13']) ? '#059669' : '#64748B'} strokeWidth={hlIn(['52T13']) ? 2.2 : 1.2} />
            <text x={67} y={114} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
              52T13 · {state.breakers['52T13'].closed ? 'ON' : 'OFF'}
            </text>
            <text x={67} y={125} textAnchor="middle" fontSize={7.5} fill="#64748B">
              {b.BUS_PTB03 === 'NONE' ? 'Đã cắt điện' : 'Có điện'}
            </text>
          </g>
        </g>

        {/* MTS-LC7 */}
        <g transform="translate(1092, 174)" onClick={() => onOpenPanelView('MTS-LC7')} className="cursor-pointer">
          <rect
            width={106}
            height={146}
            rx={4}
            fill={hlIn(['LC7-QM1', 'LC7-QM2']) ? '#D1FAE5' : statusFill(b.LOAD_LC7)}
            stroke={hlIn(['LC7-QM1', 'LC7-QM2']) ? '#059669' : '#334155'}
            strokeWidth={hlIn(['LC7-QM1', 'LC7-QM2']) ? 2.6 : 1.8}
          />
          <text x={53} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MTS-LC7
          </text>
          <text x={53} y={40} textAnchor="middle" fontSize={8} fill="#475569">
            700×1000×2200
          </text>
          <rect x={12} y={54} width={82} height={38} rx={3} fill="#FFFFFF" stroke={originColor(b.LOAD_LC7)} strokeWidth={1.4} />
          <text x={53} y={71} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            LC7: {state.breakers['LC7-QM2'].closed ? 'QM2' : state.breakers['LC7-QM1'].closed ? 'QM1' : 'OFF'}
          </text>
          <text x={53} y={84} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {flow.loadAmps.LOAD_LC7} A
          </text>
          <rect x={12} y={100} width={82} height={30} rx={3} fill="none" stroke="#94A3B8" strokeDasharray="3 2" />
          <text x={53} y={119} textAnchor="middle" fontSize={8} fill="#64748B">
            DP LC8 (PTB-03)
          </text>
        </g>

        <text x={666} y={422} fontSize={9.5} fill="#64748B">
          Cột trụ C1A · Cửa phòng điện LT2
        </text>

        {/* Inter-room ring cable duct */}
        <path
          d="M 228 442 L 228 480 L 849 480 L 849 320"
          fill="none"
          stroke={state.breakers['52S4'].closed ? originColor(b.BUS_RING_LT2) : '#94A3B8'}
          strokeWidth={5}
          strokeDasharray={state.breakers['52S4'].closed ? undefined : '7 5'}
          className={state.breakers['52S4'].closed && b.BUS_RING_LT2 !== 'NONE' ? 'flow-animated' : ''}
        />
        <rect x={470} y={468} width={270} height={22} rx={4} fill="#FFFFFF" stroke="#CBD5E1" />
        <text x={605} y={482} textAnchor="middle" fontSize={9} fontWeight={600} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          Cáp liên thông CXV 3×1C-300sq×4 ({state.breakers['52S4'].closed ? '52S4 ĐÓNG' : '52S4 MỞ'})
        </text>

        {/* Bottom rooms: TX-UC / GEN #2 and AOC Key Cabinet */}
        <rect x={24} y={512} width={572} height={124} rx={6} fill="#FFFFFF" stroke="#475569" strokeWidth={2} />
        <text x={42} y={538} fontSize={12} fontWeight={700} fill="#0F172A">
          Phòng TX-UC / LT-UC &amp; Máy phát số 2 (GEN #2)
        </text>

        <g transform="translate(46, 554)" onClick={() => onSelectSpecial('GEN2')} className="cursor-pointer">
          <rect width={160} height={64} rx={5} fill={state.gen2Running ? '#FEF3C7' : '#F8FAFC'} stroke={highlightDevice === 'GEN2' || state.gen2Running ? '#D97706' : '#64748B'} strokeWidth={highlightDevice === 'GEN2' ? 2.6 : 1.6} />
          <text x={80} y={28} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MF #2 · {state.gen2Running ? 'RUN' : 'STOP'}
          </text>
          <text x={80} y={46} textAnchor="middle" fontSize={8.5} fill="#64748B">
            Nhấn để khởi động / dừng
          </text>
        </g>

        <g transform="translate(226, 554)" onClick={() => onSelectBreaker('52S3')} className="cursor-pointer">
          <rect width={140} height={64} rx={5} fill={state.breakers['52S3'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52S3']) ? '#D97706' : '#64748B'} strokeWidth={hlIn(['52S3']) ? 2.4 : 1.5} />
          <text x={70} y={26} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            52S3 (MF → LT1)
          </text>
          <text x={70} y={44} textAnchor="middle" fontSize={8.8} fill="#475569" fontFamily="IBM Plex Mono, monospace">
            {state.breakers['52S3'].closed ? 'ON' : state.breakers['52S3'].position === 'CONNECTED' ? 'OFF' : 'RACK'}
            {state.genKeyLocation === '52S3' ? ' · [K]' : ''}
          </text>
        </g>

        <g transform="translate(386, 554)" onClick={() => onSelectBreaker('52S2')} className="cursor-pointer">
          <rect width={140} height={64} rx={5} fill={state.breakers['52S2'].closed ? '#FEE2E2' : '#FFFFFF'} stroke={hlIn(['52S2']) ? '#D97706' : '#64748B'} strokeWidth={hlIn(['52S2']) ? 2.4 : 1.5} />
          <text x={70} y={26} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            52S2 (Lưới)
          </text>
          <text x={70} y={44} textAnchor="middle" fontSize={8.8} fill="#475569" fontFamily="IBM Plex Mono, monospace">
            {state.breakers['52S2'].closed ? 'ON' : state.breakers['52S2'].position === 'CONNECTED' ? 'OFF' : 'RACK'}
            {state.genKeyLocation === '52S2' ? ' · [K]' : ''}
          </text>
        </g>

        {/* AOC Key Cabinet */}
        <rect x={644} y={512} width={572} height={124} rx={6} fill="#FFFFFF" stroke="#475569" strokeWidth={2} />
        <text x={662} y={538} fontSize={12} fontWeight={700} fill="#0F172A">
          Quản lý chìa khóa liên động cơ khí (AOC &amp; Hiện trường)
        </text>
        <g transform="translate(662, 554)" onClick={() => onSelectSpecial('RING_KEYS')} className="cursor-pointer">
          <rect width={262} height={64} rx={5} fill={highlightDevice === 'RING_KEYS' ? '#FEF3C7' : '#F8FAFC'} stroke={highlightDevice === 'RING_KEYS' ? '#D97706' : '#CBD5E1'} strokeWidth={highlightDevice === 'RING_KEYS' ? 2.5 : 1.4} />
          <text x={14} y={25} fontSize={10.5} fontWeight={700} fill="#0F172A">
            02 chìa mạch vòng LC (52S1 ↔ 52S10)
          </text>
          <text x={14} y={46} fontSize={9.5} fontWeight={600} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            Vị trí: {state.ringKeyLocation === 'AOC' ? 'AOC (Lưu giữ)' : state.ringKeyLocation}
          </text>
        </g>
        <g transform="translate(938, 554)" onClick={() => onSelectSpecial('GEN_KEY')} className="cursor-pointer">
          <rect width={260} height={64} rx={5} fill={highlightDevice === 'GEN_KEY' ? '#FEF3C7' : '#F8FAFC'} stroke={highlightDevice === 'GEN_KEY' ? '#D97706' : '#CBD5E1'} strokeWidth={highlightDevice === 'GEN_KEY' ? 2.5 : 1.4} />
          <text x={14} y={25} fontSize={10.5} fontWeight={700} fill="#0F172A">
            01 khóa liên động TX-UC (52S2 ↔ 52S3)
          </text>
          <text x={14} y={46} fontSize={9.5} fontWeight={600} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            Vị trí: {state.genKeyLocation}
          </text>
        </g>
      </svg>
    </div>
  );
}
