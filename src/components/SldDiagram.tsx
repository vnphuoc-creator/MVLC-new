import React from 'react';
import { BREAKER_META, originColor } from '../sim/engine';
import type {
  BreakerId,
  MainBreakerId,
  MvBayId,
  PowerFlowResult,
  PowerOrigin,
  PtbId,
  SimState,
  SpecialDeviceKind,
  SpecialModalKind,
} from '../sim/types';

type Props = {
  state: SimState;
  flow: PowerFlowResult;
  selectedBreaker: BreakerId | null;
  highlightBreaker?: BreakerId | null;
  highlightDevice?: SpecialDeviceKind | null;
  onSelectBreaker: (id: BreakerId) => void;
  onSelectSpecial: (kind: Exclude<SpecialModalKind, null>) => void;
  compact?: boolean;
};

function HighlightBeacon({
  x,
  y,
  width,
  height,
  rx = 7,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
}) {
  return (
    <g pointerEvents="none">
      <rect
        x={x - 3}
        y={y - 3}
        width={width + 6}
        height={height + 6}
        rx={rx + 2}
        fill="none"
        stroke="#F97316"
        strokeWidth={2.5}
        className="guide-ping"
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill="#F59E0B"
        fillOpacity={0.2}
        stroke="#EA580C"
        strokeWidth={3}
        className="guide-highlight"
      />
      <circle
        cx={x + width - 2}
        cy={y + 2}
        r={5}
        fill="#EA580C"
        stroke="#FFFFFF"
        strokeWidth={1.6}
        className="guide-dot"
      />
    </g>
  );
}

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
        opacity={live ? 0.94 : 0.65}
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
    (id === '52S1' && (state.ringKeyLocation === '52S1' || state.ptb1KeyLoc === '52S1')) ||
    (id === '52S10' && (state.ringKeyLocation === '52S10' || state.ptb4KeyLoc === '52S10')) ||
    (id === '52T11' && state.ptb1KeyLoc === '52T11') ||
    (id === '52T5' && state.ptb2KeyLoc === '52T5') ||
    (id === '52B1' && state.ptb2KeyLoc === '52B1') ||
    (id === '52T7' && state.ptb4KeyLoc === '52T7') ||
    (id === '52T13' && state.ptb3KeyLoc === '52T13') ||
    (id === '52B2' && state.ptb3KeyLoc === '52B2') ||
    (id === '52S2' && state.genKeyLocation === '52S2') ||
    (id === '52S3' && state.genKeyLocation === '52S3');

  const isMain = id === '52T11' || id === '52T5' || id === '52T7' || id === '52T13';
  const hasDoNotCloseTag = isMain && state.breakerDoNotCloseTags[id as MainBreakerId];

  const bodyColor = br.closed ? '#DC2626' : '#FFFFFF';
  const bodyStroke = br.closed ? '#991B1B' : br.position === 'CONNECTED' ? '#0F172A' : '#64748B';
  const statusText = br.closed ? 'ON' : br.position === 'CONNECTED' ? 'OFF' : 'RACK';

  const lx = labelSide === 'left' ? -22 : labelSide === 'right' ? 22 : 0;
  const ly = labelSide === 'top' ? -25 : labelSide === 'bottom' ? 28 : -3;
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
      {highlighted && <HighlightBeacon x={-23} y={-23} width={46} height={46} rx={7} />}

      {selected && !highlighted && (
        <rect
          x={-20}
          y={-20}
          width={40}
          height={40}
          rx={5}
          fill="rgba(15, 23, 42, 0.06)"
          stroke="#0F172A"
          strokeWidth={1.7}
        />
      )}

      <rect
        x={-18}
        y={-18}
        width={36}
        height={36}
        rx={4}
        fill="transparent"
        className="group-hover:fill-slate-200/50 transition-colors"
      />

      {!horizontal ? (
        <>
          <path
            d={br.position === 'CONNECTED' ? 'M-6,-15 L0,-11 L6,-15' : 'M-6,-18 L0,-14 L6,-18'}
            fill="none"
            stroke={liveTop !== 'NONE' ? originColor(liveTop) : '#64748B'}
            strokeWidth={1.7}
          />
          <path
            d={br.position === 'CONNECTED' ? 'M-6,15 L0,11 L6,15' : 'M-6,18 L0,14 L6,18'}
            fill="none"
            stroke={liveBot !== 'NONE' ? originColor(liveBot) : '#64748B'}
            strokeWidth={1.7}
          />
        </>
      ) : (
        <>
          <path
            d={br.position === 'CONNECTED' ? 'M-15,-6 L-11,0 L-15,6' : 'M-18,-6 L-14,0 L-18,6'}
            fill="none"
            stroke={liveTop !== 'NONE' ? originColor(liveTop) : '#64748B'}
            strokeWidth={1.7}
          />
          <path
            d={br.position === 'CONNECTED' ? 'M15,-6 L11,0 L15,6' : 'M18,-6 L14,0 L18,6'}
            fill="none"
            stroke={liveBot !== 'NONE' ? originColor(liveBot) : '#64748B'}
            strokeWidth={1.7}
          />
        </>
      )}

      <rect
        x={-10.5}
        y={-10.5}
        width={21}
        height={21}
        rx={2.5}
        fill={bodyColor}
        stroke={bodyStroke}
        strokeWidth={1.9}
        strokeDasharray={br.position === 'DISCONNECTED' && !br.closed ? '3 2' : undefined}
      />

      {br.closed ? (
        horizontal ? (
          <line x1={-7} y1={0} x2={7} y2={0} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
        ) : (
          <line x1={0} y1={-7} x2={0} y2={7} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
        )
      ) : (
        <line
          x1={-5.5}
          y1={5.5}
          x2={5.5}
          y2={-5.5}
          stroke={br.position === 'CONNECTED' ? '#0F172A' : '#64748B'}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      )}

      {hasKey && (
        <g transform="translate(11.5, -11.5)">
          <circle r={5.8} fill="#F59E0B" stroke="#78350F" strokeWidth={1.1} />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fontSize={7.8}
            fontWeight={700}
            fill="#451A03"
            fontFamily="IBM Plex Mono, monospace"
          >
            K
          </text>
        </g>
      )}

      {hasDoNotCloseTag && (
        <g transform="translate(-44, -11)">
          <rect x={-29} y={-8} width={58} height={16} rx={2.5} fill="#DC2626" stroke="#7F1D1D" strokeWidth={0.9} />
          <text
            x={0}
            y={3.2}
            textAnchor="middle"
            fontSize={7.3}
            fontWeight={700}
            fill="#FFFFFF"
            fontFamily="IBM Plex Mono, monospace"
          >
            CẤM ĐÓNG
          </text>
        </g>
      )}

      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        fontSize={11.8}
        fontWeight={700}
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth={3.6}
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke' }}
        fontFamily="IBM Plex Mono, monospace"
      >
        {meta.label}
      </text>
      <text
        x={lx}
        y={ly + 12}
        textAnchor={anchor}
        fontSize={9.6}
        fontWeight={600}
        fill={br.closed ? '#B91C1C' : br.position === 'CONNECTED' ? '#475569' : '#64748B'}
        stroke="#FFFFFF"
        strokeWidth={3.4}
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

