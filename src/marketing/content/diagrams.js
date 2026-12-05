export const DIAGRAMS = {
  pbr322: {
    title: "Cloning Vector pBR322 (4361 bp) — Restriction Sites & Selectable Markers",
    caption: "NCERT Class 12 Biotechnology Figure: ampR carries PstI & PvuI; tetR carries BamHI & SalI; EcoRI, ClaI & HindIII sit in the top external polylinker; PvuII sits inside rop next to ori.",
    alt: "Circular schematic of cloning vector pBR322 showing ori, rop, ampR with PstI and PvuI, tetR with BamHI and SalI, and external sites EcoRI, ClaI, HindIII, and PvuII.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 440" width="100%" role="img" aria-labelledby="pbr322-title pbr322-desc">
  <title id="pbr322-title">Cloning Vector pBR322 Schematic (4361 bp)</title>
  <desc id="pbr322-desc">Circular plasmid pBR322 showing ampR with PstI and PvuI, tetR with BamHI and SalI, external sites EcoRI, ClaI, HindIII, PvuII inside rop, and ori.</desc>
  <rect width="760" height="440" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="380" y="34" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800" fill="#0F172A">E. coli Cloning Vector pBR322 (4361 bp)</text>

  <!-- Outer plasmid backbone -->
  <circle cx="380" cy="230" r="118" fill="none" stroke="#CBD5E1" stroke-width="14"/>

  <!-- ampR arc (150° to 235°) -->
  <path d="M 277.8 289 A 118 118 0 0 1 312.3 133.3" fill="none" stroke="#2563EB" stroke-width="18" stroke-linecap="round"/>
  <!-- tetR arc (305° to 30°) -->
  <path d="M 447.7 133.3 A 118 118 0 0 1 482.2 289" fill="none" stroke="#059669" stroke-width="18" stroke-linecap="round"/>
  <!-- rop arc (45° to 82°) -->
  <path d="M 463.4 313.4 A 118 118 0 0 1 396.4 346.8" fill="none" stroke="#D97706" stroke-width="18" stroke-linecap="round"/>
  <!-- ori arc (98° to 138°) -->
  <path d="M 363.6 346.8 A 118 118 0 0 1 292.3 309" fill="none" stroke="#7C3AED" stroke-width="18" stroke-linecap="round"/>

  <!-- Center label -->
  <circle cx="380" cy="230" r="56" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="380" y="222" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="800" fill="#0F172A">pBR322</text>
  <text x="380" y="242" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#2563EB">4361 bp</text>
  <text x="380" y="259" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Circular dsDNA</text>

  <!-- Gene labels inside ring -->
  <text x="296" y="224" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#1D4ED8">amp<tspan baseline-shift="super" font-size="9">R</tspan></text>
  <text x="464" y="224" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#047857">tet<tspan baseline-shift="super" font-size="9">R</tspan></text>
  <text x="424" y="308" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#B45309">rop</text>
  <text x="336" y="308" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#6D28D9">ori</text>

  <!-- Top external sites: EcoRI (255°), ClaI (270°), HindIII (285°) -->
  <line x1="349.5" y1="116" x2="332" y2="78" stroke="#475569" stroke-width="1.8"/>
  <text x="326" y="72" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">EcoRI</text>

  <line x1="380" y1="112" x2="380" y2="72" stroke="#475569" stroke-width="1.8"/>
  <text x="380" y="66" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">ClaI</text>

  <line x1="410.5" y1="116" x2="430" y2="78" stroke="#475569" stroke-width="1.8"/>
  <text x="436" y="72" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">HindIII</text>

  <!-- ampR internal sites: PvuI (210°), PstI (180°) -->
  <line x1="277.8" y1="171" x2="215" y2="152" stroke="#2563EB" stroke-width="1.8"/>
  <text x="208" y="156" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#1D4ED8">PvuI (in ampR)</text>

  <line x1="262" y1="230" x2="205" y2="230" stroke="#2563EB" stroke-width="1.8"/>
  <text x="198" y="234" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#1D4ED8">PstI (in ampR)</text>

  <!-- tetR internal sites: BamHI (330°), SalI (0°) -->
  <line x1="482.2" y1="171" x2="545" y2="148" stroke="#059669" stroke-width="1.8"/>
  <text x="552" y="152" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#047857">BamHI (in tetR)</text>

  <line x1="498" y1="230" x2="555" y2="230" stroke="#059669" stroke-width="1.8"/>
  <text x="562" y="234" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#047857">SalI (in tetR)</text>

  <!-- rop internal site: PvuII (64°) -->
  <line x1="431.7" y1="336.1" x2="466" y2="378" stroke="#D97706" stroke-width="1.8"/>
  <text x="472" y="388" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#B45309">PvuII (in rop)</text>

  <!-- ori note (118°) -->
  <line x1="324.6" y1="334.2" x2="282" y2="378" stroke="#7C3AED" stroke-width="1.8"/>
  <text x="276" y="388" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#6D28D9">ori (Origin of Replication)</text>

  <!-- Footer exam rule -->
  <rect x="40" y="404" width="680" height="26" rx="8" fill="#EFF6FF" stroke="#BFDBFE"/>
  <text x="380" y="421" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#1E40AF">Insertional Inactivation: Cloning at BamHI/SalI knocks out tetR (transformants remain AmpR, TetS)</text>
</svg>`,
  },

  "wheatstone-metre-bridge": {
    title: "Balanced Wheatstone Bridge & 100 cm Metre Bridge Null-Point Schematic",
    caption: "Balanced condition: Ig = 0 when P/Q = R/S. In a Metre Bridge (100 cm uniform wire), R/S = l / (100 - l).",
    alt: "Side-by-side circuit diagram of a balanced Wheatstone Bridge with resistors P, Q, R, S and galvanometer G, and a 100 cm Metre Bridge with lengths l and 100-l.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="100%" role="img" aria-labelledby="wb-title wb-desc">
  <title id="wb-title">Wheatstone Bridge and Metre Bridge Circuits</title>
  <desc id="wb-desc">Left panel shows a diamond Wheatstone bridge with P, Q, R, S and central galvanometer G. Right panel shows a 100 cm Metre Bridge with resistors R and S and jockey balance length l and 100 minus l.</desc>
  <rect width="760" height="360" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Panel 1: Wheatstone Bridge -->
  <rect x="20" y="20" width="340" height="320" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="190" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">Balanced Wheatstone Bridge</text>

  <!-- Diamond arms -->
  <line x1="90" y1="165" x2="190" y2="85" stroke="#0F172A" stroke-width="2.2"/>
  <line x1="190" y1="85" x2="290" y2="165" stroke="#0F172A" stroke-width="2.2"/>
  <line x1="90" y1="165" x2="190" y2="245" stroke="#0F172A" stroke-width="2.2"/>
  <line x1="190" y1="245" x2="290" y2="165" stroke="#0F172A" stroke-width="2.2"/>

  <!-- Resistor badges on arms -->
  <rect x="122" y="106" width="26" height="22" rx="5" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
  <text x="135" y="121" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">P</text>
  <rect x="232" y="106" width="26" height="22" rx="5" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
  <text x="245" y="121" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">Q</text>
  <rect x="122" y="200" width="26" height="22" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <text x="135" y="215" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">R</text>
  <rect x="232" y="200" width="26" height="22" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <text x="245" y="215" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">S</text>

  <!-- Central Galvanometer -->
  <line x1="190" y1="85" x2="190" y2="245" stroke="#475569" stroke-width="2"/>
  <circle cx="190" cy="165" r="18" fill="#FFFFFF" stroke="#DC2626" stroke-width="2.2"/>
  <text x="190" y="170" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#DC2626">G</text>

  <!-- Nodes A, B, C, D -->
  <circle cx="90" cy="165" r="4" fill="#0F172A"/>
  <circle cx="190" cy="85" r="4" fill="#0F172A"/>
  <circle cx="290" cy="165" r="4" fill="#0F172A"/>
  <circle cx="190" cy="245" r="4" fill="#0F172A"/>
  <text x="76" y="169" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">A</text>
  <text x="190" y="76" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">B</text>
  <text x="304" y="169" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">C</text>
  <text x="190" y="262" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">D</text>

  <!-- Bottom battery loop -->
  <path d="M 90 165 L 90 278 L 178 278 M 202 278 L 290 278 L 290 165" fill="none" stroke="#64748B" stroke-width="1.8"/>
  <line x1="178" y1="268" x2="178" y2="288" stroke="#0F172A" stroke-width="2.5"/>
  <line x1="186" y1="273" x2="186" y2="283" stroke="#0F172A" stroke-width="2.5"/>
  <text x="190" y="299" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">Battery + Key</text>

  <rect x="44" y="308" width="292" height="24" rx="6" fill="#EFF6FF"/>
  <text x="190" y="324" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1E40AF">Null Deflection (Ig = 0) ⇒ P / Q = R / S</text>

  <!-- Panel 2: Metre Bridge -->
  <rect x="380" y="20" width="360" height="320" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="560" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">Metre Bridge (100 cm Wire)</text>

  <!-- Copper strips & gaps -->
  <path d="M 420 215 L 420 110 L 456 110 M 514 110 L 606 110 M 664 110 L 700 110 L 700 215" fill="none" stroke="#D97706" stroke-width="6" stroke-linecap="square"/>

  <!-- Left gap R (known) and right gap S (unknown) -->
  <rect x="456" y="96" width="58" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
  <text x="485" y="115" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">R (Known)</text>

  <rect x="606" y="96" width="58" height="28" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="635" y="115" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">S (Unk.)</text>

  <!-- Galvanometer + Jockey J -->
  <circle cx="560" cy="110" r="5" fill="#0F172A"/>
  <line x1="560" y1="115" x2="560" y2="145" stroke="#475569" stroke-width="2"/>
  <circle cx="560" cy="162" r="16" fill="#FFFFFF" stroke="#DC2626" stroke-width="2"/>
  <text x="560" y="167" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">G</text>
  <line x1="560" y1="178" x2="532" y2="213" stroke="#DC2626" stroke-width="2"/>
  <polygon points="532,213 526,204 538,204" fill="#DC2626"/>
  <text x="544" y="203" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#DC2626">Jockey B</text>

  <!-- 100 cm Resistance wire AC -->
  <line x1="420" y1="215" x2="700" y2="215" stroke="#0F172A" stroke-width="3.5"/>
  <circle cx="420" cy="215" r="4" fill="#0F172A"/>
  <circle cx="700" cy="215" r="4" fill="#0F172A"/>
  <text x="412" y="219" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#0F172A">A</text>
  <text x="708" y="219" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#0F172A">C</text>

  <!-- Length markers l and 100-l -->
  <line x1="420" y1="234" x2="532" y2="234" stroke="#2563EB" stroke-width="2"/>
  <text x="476" y="250" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">l (cm)</text>

  <line x1="534" y1="234" x2="700" y2="234" stroke="#059669" stroke-width="2"/>
  <text x="617" y="250" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">(100 − l) cm</text>

  <!-- Bottom battery -->
  <path d="M 420 215 L 420 278 L 548 278 M 572 278 L 700 278 L 700 215" fill="none" stroke="#64748B" stroke-width="1.8"/>
  <line x1="548" y1="268" x2="548" y2="288" stroke="#0F172A" stroke-width="2.5"/>
  <line x1="556" y1="273" x2="556" y2="283" stroke="#0F172A" stroke-width="2.5"/>

  <rect x="404" y="308" width="312" height="24" rx="6" fill="#ECFDF5"/>
  <text x="560" y="324" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">S = R × (100 − l) / l   |   R / S = l / (100 − l)</text>
</svg>`,
  },

  "capacitor-dielectric": {
    title: "Dielectric Slab Insertion: Battery Connected vs Battery Disconnected",
    caption: "Classic NEET Physics Electrostatics trap: Battery connected keeps V constant (Q and U rise K times); Battery disconnected keeps Q constant (V, E, and U drop by factor K).",
    alt: "Side-by-side capacitor comparison showing Battery Connected (V constant: C becomes KC, Q becomes KQ, U becomes KU) vs Battery Disconnected (Q constant: C becomes KC, V becomes V/K, U becomes U/K).",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="100%" role="img" aria-labelledby="cap-title cap-desc">
  <title id="cap-title">Capacitor with Dielectric: Battery Connected vs Disconnected</title>
  <desc id="cap-desc">Left panel compares Battery Connected where V stays constant and C becomes KC, Q becomes KQ, U becomes KU. Right panel shows Battery Disconnected where Q stays constant and C becomes KC, V becomes V/K, U becomes U/K.</desc>
  <rect width="760" height="360" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Left Card: Battery Connected -->
  <rect x="20" y="20" width="350" height="320" rx="14" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
  <rect x="20" y="20" width="350" height="44" rx="14" fill="#EFF6FF"/>
  <text x="195" y="47" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#1D4ED8">Case 1: Battery Connected (V = Constant)</text>

  <!-- Schematic -->
  <line x1="90" y1="90" x2="90" y2="155" stroke="#0F172A" stroke-width="2"/>
  <line x1="90" y1="90" x2="210" y2="90" stroke="#0F172A" stroke-width="2"/>
  <line x1="90" y1="155" x2="210" y2="155" stroke="#0F172A" stroke-width="2"/>
  <!-- Battery symbol -->
  <line x1="76" y1="118" x2="104" y2="118" stroke="#2563EB" stroke-width="3"/>
  <line x1="82" y1="128" x2="98" y2="128" stroke="#2563EB" stroke-width="3"/>
  <text x="68" y="126" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">V</text>

  <!-- Capacitor plates + Dielectric slab -->
  <line x1="210" y1="90" x2="210" y2="105" stroke="#0F172A" stroke-width="2"/>
  <line x1="210" y1="140" x2="210" y2="155" stroke="#0F172A" stroke-width="2"/>
  <line x1="175" y1="105" x2="245" y2="105" stroke="#0F172A" stroke-width="3.5"/>
  <line x1="175" y1="140" x2="245" y2="140" stroke="#0F172A" stroke-width="3.5"/>
  <rect x="180" y="108" width="60" height="29" rx="3" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.2"/>
  <text x="210" y="127" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1E40AF">Dielectric K</text>

  <!-- Quantity Rows -->
  <rect x="42" y="175" width="306" height="145" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="60" y="200" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Capacitance (C):</text>
  <text x="328" y="200" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#059669">C' = K C (Increases)</text>

  <text x="60" y="228" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Potential (V):</text>
  <text x="328" y="228" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#475569">V' = V (Unchanged)</text>

  <text x="60" y="256" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Charge (Q = CV):</text>
  <text x="328" y="256" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#059669">Q' = K Q (Increases)</text>

  <text x="60" y="284" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Electric Field (E = V/d):</text>
  <text x="328" y="284" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#475569">E' = E (Unchanged)</text>

  <text x="60" y="310" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Energy (U = ½CV²):</text>
  <text x="328" y="310" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#059669">U' = K U (Increases)</text>

  <!-- Right Card: Battery Disconnected -->
  <rect x="390" y="20" width="350" height="320" rx="14" fill="#FFFFFF" stroke="#FED7AA" stroke-width="1.5"/>
  <rect x="390" y="20" width="350" height="44" rx="14" fill="#FFF7ED"/>
  <text x="565" y="47" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#C2410C">Case 2: Battery Disconnected (Q = Constant)</text>

  <!-- Isolated Capacitor Schematic -->
  <line x1="565" y1="88" x2="565" y2="105" stroke="#0F172A" stroke-width="2"/>
  <line x1="565" y1="140" x2="565" y2="157" stroke="#0F172A" stroke-width="2"/>
  <line x1="525" y1="105" x2="605" y2="105" stroke="#0F172A" stroke-width="3.5"/>
  <line x1="525" y1="140" x2="605" y2="140" stroke="#0F172A" stroke-width="3.5"/>
  <rect x="530" y="108" width="70" height="29" rx="3" fill="#FFEDD5" stroke="#EA580C" stroke-width="1.2"/>
  <text x="565" y="127" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#9A3412">Dielectric K</text>
  <text x="485" y="126" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#C2410C">Isolated (Q fixed)</text>

  <!-- Quantity Rows -->
  <rect x="412" y="175" width="306" height="145" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="430" y="200" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Capacitance (C):</text>
  <text x="698" y="200" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#059669">C' = K C (Increases)</text>

  <text x="430" y="228" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Charge (Q):</text>
  <text x="698" y="228" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#475569">Q' = Q (Unchanged)</text>

  <text x="430" y="256" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Potential (V = Q/C):</text>
  <text x="698" y="256" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">V' = V / K (Decreases)</text>

  <text x="430" y="284" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Electric Field (E = σ/Kε0):</text>
  <text x="698" y="284" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">E' = E / K (Decreases)</text>

  <text x="430" y="310" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Energy (U = Q²/2C):</text>
  <text x="698" y="310" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">U' = U / K (Decreases)</text>
</svg>`,
  },

  "cft-splitting": {
    title: "Crystal Field Theory (CFT): Octahedral vs Tetrahedral d-Orbital Splitting",
    caption: "Octahedral splits into lower t2g (-0.4 Δo) and upper eg (+0.6 Δo); Tetrahedral inverts into lower e (-0.6 Δt) and upper t2 (+0.4 Δt) with Δt = (4/9) Δo.",
    alt: "Crystal Field Theory energy diagram comparing octahedral d-orbital splitting (t2g at -0.4 delta_o, eg at +0.6 delta_o) and tetrahedral d-orbital splitting (e at -0.6 delta_t, t2 at +0.4 delta_t, delta_t = 4/9 delta_o).",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="100%" role="img" aria-labelledby="cft-title cft-desc">
  <title id="cft-title">Crystal Field Splitting in Octahedral and Tetrahedral Complexes</title>
  <desc id="cft-desc">Left panel shows octahedral crystal field splitting from degenerate d-orbitals to eg (+0.6 delta_o) above and t2g (-0.4 delta_o) below. Right panel shows inverted tetrahedral splitting with t2 (+0.4 delta_t) above and e (-0.6 delta_t) below, where delta_t = 4/9 delta_o.</desc>
  <rect width="760" height="360" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Left Panel: Octahedral -->
  <rect x="20" y="20" width="350" height="320" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="195" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#1D4ED8">Octahedral Complex [ML6]</text>

  <!-- Barycentre dashed line -->
  <line x1="40" y1="180" x2="345" y2="180" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="90" y="170" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">5 Degenerate d-orbitals</text>
  <!-- 5 d orbital boxes -->
  <line x1="45" y1="180" x2="135" y2="180" stroke="#0F172A" stroke-width="2.5"/>

  <!-- eg level (+0.6 Δo) -->
  <line x1="190" y1="108" x2="265" y2="108" stroke="#DC2626" stroke-width="3"/>
  <text x="275" y="106" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">eg (dx²-y², dz²)</text>
  <text x="275" y="122" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#991B1B">+0.6 Δo (+3/5 Δo)</text>

  <!-- t2g level (-0.4 Δo) -->
  <line x1="190" y1="228" x2="265" y2="228" stroke="#059669" stroke-width="3"/>
  <text x="275" y="226" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#047857">t2g (dxy, dyz, dxz)</text>
  <text x="275" y="242" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#065F46">−0.4 Δo (−2/5 Δo)</text>

  <!-- Split lines & Δo bracket -->
  <line x1="135" y1="180" x2="190" y2="108" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="135" y1="180" x2="190" y2="228" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="176" y1="108" x2="176" y2="228" stroke="#2563EB" stroke-width="2"/>
  <text x="166" y="172" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#2563EB">Δo</text>

  <rect x="38" y="276" width="314" height="46" rx="8" fill="#EFF6FF"/>
  <text x="195" y="295" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#1E40AF">CFSE = (−0.4 × n_t2g + 0.6 × n_eg) Δo</text>
  <text x="195" y="313" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#3B82F6">Strong field (Δo &gt; P): low spin · Weak field (Δo &lt; P): high spin</text>

  <!-- Right Panel: Tetrahedral -->
  <rect x="390" y="20" width="350" height="320" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="565" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#7C3AED">Tetrahedral Complex [ML4]</text>

  <!-- Barycentre dashed line -->
  <line x1="410" y1="180" x2="715" y2="180" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="460" y="170" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">5 Degenerate d-orbitals</text>
  <line x1="415" y1="180" x2="505" y2="180" stroke="#0F172A" stroke-width="2.5"/>

  <!-- t2 level (+0.4 Δt) -->
  <line x1="560" y1="140" x2="635" y2="140" stroke="#DC2626" stroke-width="3"/>
  <text x="645" y="138" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">t2 (dxy, dyz, dxz)</text>
  <text x="645" y="154" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#991B1B">+0.4 Δt (+2/5 Δt)</text>

  <!-- e level (-0.6 Δt) -->
  <line x1="560" y1="240" x2="635" y2="240" stroke="#059669" stroke-width="3"/>
  <text x="645" y="238" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#047857">e (dx²-y², dz²)</text>
  <text x="645" y="254" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#065F46">−0.6 Δt (−3/5 Δt)</text>

  <!-- Split lines & Δt bracket -->
  <line x1="505" y1="180" x2="560" y2="140" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="505" y1="180" x2="560" y2="240" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="546" y1="140" x2="546" y2="240" stroke="#7C3AED" stroke-width="2"/>
  <text x="538" y="194" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#7C3AED">Δt</text>

  <rect x="408" y="276" width="314" height="46" rx="8" fill="#F5F3FF"/>
  <text x="565" y="295" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#5B21B6">Δt = (4 / 9) Δo   (Inverted &amp; Smaller Gap)</text>
  <text x="565" y="313" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#7C3AED">Because Δt &lt; P normally, tetrahedral complexes are almost always high-spin</text>
</svg>`,
  },

  "plant-floral-parts": {
    title: "Flower Aestivation & Ovary Placentation Types (Morphology & 5 NMC Families)",
    caption: "Top row: Valvate, Twisted, Imbricate, and Vexillary aestivation. Bottom row: Marginal, Axile, Parietal, Free Central, and Basal placentation.",
    alt: "Botanical vector diagrams showing four aestivation types (valvate, twisted, imbricate, vexillary) and five placentation types (marginal, axile, parietal, free central, basal).",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 400" width="100%" role="img" aria-labelledby="floral-title floral-desc">
  <title id="floral-title">Aestivation and Placentation Types in Angiosperms</title>
  <desc id="floral-desc">Top row depicts valvate, twisted, imbricate, and vexillary aestivation of petals. Bottom row depicts marginal, axile, parietal, free central, and basal placentation of ovules in ovaries.</desc>
  <rect width="760" height="400" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Section 1: Aestivation -->
  <text x="380" y="30" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">Aestivation (Petal Arrangement in Bud)</text>

  <!-- 1. Valvate -->
  <rect x="25" y="45" width="165" height="145" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="107" cy="105" r="34" fill="none" stroke="#2563EB" stroke-width="4" stroke-dasharray="36 6"/>
  <text x="107" y="158" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#1D4ED8">Valvate</text>
  <text x="107" y="174" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#64748B">Calotropis, Cruciferae</text>

  <!-- 2. Twisted -->
  <rect x="205" y="45" width="165" height="145" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <path d="M 287 68 A 34 34 0 0 1 322 96" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
  <path d="M 326 104 A 34 34 0 0 1 304 140" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
  <path d="M 294 144 A 34 34 0 0 1 255 125" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
  <path d="M 251 115 A 34 34 0 0 1 278 72" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
  <text x="287" y="158" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#047857">Twisted</text>
  <text x="287" y="174" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#64748B">China rose (Malvaceae)</text>

  <!-- 3. Imbricate -->
  <rect x="385" y="45" width="165" height="145" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <path d="M 442 74 Q 467 60 492 74" fill="none" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
  <path d="M 500 84 Q 512 108 498 130" fill="none" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
  <path d="M 488 134 Q 467 146 446 134" fill="none" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
  <path d="M 436 128 Q 422 106 436 82" fill="none" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>
  <path d="M 450 86 Q 467 78 484 86" fill="none" stroke="#B45309" stroke-width="3.5" stroke-linecap="round"/>
  <text x="467" y="158" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#B45309">Imbricate</text>
  <text x="467" y="174" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#64748B">Cassia, Gulmohar</text>

  <!-- 4. Vexillary -->
  <rect x="565" y="45" width="170" height="145" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <path d="M 612 86 Q 650 58 688 86" fill="none" stroke="#7C3AED" stroke-width="5" stroke-linecap="round"/>
  <path d="M 618 96 Q 612 114 624 126" fill="none" stroke="#7C3AED" stroke-width="4" stroke-linecap="round"/>
  <path d="M 682 96 Q 688 114 676 126" fill="none" stroke="#7C3AED" stroke-width="4" stroke-linecap="round"/>
  <path d="M 632 126 Q 650 142 668 126 Z" fill="#EDE9FE" stroke="#6D28D9" stroke-width="2.5"/>
  <text x="650" y="158" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#6D28D9">Vexillary (1+2+(2))</text>
  <text x="650" y="174" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#64748B">Pea, Bean (Papilionoid)</text>

  <!-- Section 2: Placentation -->
  <text x="380" y="218" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">Placentation (Arrangement of Ovules inside Ovary)</text>

  <!-- 1. Marginal -->
  <rect x="25" y="232" width="134" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <ellipse cx="92" cy="292" rx="22" ry="36" fill="#ECFDF5" stroke="#059669" stroke-width="2.5"/>
  <line x1="72" y1="268" x2="72" y2="316" stroke="#047857" stroke-width="3"/>
  <circle cx="80" cy="276" r="4" fill="#047857"/>
  <circle cx="80" cy="292" r="4" fill="#047857"/>
  <circle cx="80" cy="308" r="4" fill="#047857"/>
  <text x="92" y="346" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#047857">Marginal</text>
  <text x="92" y="362" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Pea (Leguminosae)</text>

  <!-- 2. Axile -->
  <rect x="171" y="232" width="134" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="238" cy="292" r="32" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="238" y1="260" x2="238" y2="292" stroke="#2563EB" stroke-width="1.8"/>
  <line x1="238" y1="292" x2="210" y2="308" stroke="#2563EB" stroke-width="1.8"/>
  <line x1="238" y1="292" x2="266" y2="308" stroke="#2563EB" stroke-width="1.8"/>
  <circle cx="238" cy="292" r="5" fill="#1D4ED8"/>
  <circle cx="231" cy="283" r="3.5" fill="#1D4ED8"/>
  <circle cx="245" cy="283" r="3.5" fill="#1D4ED8"/>
  <circle cx="238" cy="302" r="3.5" fill="#1D4ED8"/>
  <text x="238" y="346" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">Axile</text>
  <text x="238" y="362" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Malvaceae, Tomato</text>

  <!-- 3. Parietal -->
  <rect x="317" y="232" width="134" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="384" cy="292" r="32" fill="#FFF7ED" stroke="#D97706" stroke-width="2.5"/>
  <circle cx="384" cy="266" r="4" fill="#B45309"/>
  <circle cx="358" cy="304" r="4" fill="#B45309"/>
  <circle cx="410" cy="304" r="4" fill="#B45309"/>
  <text x="384" y="346" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#B45309">Parietal</text>
  <text x="384" y="362" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Mustard (Cruciferae)</text>

  <!-- 4. Free Central -->
  <rect x="463" y="232" width="134" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="530" cy="292" r="32" fill="#F5F3FF" stroke="#7C3AED" stroke-width="2.5"/>
  <circle cx="530" cy="292" r="6" fill="#6D28D9"/>
  <circle cx="520" cy="288" r="3.5" fill="#6D28D9"/>
  <circle cx="540" cy="288" r="3.5" fill="#6D28D9"/>
  <circle cx="530" cy="279" r="3.5" fill="#6D28D9"/>
  <circle cx="530" cy="305" r="3.5" fill="#6D28D9"/>
  <text x="530" y="346" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#6D28D9">Free Central</text>
  <text x="530" y="362" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Dianthus, Primrose</text>

  <!-- 5. Basal -->
  <rect x="609" y="232" width="126" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>
  <ellipse cx="672" cy="292" rx="24" ry="32" fill="#FEF2F2" stroke="#DC2626" stroke-width="2.5"/>
  <circle cx="672" cy="312" r="6" fill="#DC2626"/>
  <text x="672" y="346" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#DC2626">Basal</text>
  <text x="672" y="362" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#64748B">Compositae, Gramineae</text>
</svg>`,
  },

  "logic-gates-zener": {
    title: "Logic Gates (OR, AND, NOT, NAND, NOR) & Zener Diode I-V Curve",
    caption: "Essential NMC Physics Unit 19 concepts removed from New NCERT: gate symbols + Boolean cues and Zener reverse breakdown constant-voltage regulation.",
    alt: "Schematic diagram showing standard symbols and Boolean equations for OR, AND, NOT, NAND, NOR logic gates on the left and a Zener diode reverse breakdown I-V characteristic curve on the right.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 390" width="100%" role="img" aria-labelledby="lg-title lg-desc">
  <title id="lg-title">Logic Gates and Zener Diode Reverse Breakdown Curve</title>
  <desc id="lg-desc">Left panel depicts OR, AND, NOT, NAND, and NOR gate symbols with Boolean expressions and truth cues. Right panel shows Zener diode symbol and forward/reverse I-V characteristic highlighting sharp breakdown at -Vz.</desc>
  <rect width="760" height="390" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Left Panel: 5 Logic Gates -->
  <rect x="20" y="20" width="380" height="350" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="210" y="44" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">5 Essential Logic Gates (NMC Unit 19)</text>

  <!-- OR Gate -->
  <path d="M 55 72 Q 68 88 55 104 L 82 104 Q 102 88 82 72 Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
  <line x1="36" y1="80" x2="60" y2="80" stroke="#475569" stroke-width="1.8"/>
  <line x1="36" y1="96" x2="60" y2="96" stroke="#475569" stroke-width="1.8"/>
  <line x1="94" y1="88" x2="112" y2="88" stroke="#475569" stroke-width="1.8"/>
  <text x="125" y="85" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#1D4ED8">OR: Y = A + B</text>
  <text x="125" y="101" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748B">Output 0 only when both A=0, B=0</text>

  <!-- AND Gate -->
  <path d="M 55 130 L 80 130 A 16 16 0 0 1 80 162 L 55 162 Z" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <line x1="36" y1="138" x2="55" y2="138" stroke="#475569" stroke-width="1.8"/>
  <line x1="36" y1="154" x2="55" y2="154" stroke="#475569" stroke-width="1.8"/>
  <line x1="96" y1="146" x2="112" y2="146" stroke="#475569" stroke-width="1.8"/>
  <text x="125" y="143" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#047857">AND: Y = A · B</text>
  <text x="125" y="159" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748B">Output 1 only when both A=1, B=1</text>

  <!-- NOT Gate -->
  <polygon points="55,188 88,204 55,220" fill="#FFF7ED" stroke="#D97706" stroke-width="2"/>
  <circle cx="93" cy="204" r="4.5" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/>
  <line x1="36" y1="204" x2="55" y2="204" stroke="#475569" stroke-width="1.8"/>
  <line x1="98" y1="204" x2="112" y2="204" stroke="#475569" stroke-width="1.8"/>
  <text x="125" y="201" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#B45309">NOT: Y = Ā (Inverter)</text>
  <text x="125" y="217" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748B">0 → 1 and 1 → 0 (single input)</text>

  <!-- NAND Gate -->
  <path d="M 55 246 L 78 246 A 16 16 0 0 1 78 278 L 55 278 Z" fill="#F5F3FF" stroke="#7C3AED" stroke-width="2"/>
  <circle cx="98" cy="262" r="4.5" fill="#FFFFFF" stroke="#7C3AED" stroke-width="2"/>
  <line x1="36" y1="254" x2="55" y2="254" stroke="#475569" stroke-width="1.8"/>
  <line x1="36" y1="270" x2="55" y2="270" stroke="#475569" stroke-width="1.8"/>
  <line x1="103" y1="262" x2="114" y2="262" stroke="#475569" stroke-width="1.8"/>
  <text x="125" y="259" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#6D28D9">NAND: Y = (A·B)̅ [Universal]</text>
  <text x="125" y="275" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748B">Output 0 only when both A=1, B=1</text>

  <!-- NOR Gate -->
  <path d="M 55 304 Q 68 320 55 336 L 78 336 Q 98 320 78 304 Z" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
  <circle cx="95" cy="320" r="4.5" fill="#FFFFFF" stroke="#DC2626" stroke-width="2"/>
  <line x1="36" y1="312" x2="60" y2="312" stroke="#475569" stroke-width="1.8"/>
  <line x1="36" y1="328" x2="60" y2="328" stroke="#475569" stroke-width="1.8"/>
  <line x1="100" y1="320" x2="114" y2="320" stroke="#475569" stroke-width="1.8"/>
  <text x="125" y="317" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" fill="#DC2626">NOR: Y = (A+B)̅ [Universal]</text>
  <text x="125" y="333" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748B">Output 1 only when both A=0, B=0</text>

  <!-- Right Panel: Zener Diode I-V Curve -->
  <rect x="415" y="20" width="325" height="350" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="577" y="44" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0F172A">Zener Diode I–V Characteristic</text>

  <!-- Axes -->
  <line x1="440" y1="185" x2="720" y2="185" stroke="#475569" stroke-width="1.8"/>
  <line x1="595" y1="65" x2="595" y2="320" stroke="#475569" stroke-width="1.8"/>
  <text x="712" y="177" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">+V (Vf)</text>
  <text x="444" y="177" text-anchor="start" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">−V (Vr)</text>
  <text x="603" y="76" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">+I (mA)</text>
  <text x="603" y="315" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#475569">−I (mA)</text>

  <!-- Forward & Reverse Breakdown curve -->
  <path d="M 595 185 L 635 182 Q 655 178 666 135 L 674 84" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
  <path d="M 595 185 L 495 190 Q 478 192 476 218 L 474 302" fill="none" stroke="#DC2626" stroke-width="3" stroke-linecap="round"/>

  <!-- Breakdown label -Vz -->
  <line x1="476" y1="185" x2="476" y2="305" stroke="#DC2626" stroke-width="1.2" stroke-dasharray="4 3"/>
  <text x="476" y="172" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#DC2626">−Vz</text>
  <text x="530" y="255" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#DC2626">Sharp Zener</text>
  <text x="530" y="270" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#DC2626">Breakdown</text>

  <!-- Zener Symbol inset -->
  <rect x="615" y="220" width="110" height="58" rx="8" fill="#FEF2F2" stroke="#FECACA"/>
  <line x1="630" y1="249" x2="652" y2="249" stroke="#0F172A" stroke-width="2"/>
  <polygon points="652,237 674,249 652,261" fill="#DC2626"/>
  <polyline points="668,236 674,238 674,260 680,262" fill="none" stroke="#0F172A" stroke-width="2.2"/>
  <line x1="674" y1="249" x2="706" y2="249" stroke="#0F172A" stroke-width="2"/>
  <text x="670" y="273" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="9.5" font-weight="700" fill="#991B1B">Zener Symbol</text>

  <rect x="430" y="330" width="295" height="28" rx="6" fill="#EFF6FF"/>
  <text x="577" y="348" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#1E40AF">Voltage Regulator: Always operates in Reverse Breakdown</text>
</svg>`,
  },

  "vernier-screw-gauge": {
    title: "Vernier Callipers & Screw Gauge Least Count and Zero Error Formula",
    caption: "Unit 20 Physics Experimental Skills (Exp. 1 & 2): Vernier LC = 1 MSD − 1 VSD; Screw Gauge LC = Pitch / Circular Scale Divisions. Total Reading = Observed − Zero Error.",
    alt: "Schematic diagram comparing Vernier Callipers scale reading and least count formula (1 MSD - 1 VSD) with Screw Gauge pitch and circular scale least count (Pitch / N).",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="100%" role="img" aria-labelledby="vsg-title vsg-desc">
  <title id="vsg-title">Vernier Callipers and Screw Gauge Measurement Guide</title>
  <desc id="vsg-desc">Left panel shows Vernier Callipers Main Scale and Vernier Scale alignment with LC = 1 MSD minus 1 VSD. Right panel shows Screw Gauge pitch scale and circular thimble divisions with LC = Pitch divided by N.</desc>
  <rect width="760" height="350" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>

  <!-- Left Panel: Vernier Callipers -->
  <rect x="20" y="20" width="350" height="310" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="195" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#1D4ED8">1. Vernier Callipers</text>

  <!-- Main Scale bar -->
  <rect x="45" y="75" width="300" height="34" rx="4" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
  <text x="55" y="96" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#1E40AF">Main Scale (MSR = 1 MSD usually 1 mm)</text>
  <!-- Ticks on Main Scale -->
  <path d="M70 109 v-10 M85 109 v-6 M100 109 v-6 M115 109 v-6 M130 109 v-6 M145 109 v-10 M160 109 v-6 M175 109 v-6 M190 109 v-6 M205 109 v-6 M220 109 v-10" stroke="#1D4ED8" stroke-width="1.6"/>

  <!-- Vernier Scale bar -->
  <rect x="108" y="113" width="145" height="30" rx="4" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <path d="M120 113 v10 M133 113 v6 M146 113 v6 M159 113 v6 M172 113 v6 M185 113 v10 M198 113 v6 M211 113 v6 M224 113 v6 M237 113 v10" stroke="#047857" stroke-width="1.6"/>
  <text x="180" y="137" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" fill="#047857">Vernier Scale (10 VSD = 9 MSD)</text>

  <!-- Formulas -->
  <rect x="40" y="162" width="310" height="150" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="195" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#0F172A">LC = 1 MSD − 1 VSD</text>
  <text x="195" y="206" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" fill="#475569">If n VSD = (n − 1) MSD ⇒ LC = (1 MSD) / n = 0.01 cm</text>
  <line x1="56" y1="220" x2="334" y2="220" stroke="#E2E8F0"/>
  <text x="195" y="242" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#1D4ED8">Reading = MSR + (VSR × LC)</text>
  <text x="195" y="264" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#DC2626">Corrected = Observed − (± Zero Error)</text>
  <text x="195" y="286" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#475569">Positive ZE (0 right of MS 0): subtract +ZE</text>
  <text x="195" y="302" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#475569">Negative ZE (0 left of MS 0): −(−ZE) = add |ZE|</text>

  <!-- Right Panel: Screw Gauge -->
  <rect x="390" y="20" width="350" height="310" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>
  <text x="565" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#7C3AED">2. Screw Gauge (Micrometer)</text>

  <!-- Sleeve / Main pitch scale + Thimble -->
  <rect x="420" y="84" width="140" height="44" rx="4" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.5"/>
  <line x1="420" y1="106" x2="560" y2="106" stroke="#5B21B6" stroke-width="1.8"/>
  <path d="M440 106 v-12 M455 106 v-12 M470 106 v-12 M485 106 v-12 M500 106 v-12 M515 106 v-12" stroke="#5B21B6" stroke-width="1.6"/>
  <text x="488" y="80" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" fill="#5B21B6">Pitch Scale (PSR)</text>

  <!-- Circular Thimble -->
  <rect x="560" y="72" width="120" height="68" rx="6" fill="#EDE9FE" stroke="#6D28D9" stroke-width="1.8"/>
  <path d="M560 85 h14 M560 95 h10 M560 106 h18 M560 117 h10 M560 127 h14" stroke="#5B21B6" stroke-width="1.6"/>
  <text x="625" y="102" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="800" fill="#5B21B6">Circular Scale</text>
  <text x="625" y="118" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#6D28D9">(N = 50 or 100 div)</text>

  <!-- Formulas -->
  <rect x="410" y="162" width="310" height="150" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="565" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#0F172A">LC = Pitch / N_circular</text>
  <text x="565" y="206" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" fill="#475569">Pitch = Distance moved / Full rotations (typ. 1 mm / 100 = 0.01 mm)</text>
  <line x1="426" y1="220" x2="704" y2="220" stroke="#E2E8F0"/>
  <text x="565" y="242" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="#6D28D9">Reading = PSR + (CSR × LC)</text>
  <text x="565" y="264" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#DC2626">True Reading = Observed − (± Zero Error)</text>
  <text x="565" y="286" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#475569">Circular 0 below reference line ⇒ +ZE = +(CSR × LC)</text>
  <text x="565" y="302" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" fill="#475569">Circular 0 above reference line ⇒ −ZE = −(N − CSR) × LC</text>
</svg>`,
  },

  "pcr-cycle": {
    title: "Polymerase Chain Reaction (PCR): 3-Step Thermal Cycle & 2^n Amplification",
    caption: "NCERT Class 12 Biotechnology: Step 1 Denaturation (~94°C), Step 2 Primer Annealing (~54°C), Step 3 Taq Polymerase Extension (~72°C). Copies after n cycles = 2^n.",
    alt: "3-step thermal cycle schematic of PCR showing Step 1 Denaturation at 94 degrees Celsius, Step 2 Primer Annealing at 54 degrees Celsius, Step 3 Extension at 72 degrees Celsius by Taq polymerase, and exponential 2^n amplification formula.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 330" width="100%" role="img" aria-labelledby="pcr-title pcr-desc">
  <title id="pcr-title">Polymerase Chain Reaction (PCR) 3-Step Cycle</title>
  <desc id="pcr-desc">Three sequential steps of one PCR cycle: Denaturation at 94°C separates dsDNA into single strands, Annealing at 54°C binds forward and reverse primers, Extension at 72°C uses thermostable Taq DNA polymerase and dNTPs to synthesize new strands, yielding 2^n DNA copies after n cycles.</desc>
  <rect width="760" height="330" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="380" y="34" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" fill="#0F172A">Polymerase Chain Reaction (PCR) — Single Thermal Cycle</text>

  <!-- Step 1: Denaturation -->
  <rect x="24" y="56" width="214" height="190" rx="12" fill="#FFFFFF" stroke="#FECACA" stroke-width="1.8"/>
  <rect x="24" y="56" width="214" height="38" rx="12" fill="#FEF2F2"/>
  <text x="131" y="80" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#DC2626">1. Denaturation (94 °C)</text>
  <!-- dsDNA splitting -->
  <line x1="48" y1="118" x2="108" y2="118" stroke="#0F172A" stroke-width="2.5"/>
  <line x1="48" y1="128" x2="108" y2="128" stroke="#0F172A" stroke-width="2.5"/>
  <line x1="114" y1="123" x2="132" y2="123" stroke="#DC2626" stroke-width="2"/>
  <polygon points="136,123 128,119 128,127" fill="#DC2626"/>
  <line x1="142" y1="112" x2="214" y2="112" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="142" y1="138" x2="214" y2="138" stroke="#2563EB" stroke-width="2.5"/>
  <text x="131" y="168" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">High heat breaks H-bonds</text>
  <text x="131" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">dsDNA separates into two</text>
  <text x="131" y="202" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">single template strands</text>
  <text x="131" y="228" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" fill="#DC2626">5' → 3' &amp; 3' ← 5' separated</text>

  <!-- Arrow 1 -> 2 -->
  <line x1="242" y1="150" x2="268" y2="150" stroke="#475569" stroke-width="2.5"/>
  <polygon points="270,150 262,145 262,155" fill="#475569"/>

  <!-- Step 2: Annealing -->
  <rect x="273" y="56" width="214" height="190" rx="12" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.8"/>
  <rect x="273" y="56" width="214" height="38" rx="12" fill="#EFF6FF"/>
  <text x="380" y="80" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#1D4ED8">2. Annealing (54 °C)</text>
  <!-- Strands + short primers -->
  <line x1="305" y1="112" x2="455" y2="112" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="305" y1="121" x2="345" y2="121" stroke="#D97706" stroke-width="3.5"/>
  <line x1="305" y1="142" x2="455" y2="142" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="415" y1="133" x2="455" y2="133" stroke="#D97706" stroke-width="3.5"/>
  <text x="380" y="168" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">2 sets of Primers bind</text>
  <text x="380" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">Oligonucleotides anneal at</text>
  <text x="380" y="202" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">3' ends of template strands</text>
  <text x="380" y="228" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" fill="#1D4ED8">Primer = Chemically synthesised</text>

  <!-- Arrow 2 -> 3 -->
  <line x1="491" y1="150" x2="517" y2="150" stroke="#475569" stroke-width="2.5"/>
  <polygon points="519,150 511,145 511,155" fill="#475569"/>

  <!-- Step 3: Extension -->
  <rect x="522" y="56" width="214" height="190" rx="12" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1.8"/>
  <rect x="522" y="56" width="214" height="38" rx="12" fill="#ECFDF5"/>
  <text x="629" y="80" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#047857">3. Extension (72 °C)</text>
  <!-- Extended new strands -->
  <line x1="554" y1="112" x2="704" y2="112" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="554" y1="121" x2="700" y2="121" stroke="#059669" stroke-width="3" stroke-dasharray="60 2 80"/>
  <line x1="554" y1="142" x2="704" y2="142" stroke="#2563EB" stroke-width="2.5"/>
  <line x1="558" y1="133" x2="704" y2="133" stroke="#059669" stroke-width="3"/>
  <text x="629" y="168" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">Taq DNA Polymerase</text>
  <text x="629" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">Thermus aquaticus enzyme</text>
  <text x="629" y="202" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">adds dNTPs (5' → 3' growth)</text>
  <text x="629" y="228" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" fill="#047857">Active at 94 °C without denaturing</text>

  <!-- Amplification Banner -->
  <rect x="24" y="264" width="712" height="46" rx="10" fill="#0F172A"/>
  <text x="380" y="285" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13.5" font-weight="800" fill="#FFFFFF">Exponential Amplification: Copies after n cycles = 2ⁿ   (1 → 2 → 4 → 8 ... 30 cycles ≈ 1 billion copies)</text>
  <text x="380" y="302" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#94A3B8">Note: If starting with N0 initial dsDNA molecules, total copies after n cycles = N0 × 2ⁿ</text>
</svg>`,
  },
};
