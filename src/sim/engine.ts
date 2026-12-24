import type {
  ActionResult,
  BreakerId,
  BreakerMeta,
  BusId,
  MainBreakerId,
  MvBayId,
  MvBayMeta,
  PowerFlowResult,
  PowerOrigin,
  PowerSourceId,
  PtbId,
  SimAction,
  SimState,
} from './types';

export const MV_BAY_META: Record<MvBayId, MvBayMeta> = {
  '441': {
    id: '441',
    room: 'HT',
    transformer: '11T',
    ptb: '01',
    mainBreaker: '52T11',
    label: 'Ngăn 441',
    sourceId: 'LT1_11T',
  },
  '435': {
    id: '435',
    room: 'HT',
    transformer: '5T',
    ptb: '02',
    mainBreaker: '52T5',
    label: 'Ngăn 435',
    sourceId: 'LT1_5T',
  },
  '437': {
    id: '437',
    room: 'HT',
    transformer: 'T7',
    ptb: '04',
    mainBreaker: '52T7',
    label: 'Ngăn 437',
    sourceId: 'LT2_7T',
  },
  '443': {
    id: '443',
    room: 'HT',
    transformer: 'T13',
    ptb: '03',
    mainBreaker: '52T13',
    label: 'Ngăn 443',
    sourceId: 'LT2_13T',
  },
};

export const ALL_MV_BAY_IDS: MvBayId[] = ['441', '435', '437', '443'];

export const PTB_ORDER: PtbId[] = ['01', '02', '04', '03'];

export const PTB_BUS_MAP: Record<PtbId, BusId> = {
  '01': 'BUS_PTB01',
  '02': 'BUS_PTB02',
  '04': 'BUS_PTB04',
  '03': 'BUS_PTB03',
};

export const PTB_MAIN_BREAKER: Record<PtbId, MainBreakerId> = {
  '01': '52T11',
  '02': '52T5',
  '04': '52T7',
  '03': '52T13',
};

export const PTB_MV_BAY: Record<PtbId, MvBayId> = {
  '01': '441',
  '02': '435',
  '04': '437',
  '03': '443',
};