function MvBayNode({
  bayId,
  x,
  y,
  state,
  origin,
  highlighted,
  onClick,
}: {
  bayId: MvBayId;
  x: number;
  y: number;
  state: SimState;
  origin: PowerOrigin;
  highlighted: boolean;
  onClick: () => void;
}) {
  const bay = state.mvBays[bayId];
  const color = bay.closed && bay.position === 'CONNECTED' ? originColor(origin) : '#64748B';
  return (
    <g transform={`translate(${x}, ${y})`} onClick={onClick} className="cursor-pointer">
      {highlighted && <HighlightBeacon x={-55} y={-23} width={110} height={46} rx={7} />}
      <rect
        x={-49}
        y={-18}
        width={98}
        height={36}
        rx={5}
        fill={bay.earthClosed ? '#FEF3C7' : bay.closed ? '#FFFFFF' : '#F1F5F9'}
        stroke={bay.earthClosed ? '#D97706' : bay.closed ? color : '#64748B'}
        strokeWidth={highlighted ? 2.2 : 1.6}
      />
      <circle
        cx={-36}
        cy={-5.5}
        r={4.5}
        fill={bay.closed ? '#DC2626' : '#FFFFFF'}
        stroke={bay.closed ? '#991B1B' : '#475569'}
        strokeWidth={1.3}
      />
      <text x={-26} y={-2} fontSize={10.8} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        {bayId}
      </text>
      <text
        x={41}
        y={-2}
        textAnchor="end"
        fontSize={9}
        fontWeight={700}
        fill={bay.controlMode === 'REMOTE' ? '#0284C7' : '#475569'}
        fontFamily="IBM Plex Mono, monospace"
      >
        {bay.controlMode === 'REMOTE' ? 'REM' : 'LOC'}
      </text>
      <text
        x={0}
        y={12}
        textAnchor="middle"
        fontSize={8.8}
        fontWeight={700}
        fill={bay.earthClosed ? '#92400E' : bay.closed ? '#B91C1C' : '#475569'}
        fontFamily="IBM Plex Mono, monospace"
      >
        {bay.earthClosed
          ? 'ES: ĐÓNG'
          : bay.closed
          ? 'ON · WORK'
          : bay.position === 'CONNECTED'
          ? 'OFF · WORK'
          : 'OFF · ISOL'}
      </text>

      {(bay.taggedGrounded || bay.taggedDoNotClose) && (
        <g transform="translate(54, -9)">
          {bay.taggedGrounded && (
            <g transform="translate(0, -1)">
              <rect x={0} y={-6.5} width={62} height={13} rx={2} fill="#F59E0B" />
              <text x={31} y={3} textAnchor="middle" fontSize={7.1} fontWeight={700} fill="#451A03" fontFamily="IBM Plex Mono, monospace">
                ĐÃ NỐI ĐẤT
              </text>
            </g>
          )}
          {bay.taggedDoNotClose && (
            <g transform="translate(0, 14)">
              <rect x={0} y={-6.5} width={62} height={13} rx={2} fill="#DC2626" />
              <text x={31} y={3} textAnchor="middle" fontSize={7.1} fontWeight={700} fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace">
                CẤM ĐÓNG
              </text>
            </g>
          )}
        </g>
      )}
    </g>
  );
}

function TransformerSymbol({ x, y, label, origin }: { x: number; y: number; label: string; origin: PowerOrigin }) {
  const c = originColor(origin);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1={0} y1={-22} x2={0} y2={-14} stroke={c} strokeWidth={2.5} />
      <circle cx={0} cy={-6} r={9.2} fill="#FFFFFF" stroke={c} strokeWidth={2.2} />
      <circle cx={0} cy={6} r={9.2} fill="#FFFFFF" stroke={c} strokeWidth={2.2} />
      <text x={15} y={-1} fontSize={11.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        {label}
      </text>
      <text x={15} y={11} fontSize={9} fontWeight={500} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
        1500kVA
      </text>
      <line x1={0} y1={15} x2={0} y2={26} stroke={c} strokeWidth={2.5} />
    </g>
  );
}

function PtbOtherLoadBox({
  ptb,
  x,
  y,
  busOrigin,
  shed,
  highlighted,
  onClick,
}: {
  ptb: PtbId;
  x: number;
  y: number;
  busOrigin: PowerOrigin;
  shed: boolean;
  highlighted: boolean;
  onClick: () => void;
}) {
  const live = busOrigin !== 'NONE' && !shed;
  const c = live ? originColor(busOrigin) : '#94A3B8';
  return (
    <g transform={`translate(${x}, ${y})`} onClick={onClick} className="cursor-pointer">
      <line x1={0} y1={-46} x2={0} y2={-21} stroke={c} strokeWidth={2.3} strokeDasharray={shed ? '3 2' : undefined} />
      {highlighted && <HighlightBeacon x={-41} y={-25} width={82} height={50} rx={7} />}
      <rect
        x={-36}
        y={-20}
        width={72}
        height={40}
        rx={4}
        fill={live ? '#FFFFFF' : '#F1F5F9'}
        stroke={c}
        strokeWidth={live ? 1.9 : 1.3}
        strokeDasharray={shed ? '3 2' : undefined}
      />
      <rect x={-36} y={-20} width={72} height={4.5} rx={1} fill={c} />
      <text x={0} y={-2} textAnchor="middle" fontSize={9.2} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        TẢI PTB-{ptb}
      </text>
      <text
        x={0}
        y={11.5}
        textAnchor="middle"
        fontSize={8.4}
        fontWeight={700}
        fill={live ? '#B91C1C' : shed ? '#B45309' : '#64748B'}
        fontFamily="IBM Plex Mono, monospace"
      >
        {live ? 'CÓ ĐIỆN' : shed ? 'SA THẢI' : 'MẤT ĐIỆN'}
      </text>
    </g>
  );
}

