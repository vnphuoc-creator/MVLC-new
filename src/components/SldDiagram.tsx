import React from 'react';
import { BREAKER_META, originColor } from '../sim/engine';
import type { BreakerId, PowerFlowResult, PowerOrigin, SimState } from '../sim/types';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  selectedBreaker: BreakerId | null;
  highlightBreaker?: BreakerId | null;
  highlightDevice?: 'RING_KEYS' | 'GEN_KEY' | 'GEN2' | 'ATS_TMNB' | 'ELEVATOR' | null;
  onSelectBreaker: (id: BreakerId) => void;
  onSelectSpecial: (kind: 'GEN2' | 'ATS_TMNB' | 'RING_KEYS' | 'GEN_KEY') => void;
};

function Wire({
  d,
  origin,
  width = 3,
  dashed = false,
  animated = true,
}: {
  d: string;
  origin: PowerOrigin;
  width?: number;
  dashed?: boolean;
  animated?: boolean;
}) {
  const color = originColor(origin);
  const live = origin !== 'NONE';
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '5 4' : undefined}
        opacity={live ? 0.92 : 0.65}
      />
      {live && animated && (
        <path
          d={d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(1.2, width * 0.42)}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="flow-animated"
          opacity={0.7}
        />
      )}
    </g>
  );
}