export const BREAKER_META: Record<BreakerId, BreakerMeta> = {
  '52T11': {
    id: '52T11',
    sldTag: '52T11',
    label: '52T11',
    room: 'LT1',
    panel: 'NMB-PTB-01',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA 11T (1500kVA, ngăn 441) cấp vào thanh cái NMB-PTB-01. Giữ 2 chìa khóa liên động với 52S1.',
    group: 'MAIN',
    sourceBus: 'LT1_11T',
    targetBus: 'BUS_PTB01',
    busKeyGroup: 'PTB1',
  },
  '52T5': {
    id: '52T5',
    sldTag: '52T5',
    label: '52T5',
    room: 'LT1',
    panel: 'NMB-PTB-02',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA 5T (1500kVA, ngăn 435) cấp vào thanh cái NMB-PTB-02. Giữ 1 chìa khóa liên động với 52B1.',
    group: 'MAIN',
    sourceBus: 'LT1_5T',
    targetBus: 'BUS_PTB02',
    busKeyGroup: 'PTB2',
  },
  '52B1': {
    id: '52B1',
    sldTag: '52B1',
    label: '52B1',
    room: 'LT1',
    panel: 'NMB-PTB-01 / 02',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt liên lạc thanh cái giữa NMB-PTB-01 và NMB-PTB-02. Cần 1 chìa khóa liên động từ 52T5 để đóng.',
    group: 'COUPLER',
    sourceBus: 'BUS_PTB01',
    targetBus: 'BUS_PTB02',
    busKeyGroup: 'PTB2',
  },
  '52S1': {
    id: '52S1',
    sldTag: '52S1',
    label: '52S1',
    room: 'LT1',
    panel: 'NMB-PTB-01-1',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt đầu thanh cái mạch vòng tại LT1 (bên trái NMB-PTB-01). Đóng bằng 2 chìa mạch vòng LC (khi LT1→LT2) hoặc 2 chìa từ 52T11 (khi MF→LT).',
    group: 'RING',
    sourceBus: 'BUS_PTB01',
    targetBus: 'BUS_RING_LT1',
    requiresRingKeys: true,
    busKeyGroup: 'PTB1',
  },
  '52S4': {
    id: '52S4',
    sldTag: '52S4',
    label: '52S4',
    room: 'LT1',
    panel: 'NMB-PTB-01-1',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt liên thông mạch vòng LT1 ↔ LT2 (cáp CXV 0.6/1kV 3×1C-300sq×4 đi sang NMB-PTB-04-1).',
    group: 'RING',
    sourceBus: 'BUS_RING_LT1',
    targetBus: 'BUS_RING_LT2',
  },
  '52T13': {
    id: '52T13',
    sldTag: '52T13',
    label: '52T13',
    room: 'LT2',
    panel: 'NMB-PTB-03',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA T13 (1500kVA, ngăn 443) cấp vào thanh cái NMB-PTB-03. Giữ 1 chìa khóa liên động với 52B2.',
    group: 'MAIN',
    sourceBus: 'LT2_13T',
    targetBus: 'BUS_PTB03',
    busKeyGroup: 'PTB3',
  },
  '52T7': {
    id: '52T7',
    sldTag: '52T7',
    label: '52T7',
    room: 'LT2',
    panel: 'NMB-PTB-04',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA T7 (1500kVA, ngăn 437) cấp vào thanh cái NMB-PTB-04. Giữ 2 chìa khóa liên động với 52S10.',
    group: 'MAIN',
    sourceBus: 'LT2_7T',
    targetBus: 'BUS_PTB04',
    busKeyGroup: 'PTB4',
  },
  '52B2': {
    id: '52B2',
    sldTag: '52B2',
    label: '52B2',
    room: 'LT2',
    panel: 'NMB-PTB-04 / 03',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt liên lạc thanh cái giữa NMB-PTB-04 và NMB-PTB-03. Cần 1 chìa khóa liên động từ 52T13 để đóng.',
    group: 'COUPLER',
    sourceBus: 'BUS_PTB04',
    targetBus: 'BUS_PTB03',
    busKeyGroup: 'PTB3',
  },
  '52S10': {
    id: '52S10',
    sldTag: '52S10',
    label: '52S10',
    room: 'LT2',
    panel: 'NMB-PTB-04-1',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt đầu thanh cái mạch vòng tại LT2 (bên trái NMB-PTB-04). Đóng bằng 2 chìa mạch vòng LC (khi LT2→LT1) hoặc 2 chìa từ 52T7 (khi MF→LT).',
    group: 'RING',
    sourceBus: 'BUS_PTB04',
    targetBus: 'BUS_RING_LT2',
    requiresRingKeys: true,
    busKeyGroup: 'PTB4',
  },
  '52S2': {
    id: '52S2',
    sldTag: '52S2',
    label: '52S2',
    room: 'TX_UC',
    panel: 'TX-UC (T4 / 434)',
    rating: 'ACB · Liên động 52S3',
    description: 'Máy cắt nhánh bình thường từ MBA T4 (ngăn 434, thanh cái C42) tới điểm chung D2 / MC 604. Dùng chung 01 khóa liên động với 52S3.',
    group: 'TXUC',
    sourceBus: 'LT1_11T',
    targetBus: 'BUS_TXUC_GRID',
    requiresGenKey: true,
  },
  '52S3': {
    id: '52S3',
    sldTag: '52S3',
    label: '52S3',
    room: 'TX_UC',
    panel: 'TX-UC (D2 / 604)',
    rating: 'ACB · Liên động 52S2',
    description: 'Máy cắt cấp nguồn từ Máy phát số 2 (D2, qua MC 604) sang thanh cái mạch vòng LT1 (giữa 52S1 và 52S4). Phải cắt 52S2 và chuyển khóa liên động trước khi đóng.',
    group: 'TXUC',
    sourceBus: 'GEN2',
    targetBus: 'BUS_RING_LT1',
    requiresGenKey: true,
  },

  // MTS-LC1&3
  'LC1-QM1': {
    id: 'LC1-QM1',
    sldTag: 'Q1.1',
    label: 'LC1-QM1',
    room: 'LT1',
    panel: 'MTS-LC1&3',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn thanh cái NMB-PTB-01 cấp cho trục phụ tải LC1.',
    group: 'MTS',
    lcChannel: 1,
    mtsRole: 'QM1',
    pairId: 'LC1-QM2',
    sourceBus: 'BUS_PTB01',
    targetBus: 'LOAD_LC1',
  },
  'LC1-QM2': {
    id: 'LC1-QM2',
    sldTag: 'Q1.2',
    label: 'LC1-QM2',
    room: 'LT1',
    panel: 'MTS-LC1&3',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (LT1 Ring Bus) cấp cho trục phụ tải LC1.',
    group: 'MTS',
    lcChannel: 1,
    mtsRole: 'QM2',
    pairId: 'LC1-QM1',
    sourceBus: 'BUS_RING_LT1',
    targetBus: 'LOAD_LC1',
  },
  'LC3-QM1': {
    id: 'LC3-QM1',
    sldTag: 'Q3.1',
    label: 'LC3-QM1',
    room: 'LT1',
    panel: 'MTS-LC1&3',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn thanh cái NMB-PTB-01 cấp cho trục phụ tải LC3.',
    group: 'MTS',
    lcChannel: 3,
    mtsRole: 'QM1',
    pairId: 'LC3-QM2',
    sourceBus: 'BUS_PTB01',
    targetBus: 'LOAD_LC3',
  },
  'LC3-QM2': {
    id: 'LC3-QM2',
    sldTag: 'Q3.2',
    label: 'LC3-QM2',
    room: 'LT1',
    panel: 'MTS-LC1&3',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (LT1 Ring Bus) cấp cho trục phụ tải LC3.',
    group: 'MTS',
    lcChannel: 3,
    mtsRole: 'QM2',
    pairId: 'LC3-QM1',
    sourceBus: 'BUS_RING_LT1',
    targetBus: 'LOAD_LC3',
  },

  // MTS-LC2&4
  'LC2-QM1': {
    id: 'LC2-QM1',
    sldTag: 'Q2.1',
    label: 'LC2-QM1',
    room: 'LT1',
    panel: 'MTS-LC2&4',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn thanh cái NMB-PTB-02 cấp cho trục phụ tải LC2.',
    group: 'MTS',
    lcChannel: 2,
    mtsRole: 'QM1',
    pairId: 'LC2-QM2',
    sourceBus: 'BUS_PTB02',
    targetBus: 'LOAD_LC2',
  },
  'LC2-QM2': {
    id: 'LC2-QM2',
    sldTag: 'Q2.2',
    label: 'LC2-QM2',
    room: 'LT1',
    panel: 'MTS-LC2&4',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (cáp 16c×CXV-150mm² từ LT1 Ring Bus) cấp cho LC2.',
    group: 'MTS',
    lcChannel: 2,
    mtsRole: 'QM2',
    pairId: 'LC2-QM1',
    sourceBus: 'BUS_RING_LT1',
    targetBus: 'LOAD_LC2',
  },
  'LC4-QM1': {
    id: 'LC4-QM1',
    sldTag: 'Q4.1',
    label: 'LC4-QM1',
    room: 'LT1',
    panel: 'MTS-LC2&4',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn thanh cái NMB-PTB-02 cấp cho trục phụ tải LC4.',
    group: 'MTS',
    lcChannel: 4,
    mtsRole: 'QM1',
    pairId: 'LC4-QM2',
    sourceBus: 'BUS_PTB02',
    targetBus: 'LOAD_LC4',
  },
  'LC4-QM2': {
    id: 'LC4-QM2',
    sldTag: 'Q4.2',
    label: 'LC4-QM2',
    room: 'LT1',
    panel: 'MTS-LC2&4',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (cáp 16c×CXV-150mm² từ LT1 Ring Bus) cấp cho LC4.',
    group: 'MTS',
    lcChannel: 4,
    mtsRole: 'QM2',
    pairId: 'LC4-QM1',
    sourceBus: 'BUS_RING_LT1',
    targetBus: 'LOAD_LC4',
  },

  // MTS-LC5&6 (PTB-04)
  'LC5-QM1': {
    id: 'LC5-QM1',
    sldTag: 'Q5.1',
    label: 'LC5-QM1',
    room: 'LT2',
    panel: 'MTS-LC5&6',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn chính từ thanh cái NMB-PTB-04 (MBA T7, ngăn 437, 52T7) cấp cho LC5.',
    group: 'MTS',
    lcChannel: 5,
    mtsRole: 'QM1',
    pairId: 'LC5-QM2',
    sourceBus: 'BUS_PTB04',
    targetBus: 'LOAD_LC5',
  },
  'LC5-QM2': {
    id: 'LC5-QM2',
    sldTag: 'Q5.2',
    label: 'LC5-QM2',
    room: 'LT2',
    panel: 'MTS-LC5&6',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (LT2 Ring Bus) cấp cho trục phụ tải LC5.',
    group: 'MTS',
    lcChannel: 5,
    mtsRole: 'QM2',
    pairId: 'LC5-QM1',
    sourceBus: 'BUS_RING_LT2',
    targetBus: 'LOAD_LC5',
  },
  'LC6-QM1': {
    id: 'LC6-QM1',
    sldTag: 'Q6.1',
    label: 'LC6-QM1',
    room: 'LT2',
    panel: 'MTS-LC5&6',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn chính từ thanh cái NMB-PTB-04 (MBA T7, ngăn 437, 52T7) cấp cho LC6.',
    group: 'MTS',
    lcChannel: 6,
    mtsRole: 'QM1',
    pairId: 'LC6-QM2',
    sourceBus: 'BUS_PTB04',
    targetBus: 'LOAD_LC6',
  },
  'LC6-QM2': {
    id: 'LC6-QM2',
    sldTag: 'Q6.2',
    label: 'LC6-QM2',
    room: 'LT2',
    panel: 'MTS-LC5&6',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (LT2 Ring Bus) cấp cho trục phụ tải LC6.',
    group: 'MTS',
    lcChannel: 6,
    mtsRole: 'QM2',
    pairId: 'LC6-QM1',
    sourceBus: 'BUS_RING_LT2',
    targetBus: 'LOAD_LC6',
  },

  // MTS-LC7 (PTB-03)
  'LC7-QM1': {
    id: 'LC7-QM1',
    sldTag: 'Q7.1',
    label: 'LC7-QM1',
    room: 'LT2',
    panel: 'MTS-LC7',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn chính từ thanh cái NMB-PTB-03 (MBA T13, ngăn 443, 52T13) cấp cho LC7.',
    group: 'MTS',
    lcChannel: 7,
    mtsRole: 'QM1',
    pairId: 'LC7-QM2',
    sourceBus: 'BUS_PTB03',
    targetBus: 'LOAD_LC7',
  },
  'LC7-QM2': {
    id: 'LC7-QM2',
    sldTag: 'Q7.2',
    label: 'LC7-QM2',
    room: 'LT2',
    panel: 'MTS-LC7',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn dự phòng mạch vòng (cáp 16c×CXV-150mm² từ LT2 Ring Bus) cấp cho LC7.',
    group: 'MTS',
    lcChannel: 7,
    mtsRole: 'QM2',
    pairId: 'LC7-QM1',
    sourceBus: 'BUS_RING_LT2',
    targetBus: 'LOAD_LC7',
  },
};

