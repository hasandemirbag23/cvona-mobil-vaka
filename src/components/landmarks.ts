type Shape = { path: string; fill: string };

type Landmark = {
  name: string;
  sky: { top: string; bottom: string };
  /** Arkadan öne doğru çizilir. Koordinatlar 360x230'luk sahneye göredir, zemin y=230'dur. */
  shapes: Shape[];
};

const stone = '#E0B277';
const stoneShade = '#B27F48';
const plaster = '#F3E7D3';
const plasterShade = '#CDBBA2';
const brick = '#C4583F';
const turquoise = '#35B5A6';
const turquoiseShade = '#1F8379';
const lead = '#6C86B8';
const rock = '#5B7180';
const rockShade = '#3F5361';
const leaf = '#1C5A4C';
const wood = '#5B3A29';
const night = '#17233F';
const light = '#FFE9AE';

/** Aynı boydaki pencereleri satır ve sütunlara dizer. */
function windows(columns: number[], rows: number[], width: number, height: number): string {
  return rows
    .flatMap((y) => columns.map((x) => `M${x} ${y}h${width}v${height}h-${width}z`))
    .join('');
}

function spruces(positions: [x: number, top: number][]): string {
  return positions.map(([x, top]) => `M${x} ${top}L${x + 13} 230H${x - 13}z`).join('');
}

function palm(x: number, top: number): Shape[] {
  return [
    { path: `M${x - 2} 230L${x - 1} ${top}h3l2 ${230 - top}z`, fill: wood },
    {
      path:
        `M${x} ${top}q-10-14-22-4q12-2 22 4zM${x} ${top}q10-14 22-4q-12-2-22 4z` +
        `M${x} ${top}q-16-2-18 14q8-12 18-14zM${x} ${top}q16-2 18 14q-8-12-18-14z` +
        `M${x} ${top}q-4-14 4-20q4 10-4 20z`,
      fill: leaf,
    },
  ];
}