function BreakerNode({
  id,
  x,
  y,
  state,
  flow,
  selected,
  highlighted,
  horizontal = false,
  labelSide = 'right',
  onClick,
}: {
  id: BreakerId;
  x: number;
  y: number;
  state: SimState;
  flow: PowerFlowResult;
  selected: boolean;
  highlighted: boolean;
  horizontal?: boolean;
  labelSide?: 'left' | 'right' | 'top' | 'bottom';
  onClick: () => void;
}) {
  const br = state.breakers[id];
  const meta = BREAKER_META[id];
  const liveTop = flow.breakerLiveTop[id];
  const liveBot = flow.breakerLiveBottom[id];
  const hasKey =
    (id === '52S1' && state.ringKeyLocation === '52S1') ||
    (id === '52S10' && state.ringKeyLocation === '52S10') ||
    (id === '52S2' && state.genKeyLocation === '52S2') ||
    (id === '52S3' && state.genKeyLocation === '52S3');

  const bodyColor = br.closed ? '#DC2626' : '#FFFFFF';
  const bodyStroke = br.closed ? '#991B1B' : br.position === 'CONNECTED' ? '#0F172A' : '#64748B';
  const statusText = br.closed ? 'ON' : br.position === 'CONNECTED' ? 'OFF' : 'RACK';

  const lx = labelSide === 'left' ? -22 : labelSide === 'right' ? 22 : 0;
  const ly = labelSide === 'top' ? -24 : labelSide === 'bottom' ? 28 : -3;
  const anchor = labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      className="cursor-pointer group"
      role="button"
      tabIndex={0}
      aria-label={`Máy cắt ${meta.label} - ${br.closed ? 'Đóng' : 'Mở'} - ${br.position === 'CONNECTED' ? 'Connected' : 'Disconnected'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Target highlight for guided step */}
      {highlighted && (
        <rect
          x={-21}
          y={-21}
          width={42}
          height={42}
          rx={6}
          fill="rgba(2, 132, 199, 0.12)"
          stroke="#0284C7"
          strokeWidth={2.5}
          className="guide-highlight"
        />
      )}

      {/* Selected outline */}
      {selected && !highlighted && (
        <rect
          x={-19}
          y={-19}
          width={38}
          height={38}
          rx={5}
          fill="rgba(15, 23, 42, 0.06)"
          stroke="#0F172A"
          strokeWidth={1.6}
        />
      )}

      {/* Subtle hover ring */}
      <rect
        x={-17}
        y={-17}
        width={34}
        height={34}
        rx={4}
        fill="transparent"
        className="group-hover:fill-slate-200/50 transition-colors"
      />

      {/* Draw-out chevron indicators */}
      {!horizontal ? (
        <>
          <path
            d={br.position === 'CONNECTED' ? 'M-6,-15 L0,-11 L6,-15' : 'M-6,-18 L0,-14 L6,-18'}
            fill="none"
            stroke={liveTop !== 'NONE' ? originColor(liveTop) : '#64748B'}
            strokeWidth={1.6}
          />
          <path
            d={br.position === 'CONNECTED' ? 'M-6,15 L0,11 L6,15' : 'M-6,18 L0,14 L6,18'}
            fill="none"
            stroke={liveBot !== 'NONE' ? originColor(liveBot) : '#64748B'}
            strokeWidth={1.6}
          />
        </>
      ) : (
        <>
          <path
            d={br.position === 'CONNECTED' ? 'M-15,-6 L-11,0 L-15,6' : 'M-18,-6 L-14,0 L-18,6'}
            fill="none"
            stroke={liveTop !== 'NONE' ? originColor(liveTop) : '#64748B'}
            strokeWidth={1.6}
          />
          <path
            d={br.position === 'CONNECTED' ? 'M15,-6 L11,0 L15,6' : 'M18,-6 L14,0 L18,6'}
            fill="none"
            stroke={liveBot !== 'NONE' ? originColor(liveBot) : '#64748B'}
            strokeWidth={1.6}
          />
        </>
      )}

      {/* Breaker square body */}
      <rect
        x={-10}
        y={-10}
        width={20}
        height={20}
        rx={2.5}
        fill={bodyColor}
        stroke={bodyStroke}
        strokeWidth={1.8}
        strokeDasharray={br.position === 'DISCONNECTED' && !br.closed ? '3 2' : undefined}
      />

      {/* Contact symbol inside square */}
      {br.closed ? (
        horizontal ? (
          <line x1={-7} y1={0} x2={7} y2={0} stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
        ) : (
          <line x1={0} y1={-7} x2={0} y2={7} stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
        )
      ) : (
        <line
          x1={-5}
          y1={5}
          x2={5}
          y2={-5}
          stroke={br.position === 'CONNECTED' ? '#0F172A' : '#64748B'}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}

      {/* Mechanical lock key indicator dot */}
      {hasKey && (
        <g transform="translate(11, -11)">
          <circle r={5.5} fill="#F59E0B" stroke="#78350F" strokeWidth={1.1} />
          <text
            x={0}
            y={2.7}
            textAnchor="middle"
            fontSize={7.2}
            fontWeight={700}
            fill="#451A03"
            fontFamily="IBM Plex Mono, monospace"
          >
            K
          </text>
        </g>
      )}

      {/* Label + status */}
      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        fontSize={10.5}
        fontWeight={600}
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth={3.2}
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke' }}
        fontFamily="IBM Plex Mono, monospace"
      >
        {meta.label}
      </text>
      <text
        x={lx}
        y={ly + 11}
        textAnchor={anchor}
        fontSize={8.5}
        fontWeight={500}
        fill={br.closed ? '#B91C1C' : br.position === 'CONNECTED' ? '#475569' : '#64748B'}
        stroke="#FFFFFF"
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke' }}
        fontFamily="IBM Plex Mono, monospace"
      >
        {statusText}
        {meta.sldTag !== meta.label ? ` · ${meta.sldTag}` : ''}
      </text>
    </g>
  );
}

function TransformerSymbol({ x, y, label, feeder, origin }: { x: number; y: number; label: string; feeder: string; origin: PowerOrigin }) {
  const c = originColor(origin);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text x={0} y={-32} textAnchor="middle" fontSize={10} fontWeight={600} fill="#475569" fontFamily="IBM Plex Mono, monospace">
        Ngăn {feeder}
      </text>
      <line x1={0} y1={-25} x2={0} y2={-16} stroke={c} strokeWidth={2.5} />
      <circle cx={0} cy={-7} r={10} fill="#FFFFFF" stroke={c} strokeWidth={2.2} />
      <circle cx={0} cy={6} r={10} fill="#FFFFFF" stroke={c} strokeWidth={2.2} />
      <text x={18} y={-2} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        {label}
      </text>
      <text x={18} y={9} fontSize={8.5} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
        1500kVA
      </text>
      <line x1={0} y1={16} x2={0} y2={28} stroke={c} strokeWidth={2.5} />
    </g>
  );
}

function LoadBox({ x, y, name, origin, amps, sub }: { x: number; y: number; name: string; origin: PowerOrigin; amps: number; sub?: string }) {
  const live = origin !== 'NONE';
  const c = originColor(origin);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-34}
        y={-18}
        width={68}
        height={38}
        rx={4}
        fill={live ? '#FFFFFF' : '#F1F5F9'}
        stroke={c}
        strokeWidth={live ? 2 : 1.3}
      />
      <rect x={-34} y={-18} width={68} height={5} rx={1} fill={c} />
      <text x={0} y={-1} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        {name}
      </text>
      <text x={0} y={12} textAnchor="middle" fontSize={9.2} fontWeight={500} fill={live ? '#334155' : '#94A3B8'} fontFamily="IBM Plex Mono, monospace">
        {live ? `${amps} A` : 'MẤT ĐIỆN'}
      </text>
      {sub && (
        <text x={0} y={30} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          {sub}
        </text>
      )}
    </g>
  );
}

export function SldDiagram({
  state,
  flow,
  selectedBreaker,
  highlightBreaker,
  highlightDevice,
  onSelectBreaker,
  onSelectSpecial,
}: Props) {
  const b = flow.busOrigin;

  const isHl = (id: BreakerId) => highlightBreaker === id;

  return (
    <div className="w-full h-full overflow-auto lg:overflow-hidden drafting-grid thin-scroll flex items-center justify-center p-0.5">
      <svg
        viewBox="10 10 1300 666"
        preserveAspectRatio="xMidYMid meet"
        className="min-w-[880px] lg:min-w-0 w-full h-auto lg:h-full max-w-full max-h-full select-none block"
        aria-label="Sơ đồ nguyên lý hệ thống điện mạch vòng LC tại LT1, TX-UC và LT2"
      >
        {/* Room Enclosures */}
        {/* LT1 Room */}
        <rect x={18} y={18} width={616} height={470} rx={8} fill="#FFFFFF" fillOpacity={0.78} stroke="#CBD5E1" strokeWidth={1.4} />
        <text x={34} y={40} fontSize={12.5} fontWeight={700} fill="#0F172A">
          Phòng điện LT1
        </text>
        <text x={150} y={40} fontSize={10} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          NMB-PTB-01 · NMB-PTB-02 · MTS-LC1&amp;3 · MTS-LC2&amp;4
        </text>

        {/* LT2 Room */}
        <rect x={686} y={18} width={616} height={470} rx={8} fill="#FFFFFF" fillOpacity={0.78} stroke="#CBD5E1" strokeWidth={1.4} />
        <text x={702} y={40} fontSize={12.5} fontWeight={700} fill="#0F172A">
          Phòng điện LT2
        </text>
        <text x={818} y={40} fontSize={10} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          NMB-PTB-04 · NMB-PTB-03 · MTS-LC5&amp;6 · MTS-LC7
        </text>

        {/* TX-UC & GEN #2 Room */}
        <rect x={220} y={516} width={520} height={152} rx={8} fill="#FFFFFF" fillOpacity={0.85} stroke="#CBD5E1" strokeWidth={1.4} />
        <text x={236} y={538} fontSize={12} fontWeight={700} fill="#0F172A">
          Phòng TX-UC / LT-UC &amp; Máy phát số 2
        </text>
        <text x={498} y={538} fontSize={9.2} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          (Theo AHTHD25C Ch.3)
        </text>

        {/* Inter-room Legend / Note box */}
        <rect x={768} y={516} width={534} height={152} rx={8} fill="#FFFFFF" fillOpacity={0.85} stroke="#CBD5E1" strokeWidth={1.4} />
        <text x={786} y={540} fontSize={11.5} fontWeight={700} fill="#0F172A">
          Trạng thái khóa liên động cơ khí
        </text>
        {/* Ring Keys Visual */}
        <g
          transform="translate(786, 556)"
          onClick={() => onSelectSpecial('RING_KEYS')}
          className="cursor-pointer"
        >
          <rect
            x={0}
            y={0}
            width={244}
            height={92}
            rx={6}
            fill={highlightDevice === 'RING_KEYS' ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'RING_KEYS' ? '#D97706' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'RING_KEYS' ? 2 : 1.1}
            className={highlightDevice === 'RING_KEYS' ? 'guide-highlight' : ''}
          />
          <text x={12} y={20} fontSize={10.5} fontWeight={600} fill="#0F172A">
            02 Chìa khóa mạch vòng LC
          </text>
          <text x={12} y={37} fontSize={9.5} fill="#475569">
            Vị trí hiện tại:
          </text>
          <text x={12} y={55} fontSize={11.5} fontWeight={700} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            {state.ringKeyLocation === 'AOC'
              ? 'Lưu tại AOC'
              : state.ringKeyLocation === '52S1'
              ? 'Cắm tại 52S1 (LT1)'
              : 'Cắm tại 52S10 (LT2)'}
          </text>
          <text x={12} y={76} fontSize={8.8} fill="#64748B">
            Nhấn để thao tác cắm / thu hồi chìa
          </text>
        </g>

        {/* TX-UC Gen Key Visual */}
        <g
          transform="translate(1044, 556)"
          onClick={() => onSelectSpecial('GEN_KEY')}
          className="cursor-pointer"
        >
          <rect
            x={0}
            y={0}
            width={240}
            height={92}
            rx={6}
            fill={highlightDevice === 'GEN_KEY' ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'GEN_KEY' ? '#D97706' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'GEN_KEY' ? 2 : 1.1}
            className={highlightDevice === 'GEN_KEY' ? 'guide-highlight' : ''}
          />
          <text x={12} y={20} fontSize={10.5} fontWeight={600} fill="#0F172A">
            01 Khóa liên động TX-UC
          </text>
          <text x={12} y={37} fontSize={9.5} fill="#475569">
            Dùng chung 52S2 ↔ 52S3:
          </text>
          <text x={12} y={55} fontSize={11.5} fontWeight={700} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            Đang ở {state.genKeyLocation}
          </text>
          <text x={12} y={76} fontSize={8.8} fill="#64748B">
            Nhấn để chuyển khóa liên động
          </text>
        </g>

        {/* ========== LT1 TRANSFORMERS & MAIN BUSES ========== */}
        <TransformerSymbol x={180} y={88} label="11T" feeder="441" origin="LT1" />
        <TransformerSymbol x={462} y={88} label="5T" feeder="435" origin="LT1" />

        {/* Vertical drops from 52T11 and 52T5 to BUS_PTB01 and BUS_PTB02 */}
        <Wire d="M 180 116 L 180 156" origin="LT1" width={2.8} />
        <Wire d="M 462 116 L 462 156" origin="LT1" width={2.8} />

        {/* BUS_PTB01 (NMB-PTB-01) */}
        <Wire d="M 72 178 L 288 178" origin={b.BUS_PTB01} width={6} />
        <rect
          x={68}
          y={184}
          width={98}
          height={16}
          rx={3}
          fill={b.BUS_PTB01 === 'NONE' ? '#E2E8F0' : '#E0F2FE'}
        />
        <text x={117} y={195} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={b.BUS_PTB01 === 'NONE' ? '#475569' : '#0369A1'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB01 === 'NONE' ? 'PTB-01: CẮT' : 'NMB-PTB-01'}
        </text>

        {/* BUS_PTB02 (NMB-PTB-02) */}
        <Wire d="M 356 178 L 574 178" origin={b.BUS_PTB02} width={6} />
        <rect
          x={476}
          y={184}
          width={98}
          height={16}
          rx={3}
          fill={b.BUS_PTB02 === 'NONE' ? '#E2E8F0' : '#E0F2FE'}
        />
        <text x={525} y={195} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={b.BUS_PTB02 === 'NONE' ? '#475569' : '#0369A1'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB02 === 'NONE' ? 'PTB-02: CẮT' : 'NMB-PTB-02'}
        </text>

        {/* Bus coupler 52B1 */}
        <Wire d="M 288 178 L 306 178" origin={b.BUS_PTB01} width={3} />
        <Wire d="M 338 178 L 356 178" origin={b.BUS_PTB02} width={3} />

        {/* BUS_RING_LT1 (NMB-PTB-01-1 + cables to MTS-LC2&4 + ATS-TMNB) */}
        <Wire d="M 105 268 L 598 268" origin={b.BUS_RING_LT1} width={5.5} />
        <text
          x={320}
          y={261}
          textAnchor="middle"
          fontSize={8.6}
          fontWeight={600}
          fill={b.BUS_RING_LT1 === 'NONE' ? '#64748B' : originColor(b.BUS_RING_LT1)}
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Thanh cái mạch vòng LT1 · 16c×CXV-150mm² → MTS-LC2&amp;4
        </text>

        {/* Drop from BUS_PTB01 to 52S1 to BUS_RING_LT1 */}
        <Wire d="M 250 178 L 250 206" origin={b.BUS_PTB01} width={2.8} />
        <Wire d="M 250 240 L 250 268" origin={b.BUS_RING_LT1} width={2.8} />

        {/* MTS-LC1&3 cabinet box */}
        <rect x={36} y={292} width={212} height={178} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={48} y={308} fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC1&amp;3
        </text>

        {/* LC1 drops (QM1 from PTB-01, QM2 from RING_LT1) */}
        <Wire d="M 78 178 L 78 328" origin={b.BUS_PTB01} width={2.4} />
        <Wire d="M 114 268 L 114 328" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 78 362 L 78 386 L 96 386 L 96 408" origin={state.breakers['LC1-QM1'].closed ? b.LOAD_LC1 : 'NONE'} width={2.4} />
        <Wire d="M 114 362 L 114 386 L 96 386" origin={state.breakers['LC1-QM2'].closed ? b.LOAD_LC1 : 'NONE'} width={2.4} />
        <LoadBox x={96} y={426} name="LC1" origin={b.LOAD_LC1} amps={flow.loadAmps.LOAD_LC1} />

        {/* LC3 drops (QM1 from PTB-01, QM2 from RING_LT1) */}
        <Wire d="M 164 178 L 164 328" origin={b.BUS_PTB01} width={2.4} />
        <Wire d="M 200 268 L 200 328" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 164 362 L 164 386 L 182 386 L 182 408" origin={state.breakers['LC3-QM1'].closed ? b.LOAD_LC3 : 'NONE'} width={2.4} />
        <Wire d="M 200 362 L 200 386 L 182 386" origin={state.breakers['LC3-QM2'].closed ? b.LOAD_LC3 : 'NONE'} width={2.4} />
        <LoadBox x={182} y={426} name="LC3" origin={b.LOAD_LC3} amps={flow.loadAmps.LOAD_LC3} />

        {/* MTS-LC2&4 + ATS-TMNB cabinet box */}
        <rect x={316} y={292} width={302} height={178} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={328} y={308} fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC2&amp;4 &amp; ATS-TMNB
        </text>

        {/* LC2 drops (QM1 from PTB-02, QM2 from RING_LT1) */}
        <Wire d="M 358 178 L 358 328" origin={b.BUS_PTB02} width={2.4} />
        <Wire d="M 394 268 L 394 328" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 358 362 L 358 386 L 376 386 L 376 408" origin={state.breakers['LC2-QM1'].closed ? b.LOAD_LC2 : 'NONE'} width={2.4} />
        <Wire d="M 394 362 L 394 386 L 376 386" origin={state.breakers['LC2-QM2'].closed ? b.LOAD_LC2 : 'NONE'} width={2.4} />
        <LoadBox x={376} y={426} name="LC2" origin={b.LOAD_LC2} amps={flow.loadAmps.LOAD_LC2} />

        {/* LC4 drops (QM1 from PTB-02, QM2 from RING_LT1) */}
        <Wire d="M 444 178 L 444 328" origin={b.BUS_PTB02} width={2.4} />
        <Wire d="M 480 268 L 480 328" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 444 362 L 444 386 L 462 386 L 462 408" origin={state.breakers['LC4-QM1'].closed ? b.LOAD_LC4 : 'NONE'} width={2.4} />
        <Wire d="M 480 362 L 480 386 L 462 386" origin={state.breakers['LC4-QM2'].closed ? b.LOAD_LC4 : 'NONE'} width={2.4} />
        <LoadBox x={462} y={426} name="LC4" origin={b.LOAD_LC4} amps={flow.loadAmps.LOAD_LC4} />

        {/* ATS-TMNB (inside bottom of MTS-LC2&4) */}
        <Wire d="M 548 178 L 548 332" origin={b.BUS_PTB02} width={2} />
        <Wire d="M 584 268 L 584 332" origin={b.BUS_RING_LT1} width={2} dashed={false} />
        <g
          transform="translate(566, 358)"
          onClick={() => onSelectSpecial('ATS_TMNB')}
          className="cursor-pointer"
        >
          <rect
            x={-40}
            y={-26}
            width={80}
            height={52}
            rx={5}
            fill={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? '#FEF3C7' : '#FFFFFF'}
            stroke={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? '#D97706' : originColor(b.LOAD_TMNB)}
            strokeWidth={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? 2.5 : 1.8}
            className={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? 'guide-highlight' : ''}
          />
          <text x={0} y={-9} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            ATS-TMNB
          </text>
          <text x={0} y={4} textAnchor="middle" fontSize={8.2} fontWeight={600} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            {state.atsMode} · {state.atsPosition}
          </text>
          <text x={0} y={17} textAnchor="middle" fontSize={7.8} fill={state.elevatorPoweredOff ? '#DC2626' : '#475569'} fontFamily="IBM Plex Mono, monospace">
            {state.elevatorPoweredOff ? 'TM: OFF' : 'TM: ON'}
          </text>
        </g>
        <Wire d="M 566 384 L 566 408" origin={b.LOAD_TMNB} width={2.2} />
        <LoadBox
          x={566}
          y={426}
          name="TMNB"
          origin={state.elevatorPoweredOff ? 'NONE' : b.LOAD_TMNB}
          amps={flow.loadAmps.LOAD_TMNB}
          sub="4c×35mm²"
        />

        {/* ========== INTER-ROOM TIE (52S4 + CXV 300sqx4) ========== */}
        <Wire d="M 598 268 L 620 268 L 620 228 L 642 228" origin={b.BUS_RING_LT1} width={4} />
        <Wire d="M 678 228 L 704 228 L 704 268 L 732 268" origin={b.BUS_RING_LT2} width={4} />
        <text x={660} y={193} textAnchor="middle" fontSize={8.2} fontWeight={600} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          Cáp liên thông
        </text>
        <text x={660} y={203} textAnchor="middle" fontSize={7.6} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          3×1C-300sq×4
        </text>

        {/* ========== LT2 TRANSFORMERS & MAIN BUSES (ORDER: PTB-04 → PTB-03) ========== */}
        <TransformerSymbol x={846} y={88} label="T7" feeder="437" origin="LT2" />
        <TransformerSymbol x={1126} y={88} label="T13" feeder="443" origin="LT2" />

        <Wire d="M 846 116 L 846 156" origin="LT2" width={2.8} />
        <Wire d="M 1126 116 L 1126 156" origin="LT2" width={2.8} />

        {/* BUS_PTB04 (NMB-PTB-04) — Left side of LT2, right next to LT1 */}
        <Wire d="M 730 178 L 956 178" origin={b.BUS_PTB04} width={6} />
        <rect
          x={730}
          y={184}
          width={98}
          height={16}
          rx={3}
          fill={b.BUS_PTB04 === 'NONE' ? '#E2E8F0' : '#D1FAE5'}
        />
        <text x={779} y={195} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={b.BUS_PTB04 === 'NONE' ? '#475569' : '#047857'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB04 === 'NONE' ? 'PTB-04: CẮT' : 'NMB-PTB-04'}
        </text>

        {/* BUS_PTB03 (NMB-PTB-03) — Right side of LT2 */}
        <Wire d="M 1020 178 L 1254 178" origin={b.BUS_PTB03} width={6} />
        <rect
          x={1156}
          y={184}
          width={98}
          height={16}
          rx={3}
          fill={b.BUS_PTB03 === 'NONE' ? '#E2E8F0' : '#D1FAE5'}
        />
        <text x={1205} y={195} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={b.BUS_PTB03 === 'NONE' ? '#475569' : '#047857'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB03 === 'NONE' ? 'PTB-03: CẮT' : 'NMB-PTB-03'}
        </text>

        {/* Bus coupler 52B2 between PTB-04 and PTB-03 */}
        <Wire d="M 956 178 L 972 178" origin={b.BUS_PTB04} width={3} />
        <Wire d="M 1004 178 L 1020 178" origin={b.BUS_PTB03} width={3} />

        {/* BUS_RING_LT2 */}
        <Wire d="M 732 268 L 1204 268" origin={b.BUS_RING_LT2} width={5.5} />
        <text
          x={966}
          y={261}
          textAnchor="start"
          fontSize={8.5}
          fontWeight={600}
          fill={b.BUS_RING_LT2 === 'NONE' ? '#64748B' : originColor(b.BUS_RING_LT2)}
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Mạch vòng LT2 · 16c×CXV-150mm² → MTS-LC7
        </text>

        {/* 52S10 drops straight from right end of BUS_PTB04 down to BUS_RING_LT2 (clear of room border & LC5/LC6) */}
        <Wire d="M 948 178 L 948 206" origin={b.BUS_PTB04} width={2.8} />
        <Wire d="M 948 240 L 948 268" origin={b.BUS_RING_LT2} width={2.8} />

        {/* MTS-LC5&6 cabinet box (directly under PTB-04 / T7 / 437!) */}
        <rect x={718} y={292} width={250} height={178} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={730} y={308} fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC5&amp;6
        </text>

        {/* LC5 (straight down from PTB-04 / T7) */}
        <Wire d="M 776 178 L 776 328" origin={b.BUS_PTB04} width={2.4} />
        <Wire d="M 812 268 L 812 328" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 776 362 L 776 386 L 794 386 L 794 408" origin={state.breakers['LC5-QM1'].closed ? b.LOAD_LC5 : 'NONE'} width={2.4} />
        <Wire d="M 812 362 L 812 386 L 794 386" origin={state.breakers['LC5-QM2'].closed ? b.LOAD_LC5 : 'NONE'} width={2.4} />
        <LoadBox x={794} y={426} name="LC5" origin={b.LOAD_LC5} amps={flow.loadAmps.LOAD_LC5} sub="Từ PTB-04" />

        {/* LC6 (straight down from PTB-04 / T7) */}
        <Wire d="M 880 178 L 880 328" origin={b.BUS_PTB04} width={2.4} />
        <Wire d="M 916 268 L 916 328" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 880 362 L 880 386 L 898 386 L 898 408" origin={state.breakers['LC6-QM1'].closed ? b.LOAD_LC6 : 'NONE'} width={2.4} />
        <Wire d="M 916 362 L 916 386 L 898 386" origin={state.breakers['LC6-QM2'].closed ? b.LOAD_LC6 : 'NONE'} width={2.4} />
        <LoadBox x={898} y={426} name="LC6" origin={b.LOAD_LC6} amps={flow.loadAmps.LOAD_LC6} sub="Từ PTB-04" />

        {/* MTS-LC7 cabinet box (directly under PTB-03 / T13 / 443!) */}
        <rect x={1054} y={292} width={228} height={178} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={1066} y={308} fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC7
        </text>

        {/* LC7 (straight down from PTB-03 / T13) */}
        <Wire d="M 1106 178 L 1106 328" origin={b.BUS_PTB03} width={2.4} />
        <Wire d="M 1142 268 L 1142 328" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 1106 362 L 1106 386 L 1124 386 L 1124 408" origin={state.breakers['LC7-QM1'].closed ? b.LOAD_LC7 : 'NONE'} width={2.4} />
        <Wire d="M 1142 362 L 1142 386 L 1124 386" origin={state.breakers['LC7-QM2'].closed ? b.LOAD_LC7 : 'NONE'} width={2.4} />
        <LoadBox x={1124} y={426} name="LC7" origin={b.LOAD_LC7} amps={flow.loadAmps.LOAD_LC7} sub="Từ PTB-03" />

        {/* Spare LC8 bay (straight under PTB-03 / T13) */}
        <g transform="translate(1222, 396)" opacity={0.62}>
          <rect x={-36} y={-50} width={72} height={100} rx={4} fill="none" stroke="#94A3B8" strokeDasharray="4 3" />
          <text x={0} y={-10} textAnchor="middle" fontSize={9} fontWeight={600} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            LC8
          </text>
          <text x={0} y={4} textAnchor="middle" fontSize={8} fill="#64748B">
            Dự phòng
          </text>
          <text x={0} y={17} textAnchor="middle" fontSize={7.2} fill="#94A3B8">
            PTB-03 (443)
          </text>
        </g>

        {/* ========== TX-UC / MF #2 (D2) PER SCADA AHT ========== */}
        {/* Connection from 52S3 straight into LT1 ring bus between 52S1 & 52S4 */}
        <Wire
          d="M 556 588 L 556 558 L 284 558 L 284 268"
          origin={state.breakers['52S3'].closed ? b.BUS_RING_LT1 : 'NONE'}
          width={3.2}
          dashed={!state.breakers['52S3'].closed}
        />
        <text
          x={420}
          y={504}
          textAnchor="middle"
          fontSize={8.4}
          fontWeight={600}
          fill={state.breakers['52S3'].closed && state.gen2Running ? '#B45309' : '#64748B'}
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Cáp mạch vòng: D2 (604) → 52S3 → cầu giữa 52S1 &amp; 52S4
        </text>

        {/* GEN #2 (D2) block */}
        <g
          transform="translate(300, 608)"
          onClick={() => onSelectSpecial('GEN2')}
          className="cursor-pointer"
        >
          <rect
            x={-58}
            y={-32}
            width={116}
            height={64}
            rx={8}
            fill={state.gen2Running ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'GEN2' ? '#D97706' : state.gen2Running ? '#D97706' : '#94A3B8'}
            strokeWidth={highlightDevice === 'GEN2' ? 2.6 : 2}
            className={highlightDevice === 'GEN2' ? 'guide-highlight' : ''}
          />
          <circle cx={-30} cy={0} r={16} fill="#FFFFFF" stroke={state.gen2Running ? '#D97706' : '#64748B'} strokeWidth={2} />
          <text x={-30} y={5} textAnchor="middle" fontSize={12} fontWeight={700} fill={state.gen2Running ? '#B45309' : '#475569'} fontFamily="IBM Plex Mono, monospace">
            D2
          </text>
          <text x={18} y={-8} textAnchor="middle" fontSize={10.2} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MF #2
          </text>
          <text x={18} y={6} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={state.gen2Running ? '#B45309' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
            {state.gen2Running ? 'RUNNING' : 'STOPPED'}
          </text>
          <text x={18} y={20} textAnchor="middle" fontSize={7.8} fill="#64748B">
            Nhấn điều khiển
          </text>
        </g>

        {/* Common D2 / MC 604 bus joining 52S2 (T4/434) and 52S3 (ring) */}
        <Wire d="M 358 608 L 420 608" origin={state.gen2Running ? 'GEN2' : b.BUS_TXUC_GRID} width={3} />
        <rect x={420} y={596} width={44} height={24} rx={3} fill={state.gen2Running ? '#FEF3C7' : '#FFFFFF'} stroke="#475569" strokeWidth={1.4} />
        <text x={442} y={612} textAnchor="middle" fontSize={9} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
          604
        </text>
        {/* Node split from MC 604 to 52S3 (left) and 52S2 (right) */}
        <Wire d="M 464 608 L 538 608" origin={state.gen2Running ? 'GEN2' : 'NONE'} width={3} />
        <Wire d="M 498 608 L 498 646 L 656 646 L 656 626" origin={state.breakers['52S2'].closed ? b.BUS_TXUC_GRID : 'NONE'} width={2.6} />
        <circle cx={498} cy={608} r={3.5} fill={state.gen2Running ? '#D97706' : '#64748B'} />
        <text x={498} y={660} textAnchor="middle" fontSize={7.9} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          Khóa liên động 52S2↔52S3: {state.genKeyLocation}
        </text>
        <Wire d="M 656 588 L 656 558" origin="LT1" width={2.4} />
        <text x={656} y={553} textAnchor="middle" fontSize={7.8} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          C42 · T4 (434)
        </text>

        {/* ========== INTERACTIVE BREAKERS ON TOP ========== */}
        {/* LT1 Main & Coupler & Ring */}
        <BreakerNode id="52T11" x={180} y={142} state={state} flow={flow} selected={selectedBreaker === '52T11'} highlighted={isHl('52T11')} onClick={() => onSelectBreaker('52T11')} />
        <BreakerNode id="52T5" x={462} y={142} state={state} flow={flow} selected={selectedBreaker === '52T5'} highlighted={isHl('52T5')} onClick={() => onSelectBreaker('52T5')} />
        <BreakerNode id="52B1" x={322} y={178} state={state} flow={flow} selected={selectedBreaker === '52B1'} highlighted={isHl('52B1')} horizontal labelSide="top" onClick={() => onSelectBreaker('52B1')} />
        <BreakerNode id="52S1" x={250} y={224} state={state} flow={flow} selected={selectedBreaker === '52S1'} highlighted={isHl('52S1')} labelSide="right" onClick={() => onSelectBreaker('52S1')} />
        <BreakerNode id="52S4" x={660} y={228} state={state} flow={flow} selected={selectedBreaker === '52S4'} highlighted={isHl('52S4')} horizontal labelSide="bottom" onClick={() => onSelectBreaker('52S4')} />

        {/* LT1 MTS */}
        <BreakerNode id="LC1-QM1" x={78} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC1-QM1'} highlighted={isHl('LC1-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC1-QM1')} />
        <BreakerNode id="LC1-QM2" x={114} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC1-QM2'} highlighted={isHl('LC1-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC1-QM2')} />
        <BreakerNode id="LC3-QM1" x={164} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC3-QM1'} highlighted={isHl('LC3-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC3-QM1')} />
        <BreakerNode id="LC3-QM2" x={200} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC3-QM2'} highlighted={isHl('LC3-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC3-QM2')} />
        <BreakerNode id="LC2-QM1" x={358} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC2-QM1'} highlighted={isHl('LC2-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC2-QM1')} />
        <BreakerNode id="LC2-QM2" x={394} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC2-QM2'} highlighted={isHl('LC2-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC2-QM2')} />
        <BreakerNode id="LC4-QM1" x={444} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC4-QM1'} highlighted={isHl('LC4-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC4-QM1')} />
        <BreakerNode id="LC4-QM2" x={480} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC4-QM2'} highlighted={isHl('LC4-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC4-QM2')} />

        {/* LT2 Main & Coupler & Ring (PTB-04 → PTB-03) */}
        <BreakerNode id="52T7" x={846} y={142} state={state} flow={flow} selected={selectedBreaker === '52T7'} highlighted={isHl('52T7')} onClick={() => onSelectBreaker('52T7')} />
        <BreakerNode id="52T13" x={1126} y={142} state={state} flow={flow} selected={selectedBreaker === '52T13'} highlighted={isHl('52T13')} onClick={() => onSelectBreaker('52T13')} />
        <BreakerNode id="52B2" x={988} y={178} state={state} flow={flow} selected={selectedBreaker === '52B2'} highlighted={isHl('52B2')} horizontal labelSide="top" onClick={() => onSelectBreaker('52B2')} />
        <BreakerNode id="52S10" x={948} y={224} state={state} flow={flow} selected={selectedBreaker === '52S10'} highlighted={isHl('52S10')} labelSide="right" onClick={() => onSelectBreaker('52S10')} />

        {/* LT2 MTS */}
        <BreakerNode id="LC5-QM1" x={776} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC5-QM1'} highlighted={isHl('LC5-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC5-QM1')} />
        <BreakerNode id="LC5-QM2" x={812} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC5-QM2'} highlighted={isHl('LC5-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC5-QM2')} />
        <BreakerNode id="LC6-QM1" x={880} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC6-QM1'} highlighted={isHl('LC6-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC6-QM1')} />
        <BreakerNode id="LC6-QM2" x={916} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC6-QM2'} highlighted={isHl('LC6-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC6-QM2')} />
        <BreakerNode id="LC7-QM1" x={1106} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC7-QM1'} highlighted={isHl('LC7-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC7-QM1')} />
        <BreakerNode id="LC7-QM2" x={1142} y={345} state={state} flow={flow} selected={selectedBreaker === 'LC7-QM2'} highlighted={isHl('LC7-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC7-QM2')} />

        {/* TX-UC Breakers */}
        <BreakerNode id="52S3" x={556} y={608} state={state} flow={flow} selected={selectedBreaker === '52S3'} highlighted={isHl('52S3')} horizontal labelSide="bottom" onClick={() => onSelectBreaker('52S3')} />
        <BreakerNode id="52S2" x={656} y={608} state={state} flow={flow} selected={selectedBreaker === '52S2'} highlighted={isHl('52S2')} labelSide="right" onClick={() => onSelectBreaker('52S2')} />
      </svg>
    </div>
  );
}