export const ALL_BREAKER_IDS = Object.keys(BREAKER_META) as BreakerId[];

export const INITIAL_LC_LOADS: Record<string, number> = {
  LOAD_LC1: 312,
  LOAD_LC2: 386,
  LOAD_LC3: 294,
  LOAD_LC4: 348,
  LOAD_LC5: 276,
  LOAD_LC6: 358,
  LOAD_LC7: 264,
  LOAD_TMNB: 42,
};

const normalMvBay = () => ({
  controlMode: 'LOCAL' as const,
  closed: true,
  position: 'CONNECTED' as const,
  earthClosed: false,
  taggedGrounded: false,
  taggedDoNotClose: false,
});

export const createNormalState = (): SimState => ({
  breakers: {
    '52T11': { closed: true, position: 'CONNECTED' },
    '52T5': { closed: true, position: 'CONNECTED' },
    '52B1': { closed: false, position: 'DISCONNECTED' },
    '52S1': { closed: false, position: 'DISCONNECTED' },
    '52S4': { closed: false, position: 'DISCONNECTED' },
    '52T13': { closed: true, position: 'CONNECTED' },
    '52T7': { closed: true, position: 'CONNECTED' },
    '52B2': { closed: false, position: 'DISCONNECTED' },
    '52S10': { closed: false, position: 'DISCONNECTED' },
    '52S2': { closed: true, position: 'CONNECTED' },
    '52S3': { closed: false, position: 'DISCONNECTED' },
    'LC1-QM1': { closed: true, position: 'CONNECTED' },
    'LC1-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC3-QM1': { closed: true, position: 'CONNECTED' },
    'LC3-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC2-QM1': { closed: true, position: 'CONNECTED' },
    'LC2-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC4-QM1': { closed: true, position: 'CONNECTED' },
    'LC4-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC5-QM1': { closed: true, position: 'CONNECTED' },
    'LC5-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC6-QM1': { closed: true, position: 'CONNECTED' },
    'LC6-QM2': { closed: false, position: 'DISCONNECTED' },
    'LC7-QM1': { closed: true, position: 'CONNECTED' },
    'LC7-QM2': { closed: false, position: 'DISCONNECTED' },
  },
  mvBays: {
    '441': normalMvBay(),
    '435': normalMvBay(),
    '437': normalMvBay(),
    '443': normalMvBay(),
  },
  breakerDoNotCloseTags: {
    '52T11': false,
    '52T5': false,
    '52T7': false,
    '52T13': false,
  },
  ptbOtherLoadsShed: {
    '01': false,
    '02': false,
    '04': false,
    '03': false,
  },
  gen2Running: false,
  ringKeyLocation: 'AOC',
  genKeyLocation: '52S2',
  ptb1KeyLoc: '52T11',
  ptb2KeyLoc: '52T5',
  ptb4KeyLoc: '52T7',
  ptb3KeyLoc: '52T13',
  atsBusControl: {
    lt1Mode: 'AUTO',
    lt1BaResetDone: false,
    lt2Mode: 'AUTO',
    lt2BaResetDone: false,
  },
  prepChecklist: {
    bay471Local: false,
    bay412Local: false,
    syncManual: false,
    gcm10Man: false,
    cooldown3Min: false,
  },
  atsPosition: 'SI',
  atsMode: 'MAN',
  elevatorPoweredOff: false,
  bvhcNotes: true,
});

function sourceToOrigin(src: PowerSourceId): PowerOrigin {
  if (src === 'LT1_11T' || src === 'LT1_5T') return 'LT1';
  if (src === 'LT2_13T' || src === 'LT2_7T') return 'LT2';
  return 'GEN2';
}

function originsFromSources(sources: PowerSourceId[]): PowerOrigin {
  if (sources.length === 0) return 'NONE';
  if (sources.some((s) => s === 'GEN2')) return 'GEN2';
  if (sources.some((s) => s === 'LT1_11T' || s === 'LT1_5T')) return 'LT1';
  return 'LT2';
}

export function isMvBayEnergizingTransformer(bayId: MvBayId, state: SimState): boolean {
  const bay = state.mvBays[bayId];
  return bay.closed && bay.position === 'CONNECTED' && !bay.earthClosed;
}

export function isEnergizedSource(id: PowerSourceId, state: SimState): boolean {
  if (id === 'GEN2') return state.gen2Running;
  if (id === 'LT1_11T') return isMvBayEnergizingTransformer('441', state);
  if (id === 'LT1_5T') return isMvBayEnergizingTransformer('435', state);
  if (id === 'LT2_7T') return isMvBayEnergizingTransformer('437', state);
  if (id === 'LT2_13T') return isMvBayEnergizingTransformer('443', state);
  return false;
}

