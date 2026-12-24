import React from 'react';

type Props = {
  className?: string;
  svgId?: string;
};

/**
 * CAD-style single-line diagram for LT2 AFTER retrofit (matching LT1 form HLP-AHT-LC-03).
 * Corrected MV bay addresses per user confirmation:
 *   LEFT:  437 -> 7T (1500kVA) -> 52T7 -> NMB-PTB-04 -> 52S10 + MTS-LC5&6 (Q5/Q6)
 *   MID:   52B2 (ACB 4P 2500A) bus coupler
 *   RIGHT: 443 -> 13T (1500kVA) -> 52T13 -> NMB-PTB-03 -> MTS-LC7 (Q7) + LC8 Reserve (Q8)
 */
export function CorrectedLt2Schematic({ className = '', svgId }: Props) {
  return (
    <svg
      id={svgId}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1400 990"
      className={`w-full h-full bg-white select-none ${className}`}
      style={{ fontFamily: '"IBM Plex Mono", "Plus Jakarta Sans", Arial, sans-serif' }}
      aria-label="Sơ đồ nguyên lý hệ thống điện sau cải tạo tại phòng LT2 (đã hiệu chỉnh 437-PTB04 và 443-PTB03)"
    >
      {/* Pure white background */}
      <rect x={0} y={0} width={1400} height={990} fill="#FFFFFF" />

      {/* Outer CAD Border Frame */}
      <rect x={16} y={16} width={1368} height={958} fill="none" stroke="#0F172A" strokeWidth={2.2} />
      <rect x={22} y={22} width={1356} height={946} fill="none" stroke="#0F172A" strokeWidth={1.1} />

      {/* CAD Grid Headers (1..6) */}
      {[1, 2, 3, 4, 5, 6].map((n, i) => {
        const x = 135 + i * 226;
        return (
          <g key={n}>
            <text x={x} y={13} textAnchor="middle" fontSize={10} fill="#334155" fontWeight={600}>{n}</text>
            <text x={x} y={985} textAnchor="middle" fontSize={10} fill="#334155" fontWeight={600}>{n}</text>
          </g>
        );
      })}
      {['A', 'B', 'C', 'D'].map((ch, i) => {
        const y = 140 + i * 238;
        return (
          <g key={ch}>
            <text x={9} y={y} textAnchor="middle" fontSize={10} fill="#334155" fontWeight={600}>{ch}</text>
            <text x={1391} y={y} textAnchor="middle" fontSize={10} fill="#334155" fontWeight={600}>{ch}</text>
          </g>
        );
      })}

      {/* Right Title Block Column (matching HLP-AHT-LC-03 form) */}
      <line x1={1108} y1={22} x2={1108} y2={968} stroke="#0F172A" strokeWidth={1.6} />
      <line x1={22} y1={852} x2={1108} y2={852} stroke="#0F172A" strokeWidth={1.6} />

      {/* Title Block Sections */}
      <line x1={1108} y1={62} x2={1378} y2={62} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1243} y={47} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0F172A">
        AS-BUILT DRAWING (FIXED)
      </text>

      <rect x={1122} y={78} width={242} height={74} fill="#EEF2FB" stroke="#223A82" strokeWidth={1.2} />
      <text x={1243} y={102} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#223A82">
        GHI CHÚ HIỆU CHỈNH
      </text>
      <text x={1243} y={121} textAnchor="middle" fontSize={10} fill="#1E293B">
        Ngăn 437 → 7T → 52T7 → PTB-04
      </text>
      <text x={1243} y={138} textAnchor="middle" fontSize={10} fill="#1E293B">
        Ngăn 443 → 13T → 52T13 → PTB-03
      </text>

      <line x1={1108} y1={520} x2={1378} y2={520} stroke="#0F172A" strokeWidth={1.1} />
      <line x1={1108} y1={556} x2={1378} y2={556} stroke="#0F172A" strokeWidth={1.1} />
      <line x1={1243} y1={520} x2={1243} y2={632} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1175} y={542} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0F172A">APPROVED BY</text>
      <text x={1310} y={542} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0F172A">APPROVED BY</text>
      <text x={1175} y={586} textAnchor="middle" fontSize={9.2} fill="#334155">CÔNG TY CP ĐTKT</text>
      <text x={1175} y={600} textAnchor="middle" fontSize={9.2} fill="#334155">NHÀ GA QT ĐÀ NẴNG</text>
      <text x={1310} y={586} textAnchor="middle" fontSize={9.2} fill="#334155">CÔNG TY TNHH MTV</text>
      <text x={1310} y={600} textAnchor="middle" fontSize={9.2} fill="#334155">HOÀNG LÊ PHÁT</text>

      <line x1={1108} y1={632} x2={1378} y2={632} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1120} y={655} fontSize={9.5} fontWeight={700} fill="#0F172A">REV 02 · 12/2026</text>
      <text x={1120} y={671} fontSize={9.2} fill="#334155">Sửa đúng địa chỉ 437↔443</text>
      <text x={1120} y={685} fontSize={9.2} fill="#334155">Đồng bộ form phòng LT1</text>

      <line x1={1108} y1={704} x2={1378} y2={704} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1120} y={726} fontSize={9.5} fontWeight={700} fill="#223A82">CLIENT:</text>
      <text x={1120} y={745} fontSize={10.5} fontWeight={700} fill="#0F172A">CÔNG TY CP ĐTKT NHÀ GA</text>
      <text x={1120} y={760} fontSize={10.5} fontWeight={700} fill="#0F172A">QUỐC TẾ ĐÀ NẴNG (AHT)</text>

      <line x1={1108} y1={780} x2={1378} y2={780} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1120} y={802} fontSize={9.5} fontWeight={700} fill="#223A82">PROJECT:</text>
      <text x={1120} y={820} fontSize={9.8} fill="#0F172A">TƯ VẤN, CUNG CẤP VÀ LẮP ĐẶT</text>
      <text x={1120} y={836} fontSize={9.8} fill="#0F172A">MẠCH DỰ PHÒNG CÁC TRỤC LC</text>

      <line x1={1108} y1={852} x2={1378} y2={852} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1120} y={874} fontSize={9.5} fontWeight={700} fill="#223A82">DWG. TITLE:</text>
      <text x={1120} y={893} fontSize={9.4} fontWeight={600} fill="#0F172A">SƠ ĐỒ NGUYÊN LÝ SAU CẢI TẠO</text>
      <text x={1120} y={908} fontSize={9.4} fontWeight={600} fill="#0F172A">TẠI PHÒNG LT2 (Hiệu chỉnh)</text>

      <line x1={1108} y1={924} x2={1378} y2={924} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1120} y={942} fontSize={9} fontWeight={700} fill="#475569">DRAWING NUMBER</text>
      <text x={1120} y={959} fontSize={11} fontWeight={700} fill="#0F172A">HLP-AHT-LC-05 (R02)</text>
      <line x1={1312} y1={924} x2={1312} y2={968} stroke="#0F172A" strokeWidth={1.1} />
      <text x={1345} y={942} textAnchor="middle" fontSize={9} fontWeight={700} fill="#475569">SHEET</text>
      <text x={1345} y={959} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A">6/18</text>

      {/* Bottom Main Drawing Title */}
      <text x={565} y={918} textAnchor="middle" fontSize={27} fontWeight={700} fill="#0F172A" style={{ fontFamily: '"Plus Jakarta Sans", Arial, sans-serif' }}>
        SƠ ĐỒ NGUYÊN LÝ HỆ THỐNG ĐIỆN SAU CẢI TẠO TẠI PHÒNG LT2
      </text>
      <text x={565} y={946} textAnchor="middle" fontSize={12.5} fontWeight={600} fill="#223A82" style={{ fontFamily: '"Plus Jakarta Sans", Arial, sans-serif' }}>
        Đã hiệu chỉnh đúng địa chỉ: Ngăn 437 → MBA 7T → 52T7 → NMB-PTB-04  ·  Ngăn 443 → MBA 13T → 52T13 → NMB-PTB-03
      </text>

      {/* ========== MAIN LT2 ROOM SCHEMATIC (EXACT LT1 MIRROR FORM!) ========== */}
      {/* Inner LT2 Room Box (matches LT1 layout) */}
      <rect x={318} y={248} width={540} height={366} fill="none" stroke="#0F172A" strokeWidth={1.5} />
      <text x={842} y={602} textAnchor="end" fontSize={17} fontWeight={700} fill="#334155" fontStyle="italic">
        LT2 - ROOM
      </text>

      {/* === LEFT SOURCE: 437 -> 7T -> 52T7 -> NMB-PTB-04 === */}
      <g transform="translate(462, 0)">
        {/* MV Incoming Arrow 437 */}
        <polygon points="0,78 -6,92 6,92" fill="none" stroke="#0F172A" strokeWidth={1.5} />
        <text x={0} y={68} textAnchor="middle" fontSize={16} fontWeight={800} fill="#223A82">437</text>
        <line x1={0} y1={92} x2={0} y2={156} stroke="#0F172A" strokeWidth={1.8} />
        {/* Relay 50/51 */}
        <rect x={14} y={108} width={44} height={28} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.2} />
        <line x1={0} y1={122} x2={14} y2={122} stroke="#0F172A" strokeWidth={1.1} />
        <text x={36} y={120} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#0F172A">50/51</text>
        <text x={36} y={131} textAnchor="middle" fontSize={7.8} fill="#334155">50/51N</text>
        {/* Transformer 7T */}
        <circle cx={0} cy={176} r={20} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <circle cx={0} cy={202} r={20} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <text x={-26} y={180} textAnchor="end" fontSize={13} fontWeight={800} fill="#223A82">7T</text>
        <text x={-26} y={194} textAnchor="end" fontSize={9.2} fill="#334155">Tr.3P 1500kVA</text>
        <text x={-26} y={206} textAnchor="end" fontSize={8.6} fill="#64748B">22kV/0.4kV</text>
        {/* Earth */}
        <line x1={-20} y1={202} x2={-44} y2={202} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={-44} y1={202} x2={-44} y2={216} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={-52} y1={216} x2={-36} y2={216} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={-49} y1={221} x2={-39} y2={221} stroke="#0F172A" strokeWidth={1.1} />
        {/* Cable to 52T7 */}
        <line x1={0} y1={222} x2={0} y2={318} stroke="#0F172A" strokeWidth={2} />
        <text x={-8} y={266} textAnchor="end" fontSize={8.4} fill="#334155">XLPE 0.6/1kV 1C-400SQ</text>
        {/* Meters */}
        <circle cx={28} cy={286} r={9} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={28} y={289.5} textAnchor="middle" fontSize={8.5} fontWeight={700}>A</text>
        <circle cx={52} cy={286} r={9} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={52} y={289.5} textAnchor="middle" fontSize={8.5} fontWeight={700}>V</text>
        {/* Breaker 52T7 */}
        <rect x={-9} y={318} width={18} height={24} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <line x1={-6} y1={321} x2={6} y2={339} stroke="#0F172A" strokeWidth={1.6} />
        <line x1={6} y1={321} x2={-6} y2={339} stroke="#0F172A" strokeWidth={1.6} />
        <text x={-16} y={328} textAnchor="end" fontSize={12.5} fontWeight={800} fill="#DC2626">52T7</text>
        <text x={-16} y={341} textAnchor="end" fontSize={8.8} fill="#334155">ACB 4P 2500A</text>
        <text x={-16} y={352} textAnchor="end" fontSize={8.4} fill="#64748B">600V 65kA</text>
        {/* Relay 50/51 */}
        <rect x={16} y={318} width={38} height={24} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={35} y={329} textAnchor="middle" fontSize={7.8} fontWeight={600}>50/51</text>
        <text x={35} y={339} textAnchor="middle" fontSize={7.2}>50/51N</text>
        <line x1={0} y1={342} x2={0} y2={382} stroke="#0F172A" strokeWidth={2.2} />
      </g>

      {/* === RIGHT SOURCE: 443 -> 13T -> 52T13 -> NMB-PTB-03 === */}
      <g transform="translate(714, 0)">
        <polygon points="0,78 -6,92 6,92" fill="none" stroke="#0F172A" strokeWidth={1.5} />
        <text x={0} y={68} textAnchor="middle" fontSize={16} fontWeight={800} fill="#223A82">443</text>
        <line x1={0} y1={92} x2={0} y2={156} stroke="#0F172A" strokeWidth={1.8} />
        <rect x={-58} y={108} width={44} height={28} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.2} />
        <line x1={-14} y1={122} x2={0} y2={122} stroke="#0F172A" strokeWidth={1.1} />
        <text x={-36} y={120} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#0F172A">50/51</text>
        <text x={-36} y={131} textAnchor="middle" fontSize={7.8} fill="#334155">50/51N</text>
        {/* Transformer 13T */}
        <circle cx={0} cy={176} r={20} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <circle cx={0} cy={202} r={20} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <text x={26} y={180} textAnchor="start" fontSize={13} fontWeight={800} fill="#223A82">13T</text>
        <text x={26} y={194} textAnchor="start" fontSize={9.2} fill="#334155">Tr.3P 1500kVA</text>
        <text x={26} y={206} textAnchor="start" fontSize={8.6} fill="#64748B">22kV/0.4kV</text>
        {/* Earth */}
        <line x1={20} y1={202} x2={44} y2={202} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={44} y1={202} x2={44} y2={216} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={36} y1={216} x2={52} y2={216} stroke="#0F172A" strokeWidth={1.2} />
        <line x1={39} y1={221} x2={49} y2={221} stroke="#0F172A" strokeWidth={1.1} />
        {/* Cable to 52T13 */}
        <line x1={0} y1={222} x2={0} y2={318} stroke="#0F172A" strokeWidth={2} />
        <text x={8} y={266} textAnchor="start" fontSize={8.4} fill="#334155">XLPE 0.6/1kV 1C-400SQ</text>
        {/* Meters */}
        <circle cx={-52} cy={286} r={9} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={-52} y={289.5} textAnchor="middle" fontSize={8.5} fontWeight={700}>V</text>
        <circle cx={-28} cy={286} r={9} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={-28} y={289.5} textAnchor="middle" fontSize={8.5} fontWeight={700}>A</text>
        {/* Breaker 52T13 */}
        <rect x={-9} y={318} width={18} height={24} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
        <line x1={-6} y1={321} x2={6} y2={339} stroke="#0F172A" strokeWidth={1.6} />
        <line x1={6} y1={321} x2={-6} y2={339} stroke="#0F172A" strokeWidth={1.6} />
        <text x={16} y={328} textAnchor="start" fontSize={12.5} fontWeight={800} fill="#DC2626">52T13</text>
        <text x={16} y={341} textAnchor="start" fontSize={8.8} fill="#334155">ACB 4P 2500A</text>
        <text x={16} y={352} textAnchor="start" fontSize={8.4} fill="#64748B">600V 65kA</text>
        {/* Relay */}
        <rect x={-54} y={318} width={38} height={24} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.1} />
        <text x={-35} y={329} textAnchor="middle" fontSize={7.8} fontWeight={600}>50/51</text>
        <text x={-35} y={339} textAnchor="middle" fontSize={7.2}>50/51N</text>
        <line x1={0} y1={342} x2={0} y2={382} stroke="#0F172A" strokeWidth={2.2} />
      </g>

      {/* === MAIN BUSBARS: NMB-PTB-04 (LEFT) & NMB-PTB-03 (RIGHT) === */}
      {/* NMB-PTB-04 */}
      <line x1={188} y1={382} x2={566} y2={382} stroke="#0F172A" strokeWidth={3.6} />
      <text x={338} y={374} fontSize={10.5} fontWeight={800} fill="#047857">NMB-PTB-04</text>
      <text x={200} y={375} fontSize={8.2} fill="#334155">BUS CU 4PX2X(40X8)MM</text>

      {/* Bus coupler 52B2 */}
      <rect x={566} y={372} width={44} height={20} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
      <line x1={572} y1={375} x2={604} y2={389} stroke="#0F172A" strokeWidth={1.6} />
      <text x={588} y={352} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#0F172A">52B2</text>
      <text x={588} y={365} textAnchor="middle" fontSize={8.6} fill="#334155">ACB 4P 2500A · 65kA</text>

      {/* NMB-PTB-03 */}
      <line x1={610} y1={382} x2={978} y2={382} stroke="#0F172A" strokeWidth={3.6} />
      <text x={818} y={374} textAnchor="end" fontSize={10.5} fontWeight={800} fill="#047857">NMB-PTB-03</text>
      <text x={968} y={375} textAnchor="end" fontSize={8.2} fill="#334155">BUS CU 4PX2X(40X8)MM</text>

      {/* === 52S10 (LEFT OF NMB-PTB-04 — MATCHING 52S1 POSITION IN LT1!) === */}
      <rect x={198} y={382} width={114} height={192} fill="none" stroke="#0F172A" strokeWidth={1.1} />
      <line x1={255} y1={382} x2={255} y2={446} stroke="#0F172A" strokeWidth={2} />
      <rect x={245} y={446} width={20} height={28} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
      <line x1={248} y1={449} x2={262} y2={471} stroke="#0F172A" strokeWidth={1.5} />
      <line x1={262} y1={449} x2={248} y2={471} stroke="#0F172A" strokeWidth={1.5} />
      <text x={240} y={456} textAnchor="end" fontSize={12.5} fontWeight={800} fill="#223A82">52S10</text>
      <text x={240} y={469} textAnchor="end" fontSize={8.2} fill="#334155">ACB 4P 2500A</text>
      <text x={240} y={480} textAnchor="end" fontSize={7.8} fill="#64748B">600V 65kA</text>
      <line x1={255} y1={474} x2={255} y2={668} stroke="#D97706" strokeWidth={2.4} />
      {/* Incoming tie from LT1 52S4 */}
      <line x1={255} y1={528} x2={292} y2={528} stroke="#223A82" strokeWidth={1.6} strokeDasharray="4 3" />
      <text x={255} y={544} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#223A82">Từ 52S4</text>
      <text x={255} y={554} textAnchor="middle" fontSize={7.5} fill="#475569">(Phòng LT1)</text>

      {/* === LEFT RETROFIT CABINET: MTS-LC5&6 (CONNECTED TO NMB-PTB-04) === */}
      <g transform="translate(50, 250)">
        <rect x={0} y={0} width={148} height={310} fill="none" stroke="#0F172A" strokeWidth={1.6} />
        <text x={74} y={-8} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#223A82">MTS-LC5&amp;6</text>

        {/* Q5 (LC5) - top */}
        <text x={74} y={18} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#D97706">New-LC5 Output</text>
        <line x1={74} y1={24} x2={74} y2={132} stroke="#DC2626" strokeWidth={2} />
        <line x1={22} y1={132} x2={126} y2={132} stroke="#DC2626" strokeWidth={2.2} />
        {/* Q5.1 (QM1 - from PTB-04) */}
        <line x1={126} y1={60} x2={126} y2={132} stroke="#DC2626" strokeWidth={1.8} />
        <line x1={126} y1={60} x2={138} y2={60} stroke="#0F172A" strokeWidth={1.6} />
        <rect x={119} y={84} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={113} y={93} textAnchor="end" fontSize={9.5} fontWeight={800}>Q5.1</text>
        <text x={113} y={104} textAnchor="end" fontSize={7} fill="#475569">800A</text>
        {/* Q5.2 (QM2 - from ring) */}
        <line x1={22} y1={60} x2={22} y2={132} stroke="#D97706" strokeWidth={1.8} />
        <rect x={15} y={84} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={34} y={93} textAnchor="start" fontSize={9.5} fontWeight={800}>Q5.2</text>
        <text x={34} y={104} textAnchor="start" fontSize={7} fill="#475569">800A</text>
        <text x={74} y={125} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0F172A">MTS</text>

        {/* Q6 (LC6) - bottom */}
        <line x1={74} y1={178} x2={74} y2={282} stroke="#DC2626" strokeWidth={2} />
        <line x1={22} y1={178} x2={126} y2={178} stroke="#DC2626" strokeWidth={2.2} />
        <line x1={126} y1={178} x2={126} y2={252} stroke="#DC2626" strokeWidth={1.8} />
        <rect x={119} y={208} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={113} y={217} textAnchor="end" fontSize={9.5} fontWeight={800}>Q6.1</text>
        <text x={113} y={228} textAnchor="end" fontSize={7} fill="#475569">800A</text>
        <line x1={22} y1={178} x2={22} y2={418} stroke="#D97706" strokeWidth={2} />
        <rect x={15} y={208} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={34} y={217} textAnchor="start" fontSize={9.5} fontWeight={800}>Q6.2</text>
        <text x={34} y={228} textAnchor="start" fontSize={7} fill="#475569">800A</text>
        <text x={74} y={193} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0F172A">MTS</text>
        <text x={74} y={298} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#D97706">New-LC6 Output</text>

        {/* Connect Q5.1 & Q6.1 right edge to NMB-PTB-04 busbar */}
        <line x1={138} y1={132} x2={148} y2={132} stroke="#0F172A" strokeWidth={2.2} />
        <line x1={126} y1={252} x2={138} y2={252} stroke="#DC2626" strokeWidth={1.8} />
        <line x1={138} y1={132} x2={138} y2={252} stroke="#DC2626" strokeWidth={1.8} />
      </g>
      {/* Ring wire from 52S10 to Q5.2/Q6.2 and Q7.2/Q8.2 */}
      <line x1={72} y1={668} x2={1058} y2={668} stroke="#D97706" strokeWidth={2.8} />
      <text x={556} y={660} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#B45309">
        16c × CXV-150mm²  ·  CHẠY TRÊN THANG CÁP
      </text>
      <text x={556} y={688} textAnchor="middle" fontSize={10.5} fill="#475569">
        Mạch vòng LT2: 52S10 (NMB-PTB-04) ↔ MTS-LC5&amp;6 ↔ MTS-LC7
      </text>

      {/* === RIGHT RETROFIT CABINET: MTS-LC7 (CONNECTED TO NMB-PTB-03) === */}
      <g transform="translate(932, 250)">
        <rect x={0} y={0} width={148} height={310} fill="none" stroke="#0F172A" strokeWidth={1.6} />
        <text x={74} y={-8} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#223A82">MTS-LC7</text>

        {/* Q7 (LC7) - top */}
        <text x={74} y={18} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#D97706">New-LC7 Output</text>
        <line x1={74} y1={24} x2={74} y2={132} stroke="#DC2626" strokeWidth={2} />
        <line x1={22} y1={132} x2={126} y2={132} stroke="#DC2626" strokeWidth={2.2} />
        {/* Q7.1 (QM1 - from PTB-03) */}
        <line x1={22} y1={60} x2={22} y2={132} stroke="#DC2626" strokeWidth={1.8} />
        <line x1={12} y1={132} x2={46} y2={132} stroke="#0F172A" strokeWidth={2.2} />
        <rect x={15} y={84} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={34} y={93} textAnchor="start" fontSize={9.5} fontWeight={800}>Q7.1</text>
        <text x={34} y={104} textAnchor="start" fontSize={7} fill="#475569">800A</text>
        {/* Q7.2 (QM2 - from ring) */}
        <line x1={126} y1={60} x2={126} y2={132} stroke="#D97706" strokeWidth={1.8} />
        <rect x={119} y={84} width={14} height={22} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.4} />
        <text x={113} y={93} textAnchor="end" fontSize={9.5} fontWeight={800}>Q7.2</text>
        <text x={113} y={104} textAnchor="end" fontSize={7} fill="#475569">800A</text>
        <text x={74} y={125} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0F172A">MTS</text>

        {/* Q8 (LC8 Spare) - bottom */}
        <line x1={74} y1={178} x2={74} y2={282} stroke="#94A3B8" strokeWidth={1.8} strokeDasharray="4 3" />
        <line x1={22} y1={178} x2={126} y2={178} stroke="#94A3B8" strokeWidth={1.8} strokeDasharray="4 3" />
        <line x1={22} y1={178} x2={22} y2={252} stroke="#94A3B8" strokeWidth={1.6} />
        <rect x={15} y={208} width={14} height={22} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.3} strokeDasharray="3 2" />
        <text x={34} y={217} textAnchor="start" fontSize={9.2} fontWeight={700} fill="#64748B">Q8.1</text>
        <text x={34} y={228} textAnchor="start" fontSize={7} fill="#94A3B8">DP</text>
        <line x1={126} y1={178} x2={126} y2={418} stroke="#D97706" strokeWidth={1.8} strokeDasharray="4 3" />
        <rect x={119} y={208} width={14} height={22} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.3} strokeDasharray="3 2" />
        <text x={113} y={217} textAnchor="end" fontSize={9.2} fontWeight={700} fill="#64748B">Q8.2</text>
        <text x={113} y={228} textAnchor="end" fontSize={7} fill="#94A3B8">DP</text>
        <text x={74} y={193} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#64748B">MTS</text>
        <text x={74} y={298} textAnchor="middle" fontSize={9} fontWeight={600} fill="#64748B">Dự phòng LC8</text>
      </g>

      {/* Outgoing Feeder Lists inside LT2-ROOM box */}
      {/* Left column: NMB-PTB-04 (437 / 7T) */}
      <g transform="translate(334, 412)" fontSize={8.5} fill="#0F172A">
        <text x={0} y={0} fontWeight={800} fill="#047857" fontSize={9.2}>Phụ tải NMB-PTB-04 (437 · 7T)</text>
        {[
          '3P 630AF · MCB Supply for LC5',
          '3P 800AF · MCB Supply for LC6',
          '3P 400AF · ESB-UPS-EQPT',
          '3P 250AF · NMB-PTB-01 (tie)',
          '3P 100AF · EISOL-LIFT 08 / 10',
          '3P 630AF · EISOL-LIFT 12',
          '3P 630AF · NSB-1ST-ME-02',
          '3P 100AF · NDT-SUMP-P-2',
          '3P 100AF · EISOL-LIFT 06',
        ].map((line, i) => (
          <text key={line} x={0} y={18 + i * 17} fill="#1E293B">{line}</text>
        ))}
      </g>

      {/* Right column: NMB-PTB-03 (443 / 13T) */}
      <g transform="translate(616, 412)" fontSize={8.5} fill="#0F172A">
        <text x={0} y={0} fontWeight={800} fill="#047857" fontSize={9.2}>Phụ tải NMB-PTB-03 (443 · 13T)</text>
        {[
          '3P 630AF · MCB Supply for LC7',
          '3P 800AF · Dự phòng LC8',
          '3P 800AF · NSB-PLB-04',
          '3P 630AF · NSB-GND-ME-01',
          '3P 250AF · EISOL-LIFT 07',
          '3P 100AF · EISOL-LIFT 09',
          '3P 100AF · EISOL-GOODS-LIFT 02',
          '3P 630AF · NISOL-BHS-CT02',
          '3P 100AF · NDT-SUMP-P-1 · DG-02',
        ].map((line, i) => (
          <text key={line} x={0} y={18 + i * 17} fill="#1E293B">{line}</text>
        ))}
      </g>

      {/* Vertical tie taps from horizontal busbars down to feeder columns */}
      <line x1={334} y1={382} x2={334} y2={398} stroke="#0F172A" strokeWidth={1.6} />
      <line x1={714} y1={382} x2={714} y2={398} stroke="#0F172A" strokeWidth={1.6} />
    </svg>
  );
}

/**
 * Rasterize the live CorrectedLt2Schematic SVG element into a crisp PNG data URL
 * so pptxgenjs embeds it cleanly in the exported PowerPoint file.
 */
export async function exportSvgElementToPngDataUrl(svgEl: SVGSVGElement, width = 2100, height = 1485): Promise<string> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Không khởi tạo được canvas.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