function LoadBox({ x, y, name, origin, amps, sub }: { x: number; y: number; name: string; origin: PowerOrigin; amps: number; sub?: string }) {
  const live = origin !== 'NONE';
  const c = originColor(origin);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-36}
        y={-19}
        width={72}
        height={40}
        rx={4}
        fill={live ? '#FFFFFF' : '#F1F5F9'}
        stroke={c}
        strokeWidth={live ? 2.1 : 1.3}
      />
      <rect x={-36} y={-19} width={72} height={5} rx={1} fill={c} />
      <text x={0} y={0} textAnchor="middle" fontSize={12.6} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
        {name}
      </text>
      <text x={0} y={14} textAnchor="middle" fontSize={10.2} fontWeight={600} fill={live ? '#334155' : '#94A3B8'} fontFamily="IBM Plex Mono, monospace">
        {live ? `${amps} A` : 'MẤT ĐIỆN'}
      </text>
      {sub && (
        <text x={0} y={32} textAnchor="middle" fontSize={8.8} fontWeight={500} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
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
  compact = false,
}: Props) {
  const b = flow.busOrigin;
  const isHl = (id: BreakerId) => highlightBreaker === id;
  const prepDoneCount = Object.values(state.prepChecklist).filter(Boolean).length;

  return (
    <div className={`w-full h-full overflow-auto lg:overflow-hidden drafting-grid thin-scroll flex items-stretch justify-center ${compact ? 'p-0' : 'px-1 py-1'}`}>
      <svg
        viewBox="12 10 1388 672"
        preserveAspectRatio="xMidYMid meet"
        className="min-w-[920px] lg:min-w-0 w-full h-full select-none block"
        aria-label="Sơ đồ nguyên lý hệ thống điện mạch vòng LC tại LT1, TX-UC và LT2"
      >
        {/* ========== ROOM ENCLOSURES ========== */}
        {/* LT1 Room */}
        <rect x={16} y={14} width={656} height={498} rx={8} fill="#FFFFFF" fillOpacity={0.88} stroke="#CBD5E1" strokeWidth={1.5} />
        <text x={30} y={37} fontSize={14.5} fontWeight={700} fill="#0F172A">
          Phòng điện LT1
        </text>
        <text x={156} y={37} fontSize={10.5} fontWeight={500} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          NMB-PTB-01 · NMB-PTB-02
        </text>
        <g transform="translate(490, 20)" onClick={() => onSelectSpecial('ATS_UPS_LT1')} className="cursor-pointer">
          {highlightDevice === 'ATS_UPS_LT1' && <HighlightBeacon x={-4} y={-4} width={176} height={34} rx={7} />}
          <rect
            x={0}
            y={0}
            width={168}
            height={26}
            rx={5}
            fill={highlightDevice === 'ATS_UPS_LT1' ? '#FEF3C7' : state.atsBusControl.lt1Mode === 'STOP_MAN' ? '#FEE2E2' : '#EEF2FB'}
            stroke={highlightDevice === 'ATS_UPS_LT1' ? '#EA580C' : state.atsBusControl.lt1Mode === 'STOP_MAN' ? '#DC2626' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'ATS_UPS_LT1' ? 2.2 : 1.2}
          />
          <text x={84} y={16.5} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#1E293B" fontFamily="IBM Plex Mono, monospace">
            ATS/BA LT1: {state.atsBusControl.lt1Mode === 'STOP_MAN' ? 'STOP/MAN' : 'AUTO'}
          </text>
        </g>

        {/* LT2 Room */}
        <rect x={740} y={14} width={656} height={498} rx={8} fill="#FFFFFF" fillOpacity={0.88} stroke="#CBD5E1" strokeWidth={1.5} />
        <text x={754} y={37} fontSize={14.5} fontWeight={700} fill="#0F172A">
          Phòng điện LT2
        </text>
        <text x={880} y={37} fontSize={10.5} fontWeight={500} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          NMB-PTB-04 · NMB-PTB-03
        </text>
        <g transform="translate(1212, 20)" onClick={() => onSelectSpecial('ATS_UPS_LT2')} className="cursor-pointer">
          {highlightDevice === 'ATS_UPS_LT2' && <HighlightBeacon x={-4} y={-4} width={176} height={34} rx={7} />}
          <rect
            x={0}
            y={0}
            width={168}
            height={26}
            rx={5}
            fill={highlightDevice === 'ATS_UPS_LT2' ? '#FEF3C7' : state.atsBusControl.lt2Mode === 'STOP_MAN' ? '#FEE2E2' : '#EEF2FB'}
            stroke={highlightDevice === 'ATS_UPS_LT2' ? '#EA580C' : state.atsBusControl.lt2Mode === 'STOP_MAN' ? '#DC2626' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'ATS_UPS_LT2' ? 2.2 : 1.2}
          />
          <text x={84} y={16.5} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#1E293B" fontFamily="IBM Plex Mono, monospace">
            ATS/BA LT2: {state.atsBusControl.lt2Mode === 'STOP_MAN' ? 'STOP/MAN' : 'AUTO'}
          </text>
        </g>

        {/* ========== LT1: MV BAYS, TRANSFORMERS, BUSBARS, 52S1 (FAR LEFT), NON-LC LOADS ========== */}
        <MvBayNode bayId="441" x={198} y={70} state={state} origin={flow.mvOrigin['441']} highlighted={highlightDevice === 'MV_441'} onClick={() => onSelectSpecial('MV_441')} />
        <MvBayNode bayId="435" x={496} y={70} state={state} origin={flow.mvOrigin['435']} highlighted={highlightDevice === 'MV_435'} onClick={() => onSelectSpecial('MV_435')} />

        <Wire d="M 198 88 L 198 100" origin={flow.mvOrigin['441']} width={2.5} />
        <Wire d="M 496 88 L 496 100" origin={flow.mvOrigin['435']} width={2.5} />

        <TransformerSymbol x={198} y={118} label="11T" origin={flow.mvOrigin['441']} />
        <TransformerSymbol x={496} y={118} label="5T" origin={flow.mvOrigin['435']} />

        <Wire d="M 198 144 L 198 198" origin={flow.mvOrigin['441']} width={3} />
        <Wire d="M 496 144 L 496 198" origin={flow.mvOrigin['435']} width={3} />

        {/* BUS_PTB01 */}
        <Wire d="M 60 198 L 352 198" origin={b.BUS_PTB01} width={6} />
        <rect x={64} y={173} width={104} height={18} rx={3} fill={b.BUS_PTB01 === 'NONE' ? '#E2E8F0' : '#E0F2FE'} />
        <text x={116} y={185.5} textAnchor="middle" fontSize={9.8} fontWeight={700} fill={b.BUS_PTB01 === 'NONE' ? '#475569' : '#0369A1'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB01 === 'NONE' ? 'PTB-01: CẮT' : 'NMB-PTB-01'}
        </text>

        {/* BUS_PTB02 */}
        <Wire d="M 398 198 L 654 198" origin={b.BUS_PTB02} width={6} />
        <rect x={542} y={173} width={106} height={18} rx={3} fill={b.BUS_PTB02 === 'NONE' ? '#E2E8F0' : '#E0F2FE'} />
        <text x={595} y={185.5} textAnchor="middle" fontSize={9.8} fontWeight={700} fill={b.BUS_PTB02 === 'NONE' ? '#475569' : '#0369A1'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB02 === 'NONE' ? 'PTB-02: CẮT' : 'NMB-PTB-02'}
        </text>

        {/* Bus coupler 52B1 */}
        <Wire d="M 352 198 L 360 198" origin={b.BUS_PTB01} width={3} />
        <Wire d="M 390 198 L 398 198" origin={b.BUS_PTB02} width={3} />

        {/* 52S1 at FAR LEFT END of BUS_PTB01 */}
        <Wire d="M 60 198 L 60 232" origin={b.BUS_PTB01} width={3} />
        <Wire d="M 60 264 L 60 296" origin={b.BUS_RING_LT1} width={3} />

        {/* Non-LC PTB load groups */}
        <PtbOtherLoadBox ptb="01" x={294} y={244} busOrigin={b.BUS_PTB01} shed={state.ptbOtherLoadsShed['01']} highlighted={highlightDevice === 'LOAD_PTB01'} onClick={() => onSelectSpecial('LOAD_PTB01')} />
        <PtbOtherLoadBox ptb="02" x={626} y={244} busOrigin={b.BUS_PTB02} shed={state.ptbOtherLoadsShed['02']} highlighted={highlightDevice === 'LOAD_PTB02'} onClick={() => onSelectSpecial('LOAD_PTB02')} />

        {/* BUS_RING_LT1 */}
        <Wire d="M 60 296 L 686 296" origin={b.BUS_RING_LT1} width={5.5} />
        <text
          x={472}
          y={287}
          textAnchor="middle"
          fontSize={9.6}
          fontWeight={700}
          fill={b.BUS_RING_LT1 === 'NONE' ? '#64748B' : originColor(b.BUS_RING_LT1)}
          stroke="#FFFFFF"
          strokeWidth={3.8}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Mạch vòng LT1 · 16c×CXV-150mm² → MTS-LC2&amp;4
        </text>

        {/* MTS-LC1&3 cabinet box */}
        <rect x={118} y={320} width={190} height={180} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={130} y={337} fontSize={10.8} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC1&amp;3
        </text>
        {/* LC1 */}
        <Wire d="M 150 198 L 150 364" origin={b.BUS_PTB01} width={2.4} />
        <Wire d="M 184 296 L 184 364" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 150 398 L 150 422 L 167 422 L 167 440" origin={state.breakers['LC1-QM1'].closed ? b.LOAD_LC1 : 'NONE'} width={2.4} />
        <Wire d="M 184 398 L 184 422 L 167 422" origin={state.breakers['LC1-QM2'].closed ? b.LOAD_LC1 : 'NONE'} width={2.4} />
        <LoadBox x={167} y={458} name="LC1" origin={b.LOAD_LC1} amps={flow.loadAmps.LOAD_LC1} />
        {/* LC3 */}
        <Wire d="M 236 198 L 236 364" origin={b.BUS_PTB01} width={2.4} />
        <Wire d="M 270 296 L 270 364" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 236 398 L 236 422 L 253 422 L 253 440" origin={state.breakers['LC3-QM1'].closed ? b.LOAD_LC3 : 'NONE'} width={2.4} />
        <Wire d="M 270 398 L 270 422 L 253 422" origin={state.breakers['LC3-QM2'].closed ? b.LOAD_LC3 : 'NONE'} width={2.4} />
        <LoadBox x={253} y={458} name="LC3" origin={b.LOAD_LC3} amps={flow.loadAmps.LOAD_LC3} />

        {/* MTS-LC2&4 + ATS-TMNB cabinet box */}
        <rect x={364} y={320} width={290} height={180} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={376} y={337} fontSize={10.8} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC2&amp;4 &amp; ATS-TMNB
        </text>
        {/* LC2 */}
        <Wire d="M 398 198 L 398 364" origin={b.BUS_PTB02} width={2.4} />
        <Wire d="M 432 296 L 432 364" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 398 398 L 398 422 L 415 422 L 415 440" origin={state.breakers['LC2-QM1'].closed ? b.LOAD_LC2 : 'NONE'} width={2.4} />
        <Wire d="M 432 398 L 432 422 L 415 422" origin={state.breakers['LC2-QM2'].closed ? b.LOAD_LC2 : 'NONE'} width={2.4} />
        <LoadBox x={415} y={458} name="LC2" origin={b.LOAD_LC2} amps={flow.loadAmps.LOAD_LC2} />
        {/* LC4 */}
        <Wire d="M 484 198 L 484 364" origin={b.BUS_PTB02} width={2.4} />
        <Wire d="M 518 296 L 518 364" origin={b.BUS_RING_LT1} width={2.4} />
        <Wire d="M 484 398 L 484 422 L 501 422 L 501 440" origin={state.breakers['LC4-QM1'].closed ? b.LOAD_LC4 : 'NONE'} width={2.4} />
        <Wire d="M 518 398 L 518 422 L 501 422" origin={state.breakers['LC4-QM2'].closed ? b.LOAD_LC4 : 'NONE'} width={2.4} />
        <LoadBox x={501} y={458} name="LC4" origin={b.LOAD_LC4} amps={flow.loadAmps.LOAD_LC4} />
        {/* ATS-TMNB */}
        <Wire d="M 578 198 L 578 364" origin={b.BUS_PTB02} width={2.1} />
        <Wire d="M 612 296 L 612 364" origin={b.BUS_RING_LT1} width={2.1} />
        <g transform="translate(595, 390)" onClick={() => onSelectSpecial('ATS_TMNB')} className="cursor-pointer">
          {(highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR') && (
            <HighlightBeacon x={-48} y={-31} width={96} height={62} rx={7} />
          )}
          <rect
            x={-44}
            y={-27}
            width={88}
            height={54}
            rx={5}
            fill={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? '#FEF3C7' : '#FFFFFF'}
            stroke={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? '#EA580C' : originColor(b.LOAD_TMNB)}
            strokeWidth={highlightDevice === 'ATS_TMNB' || highlightDevice === 'ELEVATOR' ? 2.5 : 1.9}
          />
          <text x={0} y={-9} textAnchor="middle" fontSize={10.2} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            ATS-TMNB
          </text>
          <text x={0} y={5} textAnchor="middle" fontSize={9.4} fontWeight={700} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            {state.atsMode} · {state.atsPosition}
          </text>
          <text x={0} y={19} textAnchor="middle" fontSize={8.8} fontWeight={600} fill={state.elevatorPoweredOff ? '#DC2626' : '#475569'} fontFamily="IBM Plex Mono, monospace">
            {state.elevatorPoweredOff ? 'TM: OFF' : 'TM: ON'}
          </text>
        </g>
        <Wire d="M 595 417 L 595 440" origin={b.LOAD_TMNB} width={2.2} />
        <g onClick={() => onSelectSpecial('ATS_TMNB')} className="cursor-pointer">
          {highlightDevice === 'ELEVATOR' && (
            <HighlightBeacon x={595 - 40} y={458 - 23} width={80} height={48} rx={7} />
          )}
          <LoadBox
            x={595}
            y={458}
            name="TMNB"
            origin={state.elevatorPoweredOff ? 'NONE' : b.LOAD_TMNB}
            amps={flow.loadAmps.LOAD_TMNB}
            sub="4c×35mm²"
          />
        </g>

        {/* ========== INTER-ROOM TIE (52S4 INLINE AT y=296) ========== */}
        <Wire d="M 686 296 L 690 296" origin={b.BUS_RING_LT1} width={4} />
        <Wire d="M 722 296 L 784 296" origin={b.BUS_RING_LT2} width={4} />
        <text x={706} y={248} textAnchor="middle" fontSize={9} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          Cáp liên thông
        </text>
        <text x={706} y={261} textAnchor="middle" fontSize={8.4} fontWeight={500} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          3×1C-300sq×4
        </text>

        {/* ========== LT2: MV BAYS, TRANSFORMERS, BUSBARS, 52S10 (FAR LEFT), NON-LC LOADS ========== */}
        <MvBayNode bayId="437" x={918} y={70} state={state} origin={flow.mvOrigin['437']} highlighted={highlightDevice === 'MV_437'} onClick={() => onSelectSpecial('MV_437')} />
        <MvBayNode bayId="443" x={1216} y={70} state={state} origin={flow.mvOrigin['443']} highlighted={highlightDevice === 'MV_443'} onClick={() => onSelectSpecial('MV_443')} />

        <Wire d="M 918 88 L 918 100" origin={flow.mvOrigin['437']} width={2.5} />
        <Wire d="M 1216 88 L 1216 100" origin={flow.mvOrigin['443']} width={2.5} />

        <TransformerSymbol x={918} y={118} label="T7" origin={flow.mvOrigin['437']} />
        <TransformerSymbol x={1216} y={118} label="T13" origin={flow.mvOrigin['443']} />

        <Wire d="M 918 144 L 918 198" origin={flow.mvOrigin['437']} width={3} />
        <Wire d="M 1216 144 L 1216 198" origin={flow.mvOrigin['443']} width={3} />

        {/* BUS_PTB04 */}
        <Wire d="M 784 198 L 1068 198" origin={b.BUS_PTB04} width={6} />
        <rect x={788} y={173} width={106} height={18} rx={3} fill={b.BUS_PTB04 === 'NONE' ? '#E2E8F0' : '#D1FAE5'} />
        <text x={841} y={185.5} textAnchor="middle" fontSize={9.8} fontWeight={700} fill={b.BUS_PTB04 === 'NONE' ? '#475569' : '#047857'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB04 === 'NONE' ? 'PTB-04: CẮT' : 'NMB-PTB-04'}
        </text>

        {/* BUS_PTB03 */}
        <Wire d="M 1114 198 L 1378 198" origin={b.BUS_PTB03} width={6} />
        <rect x={1262} y={173} width={106} height={18} rx={3} fill={b.BUS_PTB03 === 'NONE' ? '#E2E8F0' : '#D1FAE5'} />
        <text x={1315} y={185.5} textAnchor="middle" fontSize={9.8} fontWeight={700} fill={b.BUS_PTB03 === 'NONE' ? '#475569' : '#047857'} fontFamily="IBM Plex Mono, monospace">
          {b.BUS_PTB03 === 'NONE' ? 'PTB-03: CẮT' : 'NMB-PTB-03'}
        </text>

        {/* Bus coupler 52B2 */}
        <Wire d="M 1068 198 L 1076 198" origin={b.BUS_PTB04} width={3} />
        <Wire d="M 1106 198 L 1114 198" origin={b.BUS_PTB03} width={3} />

        {/* 52S10 at FAR LEFT END of BUS_PTB04 */}
        <Wire d="M 784 198 L 784 232" origin={b.BUS_PTB04} width={3} />
        <Wire d="M 784 264 L 784 296" origin={b.BUS_RING_LT2} width={3} />

        {/* Non-LC PTB load groups for LT2 */}
        <PtbOtherLoadBox ptb="04" x={1028} y={244} busOrigin={b.BUS_PTB04} shed={state.ptbOtherLoadsShed['04']} highlighted={highlightDevice === 'LOAD_PTB04'} onClick={() => onSelectSpecial('LOAD_PTB04')} />
        <PtbOtherLoadBox ptb="03" x={1344} y={244} busOrigin={b.BUS_PTB03} shed={state.ptbOtherLoadsShed['03']} highlighted={highlightDevice === 'LOAD_PTB03'} onClick={() => onSelectSpecial('LOAD_PTB03')} />

        {/* BUS_RING_LT2 */}
        <Wire d="M 784 296 L 1226 296" origin={b.BUS_RING_LT2} width={5.5} />
        <text
          x={1112}
          y={287}
          textAnchor="middle"
          fontSize={9.6}
          fontWeight={700}
          fill={b.BUS_RING_LT2 === 'NONE' ? '#64748B' : originColor(b.BUS_RING_LT2)}
          stroke="#FFFFFF"
          strokeWidth={3.8}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Mạch vòng LT2 · 16c×CXV-150mm² → MTS-LC7
        </text>

        {/* MTS-LC5&6 cabinet box */}
        <rect x={844} y={320} width={214} height={180} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={856} y={337} fontSize={10.8} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC5&amp;6
        </text>
        {/* LC5 */}
        <Wire d="M 884 198 L 884 364" origin={b.BUS_PTB04} width={2.4} />
        <Wire d="M 918 296 L 918 364" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 884 398 L 884 422 L 901 422 L 901 440" origin={state.breakers['LC5-QM1'].closed ? b.LOAD_LC5 : 'NONE'} width={2.4} />
        <Wire d="M 918 398 L 918 422 L 901 422" origin={state.breakers['LC5-QM2'].closed ? b.LOAD_LC5 : 'NONE'} width={2.4} />
        <LoadBox x={901} y={458} name="LC5" origin={b.LOAD_LC5} amps={flow.loadAmps.LOAD_LC5} sub="Từ PTB-04" />
        {/* LC6 */}
        <Wire d="M 976 198 L 976 364" origin={b.BUS_PTB04} width={2.4} />
        <Wire d="M 1010 296 L 1010 364" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 976 398 L 976 422 L 993 422 L 993 440" origin={state.breakers['LC6-QM1'].closed ? b.LOAD_LC6 : 'NONE'} width={2.4} />
        <Wire d="M 1010 398 L 1010 422 L 993 422" origin={state.breakers['LC6-QM2'].closed ? b.LOAD_LC6 : 'NONE'} width={2.4} />
        <LoadBox x={993} y={458} name="LC6" origin={b.LOAD_LC6} amps={flow.loadAmps.LOAD_LC6} sub="Từ PTB-04" />

        {/* MTS-LC7 cabinet box */}
        <rect x={1126} y={320} width={238} height={180} rx={6} fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={1138} y={337} fontSize={10.8} fontWeight={700} fill="#334155" fontFamily="IBM Plex Mono, monospace">
          MTS-LC7
        </text>
        {/* LC7 */}
        <Wire d="M 1182 198 L 1182 364" origin={b.BUS_PTB03} width={2.4} />
        <Wire d="M 1216 296 L 1216 364" origin={b.BUS_RING_LT2} width={2.4} />
        <Wire d="M 1182 398 L 1182 422 L 1199 422 L 1199 440" origin={state.breakers['LC7-QM1'].closed ? b.LOAD_LC7 : 'NONE'} width={2.4} />
        <Wire d="M 1216 398 L 1216 422 L 1199 422" origin={state.breakers['LC7-QM2'].closed ? b.LOAD_LC7 : 'NONE'} width={2.4} />
        <LoadBox x={1199} y={458} name="LC7" origin={b.LOAD_LC7} amps={flow.loadAmps.LOAD_LC7} sub="Từ PTB-03" />
        {/* Spare LC8 */}
        <g transform="translate(1306, 424)" opacity={0.7}>
          <rect x={-38} y={-48} width={76} height={96} rx={4} fill="none" stroke="#94A3B8" strokeDasharray="4 3" />
          <text x={0} y={-10} textAnchor="middle" fontSize={10.6} fontWeight={700} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            LC8
          </text>
          <text x={0} y={5} textAnchor="middle" fontSize={9.4} fill="#64748B">
            Dự phòng
          </text>
          <text x={0} y={20} textAnchor="middle" fontSize={8.4} fill="#94A3B8">
            PTB-03 (443)
          </text>
        </g>

        {/* ========== BOTTOM ROW (SHIFTED UP FOR TIGHT FULL-WIDTH FIT) ========== */}
        {/* 1. MF -> LT Prep Checklist */}
        <g transform="translate(16, 534)" onClick={() => onSelectSpecial('CHECKLIST')} className="cursor-pointer">
          {highlightDevice === 'CHECKLIST' && <HighlightBeacon x={-4} y={-4} width={262} height={150} rx={10} />}
          <rect
            x={0}
            y={0}
            width={254}
            height={142}
            rx={8}
            fill={highlightDevice === 'CHECKLIST' ? '#FEF3C7' : '#FFFFFF'}
            stroke={highlightDevice === 'CHECKLIST' ? '#EA580C' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'CHECKLIST' ? 2.4 : 1.5}
          />
          <text x={14} y={24} fontSize={12.4} fontWeight={700} fill="#0F172A">
            Checklist chuẩn bị (MF → LT)
          </text>
          <text x={240} y={24} textAnchor="end" fontSize={10.5} fontWeight={700} fill={prepDoneCount === 5 ? '#059669' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
            {prepDoneCount}/5
          </text>
          {([
            { label: 'Ngăn 471 · Local', ok: state.prepChecklist.bay471Local, y: 47 },
            { label: 'Ngăn 412 · Local', ok: state.prepChecklist.bay412Local, y: 67 },
            { label: 'Master SYNC · Manual', ok: state.prepChecklist.syncManual, y: 87 },
            { label: 'GCM10 máy #2 · Man', ok: state.prepChecklist.gcm10Man, y: 107 },
            { label: 'Cooldown MF #2: 0→3p', ok: state.prepChecklist.cooldown3Min, y: 127 },
          ]).map((item) => (
            <g key={item.label}>
              <circle cx={20} cy={item.y - 3.5} r={4.6} fill={item.ok ? '#059669' : '#CBD5E1'} />
              <text x={32} y={item.y} fontSize={10.5} fontWeight={item.ok ? 600 : 500} fill={item.ok ? '#065F46' : '#334155'} fontFamily="IBM Plex Mono, monospace">
                {item.label}
              </text>
            </g>
          ))}
        </g>

        {/* 2. TX-UC & MF #2 (D2) */}
        <rect x={284} y={534} width={520} height={142} rx={8} fill="#FFFFFF" fillOpacity={0.92} stroke="#CBD5E1" strokeWidth={1.5} />
        <text x={300} y={556} fontSize={12.8} fontWeight={700} fill="#0F172A">
          Phòng TX-UC / LT-UC &amp; Máy phát số 2
        </text>
        <text x={596} y={556} fontSize={9.6} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          (LT-MF/20/09/2026)
        </text>

        {/* Cable from 52S3 straight up into BUS_RING_LT1 */}
        <Wire
          d="M 618 602 L 618 524 L 336 524 L 336 296"
          origin={state.breakers['52S3'].closed ? b.BUS_RING_LT1 : 'NONE'}
          width={3.2}
          dashed={!state.breakers['52S3'].closed}
        />
        <text
          x={476}
          y={520}
          textAnchor="middle"
          fontSize={9.3}
          fontWeight={600}
          fill={state.breakers['52S3'].closed && state.gen2Running ? '#B45309' : '#475569'}
          stroke="#FFFFFF"
          strokeWidth={3.8}
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
          fontFamily="IBM Plex Mono, monospace"
        >
          Cáp MF #2: D2 (604) → 52S3 → cầu mạch vòng LT1
        </text>

        <g transform="translate(362, 622)" onClick={() => onSelectSpecial('GEN2')} className="cursor-pointer">
          {highlightDevice === 'GEN2' && <HighlightBeacon x={-64} y={-36} width={128} height={72} rx={10} />}
          <rect
            x={-60}
            y={-32}
            width={120}
            height={64}
            rx={8}
            fill={state.gen2Running ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'GEN2' ? '#EA580C' : state.gen2Running ? '#D97706' : '#94A3B8'}
            strokeWidth={highlightDevice === 'GEN2' ? 2.6 : 2}
          />
          <circle cx={-32} cy={0} r={17} fill="#FFFFFF" stroke={state.gen2Running ? '#D97706' : '#64748B'} strokeWidth={2} />
          <text x={-32} y={5} textAnchor="middle" fontSize={13} fontWeight={700} fill={state.gen2Running ? '#B45309' : '#475569'} fontFamily="IBM Plex Mono, monospace">
            D2
          </text>
          <text x={18} y={-8} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
            MF #2
          </text>
          <text x={18} y={6.5} textAnchor="middle" fontSize={10} fontWeight={700} fill={state.gen2Running ? '#B45309' : '#64748B'} fontFamily="IBM Plex Mono, monospace">
            {state.gen2Running ? 'RUNNING' : 'STOPPED'}
          </text>
          <text x={18} y={21} textAnchor="middle" fontSize={8.8} fill="#64748B">
            Nhấn điều khiển
          </text>
        </g>

        <Wire d="M 422 622 L 480 622" origin={state.gen2Running ? 'GEN2' : b.BUS_TXUC_GRID} width={3} />
        <rect x={480} y={609} width={46} height={26} rx={3} fill={state.gen2Running ? '#FEF3C7' : '#FFFFFF'} stroke="#475569" strokeWidth={1.5} />
        <text x={503} y={626.5} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="IBM Plex Mono, monospace">
          604
        </text>
        <Wire d="M 526 622 L 600 622" origin={state.gen2Running ? 'GEN2' : 'NONE'} width={3} />
        <Wire d="M 560 622 L 560 658 L 718 658 L 718 640" origin={state.breakers['52S2'].closed ? b.BUS_TXUC_GRID : 'NONE'} width={2.6} />
        <circle cx={560} cy={622} r={3.6} fill={state.gen2Running ? '#D97706' : '#64748B'} />
        <text x={560} y={671} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#475569" fontFamily="IBM Plex Mono, monospace">
          Khóa liên động 52S2↔52S3: {state.genKeyLocation}
        </text>
        <Wire d="M 718 602 L 718 576" origin="LT1" width={2.5} />
        <text x={718} y={570} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          C42 · T4 (434)
        </text>

        {/* 3. Interlock Keys Panel */}
        <rect x={818} y={534} width={578} height={142} rx={8} fill="#FFFFFF" fillOpacity={0.92} stroke="#CBD5E1" strokeWidth={1.5} />
        <text x={834} y={556} fontSize={12.8} fontWeight={700} fill="#0F172A">
          Trạng thái khóa liên động cơ khí
        </text>

        <g transform="translate(834, 568)" onClick={() => onSelectSpecial('RING_KEYS')} className="cursor-pointer">
          {highlightDevice === 'RING_KEYS' && <HighlightBeacon x={-4} y={-4} width={176} height={104} rx={8} />}
          <rect
            x={0}
            y={0}
            width={168}
            height={96}
            rx={6}
            fill={highlightDevice === 'RING_KEYS' ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'RING_KEYS' ? '#EA580C' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'RING_KEYS' ? 2.2 : 1.2}
          />
          <text x={10} y={20} fontSize={10.5} fontWeight={700} fill="#0F172A">
            02 Chìa mạch vòng LC
          </text>
          <text x={10} y={36} fontSize={9.2} fill="#64748B">
            Dùng cho LT1 ↔ LT2
          </text>
          <text x={10} y={60} fontSize={12.2} fontWeight={700} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            {state.ringKeyLocation === 'AOC' ? 'Lưu tại AOC' : state.ringKeyLocation}
          </text>
          <text x={10} y={84} fontSize={8.8} fill="#64748B">
            Nhấn cắm / thu hồi
          </text>
        </g>

        <g transform="translate(1014, 568)" onClick={() => onSelectSpecial('GEN_KEY')} className="cursor-pointer">
          {highlightDevice === 'GEN_KEY' && <HighlightBeacon x={-4} y={-4} width={150} height={104} rx={8} />}
          <rect
            x={0}
            y={0}
            width={142}
            height={96}
            rx={6}
            fill={highlightDevice === 'GEN_KEY' ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'GEN_KEY' ? '#EA580C' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'GEN_KEY' ? 2.2 : 1.2}
          />
          <text x={10} y={20} fontSize={10.5} fontWeight={700} fill="#0F172A">
            01 Khóa TX-UC
          </text>
          <text x={10} y={36} fontSize={9.2} fill="#64748B">
            52S2 ↔ 52S3
          </text>
          <text x={10} y={60} fontSize={12.2} fontWeight={700} fill="#B45309" fontFamily="IBM Plex Mono, monospace">
            Ở {state.genKeyLocation}
          </text>
          <text x={10} y={84} fontSize={8.8} fill="#64748B">
            Nhấn chuyển khóa
          </text>
        </g>

        <g transform="translate(1168, 568)" onClick={() => onSelectSpecial('BUS_KEYS')} className="cursor-pointer">
          {highlightDevice === 'BUS_KEYS' && <HighlightBeacon x={-4} y={-4} width={222} height={104} rx={8} />}
          <rect
            x={0}
            y={0}
            width={214}
            height={96}
            rx={6}
            fill={highlightDevice === 'BUS_KEYS' ? '#FEF3C7' : '#F8FAFC'}
            stroke={highlightDevice === 'BUS_KEYS' ? '#EA580C' : '#CBD5E1'}
            strokeWidth={highlightDevice === 'BUS_KEYS' ? 2.2 : 1.2}
          />
          <text x={10} y={19} fontSize={10.4} fontWeight={700} fill="#0F172A">
            Khóa ngăn MC (MF → LT)
          </text>
          <text x={10} y={36} fontSize={9.2} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            52T11↔52S1 (2): <tspan fontWeight={700} fill="#B45309">{state.ptb1KeyLoc}</tspan>
          </text>
          <text x={10} y={52} fontSize={9.2} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            52T5 ↔52B1 (1): <tspan fontWeight={700} fill="#B45309">{state.ptb2KeyLoc}</tspan>
          </text>
          <text x={10} y={68} fontSize={9.2} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            52T7 ↔52S10(2): <tspan fontWeight={700} fill="#B45309">{state.ptb4KeyLoc}</tspan>
          </text>
          <text x={10} y={84} fontSize={9.2} fill="#334155" fontFamily="IBM Plex Mono, monospace">
            52T13↔52B2 (1): <tspan fontWeight={700} fill="#B45309">{state.ptb3KeyLoc}</tspan>
          </text>
        </g>

        {/* ========== INTERACTIVE BREAKERS ON TOP ========== */}
        {/* LT1 Main, Coupler, Ring */}
        <BreakerNode id="52T11" x={198} y={164} state={state} flow={flow} selected={selectedBreaker === '52T11'} highlighted={isHl('52T11')} onClick={() => onSelectBreaker('52T11')} />
        <BreakerNode id="52T5" x={496} y={164} state={state} flow={flow} selected={selectedBreaker === '52T5'} highlighted={isHl('52T5')} onClick={() => onSelectBreaker('52T5')} />
        <BreakerNode id="52B1" x={375} y={198} state={state} flow={flow} selected={selectedBreaker === '52B1'} highlighted={isHl('52B1')} horizontal labelSide="top" onClick={() => onSelectBreaker('52B1')} />
        <BreakerNode id="52S1" x={60} y={248} state={state} flow={flow} selected={selectedBreaker === '52S1'} highlighted={isHl('52S1')} labelSide="right" onClick={() => onSelectBreaker('52S1')} />
        <BreakerNode id="52S4" x={706} y={296} state={state} flow={flow} selected={selectedBreaker === '52S4'} highlighted={isHl('52S4')} horizontal labelSide="bottom" onClick={() => onSelectBreaker('52S4')} />

        {/* LT1 MTS */}
        <BreakerNode id="LC1-QM1" x={150} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC1-QM1'} highlighted={isHl('LC1-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC1-QM1')} />
        <BreakerNode id="LC1-QM2" x={184} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC1-QM2'} highlighted={isHl('LC1-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC1-QM2')} />
        <BreakerNode id="LC3-QM1" x={236} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC3-QM1'} highlighted={isHl('LC3-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC3-QM1')} />
        <BreakerNode id="LC3-QM2" x={270} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC3-QM2'} highlighted={isHl('LC3-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC3-QM2')} />
        <BreakerNode id="LC2-QM1" x={398} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC2-QM1'} highlighted={isHl('LC2-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC2-QM1')} />
        <BreakerNode id="LC2-QM2" x={432} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC2-QM2'} highlighted={isHl('LC2-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC2-QM2')} />
        <BreakerNode id="LC4-QM1" x={484} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC4-QM1'} highlighted={isHl('LC4-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC4-QM1')} />
        <BreakerNode id="LC4-QM2" x={518} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC4-QM2'} highlighted={isHl('LC4-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC4-QM2')} />

        {/* LT2 Main, Coupler, Ring */}
        <BreakerNode id="52T7" x={918} y={164} state={state} flow={flow} selected={selectedBreaker === '52T7'} highlighted={isHl('52T7')} onClick={() => onSelectBreaker('52T7')} />
        <BreakerNode id="52T13" x={1216} y={164} state={state} flow={flow} selected={selectedBreaker === '52T13'} highlighted={isHl('52T13')} onClick={() => onSelectBreaker('52T13')} />
        <BreakerNode id="52B2" x={1091} y={198} state={state} flow={flow} selected={selectedBreaker === '52B2'} highlighted={isHl('52B2')} horizontal labelSide="top" onClick={() => onSelectBreaker('52B2')} />
        <BreakerNode id="52S10" x={784} y={248} state={state} flow={flow} selected={selectedBreaker === '52S10'} highlighted={isHl('52S10')} labelSide="right" onClick={() => onSelectBreaker('52S10')} />

        {/* LT2 MTS */}
        <BreakerNode id="LC5-QM1" x={884} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC5-QM1'} highlighted={isHl('LC5-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC5-QM1')} />
        <BreakerNode id="LC5-QM2" x={918} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC5-QM2'} highlighted={isHl('LC5-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC5-QM2')} />
        <BreakerNode id="LC6-QM1" x={976} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC6-QM1'} highlighted={isHl('LC6-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC6-QM1')} />
        <BreakerNode id="LC6-QM2" x={1010} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC6-QM2'} highlighted={isHl('LC6-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC6-QM2')} />
        <BreakerNode id="LC7-QM1" x={1182} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC7-QM1'} highlighted={isHl('LC7-QM1')} labelSide="bottom" onClick={() => onSelectBreaker('LC7-QM1')} />
        <BreakerNode id="LC7-QM2" x={1216} y={381} state={state} flow={flow} selected={selectedBreaker === 'LC7-QM2'} highlighted={isHl('LC7-QM2')} labelSide="top" onClick={() => onSelectBreaker('LC7-QM2')} />

        {/* TX-UC Breakers */}
        <BreakerNode id="52S3" x={618} y={622} state={state} flow={flow} selected={selectedBreaker === '52S3'} highlighted={isHl('52S3')} horizontal labelSide="bottom" onClick={() => onSelectBreaker('52S3')} />
        <BreakerNode id="52S2" x={718} y={622} state={state} flow={flow} selected={selectedBreaker === '52S2'} highlighted={isHl('52S2')} labelSide="right" onClick={() => onSelectBreaker('52S2')} />
      </svg>
    </div>
  );
}