export function computePowerFlow(state: SimState): PowerFlowResult {
  const buses: BusId[] = [
    'BUS_PTB01',
    'BUS_PTB02',
    'BUS_PTB03',
    'BUS_PTB04',
    'BUS_RING_LT1',
    'BUS_RING_LT2',
    'BUS_TXUC_GRID',
    'BUS_TXUC_GEN',
    'LOAD_LC1',
    'LOAD_LC2',
    'LOAD_LC3',
    'LOAD_LC4',
    'LOAD_LC5',
    'LOAD_LC6',
    'LOAD_LC7',
    'LOAD_TMNB',
  ];

  const busSets: Record<BusId, Set<PowerSourceId>> = {} as Record<BusId, Set<PowerSourceId>>;
  for (const b of buses) busSets[b] = new Set();

  const adj: Record<BusId, BusId[]> = {} as Record<BusId, BusId[]>;
  for (const b of buses) adj[b] = [];

  const addEdge = (a: BusId, b: BusId) => {
    adj[a].push(b);
    adj[b].push(a);
  };

  const seeds: { source: PowerSourceId; bus: BusId }[] = [];

  for (const id of ALL_BREAKER_IDS) {
    const meta = BREAKER_META[id];
    const br = state.breakers[id];
    if (!br.closed || br.position !== 'CONNECTED') continue;

    if (
      meta.sourceBus === 'LT1_11T' ||
      meta.sourceBus === 'LT1_5T' ||
      meta.sourceBus === 'LT2_13T' ||
      meta.sourceBus === 'LT2_7T' ||
      meta.sourceBus === 'GEN2'
    ) {
      if (isEnergizedSource(meta.sourceBus, state)) {
        seeds.push({ source: meta.sourceBus, bus: meta.targetBus });
      }
    } else {
      addEdge(meta.sourceBus, meta.targetBus);
    }
  }

  // ATS-TMNB connects either BUS_PTB02 (SI) or BUS_RING_LT1 (SII) to LOAD_TMNB
  if (state.atsPosition === 'SI') {
    addEdge('BUS_PTB02', 'LOAD_TMNB');
  } else if (state.atsPosition === 'SII') {
    addEdge('BUS_RING_LT1', 'LOAD_TMNB');
  }

  if (state.gen2Running) {
    seeds.push({ source: 'GEN2', bus: 'BUS_TXUC_GEN' });
  }

  for (const seed of seeds) {
    const visited = new Set<BusId>();
    const queue: BusId[] = [seed.bus];
    visited.add(seed.bus);
    busSets[seed.bus].add(seed.source);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj[cur]) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          busSets[nxt].add(seed.source);
          queue.push(nxt);
        }
      }
    }
  }

  const busPower = {} as Record<BusId, PowerSourceId[]>;
  const busOrigin = {} as Record<BusId, PowerOrigin>;
  for (const b of buses) {
    const list = Array.from(busSets[b]);
    busPower[b] = list;
    busOrigin[b] = originsFromSources(list);
  }

  const mvOrigin: Record<MvBayId, PowerOrigin> = {
    '441': isMvBayEnergizingTransformer('441', state) ? 'LT1' : 'NONE',
    '435': isMvBayEnergizingTransformer('435', state) ? 'LT1' : 'NONE',
    '437': isMvBayEnergizingTransformer('437', state) ? 'LT2' : 'NONE',
    '443': isMvBayEnergizingTransformer('443', state) ? 'LT2' : 'NONE',
  };

  const otherLoadOrigin: Record<PtbId, PowerOrigin> = {
    '01': state.ptbOtherLoadsShed['01'] ? 'NONE' : busOrigin.BUS_PTB01,
    '02': state.ptbOtherLoadsShed['02'] ? 'NONE' : busOrigin.BUS_PTB02,
    '04': state.ptbOtherLoadsShed['04'] ? 'NONE' : busOrigin.BUS_PTB04,
    '03': state.ptbOtherLoadsShed['03'] ? 'NONE' : busOrigin.BUS_PTB03,
  };

  const conflicts: string[] = [];
  for (const b of buses) {
    const origins = new Set(busPower[b].map(sourceToOrigin));
    if (origins.size > 1) {
      conflicts.push(`Cảnh báo: Thanh cái ${b} đang nhận đồng thời nhiều nguồn khác nhau (${Array.from(origins).join(', ')})!`);
    }
  }

  const breakerLiveTop = {} as Record<BreakerId, PowerOrigin>;
  const breakerLiveBottom = {} as Record<BreakerId, PowerOrigin>;
  for (const id of ALL_BREAKER_IDS) {
    const meta = BREAKER_META[id];
    if (
      meta.sourceBus === 'LT1_11T' ||
      meta.sourceBus === 'LT1_5T' ||
      meta.sourceBus === 'LT2_13T' ||
      meta.sourceBus === 'LT2_7T' ||
      meta.sourceBus === 'GEN2'
    ) {
      breakerLiveTop[id] = isEnergizedSource(meta.sourceBus, state)
        ? sourceToOrigin(meta.sourceBus)
        : 'NONE';
    } else {
      breakerLiveTop[id] = busOrigin[meta.sourceBus];
    }
    breakerLiveBottom[id] = busOrigin[meta.targetBus];
  }

  const isolatedPtb: PtbId[] = [];
  if (busOrigin.BUS_PTB01 === 'NONE') isolatedPtb.push('01');
  if (busOrigin.BUS_PTB02 === 'NONE') isolatedPtb.push('02');
  if (busOrigin.BUS_PTB04 === 'NONE') isolatedPtb.push('04');
  if (busOrigin.BUS_PTB03 === 'NONE') isolatedPtb.push('03');

  const lcBuses: { key: BusId; label: string }[] = [
    { key: 'LOAD_LC1', label: 'LC1' },
    { key: 'LOAD_LC2', label: 'LC2' },
    { key: 'LOAD_LC3', label: 'LC3' },
    { key: 'LOAD_LC4', label: 'LC4' },
    { key: 'LOAD_LC5', label: 'LC5' },
    { key: 'LOAD_LC6', label: 'LC6' },
    { key: 'LOAD_LC7', label: 'LC7' },
  ];
  const unpoweredLcs = lcBuses.filter((x) => busOrigin[x.key] === 'NONE').map((x) => x.label);

  const loadAmps: Record<string, number> = {};
  for (const key of Object.keys(INITIAL_LC_LOADS)) {
    const b = key as BusId;
    if (b === 'LOAD_TMNB' && state.elevatorPoweredOff) {
      loadAmps[key] = 0;
    } else {
      loadAmps[key] = busOrigin[b] !== 'NONE' ? INITIAL_LC_LOADS[key] : 0;
    }
  }

  return {
    busPower,
    busOrigin,
    breakerLiveTop,
    breakerLiveBottom,
    mvOrigin,
    otherLoadOrigin,
    conflicts,
    isolatedPtb,
    energizedLcCount: 7 - unpoweredLcs.length,
    unpoweredLcs,
    loadAmps,
  };
}

export function cloneState(state: SimState): SimState {
  const breakers = {} as Record<BreakerId, { closed: boolean; position: 'CONNECTED' | 'DISCONNECTED' }>;
  for (const id of ALL_BREAKER_IDS) {
    breakers[id] = { ...state.breakers[id] };
  }
  const mvBays = {} as SimState['mvBays'];
  for (const id of ALL_MV_BAY_IDS) {
    mvBays[id] = { ...state.mvBays[id] };
  }
  return {
    ...state,
    breakers,
    mvBays,
    breakerDoNotCloseTags: { ...state.breakerDoNotCloseTags },
    ptbOtherLoadsShed: { ...state.ptbOtherLoadsShed },
    atsBusControl: { ...state.atsBusControl },
    prepChecklist: { ...state.prepChecklist },
  };
}

function getBusKeyStatus(state: SimState, group: 'PTB1' | 'PTB2' | 'PTB4' | 'PTB3'): {
  a: BreakerId;
  b: BreakerId;
  loc: BreakerId;
  label: string;
} {
  if (group === 'PTB1') return { a: '52T11', b: '52S1', loc: state.ptb1KeyLoc, label: '02 khóa liên động 52T11↔52S1' };
  if (group === 'PTB2') return { a: '52T5', b: '52B1', loc: state.ptb2KeyLoc, label: '01 khóa liên động 52T5↔52B1' };
  if (group === 'PTB4') return { a: '52T7', b: '52S10', loc: state.ptb4KeyLoc, label: '02 khóa liên động 52T7↔52S10' };
  return { a: '52T13', b: '52B2', loc: state.ptb3KeyLoc, label: '01 khóa liên động 52T13↔52B2' };
}

