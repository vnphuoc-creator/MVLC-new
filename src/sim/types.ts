export type RoomId = 'LT1' | 'LT2' | 'TX_UC';

export type PowerSourceId = 'LT1_11T' | 'LT1_5T' | 'LT2_13T' | 'LT2_7T' | 'GEN2';

export type PowerOrigin = 'NONE' | 'LT1' | 'LT2' | 'GEN2';

export type RackPosition = 'CONNECTED' | 'DISCONNECTED';

export type PtbId = '01' | '02' | '04' | '03';

export type MvBayId = '441' | '435' | '437' | '443';

export type MainBreakerId = '52T11' | '52T5' | '52T7' | '52T13';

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
export type Ptb1KeyLocation = '52T11' | '52S1';
export type Ptb2KeyLocation = '52T5' | '52B1';
export type Ptb4KeyLocation = '52T7' | '52S10';
export type Ptb3KeyLocation = '52T13' | '52B2';

export type AtsPosition = 'SI' | 'OFF' | 'SII';
export type AtsMode = 'MAN' | 'AUTO' | 'LOCK';

export type MvBayMeta = {
  id: MvBayId;
  room: 'HT';
  transformer: string;
  ptb: PtbId;
  mainBreaker: MainBreakerId;
  label: string;
  sourceId: PowerSourceId;
};

export type MvBayState = {
  controlMode: 'LOCAL' | 'REMOTE';
  closed: boolean;
  position: RackPosition;
  earthClosed: boolean;
  taggedGrounded: boolean;
  taggedDoNotClose: boolean;
};

export type PrepChecklistState = {
  bay471Local: boolean;
  bay412Local: boolean;
  syncManual: boolean;
  gcm10Man: boolean;
  cooldown3Min: boolean;
};

export type AtsBusControlState = {
  lt1Mode: 'AUTO' | 'STOP_MAN';
  lt1BaResetDone: boolean;
  lt2Mode: 'AUTO' | 'STOP_MAN';
  lt2BaResetDone: boolean;
};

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
  busKeyGroup?: 'PTB1' | 'PTB2' | 'PTB4' | 'PTB3';
};

export type BreakerState = {
  closed: boolean;
  position: RackPosition;
};

export type SimState = {
  breakers: Record<BreakerId, BreakerState>;
  mvBays: Record<MvBayId, MvBayState>;
  breakerDoNotCloseTags: Record<MainBreakerId, boolean>;
  ptbOtherLoadsShed: Record<PtbId, boolean>;
  gen2Running: boolean;
  // 2 bộ khóa mạch vòng LC (dùng riêng cho LT1↔LT2 và bảo trì lẻ PTB)
  ringKeyLocation: RingKeyLocation;
  // 1 khóa liên động TX-UC (52S2 ↔ 52S3)
  genKeyLocation: GenKeyLocation;
  // Chìa khóa liên động sẵn tại các ngăn MC khi chạy MF → LT
  ptb1KeyLoc: Ptb1KeyLocation; // 2 chìa 52T11 ↔ 52S1
  ptb2KeyLoc: Ptb2KeyLocation; // 1 chìa 52T5 ↔ 52B1
  ptb4KeyLoc: Ptb4KeyLocation; // 2 chìa 52T7 ↔ 52S10
  ptb3KeyLoc: Ptb3KeyLocation; // 1 chìa 52T13 ↔ 52B2
  // Bộ điều khiển ATS-UPS / BA Controller (chỉ thao tác ở kịch bản MF → LT)
  atsBusControl: AtsBusControlState;
  // Checklist chuẩn bị trung thế & tổ máy phát (MF → LT)
  prepChecklist: PrepChecklistState;
  // ATS-TMNB (thang máy nội bộ)
  atsPosition: AtsPosition;
  atsMode: AtsMode;
  elevatorPoweredOff: boolean;
  bvhcNotes: boolean;
};