export const landmarks: Record<string, Landmark> = {
  İstanbul: {
    name: 'Galata Kulesi',
    sky: { top: '#1B2450', bottom: '#6A5FA6' },
    shapes: [
      { path: 'M228 230V126h68v104zM232 118V96h60v22z', fill: stone },
      { path: 'M268 230V126h28v104zM268 118V96h24v22zM220 126v-8h84v8z', fill: stoneShade },
      { path: 'M224 96l38-42 38 42zM261 44h2v12h-2z', fill: lead },
      { path: windows([238, 249, 260, 271, 282], [101], 5, 12), fill: light },
      { path: windows([242, 259, 276], [140, 164, 188], 6, 11), fill: night },
    ],
  },
  Ankara: {
    name: 'Anıtkabir',
    sky: { top: '#14264A', bottom: '#4C7DB0' },
    shapes: [
      // İki yandaki alçak duvar ve öne doğru genişleyen merdiven.
      { path: 'M96 230v-42h264v42z', fill: stoneShade },
      { path: 'M142 186h205l27 44h-259z', fill: plaster },
      { path: 'M139 191h211v2h-211zM136 196h217v2h-217zM133 201h223v2h-223z', fill: plasterShade },
      { path: 'M142 186V96h205v90z', fill: stone },
      { path: 'M139 97v-7h211v7z', fill: plaster },
      { path: 'M142 97h205v3h-205z', fill: stoneShade },
      // Kenarlarda ve ortada karanlık açıklıklar, aralarında altın yazılı duvarlar.
      { path: windows([152, 214, 262, 324], [116], 13, 70) + 'M235 116h19v70h-19z', fill: night },
      { path: windows([173, 193, 283, 303], [116], 13, 70), fill: stoneShade },
      { path: windows([175, 195, 285, 305], [138, 143, 148, 153, 158, 163, 168, 173], 9, 2), fill: light },
    ],
  },
  İzmir: {
    name: 'Saat Kulesi',
    sky: { top: '#33224F', bottom: '#C9667A' },
    shapes: [
      ...palm(200, 158),
      ...palm(326, 150),
      { path: 'M226 230v-32h72v32zM240 198v-50h44v50zM246 140v-36h32v36z', fill: plaster },
      { path: 'M262 230v-32h36v32zM262 198v-50h22v50zM262 140v-36h16v36z', fill: plasterShade },
      { path: 'M234 148v-8h56v8zM240 104v-6h44v6zM220 198v-6h84v6z', fill: stoneShade },
      { path: 'M246 98q0-24 16-30q16 6 16 30zM261 56h2v14h-2z', fill: turquoise },
      { path: 'M252 122a10 10 0 1 0 20 0a10 10 0 1 0-20 0zM255 198v-24a7 7 0 0 1 14 0v24z', fill: light },
      { path: 'M261 115h2v7h5v2h-7z', fill: night },
    ],
  },
  Bursa: {
    name: 'Uludağ',
    sky: { top: '#12304C', bottom: '#5FA0BD' },
    shapes: [
      { path: 'M132 230l74-98 28 34 46-94 88 158z', fill: rock },
      { path: 'M280 72l88 158h-74l-22-70z', fill: rockShade },
      { path: 'M280 72l28 50-12-6-10 12-12-14-14 6zM206 132l18 22-10-2-8 8-8-8-8 2z', fill: '#FFFFFF' },
      { path: 'M150 122L360 78v2L150 124z', fill: night },
      { path: 'M186 116h2v8h-2zM326 86h2v8h-2z', fill: night },
      { path: 'M176 124h22v15h-22zM316 94h22v15h-22z', fill: brick },
      { path: windows([179, 188], [127], 7, 6) + windows([319, 328], [97], 7, 6), fill: light },
      { path: spruces([[190, 186], [214, 178], [240, 188], [300, 180], [326, 172], [350, 184]]), fill: leaf },
    ],
  },
  Antalya: {
    name: 'Yivli Minare',
    sky: { top: '#0F3350', bottom: '#2FA0A8' },
    shapes: [
      ...palm(202, 146),
      ...palm(332, 156),
      { path: 'M236 230v-34h52v34z', fill: stone },
      { path: 'M242 196v-82h40v82zM250 104V80h24v24z', fill: brick },
      { path: windows([246, 254, 262, 270], [114], 4, 82), fill: '#8E3A2A' },
      { path: 'M234 114v-10h56v10zM232 200v-6h60v6z', fill: stoneShade },
      { path: 'M246 80l16-28 16 28z', fill: lead },
      { path: 'M258 104V90a4 4 0 0 1 8 0v14zM256 230v-18a6 6 0 0 1 12 0v18z', fill: light },
    ],
  },
  Konya: {
    name: 'Mevlana Türbesi',
    sky: { top: '#3A2850', bottom: '#D08A5C' },
    shapes: [
      { path: 'M326 230V104h12v126zM322 126h20v-6h-20z', fill: plaster },
      { path: 'M324 104l8-30 8 30z', fill: turquoiseShade },
      { path: 'M196 230v-42h118v42z', fill: stone },
      { path: 'M196 188q14-18 28 0zM286 188q14-18 28 0z', fill: lead },
      { path: 'M226 188v-50h58v50z', fill: turquoise },
      { path: windows([233, 247, 261, 275], [138], 4, 50), fill: turquoiseShade },
      { path: 'M220 138l35-72 35 72zM254 54h2v14h-2z', fill: turquoise },
      { path: 'M255 66l-19 72h8zM255 66l-4 72h8zM255 66l11 72h8z', fill: turquoiseShade },
      { path: windows([206, 222, 238, 266, 282, 298], [200], 7, 12), fill: light },
    ],
  },
  Eskişehir: {
    name: 'Odunpazarı evleri',
    sky: { top: '#222A5C', bottom: '#8C74C0' },
    shapes: [
      { path: 'M186 230v-46h46v46zM180 184v-38h58v38z', fill: '#F2B84B' },
      { path: 'M242 230v-64h48v64zM236 166v-40h60v40z', fill: '#5FA8D3' },
      { path: 'M300 230v-52h44v52zM294 178v-38h56v38z', fill: '#E88B7A' },
      { path: 'M172 146l37-24 37 24zM228 126l38-26 38 26zM286 140l36-24 36 24z', fill: brick },
      { path: 'M180 184h58v4h-58zM236 166h60v4h-60zM294 178h56v4h-56z', fill: wood },
      {
        path:
          windows([186, 204, 222], [154], 11, 20) +
          windows([243, 261, 279], [135], 11, 21) +
          windows([300, 317, 334], [148], 11, 20),
        fill: '#FFFFFF',
      },
      {
        path:
          windows([188, 206, 224], [156], 7, 16) +
          windows([245, 263, 281], [137], 7, 17) +
          windows([302, 319, 336], [150], 7, 16),
        fill: light,
      },
    ],
  },
  Trabzon: {
    name: 'Sümela Manastırı',
    sky: { top: '#0F2F3A', bottom: '#4E9A8C' },
    shapes: [
      { path: 'M150 230l22-74 20-14 12-56 34-30 40 8 36-12 46 22v156z', fill: rock },
      { path: 'M204 86l34-30 6 40-22 40zM314 52l46 22v70l-30-30zM172 156l20-14 6 40-20 48h-28z', fill: rockShade },
      // Kayanın oyuğu; manastır bunun içine yaslanır.
      { path: 'M208 182q-4-62 34-72q50-14 92 10q18 26 12 62z', fill: '#263844' },
      { path: 'M216 182v-44h34v44zM250 182v-58h56v58zM306 182v-38h32v38z', fill: plaster },
      { path: 'M240 138h10v44h-10zM296 124h10v58h-10zM330 144h8v38h-8z', fill: plasterShade },
      { path: 'M212 138l21-12 21 12zM246 124l32-14 32 14zM302 144l20-11 20 11z', fill: brick },
      {
        path:
          windows([221, 231], [145, 161], 5, 9) +
          windows([256, 266, 276, 286], [130, 146, 162], 5, 9) +
          windows([311, 321], [151, 166], 5, 8),
        fill: night,
      },
      { path: 'M196 206l20-24h122l16 24z', fill: stoneShade },
      { path: spruces([[182, 176], [204, 188], [232, 194], [262, 190], [292, 196], [320, 186], [346, 178]]), fill: leaf },
    ],
  },
};