export function applySimAction(state: SimState, action: SimAction): ActionResult {
  const next = cloneState(state);

  switch (action.type) {
    case 'CHECK_ISOLATED': {
      const br = state.breakers[action.id];
      if (!br.closed && br.position === 'DISCONNECTED') {
        return {
          ok: true,
          nextState: next,
          message: `Đã kiểm tra ${action.id}: trạng thái MỞ (OFF) và vị trí NGẮT (Disconnected).`,
        };
      }
      return {
        ok: false,
        nextState: state,
        message: `${action.id} chưa được cô lập hoàn toàn.`,
        blockedReason: `Máy cắt ${action.id} hiện đang ${br.closed ? 'ĐÓNG (ON)' : 'ở vị trí LÀM VIỆC (Connected)'}. Cần Cắt (OFF) và quay ra Ngắt (Disconnected) trước.`,
      };
    }

    case 'SET_PREP_CHECK': {
      next.prepChecklist[action.field] = action.value;
      const labels: Record<keyof SimState['prepChecklist'], string> = {
        bay471Local: 'Ngăn lộ 471 (Phòng HT): khóa điều khiển ở vị trí Local',
        bay412Local: 'Ngăn lộ 412 (Phòng HT): khóa điều khiển ở vị trí Local',
        syncManual: 'Màn hình Master (SYNC): chọn chế độ Manual',
        gcm10Man: 'Bộ GCM10 máy số 2 (SYNC): chuyển sang chế độ Man',
        cooldown3Min: 'Máy phát số 2 (GEN): cài COOLDOWN DURATION từ 0 → 3 phút',
      };
      return {
        ok: true,
        nextState: next,
        message: `${action.value ? 'Đã xác nhận' : 'Bỏ xác nhận'}: ${labels[action.field]}.`,
      };
    }

    case 'SET_ATS_BUS_MODE': {
      if (action.room === 'LT1') {
        next.atsBusControl.lt1Mode = action.mode;
        if (action.mode === 'STOP_MAN') next.atsBusControl.lt1BaResetDone = false;
      } else {
        next.atsBusControl.lt2Mode = action.mode;
        if (action.mode === 'STOP_MAN') next.atsBusControl.lt2BaResetDone = false;
      }
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển bộ ATS (${action.room === 'LT1' ? 'LT1 · UPS-LTG / PTB-01&02' : 'LT2 · UPS-EQPT / PTB-04&03'}) sang ${action.mode === 'STOP_MAN' ? 'Stop/Man' : 'Auto'}.`,
      };
    }

    case 'RESET_BA_CONTROLLER': {
      if (action.room === 'LT1') {
        next.atsBusControl.lt1BaResetDone = true;
        next.atsBusControl.lt1Mode = 'AUTO';
      } else {
        next.atsBusControl.lt2BaResetDone = true;
        next.atsBusControl.lt2Mode = 'AUTO';
      }
      return {
        ok: true,
        nextState: next,
        message: `Tại bộ BA Controller (${action.room}): đã chuyển núm xoay về N rồi điều chỉnh lại về Auto.`,
      };
    }

    case 'SET_PTB_LOADS': {
      next.ptbOtherLoadsShed[action.ptb] = action.shed;
      return {
        ok: true,
        nextState: next,
        message: action.shed
          ? `Đã sa thải toàn bộ phụ tải nhánh NMB-PTB-${action.ptb}.`
          : `Đã tái lập phụ tải nhánh NMB-PTB-${action.ptb} (không bật AHF và tụ bù).`,
      };
    }

    case 'SET_BREAKER_TAG': {
      if (action.tagged && (state.breakers[action.id].closed || state.breakers[action.id].position !== 'DISCONNECTED')) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể treo bảng "Cấm đóng điện" tại ${action.id}!`,
          blockedReason: `Cần CẮT (OFF) và quay máy cắt ${action.id} ra vị trí cách ly (Disconnected) trước khi treo bảng.`,
        };
      }
      next.breakerDoNotCloseTags[action.id] = action.tagged;
      return {
        ok: true,
        nextState: next,
        message: action.tagged
          ? `Đã treo bảng "Cấm đóng điện" tại máy cắt ${action.id}.`
          : `Đã tháo bảng "Cấm đóng điện" tại máy cắt ${action.id}.`,
      };
    }

    case 'OPEN_BREAKER': {
      const br = next.breakers[action.id];
      if (!br.closed) {
        return {
          ok: true,
          nextState: next,
          message: `${action.id} đã ở trạng thái MỞ (OFF).`,
        };
      }
      br.closed = false;
      return {
        ok: true,
        nextState: next,
        message: `Đã CẮT (OFF) máy cắt ${action.id}.`,
      };
    }

    case 'RACK_OUT': {
      const br = next.breakers[action.id];
      if (br.closed) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể quay ra ${action.id}!`,
          blockedReason: `Khóa an toàn cơ khí: Máy cắt ${action.id} đang ĐÓNG (ON). Phải CẮT (OFF) trước khi quay ra vị trí Ngắt (Disconnected).`,
        };
      }
      if (br.position === 'DISCONNECTED') {
        return {
          ok: true,
          nextState: next,
          message: `${action.id} đã ở vị trí NGẮT (Disconnected).`,
        };
      }
      br.position = 'DISCONNECTED';
      return {
        ok: true,
        nextState: next,
        message: `Đã quay máy cắt ${action.id} ra vị trí NGẮT (Disconnected).`,
      };
    }

    case 'RACK_IN': {
      const br = next.breakers[action.id];
      if (br.closed) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể thao tác xe đẩy ${action.id}!`,
          blockedReason: `Máy cắt ${action.id} phải ở trạng thái MỞ (OFF) mới được quay vào vị trí làm việc.`,
        };
      }
      if (
        (action.id === '52T11' || action.id === '52T5' || action.id === '52T7' || action.id === '52T13') &&
        state.breakerDoNotCloseTags[action.id]
      ) {
        return {
          ok: false,
          nextState: state,
          message: `Đang có bảng "Cấm đóng điện" tại ${action.id}!`,
          blockedReason: `Phải tháo bảng "Cấm đóng điện" tại ${action.id} trước khi quay máy cắt vào vị trí làm việc.`,
        };
      }
      if (br.position === 'CONNECTED') {
        return {
          ok: true,
          nextState: next,
          message: `${action.id} đã ở vị trí làm việc (Connected).`,
        };
      }
      br.position = 'CONNECTED';
      return {
        ok: true,
        nextState: next,
        message: `Đã quay máy cắt ${action.id} vào vị trí làm việc (Connected).`,
      };
    }

    case 'CLOSE_BREAKER': {
      const meta = BREAKER_META[action.id];
      const br = next.breakers[action.id];

      if (br.position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Không thể đóng ${action.id}!`,
          blockedReason: `Máy cắt ${action.id} đang ở vị trí NGẮT (Disconnected). Hãy quay máy cắt vào vị trí làm việc (Connected) trước.`,
        };
      }
      if (
        (action.id === '52T11' || action.id === '52T5' || action.id === '52T7' || action.id === '52T13') &&
        state.breakerDoNotCloseTags[action.id]
      ) {
        return {
          ok: false,
          nextState: state,
          message: `Đang có bảng "Cấm đóng điện" tại ${action.id}!`,
          blockedReason: `Phải tháo bảng "Cấm đóng điện" trước khi đóng máy cắt ${action.id}.`,
        };
      }
      if (br.closed) {
        return {
          ok: true,
          nextState: next,
          message: `${action.id} đã ở trạng thái ĐÓNG (ON).`,
        };
      }

      // MTS mechanical interlock: never close both QM1 and QM2
      if (meta.pairId && next.breakers[meta.pairId].closed) {
        return {
          ok: false,
          nextState: state,
          message: `Bị chặn bởi khóa liên động tủ ${meta.panel}!`,
          blockedReason: `Máy cắt ${meta.pairId} đang ĐÓNG. Phải CẮT và quay ra vị trí Ngắt (Disconnected) trước khi đóng ${action.id}.`,
        };
      }

      // Interlock keys for main incoming breakers (52T11, 52T5, 52T7, 52T13) and couplers (52B1, 52B2)
      if (action.id === '52T11' && state.ptb1KeyLoc !== '52T11') {
        return {
          ok: false,
          nextState: state,
          message: `Thiếu 2 chìa khóa liên động tại 52T11!`,
          blockedReason: `2 chìa khóa liên động 52T11↔52S1 hiện đang cắm ở ${state.ptb1KeyLoc}. Phải cắt/ngắt 52S1 và trả khóa về 52T11.`,
        };
      }
      if (action.id === '52T5' && state.ptb2KeyLoc !== '52T5') {
        return {
          ok: false,
          nextState: state,
          message: `Thiếu 1 chìa khóa liên động tại 52T5!`,
          blockedReason: `Khóa liên động 52T5↔52B1 hiện đang cắm ở ${state.ptb2KeyLoc}. Phải cắt/ngắt 52B1 và trả khóa về 52T5.`,
        };
      }
      if (action.id === '52B1' && state.ptb2KeyLoc !== '52B1') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa chuyển khóa liên động từ 52T5 sang 52B1!`,
          blockedReason: `Khóa liên động 52T5↔52B1 đang ở 52T5. Phải cắt/ngắt 52T5 rồi chuyển 01 khóa sang 52B1 mới đóng được 52B1.`,
        };
      }
      if (action.id === '52T7' && state.ptb4KeyLoc !== '52T7') {
        return {
          ok: false,
          nextState: state,
          message: `Thiếu 2 chìa khóa liên động tại 52T7!`,
          blockedReason: `2 chìa khóa liên động 52T7↔52S10 hiện đang cắm ở ${state.ptb4KeyLoc}. Phải cắt/ngắt 52S10 và trả khóa về 52T7.`,
        };
      }
      if (action.id === '52T13' && state.ptb3KeyLoc !== '52T13') {
        return {
          ok: false,
          nextState: state,
          message: `Thiếu 1 chìa khóa liên động tại 52T13!`,
          blockedReason: `Khóa liên động 52T13↔52B2 hiện đang cắm ở ${state.ptb3KeyLoc}. Phải cắt/ngắt 52B2 và trả khóa về 52T13.`,
        };
      }
      if (action.id === '52B2' && state.ptb3KeyLoc !== '52B2') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa chuyển khóa liên động từ 52T13 sang 52B2!`,
          blockedReason: `Khóa liên động 52T13↔52B2 đang ở 52T13. Phải cắt/ngắt 52T13 rồi chuyển 01 khóa sang 52B2 mới đóng được 52B2.`,
        };
      }

      // Ring breakers 52S1 & 52S10: accept EITHER the 2 dedicated LC ring keys (LT1↔LT2) OR the 2 busbar interlock keys (MF→LT)
      if (action.id === '52S1') {
        const hasRingKeys = state.ringKeyLocation === '52S1';
        const hasBusKeys = state.ptb1KeyLoc === '52S1';
        if (!hasRingKeys && !hasBusKeys) {
          return {
            ok: false,
            nextState: state,
            message: `Chưa có 2 chìa khóa liên động tại 52S1!`,
            blockedReason: `Để đóng 52S1: cắm 2 chìa khóa mạch vòng LC (chế độ LT1→LT2), HOẶC cắt/ngắt 52T11 rồi chuyển 2 khóa liên động sang 52S1 (chế độ MF→LT).`,
          };
        }
      }
      if (action.id === '52S10') {
        const hasRingKeys = state.ringKeyLocation === '52S10';
        const hasBusKeys = state.ptb4KeyLoc === '52S10';
        if (!hasRingKeys && !hasBusKeys) {
          return {
            ok: false,
            nextState: state,
            message: `Chưa có 2 chìa khóa liên động tại 52S10!`,
            blockedReason: `Để đóng 52S10: cắm 2 chìa khóa mạch vòng LC (chế độ LT2→LT1), HOẶC cắt/ngắt 52T7 rồi chuyển 2 khóa liên động sang 52S10 (chế độ MF→LT).`,
          };
        }
      }

      // TX-UC 52S2 / 52S3 interlock
      if (action.id === '52S3') {
        if (state.genKeyLocation !== '52S3') {
          return {
            ok: false,
            nextState: state,
            message: `Chưa chuyển khóa liên động sang 52S3!`,
            blockedReason: `Khóa liên động TX-UC đang nằm ở 52S2. Phải cắt/ngắt 52S2 rồi chuyển 01 khóa liên động sang 52S3 trước khi đóng.`,
          };
        }
        if (state.breakers['52S2'].closed) {
          return {
            ok: false,
            nextState: state,
            message: `52S2 đang ĐÓNG!`,
            blockedReason: `Không thể đóng đồng thời 52S2 và 52S3 tại phòng TX-UC.`,
          };
        }
        if (!state.gen2Running) {
          return {
            ok: false,
            nextState: state,
            message: `Máy phát số 2 chưa chạy!`,
            blockedReason: `Cần nhấn RUN Máy phát số 2 (phòng GEN) trước khi đóng 52S3 cấp điện mạch vòng.`,
          };
        }
      }
      if (action.id === '52S2' && state.genKeyLocation !== '52S2') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa chuyển khóa liên động về 52S2!`,
          blockedReason: `Khóa liên động TX-UC đang nằm ở 52S3. Phải cắt/ngắt 52S3 và chuyển khóa về 52S2 trước khi đóng.`,
        };
      }

      // Simulate closing this breaker via live BFS to guarantee zero conflicting sources (no paralleling LT1/LT2/GEN2)
      br.closed = true;
      const simFlow = computePowerFlow(next);
      if (simFlow.conflicts.length > 0) {
        return {
          ok: false,
          nextState: state,
          message: `Bị chặn: Nguy cơ hòa đồng bộ trái phép!`,
          blockedReason: simFlow.conflicts[0],
        };
      }

      return {
        ok: true,
        nextState: next,
        message: `Đã ĐÓNG (ON) máy cắt ${action.id}.`,
      };
    }

    case 'SET_RING_KEYS': {
      if (action.target === state.ringKeyLocation) {
        return { ok: true, nextState: next, message: `2 chìa khóa mạch vòng đã ở vị trí ${action.target}.` };
      }
      if (state.ringKeyLocation === '52S1' && (state.breakers['52S1'].closed || state.breakers['52S1'].position === 'CONNECTED')) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể rút 2 chìa khóa khỏi 52S1!`,
          blockedReason: `Phải CẮT (OFF) và quay máy cắt 52S1 ra vị trí Ngắt (Disconnected) trước khi thu hồi 2 chìa khóa mạch vòng.`,
        };
      }
      if (state.ringKeyLocation === '52S10' && (state.breakers['52S10'].closed || state.breakers['52S10'].position === 'CONNECTED')) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể rút 2 chìa khóa khỏi 52S10!`,
          blockedReason: `Phải CẮT (OFF) và quay máy cắt 52S10 ra vị trí Ngắt (Disconnected) trước khi thu hồi 2 chìa khóa mạch vòng.`,
        };
      }
      if (action.target === '52S1' && state.breakers['52S1'].position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa quay 52S1 vào vị trí làm việc!`,
          blockedReason: `Quay máy cắt 52S1 vào vị trí làm việc (Connected) trước khi cắm 2 chìa khóa mạch vòng.`,
        };
      }
      if (action.target === '52S10' && state.breakers['52S10'].position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa quay 52S10 vào vị trí làm việc!`,
          blockedReason: `Quay máy cắt 52S10 vào vị trí làm việc (Connected) trước khi cắm 2 chìa khóa mạch vòng.`,
        };
      }
      next.ringKeyLocation = action.target;
      const destLabel = action.target === 'AOC' ? 'AOC (tủ lưu giữ)' : action.target === '52S1' ? 'máy cắt 52S1 (LT1)' : 'máy cắt 52S10 (LT2)';
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển 2 chìa khóa mạch vòng LC đến ${destLabel}.`,
      };
    }

    case 'SET_BUS_KEY': {
      const info = getBusKeyStatus(state, action.group);
      const target = action.target as BreakerId;
      if (target !== info.a && target !== info.b) {
        return { ok: false, nextState: state, message: `Đích chuyển khóa không hợp lệ.` };
      }
      if (info.loc === target) {
        return { ok: true, nextState: next, message: `${info.label} đã ở ${target}.` };
      }
      const from = info.loc;
      if (state.breakers[from].closed || state.breakers[from].position === 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Không thể rút khóa liên động từ ${from}!`,
          blockedReason: `Phải CẮT (OFF) và quay máy cắt ${from} ra vị trí cách ly (Disconnected) trước khi rút khóa.`,
        };
      }
      if (state.breakers[target].position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa quay ${target} vào vị trí làm việc!`,
          blockedReason: `Quay máy cắt ${target} vào vị trí làm việc (Connected) trước khi cắm khóa liên động.`,
        };
      }
      if (action.group === 'PTB1') next.ptb1KeyLoc = target as '52T11' | '52S1';
      if (action.group === 'PTB2') next.ptb2KeyLoc = target as '52T5' | '52B1';
      if (action.group === 'PTB4') next.ptb4KeyLoc = target as '52T7' | '52S10';
      if (action.group === 'PTB3') next.ptb3KeyLoc = target as '52T13' | '52B2';
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển ${info.label} từ ${from} sang ${target}.`,
      };
    }

    case 'SET_GEN_KEY': {
      if (action.target === state.genKeyLocation) {
        return { ok: true, nextState: next, message: `Khóa liên động TX-UC đã ở ${action.target}.` };
      }
      const from = state.genKeyLocation;
      if (state.breakers[from].closed || state.breakers[from].position === 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Không thể rút khóa liên động từ ${from}!`,
          blockedReason: `Phải CẮT (OFF) và quay ${from} ra vị trí Ngắt (Disconnected) trước khi rút khóa liên động.`,
        };
      }
      if (state.breakers[action.target].position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa quay ${action.target} vào vị trí làm việc!`,
          blockedReason: `Quay máy cắt ${action.target} vào vị trí làm việc (Connected) trước khi cắm khóa liên động.`,
        };
      }
      next.genKeyLocation = action.target;
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển 01 khóa liên động từ ${from} sang ${action.target}.`,
      };
    }

    case 'SET_GEN2': {
      if (!action.running && state.breakers['52S3'].closed) {
        return {
          ok: false,
          nextState: state,
          message: `Không thể dừng Máy phát số 2 khi đang mang tải!`,
          blockedReason: `Máy cắt 52S3 đang ĐÓNG. Phải CẮT và ngắt 52S3 trước khi nhấn STOP Máy phát số 2.`,
        };
      }
      next.gen2Running = action.running;
      return {
        ok: true,
        nextState: next,
        message: action.running
          ? 'Đã nhấn RUN Máy phát số 2 (ghi thông số tại tủ DB-LT).'
          : 'Đã nhấn STOP Máy phát số 2.',
      };
    }

    case 'SET_ELEVATOR_OFF': {
      next.elevatorPoweredOff = action.off;
      return {
        ok: true,
        nextState: next,
        message: action.off
          ? 'Đội Cơ điện xác nhận: Đã OFF hoàn toàn nguồn thang máy nội bộ (TMNB).'
          : 'Đội Cơ điện xác nhận: Đã ON lại nguồn thang máy nội bộ và kiểm tra chạy thử.',
      };
    }

    case 'SET_ATS_MODE': {
      if (action.mode === 'AUTO') {
        return {
          ok: false,
          nextState: state,
          message: `Quy định an toàn bắt buộc (Chương 4 AHTHD25C)!`,
          blockedReason: `Bộ ATS-TMNB tuyệt đối KHÔNG được để chế độ AUTO để tránh sốc điện/hư hỏng biến tần thang máy nội bộ. Luôn duy trì chế độ MAN.`,
        };
      }
      next.atsMode = action.mode;
      return {
        ok: true,
        nextState: next,
        message: `Đã gạt cần gạt ATS-TMNB sang chế độ ${action.mode}.`,
      };
    }

    case 'SWITCH_ATS': {
      if (state.atsMode !== 'MAN') {
        return {
          ok: false,
          nextState: state,
          message: `ATS-TMNB chưa ở chế độ MAN!`,
          blockedReason: `Hãy gạt cần gạt ATS-TMNB sang chế độ MAN (Manual) trước khi thao tác chuyển nguồn bằng chìa cơ.`,
        };
      }
      if (!state.elevatorPoweredOff && action.position !== state.atsPosition) {
        return {
          ok: false,
          nextState: state,
          message: `Vi phạm quy trình an toàn thang máy nội bộ!`,
          blockedReason: `Theo Mục II.3 Chương 4 AHTHD25C: Phải phối hợp Đội Cơ điện OFF nguồn thang máy nội bộ hoàn tất trước khi chuyển nguồn trên bộ ATS-TMNB.`,
        };
      }
      next.atsPosition = action.position;
      const lbl = action.position === 'SI' ? 'Nguồn I (SI - NMB-PTB-02)' : action.position === 'SII' ? 'Nguồn II (SII - Mạch vòng LT1)' : 'OFF (Cắt)';
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển tay bộ ATS-TMNB sang ${lbl}.`,
      };
    }

    // ---- MEDIUM-VOLTAGE BAYS (441, 435, 437, 443) ----
    case 'SET_MV_MODE': {
      next.mvBays[action.bay].controlMode = action.mode;
      return {
        ok: true,
        nextState: next,
        message: `Đã chuyển chìa khóa điều khiển tại ngăn tủ ${action.bay} sang vị trí ${action.mode === 'REMOTE' ? 'Remote' : 'Local'}.`,
      };
    }

    case 'OPEN_MV': {
      const bay = next.mvBays[action.bay];
      if (bay.controlMode !== 'REMOTE') {
        return {
          ok: false,
          nextState: state,
          message: `Ngăn ${action.bay} chưa chuyển sang Remote!`,
          blockedReason: `Hãy chuyển chìa khóa điều khiển tại ngăn tủ ${action.bay} sang vị trí Remote trước khi cắt máy cắt trên SCADA (PSO).`,
        };
      }
      bay.closed = false;
      return {
        ok: true,
        nextState: next,
        message: `Đã cắt máy cắt ${action.bay} trên SCADA (PSO) và đăng xuất tài khoản thao tác PSO.`,
      };
    }

    case 'CLOSE_MV': {
      const bay = next.mvBays[action.bay];
      if (bay.earthClosed) {
        return {
          ok: false,
          nextState: state,
          message: `Dao tiếp địa ngăn ${action.bay} đang ĐÓNG!`,
          blockedReason: `Tuyệt đối không đóng máy cắt ${action.bay} khi dao tiếp địa đang đóng. Phải mở dao tiếp địa trước.`,
        };
      }
      if (bay.taggedDoNotClose || bay.taggedGrounded) {
        return {
          ok: false,
          nextState: state,
          message: `Đang còn bảng cảnh báo tại ngăn ${action.bay}!`,
          blockedReason: `Phải tháo bảng "Đã nối đất" và "Cấm đóng điện" tại ngăn ${action.bay} trước khi đóng điện.`,
        };
      }
      if (bay.position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Máy cắt ${action.bay} đang ở vị trí cách ly!`,
          blockedReason: `Hãy quay máy cắt ${action.bay} vào vị trí làm việc (Connected) trước khi đóng.`,
        };
      }
      if (bay.controlMode !== 'REMOTE') {
        return {
          ok: false,
          nextState: state,
          message: `Ngăn ${action.bay} chưa chuyển sang Remote!`,
          blockedReason: `Hãy chuyển chìa khóa điều khiển tại ngăn ${action.bay} sang Remote trước khi đóng trên SCADA (PSO).`,
        };
      }
      bay.closed = true;
      return {
        ok: true,
        nextState: next,
        message: `Đã đóng máy cắt ${action.bay} trên SCADA (PSO) và đăng xuất tài khoản thao tác PSO.`,
      };
    }

    case 'RACK_OUT_MV': {
      const bay = next.mvBays[action.bay];
      if (bay.closed) {
        return {
          ok: false,
          nextState: state,
          message: `Máy cắt ${action.bay} đang ĐÓNG!`,
          blockedReason: `Phải cắt máy cắt ${action.bay} trước khi quay ra vị trí cách ly.`,
        };
      }
      bay.position = 'DISCONNECTED';
      return {
        ok: true,
        nextState: next,
        message: `Đã quay máy cắt ngăn ${action.bay} ra vị trí cách ly.`,
      };
    }

    case 'RACK_IN_MV': {
      const bay = next.mvBays[action.bay];
      if (bay.earthClosed) {
        return {
          ok: false,
          nextState: state,
          message: `Dao tiếp địa ngăn ${action.bay} đang ĐÓNG!`,
          blockedReason: `Phải mở dao tiếp địa ngăn ${action.bay} trước khi quay máy cắt vào vị trí làm việc.`,
        };
      }
      if (bay.taggedGrounded || bay.taggedDoNotClose) {
        return {
          ok: false,
          nextState: state,
          message: `Đang còn bảng cảnh báo tại ngăn ${action.bay}!`,
          blockedReason: `Phải gỡ bảng "Đã nối đất" và "Cấm đóng điện" tại ngăn ${action.bay} trước khi quay máy cắt vào.`,
        };
      }
      bay.position = 'CONNECTED';
      return {
        ok: true,
        nextState: next,
        message: `Đã quay máy cắt ngăn ${action.bay} vào vị trí làm việc.`,
      };
    }

    case 'SET_MV_EARTH': {
      const bay = next.mvBays[action.bay];
      if (action.closed) {
        if (bay.closed || bay.position !== 'DISCONNECTED') {
          return {
            ok: false,
            nextState: state,
            message: `Không thể đóng dao tiếp địa ngăn ${action.bay}!`,
            blockedReason: `Máy cắt ngăn ${action.bay} phải được CẮT và quay ra vị trí cách ly (Disconnected) trước khi đóng dao tiếp địa.`,
          };
        }
        const meta = MV_BAY_META[action.bay];
        const lvMain = state.breakers[meta.mainBreaker];
        if (lvMain.closed || lvMain.position !== 'DISCONNECTED') {
          return {
            ok: false,
            nextState: state,
            message: `Phía hạ thế ${meta.mainBreaker} chưa cách ly!`,
            blockedReason: `Cần cắt và quay ${meta.mainBreaker} ra vị trí cách ly trước khi đóng dao tiếp địa ngăn ${action.bay}.`,
          };
        }
      }
      bay.earthClosed = action.closed;
      return {
        ok: true,
        nextState: next,
        message: action.closed
          ? `Đã đóng dao tiếp địa ngăn ${action.bay}.`
          : `Đã mở dao tiếp địa ngăn ${action.bay}.`,
      };
    }

    case 'SET_MV_TAGS': {
      next.mvBays[action.bay].taggedGrounded = action.grounded;
      next.mvBays[action.bay].taggedDoNotClose = action.doNotClose;
      if (action.grounded && action.doNotClose) {
        return {
          ok: true,
          nextState: next,
          message: `Đã treo bảng "Đã nối đất" và "Cấm đóng điện" tại ngăn tủ ${action.bay}.`,
        };
      }
      if (!action.grounded && !action.doNotClose) {
        return {
          ok: true,
          nextState: next,
          message: `Đã tháo bảng "Đã nối đất" và "Cấm đóng điện" tại ngăn tủ ${action.bay}.`,
        };
      }
      return {
        ok: true,
        nextState: next,
        message: `Đã cập nhật bảng cảnh báo tại ngăn tủ ${action.bay}.`,
      };
    }
  }
}

export function originColor(origin: PowerOrigin): string {
  switch (origin) {
    case 'LT1':
      return '#0284C7'; // Azure Blue
    case 'LT2':
      return '#059669'; // Emerald Green
    case 'GEN2':
      return '#D97706'; // Amber Gold
    default:
      return '#94A3B8'; // De-energized Slate
  }
}

export function originBgClass(origin: PowerOrigin): string {
  switch (origin) {
    case 'LT1':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'LT2':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'GEN2':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-500 border-slate-200';
  }
}

export function originLabel(origin: PowerOrigin): string {
  switch (origin) {
    case 'LT1':
      return 'Nguồn LT1';
    case 'LT2':
      return 'Nguồn LT2';
    case 'GEN2':
      return 'MF #2';
    default:
      return 'Mất điện';
  }
}