export type PowerFlowResult = {
  busPower: Record<BusId, PowerSourceId[]>;
  busOrigin: Record<BusId, PowerOrigin>;
  breakerLiveTop: Record<BreakerId, PowerOrigin>;
  breakerLiveBottom: Record<BreakerId, PowerOrigin>;
  mvOrigin: Record<MvBayId, PowerOrigin>;
  otherLoadOrigin: Record<PtbId, PowerOrigin>;
  conflicts: string[];
  isolatedPtb: PtbId[];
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
  | { type: 'SET_BREAKER_TAG'; id: MainBreakerId; tagged: boolean }
  | { type: 'SET_RING_KEYS'; target: RingKeyLocation }
  | { type: 'SET_GEN_KEY'; target: GenKeyLocation }
  | { type: 'SET_BUS_KEY'; group: 'PTB1' | 'PTB2' | 'PTB4' | 'PTB3'; target: string }
  | { type: 'SET_GEN2'; running: boolean }
  | { type: 'SET_ELEVATOR_OFF'; off: boolean }
  | { type: 'SET_ATS_MODE'; mode: AtsMode }
  | { type: 'SWITCH_ATS'; position: AtsPosition }
  | { type: 'SET_PTB_LOADS'; ptb: PtbId; shed: boolean }
  | { type: 'SET_MV_MODE'; bay: MvBayId; mode: 'LOCAL' | 'REMOTE' }
  | { type: 'OPEN_MV'; bay: MvBayId }
  | { type: 'CLOSE_MV'; bay: MvBayId }
  | { type: 'RACK_OUT_MV'; bay: MvBayId }
  | { type: 'RACK_IN_MV'; bay: MvBayId }
  | { type: 'SET_MV_EARTH'; bay: MvBayId; closed: boolean }
  | { type: 'SET_MV_TAGS'; bay: MvBayId; grounded: boolean; doNotClose: boolean }
  | { type: 'SET_ATS_BUS_MODE'; room: 'LT1' | 'LT2'; mode: 'AUTO' | 'STOP_MAN' }
  | { type: 'RESET_BA_CONTROLLER'; room: 'LT1' | 'LT2' }
  | { type: 'SET_PREP_CHECK'; field: keyof PrepChecklistState; value: boolean }
  | { type: 'CHECK_ISOLATED'; id: BreakerId };

export type ActionResult = {
  ok: boolean;
  nextState: SimState;
  message: string;
  blockedReason?: string;
};

export type SpecialDeviceKind =
  | 'RING_KEYS'
  | 'GEN_KEY'
  | 'GEN2'
  | 'ATS_TMNB'
  | 'ELEVATOR'
  | 'MV_441'
  | 'MV_435'
  | 'MV_437'
  | 'MV_443'
  | 'LOAD_PTB01'
  | 'LOAD_PTB02'
  | 'LOAD_PTB04'
  | 'LOAD_PTB03'
  | 'BUS_KEYS'
  | 'ATS_UPS_LT1'
  | 'ATS_UPS_LT2'
  | 'CHECKLIST';

export type SpecialModalKind =
  | 'GEN2'
  | 'ATS_TMNB'
  | 'RING_KEYS'
  | 'GEN_KEY'
  | 'MV_441'
  | 'MV_435'
  | 'MV_437'
  | 'MV_443'
  | 'LOAD_PTB01'
  | 'LOAD_PTB02'
  | 'LOAD_PTB04'
  | 'LOAD_PTB03'
  | 'BUS_KEYS'
  | 'ATS_UPS_LT1'
  | 'ATS_UPS_LT2'
  | 'CHECKLIST'
  | null;

export type ScenarioStep = {
  id: string;
  stepNumber: string;
  phase: string;
  room: RoomId | 'GEN' | 'AOC' | 'HT' | 'SCADA' | 'SYNC';
  instruction: string;
  note?: string;
  targetBreaker?: BreakerId;
  targetDevice?: SpecialDeviceKind;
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

export type ViewMode = 'sld' | 'room' | 'panels' | 'slides';
