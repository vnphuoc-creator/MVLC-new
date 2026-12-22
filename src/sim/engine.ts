import type {
  ActionResult,
  BreakerId,
  BreakerMeta,
  BusId,
  PowerFlowResult,
  PowerOrigin,
  PowerSourceId,
  SimAction,
  SimState,
} from './types';

export const BREAKER_META: Record<BreakerId, BreakerMeta> = {
  '52T11': {
    id: '52T11',
    sldTag: '52T11',
    label: '52T11',
    room: 'LT1',
    panel: 'NMB-PTB-01',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA 11T (1500kVA, ngăn 441) cấp vào thanh cái NMB-PTB-01.',
    group: 'MAIN',
    sourceBus: 'LT1_11T',
    targetBus: 'BUS_PTB01',
  },
  '52T5': {
    id: '52T5',
    sldTag: '52T5',
    label: '52T5',
    room: 'LT1',
    panel: 'NMB-PTB-02',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA 5T (1500kVA, ngăn 435) cấp vào thanh cái NMB-PTB-02.',
    group: 'MAIN',
    sourceBus: 'LT1_5T',
    targetBus: 'BUS_PTB02',
  },
  '52B1': {
    id: '52B1',
    sldTag: '52B1',
    label: '52B1',
    room: 'LT1',
    panel: 'NMB-PTB-01 / 02',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt liên lạc thanh cái (Bus Coupler) giữa NMB-PTB-01 và NMB-PTB-02.',
    group: 'COUPLER',
    sourceBus: 'BUS_PTB01',
    targetBus: 'BUS_PTB02',
  },
  '52S1': {
    id: '52S1',
    sldTag: '52S1',
    label: '52S1',
    room: 'LT1',
    panel: 'NMB-PTB-01-1',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt đầu nguồn mạch vòng tại LT1 (lấy từ thanh cái NMB-PTB-01). Cần 2 chìa khóa mạch vòng LC để đóng.',
    group: 'RING',
    sourceBus: 'BUS_PTB01',
    targetBus: 'BUS_RING_LT1',
    requiresRingKeys: true,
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
    description: 'Máy cắt tổng từ MBA 13T (1500kVA, ngăn 443) cấp vào thanh cái NMB-PTB-03.',
    group: 'MAIN',
    sourceBus: 'LT2_13T',
    targetBus: 'BUS_PTB03',
  },
  '52T7': {
    id: '52T7',
    sldTag: '52T7',
    label: '52T7',
    room: 'LT2',
    panel: 'NMB-PTB-04',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt tổng từ MBA 7T (1500kVA, ngăn 437) cấp vào thanh cái NMB-PTB-04.',
    group: 'MAIN',
    sourceBus: 'LT2_7T',
    targetBus: 'BUS_PTB04',
  },
  '52B2': {
    id: '52B2',
    sldTag: '52B2',
    label: '52B2',
    room: 'LT2',
    panel: 'NMB-PTB-03 / 04',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt liên lạc thanh cái (Bus Coupler) giữa NMB-PTB-03 và NMB-PTB-04.',
    group: 'COUPLER',
    sourceBus: 'BUS_PTB03',
    targetBus: 'BUS_PTB04',
  },
  '52S10': {
    id: '52S10',
    sldTag: '52S10',
    label: '52S10',
    room: 'LT2',
    panel: 'NMB-PTB-04-1',
    rating: 'ACB 4P 2500A · 65kA',
    description: 'Máy cắt đầu nguồn mạch vòng tại LT2 (lấy từ thanh cái NMB-PTB-04). Cần 2 chìa khóa mạch vòng LC để đóng.',
    group: 'RING',
    sourceBus: 'BUS_PTB04',
    targetBus: 'BUS_RING_LT2',
    requiresRingKeys: true,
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

  // MTS-LC1&3 (LT1, adjacent to NMB-PTB-01)
  'LC1-QM1': {
    id: 'LC1-QM1',
    sldTag: 'Q1.1',
    label: 'LC1-QM1',
    room: 'LT1',
    panel: 'MTS-LC1&3',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn lưới (NMB-PTB-01 · 52T11) cấp cho trục phụ tải LC1.',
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
    description: 'Nguồn lưới (NMB-PTB-01 · 52T11) cấp cho trục phụ tải LC3.',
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

  // MTS-LC2&4 (LT1, adjacent to NMB-PTB-02)
  'LC2-QM1': {
    id: 'LC2-QM1',
    sldTag: 'Q2.1',
    label: 'LC2-QM1',
    room: 'LT1',
    panel: 'MTS-LC2&4',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn lưới (NMB-PTB-02 · 52T5) cấp cho trục phụ tải LC2.',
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
    description: 'Nguồn lưới (NMB-PTB-02 · 52T5) cấp cho trục phụ tải LC4.',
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

  // MTS-LC5&6 (LT2, adjacent to NMB-PTB-04) — Xác nhận hiện trường: PTB-04 (T7 / 437) cấp cả LC5 và LC6
  'LC5-QM1': {
    id: 'LC5-QM1',
    sldTag: 'Q5.1',
    label: 'LC5-QM1',
    room: 'LT2',
    panel: 'MTS-LC5&6',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn lưới chính từ NMB-PTB-04 (MBA T7, ngăn 437, 52T7) cấp cho trục phụ tải LC5.',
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
    description: 'Nguồn lưới chính từ NMB-PTB-04 (MBA T7, ngăn 437, 52T7) cấp cho trục phụ tải LC6.',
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

  // MTS-LC7 (LT2, adjacent to NMB-PTB-03) — Xác nhận hiện trường: PTB-03 (T13 / 443) cấp LC7 và dự phòng LC8
  'LC7-QM1': {
    id: 'LC7-QM1',
    sldTag: 'Q7.1',
    label: 'LC7-QM1',
    room: 'LT2',
    panel: 'MTS-LC7',
    rating: 'ACB 4P 800A · 42kA',
    description: 'Nguồn lưới chính từ NMB-PTB-03 (MBA T13, ngăn 443, 52T13) cấp cho trục phụ tải LC7.',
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
  gen2Running: false,
  ringKeyLocation: 'AOC',
  genKeyLocation: '52S2',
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

export function isEnergizedSource(id: PowerSourceId, state: SimState): boolean {
  if (id === 'GEN2') return state.gen2Running;
  return true;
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

  // Build undirected adjacency among buses through closed & connected breakers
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

  // GEN2 source directly available on BUS_TXUC_GEN when running
  if (state.gen2Running) {
    seeds.push({ source: 'GEN2', bus: 'BUS_TXUC_GEN' });
  }

  // Propagate each seed via BFS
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

  const isolatedPtb: ('01' | '02' | '03' | '04')[] = [];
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
  return {
    ...state,
    breakers,
  };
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
      if (br.closed) {
        return {
          ok: true,
          nextState: next,
          message: `${action.id} đã ở trạng thái ĐÓNG (ON).`,
        };
      }

      // MTS mechanical interlock: never close both QM1 and QM2 on same LC channel
      if (meta.pairId && next.breakers[meta.pairId].closed) {
        return {
          ok: false,
          nextState: state,
          message: `Bị chặn bởi khóa liên động tủ ${meta.panel}!`,
          blockedReason: `Máy cắt ${meta.pairId} đang ĐÓNG. Phải CẮT và quay ra vị trí Ngắt (Disconnected) trước khi đóng ${action.id}.`,
        };
      }

      // Ring keys interlock for 52S1 & 52S10
      if (action.id === '52S1' && state.ringKeyLocation !== '52S1') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa có 2 chìa khóa mạch vòng tại 52S1!`,
          blockedReason: `Liên động cơ khí: 2 chìa khóa mạch vòng LC hiện đang ở "${state.ringKeyLocation === 'AOC' ? 'AOC' : '52S10 (LT2)'}". Phải cắm đủ 2 chìa vào 52S1 mới được đóng.`,
        };
      }
      if (action.id === '52S10' && state.ringKeyLocation !== '52S10') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa có 2 chìa khóa mạch vòng tại 52S10!`,
          blockedReason: `Liên động cơ khí: 2 chìa khóa mạch vòng LC hiện đang ở "${state.ringKeyLocation === 'AOC' ? 'AOC' : '52S1 (LT1)'}". Phải cắm đủ 2 chìa vào 52S10 mới được đóng.`,
        };
      }

      // Prevent closing 52S1 while ring bus is already energized from LT2 or MF #2
      if (action.id === '52S1' && state.breakers['52S3'].closed) {
        return {
          ok: false,
          nextState: state,
          message: `Nguy cơ hòa đồng bộ trái phép!`,
          blockedReason: `Máy cắt 52S3 (MF #2) đang ĐÓNG. Tuyệt đối không đóng 52S1 khi tuyến mạch vòng đang nhận điện từ Máy phát số 2.`,
        };
      }
      if (action.id === '52S10') {
        const curFlow = computePowerFlow(state);
        if (state.breakers['52S4'].closed && curFlow.busOrigin.BUS_RING_LT1 !== 'NONE') {
          return {
            ok: false,
            nextState: state,
            message: `Nguy cơ hòa đồng bộ trái phép!`,
            blockedReason: `Tuyến mạch vòng đang nhận điện từ LT1/MF #2 qua 52S4. Phải cô lập phía còn lại trước khi đóng 52S10.`,
          };
        }
      }
      // Prevent closing 52S3 without TX-UC interlock key or while 52S2 / ring grid active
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
        const curFlow = computePowerFlow(state);
        if (
          state.breakers['52S1'].closed ||
          (state.breakers['52S4'].closed && curFlow.busOrigin.BUS_RING_LT2 !== 'NONE')
        ) {
          return {
            ok: false,
            nextState: state,
            message: `Nguy cơ hòa ngược Máy phát số 2 vào lưới!`,
            blockedReason: `Tuyến mạch vòng đang có điện lưới (qua 52S1 hoặc 52S10+52S4). Phải cô lập nguồn lưới mạch vòng trước khi đóng 52S3.`,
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
      // Prevent closing 52S4 when both LT1/GEN2 side and LT2 side are energized (including via couplers 52B1/52B2)
      if (action.id === '52S4') {
        const curFlow = computePowerFlow(state);
        const side1Live = curFlow.busOrigin.BUS_RING_LT1 !== 'NONE';
        const side2Live = curFlow.busOrigin.BUS_RING_LT2 !== 'NONE';
        if (side1Live && side2Live) {
          return {
            ok: false,
            nextState: state,
            message: `Bị chặn: Nguy cơ hòa đồng bộ 2 nguồn!`,
            blockedReason: `Cả thanh cái mạch vòng LT1 và LT2 đều đang mang điện. Chỉ đóng 52S4 khi một phía đã cô lập hoàn toàn.`,
          };
        }
      }

      // Check Bus Coupler warning if closing 52B1 or 52B2 with both incoming breakers closed
      br.closed = true;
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
          blockedReason: `Theo quy trình AHTHD25C: quay máy cắt 52S1 vào vị trí làm việc (Connected) trước khi cắm 2 chìa khóa mạch vòng.`,
        };
      }
      if (action.target === '52S10' && state.breakers['52S10'].position !== 'CONNECTED') {
        return {
          ok: false,
          nextState: state,
          message: `Chưa quay 52S10 vào vị trí làm việc!`,
          blockedReason: `Theo quy trình AHTHD25C: quay máy cắt 52S10 vào vị trí làm việc (Connected) trước khi cắm 2 chìa khóa mạch vòng.`,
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
          ? 'Đã nhấn RUN Máy phát số 2 (GEN #2 sẵn sàng cấp điện).'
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
