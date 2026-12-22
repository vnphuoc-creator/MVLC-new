export type RoomId = 'LT1' | 'LT2' | 'TX_UC';

export type PowerSourceId = 'LT1_11T' | 'LT1_5T' | 'LT2_13T' | 'LT2_7T' | 'GEN2';

export type PowerOrigin = 'NONE' | 'LT1' | 'LT2' | 'GEN2';

export type RackPosition = 'CONNECTED' | 'DISCONNECTED';

export type BreakerId =
  | '52T11'
  | '52T5'
  | '52B1'
  | '52S1'
  | '52S4'
  | '52T13'
  | '52T7'
  | '52B2'
  | '52S10'
  | '52S2'
  | '52S3'
  | 'LC1-QM1'
  | 'LC1-QM2'
  | 'LC3-QM1'
  | 'LC3-QM2'
  | 'LC2-QM1'
  | 'LC2-QM2'
  | 'LC4-QM1'
  | 'LC4-QM2'
  | 'LC5-QM1'
  | 'LC5-QM2'
  | 'LC6-QM1'
  | 'LC6-QM2'
  | 'LC7-QM1'
  | 'LC7-QM2';

export type BusId =
  | 'BUS_PTB01'
  | 'BUS_PTB02'
  | 'BUS_PTB03'
  | 'BUS_PTB04'
  | 'BUS_RING_LT1'
  | 'BUS_RING_LT2'
  | 'BUS_TXUC_GRID'
  | 'BUS_TXUC_GEN'
  | 'LOAD_LC1'
  | 'LOAD_LC2'
  | 'LOAD_LC3'
  | 'LOAD_LC4'
  | 'LOAD_LC5'
  | 'LOAD_LC6'
  | 'LOAD_LC7'
  | 'LOAD_TMNB';

export type RingKeyLocation = 'AOC' | '52S1' | '52S10';
export type GenKeyLocation = '52S2' | '52S3';

export type AtsPosition = 'SI' | 'OFF' | 'SII';
export type AtsMode = 'MAN' | 'AUTO' | 'LOCK';

export type BreakerMeta = {
  id: BreakerId;
  sldTag: string;
  label: string;
  room: RoomId;
  panel: string;
  rating: string;
  description: string;
  group: 'MAIN' | 'COUPLER' | 'RING' | 'TXUC' | 'MTS';
  lcChannel?: number; // 1..7
  mtsRole?: 'QM1' | 'QM2';
  pairId?: BreakerId;
  sourceBus: BusId | PowerSourceId;
  targetBus: BusId;
  requiresRingKeys?: boolean;
  requiresGenKey?: boolean;
};

export type BreakerState = {
  closed: boolean;
  position: RackPosition;
};

export type SimState = {
  breakers: Record<BreakerId, BreakerState>;
  gen2Running: boolean;
  ringKeyLocation: RingKeyLocation; // 2 chìa khóa mạch vòng LC (AOC / 52S1 / 52S10)
  genKeyLocation: GenKeyLocation; // 1 chìa khóa liên động TX-UC (52S2 / 52S3)
  atsPosition: AtsPosition; // ATS-TMNB (SI = NMB-PTB-02, SII = BUS_RING_LT1)
  atsMode: AtsMode; // Bắt buộc MAN theo Chương 4 AHTHD25C
  elevatorPoweredOff: boolean; // Xác nhận Đội Cơ điện đã OFF thang máy nội bộ
  bvhcNotes: boolean;
};

export type PowerFlowResult = {
  busPower: Record<BusId, PowerSourceId[]>;
  busOrigin: Record<BusId, PowerOrigin>;
  breakerLiveTop: Record<BreakerId, PowerOrigin>;
  breakerLiveBottom: Record<BreakerId, PowerOrigin>;
  conflicts: string[];
  isolatedPtb: ('01' | '02' | '03' | '04')[];
  energizedLcCount: number;
  unpoweredLcs: string[];
  loadAmps: Record<string, number>;
};

export type LogEntry = {
  id: string;
  timestamp: string;
  type: 'action' | 'blocked' | 'scenario' | 'info';
  title: string;
  detail: string;
  actor?: string;
};

export type SimAction =
  | { type: 'CLOSE_BREAKER'; id: BreakerId }
  | { type: 'OPEN_BREAKER'; id: BreakerId }
  | { type: 'RACK_IN'; id: BreakerId }
  | { type: 'RACK_OUT'; id: BreakerId }
  | { type: 'SET_RING_KEYS'; target: RingKeyLocation }
  | { type: 'SET_GEN_KEY'; target: GenKeyLocation }
  | { type: 'SET_GEN2'; running: boolean }
  | { type: 'SET_ELEVATOR_OFF'; off: boolean }
  | { type: 'SET_ATS_MODE'; mode: AtsMode }
  | { type: 'SWITCH_ATS'; position: AtsPosition }
  | { type: 'CHECK_ISOLATED'; id: BreakerId }; // Verification step (no state mutation if already open & disconnected)

export type ActionResult = {
  ok: boolean;
  nextState: SimState;
  message: string;
  blockedReason?: string;
};

export type ScenarioStep = {
  id: string;
  stepNumber: string;
  phase: string;
  room: RoomId | 'GEN' | 'AOC';
  instruction: string;
  note?: string;
  targetBreaker?: BreakerId;
  targetDevice?: 'RING_KEYS' | 'GEN_KEY' | 'GEN2' | 'ATS_TMNB' | 'ELEVATOR';
  action: SimAction;
  verify: (state: SimState) => boolean;
};

export type ScenarioCategory = 'transfer' | 'restore' | 'maintenance';

export type ScenarioDef = {
  id: string;
  title: string;
  shortTitle: string;
  category: ScenarioCategory;
  reference: string;
  summary: string;
  setupPreset?: () => SimState;
  steps: ScenarioStep[];
  completionText: string;
  caveat?: string;
};

export type ViewMode = 'sld' | 'room' | 'panels';
