/** What stands in each room of the laboratory, by the address of its group. */

import { COPPER, GLASS, INK, LEAF, ORANGE, PALE, SEA, STONE, TEAL, WINE } from "./colours";
import { randomFrom, range, type Kit, type Point } from "./kit";

type Room = {
  wall: string;
  /** Models it around the middle of the floor. */
  furnish: (kit: Kit) => void;
};

export const ROOM_WIDE = 1.45;
export const ROOM_HIGH = 1.5;
export const ROOM_DEEP = 1.7;

export const rooms: Record<string, Room> = {
  gmcan: { wall: "#d5e4e2", furnish: nanotube },
  "fisica-teorica-uni": { wall: "#f4d9c8", furnish: blackboard },
  "gem-uni": { wall: "#dfe3ee", furnish: fractal },
  "matematicas-y-vida": { wall: "#f1dccb", furnish: epidemic },
  bioutec: { wall: "#f1dccb", furnish: cultures },
  "cientificos-pe": { wall: "#e9ebf3", furnish: mapOfPeople },
  "ciencia-en-tu-comunidad": { wall: "#f6d58f", furnish: workshop },
  "journal-club-unt": { wall: "#d5e4e2", furnish: papersOnEnergy },
  "gica-pucp": { wall: "#dfe3ee", furnish: electronicNose },
  "journal-club-unmsm": { wall: "#f4d9c8", furnish: readingTable },
  "giqcnmit-unmsm": { wall: "#d5e4e2", furnish: copper },
  "journal-club-unfv": { wall: "#e9ebf3", furnish: microscope },
};

/** Gives the height of its top. */
function table(kit: Kit, wide = 1.2, colour = INK, z = 0): number {
  kit.box([wide, 0.06, 0.7], colour, [0, 0.55, z]);
  for (const side of [-1, 1]) {
    for (const depth of [-0.28, 0.28]) {
      kit.box([0.05, 0.55, 0.05], colour, [side * (wide / 2 - 0.06), 0.27, z + depth]);
    }
  }
  return 0.58;
}

function stool(kit: Kit, x: number, z: number, colour: string) {
  kit.box([0.26, 0.05, 0.24], colour, [x, 0.34, z]);
  kit.box([0.04, 0.34, 0.04], INK, [x, 0.17, z]);
}

function sheets(kit: Kit, places: Point[], seed: number) {
  const random = randomFrom(seed);
  for (const place of places) {
    kit.box([0.19, 0.012, 0.25], PALE, place, [0, random() - 0.5, 0], 0.003);
  }
}

type Draw = Parameters<Kit["printed"]>[0];

function board(kit: Kit, draw: Draw, colour = INK) {
  kit.box([1.28, 0.98, 0.05], colour, [0, 0.88, -0.74]);
  kit.box([1.2, 0.9, 0.02], kit.printed(draw, 1024, 768), [0, 0.88, -0.7], [0, 0, 0], 0.004);
}

/** A sheet of carbon rolled into a tube, atom by atom. */
function nanotube(kit: Kit) {
  const top = table(kit, 1.25, INK);
  const around = 10;
  const radius = 0.24;
  const at = (ring: number, atom: number): Point => {
    const angle = ((atom + (ring % 2) / 2) / around) * Math.PI * 2;
    return [-0.5 + ring * 0.125, top + 0.36 + radius * Math.sin(angle), radius * Math.cos(angle)];
  };

  for (const ring of range(9)) {
    for (const atom of range(around)) {
      kit.ball(0.034, ring % 2 ? ORANGE : TEAL, at(ring, atom));
      if (ring === 8) continue;

      kit.tube([at(ring, atom), at(ring + 1, atom)], 0.011, INK);
      kit.tube([at(ring, atom), at(ring + 1, atom + (ring % 2 ? 1 : -1))], 0.011, INK);
    }
  }

  for (const x of [-0.35, 0.35]) kit.box([0.05, 0.12, 0.3], STONE, [x, top + 0.06, 0]);
}

/** The Dirac equation, and the light cone of a point. */
function blackboard(kit: Kit) {
  board(kit, (context, wide, high) => {
    context.fillStyle = "#1d3b3a";
    context.fillRect(0, 0, wide, high);
    context.strokeStyle = context.fillStyle = PALE;
    context.font = "italic 118px serif";
    context.textAlign = "center";
    context.fillText("(iγ·∂ − m) ψ = 0", wide / 2, 190);

    context.lineWidth = 12;
    context.beginPath();
    context.moveTo(330, 320);
    context.lineTo(690, 680);
    context.moveTo(690, 320);
    context.lineTo(330, 680);
    context.stroke();

    for (const y of [335, 665]) {
      context.beginPath();
      context.ellipse(510, y, 170, 38, 0, 0, Math.PI * 2);
      context.stroke();
    }

    context.strokeStyle = ORANGE;
    context.lineWidth = 16;
    context.beginPath();
    context.moveTo(470, 690);
    context.bezierCurveTo(540, 580, 470, 440, 540, 300);
    context.stroke();
  });

  for (const x of [-0.42, 0, 0.42]) stool(kit, x, 0.35, ORANGE);
}

function fractal(kit: Kit) {
  board(kit, (context, wide, high) => {
    context.fillStyle = TEAL;
    context.fillRect(0, 0, wide, high);
    context.fillStyle = PALE;

    const divide = (x: number, y: number, side: number, depth: number) => {
      const tall = (side * Math.sqrt(3)) / 2;

      if (depth === 0) {
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + side, y);
        context.lineTo(x + side / 2, y - tall);
        context.fill();
        return;
      }

      divide(x, y, side / 2, depth - 1);
      divide(x + side / 2, y, side / 2, depth - 1);
      divide(x + side / 4, y - tall / 2, side / 2, depth - 1);
    };

    divide((wide - high) / 2, high * 0.93, high, 5);
  });

  for (const x of [-0.42, 0, 0.42]) {
    kit.box([0.28, 0.05, 0.26], INK, [x, 0.3, 0.3]);
    kit.box([0.28, 0.3, 0.04], INK, [x, 0.47, 0.43]);
    kit.box([0.04, 0.3, 0.04], STONE, [x, 0.15, 0.3]);
  }
}

/** The healthy, the infected and the recovered, computed with the classic model. */
function epidemic(kit: Kit) {
  const shares = { healthy: [0.995], infected: [0.005], recovered: [0] };
  for (const step of range(900)) {
    const caught = 0.032 * shares.healthy[step] * shares.infected[step];
    const cured = 0.009 * shares.infected[step];
    shares.healthy.push(shares.healthy[step] - caught);
    shares.infected.push(shares.infected[step] + caught - cured);
    shares.recovered.push(shares.recovered[step] + cured);
  }

  board(kit, (context, wide, high) => {
    context.fillStyle = PALE;
    context.fillRect(0, 0, wide, high);
    context.lineWidth = 26;
    context.lineCap = "round";

    const draw = (curve: number[], colour: string) => {
      context.strokeStyle = colour;
      context.beginPath();
      curve.forEach((share, step) => {
        context.lineTo(70 + (step / 900) * (wide - 140), high - 80 - share * (high - 160));
      });
      context.stroke();
    };
    draw(shares.healthy, STONE);
    draw(shares.recovered, INK);
    draw(shares.infected, ORANGE);
  });

  const top = table(kit, 1, INK, 0.3);
  kit.box([0.36, 0.02, 0.26], STONE, [0, top + 0.01, 0.32]);
  kit.box([0.36, 0.25, 0.02], INK, [0, top + 0.13, 0.17], [-0.2, 0, 0]);
}

/** Three dishes with colonies, and a double helix on a stand. */
function cultures(kit: Kit) {
  const top = table(kit, 1.25, TEAL);
  const random = randomFrom(8);

  [ORANGE, LEAF, WINE].forEach((colour, index) => {
    const x = -0.45 + index * 0.35;
    kit.turned(
      [
        [0, 0],
        [0.16, 0],
        [0.16, 0.05],
      ],
      GLASS,
      [x, top, 0.14],
    );
    for (const _ of range(9)) {
      const angle = random() * Math.PI * 2;
      const reach = random() * 0.11;
      const at: Point = [x + reach * Math.cos(angle), top + 0.03, 0.14 + reach * Math.sin(angle)];
      kit.ball(0.018 + random() * 0.014, colour, at);
    }
  });

  const strand = (turn: number): Point[] =>
    range(25).map((step) => {
      const angle = step * 0.42 + turn;
      return [
        0.4 + 0.12 * Math.cos(angle),
        top + 0.04 + step * 0.029,
        -0.18 + 0.12 * Math.sin(angle),
      ];
    });
  const [left, right] = [strand(0), strand(Math.PI)];

  kit.tube(left, 0.022, ORANGE);
  kit.tube(right, 0.022, INK);
  for (const step of range(12)) kit.tube([left[step * 2], right[step * 2]], 0.011, STONE);
}

/** The outline of Peru, west to east and north to south, in degrees. */
const PERU: [longitude: number, latitude: number][] = [
  [-80.3, -3.4],
  [-80.2, -4.3],
  [-79.6, -4.5],
  [-79, -5],
  [-78.4, -3.8],
  [-77.8, -3],
  [-76.6, -2.6],
  [-75.5, -1.5],
  [-75.2, -0.1],
  [-74.8, -0.2],
  [-73.6, -1.3],
  [-73.1, -2.3],
  [-71.7, -2.2],
  [-70.1, -2.7],
  [-70.7, -3.8],
  [-70, -4.3],
  [-71.9, -4.5],
  [-72.9, -5.2],
  [-73.2, -6.1],
  [-73.7, -6.9],
  [-74, -7.5],
  [-73, -9],
  [-73.2, -9.4],
  [-72.3, -9.5],
  [-72.2, -10],
  [-71.3, -10],
  [-70.6, -9.5],
  [-70.6, -11],
  [-69.5, -10.9],
  [-68.7, -12.5],
  [-69, -13.6],
  [-68.9, -14.5],
  [-69.4, -15.3],
  [-69, -16.2],
  [-69.6, -17.3],
  [-70.4, -18.3],
  [-71.4, -17.7],
  [-73.8, -16.2],
  [-75.9, -14.7],
  [-76.4, -13.9],
  [-77.2, -12.1],
  [-78.6, -9.2],
  [-79.8, -7.2],
  [-81.1, -6.1],
  [-81.3, -4.7],
];

/** Where people do science on the map: cities, joined to Lima. */
const CITIES: [longitude: number, latitude: number][] = [
  [-79, -8.1],
  [-80.6, -5.2],
  [-73.3, -3.8],
  [-72, -13.5],
  [-71.5, -16.4],
  [-70, -15.8],
  [-75.2, -12.1],
];

const LIMA: [longitude: number, latitude: number] = [-77, -12];

/** A map of Peru with a pin for each place and a thread between them. */
function mapOfPeople(kit: Kit) {
  const flat = ([longitude, latitude]: [number, number]): [number, number] => [
    (longitude + 75) * 0.072,
    (latitude + 9.2) * 0.072 + 0.76,
  ];
  const pin = (place: [number, number]): Point => [...flat(place), -0.6];

  kit.box([1.25, 1.38, 0.04], SEA, [0, 0.74, -0.76]);
  kit.cut(PERU.map(flat), 0.06, PALE, [0, 0, -0.7], [0, 0, 0], 0.006);

  kit.ball(0.05, INK, pin(LIMA));
  for (const city of CITIES) {
    kit.ball(0.036, ORANGE, pin(city));
    kit.tube([pin(LIMA), pin(city)], 0.008, INK);
  }
}

/** A molecule of water as big as a child, on a low table with its pieces. */
function workshop(kit: Kit) {
  kit.turned(
    [
      [0, 0.34],
      [0.5, 0.34],
      [0.5, 0.4],
      [0, 0.4],
    ],
    PALE,
    [0, 0, 0],
  );
  kit.box([0.1, 0.34, 0.1], INK, [0, 0.17, 0]);

  kit.ball(0.2, ORANGE, [0, 0.8, -0.05]);
  kit.ball(0.13, PALE, [-0.23, 0.55, -0.05]);
  kit.ball(0.13, PALE, [0.23, 0.55, -0.05]);

  const pieces: [Point, string][] = [
    [[-0.32, 0.46, 0.2], TEAL],
    [[-0.12, 0.46, 0.36], WINE],
    [[0.18, 0.46, 0.33], LEAF],
    [[0.36, 0.46, 0.1], TEAL],
  ];
  for (const [at, colour] of pieces) kit.ball(0.06, colour, at);

  for (const [x, colour] of [
    [-0.52, TEAL],
    [0.52, WINE],
  ] as const) {
    kit.box([0.22, 0.2, 0.22], colour, [x, 0.1, 0.45]);
  }

  // Paper flags across the room.
  kit.tube(
    [
      [-0.68, 1.36, -0.5],
      [0, 1.2, -0.5],
      [0.68, 1.36, -0.5],
    ],
    0.008,
    INK,
  );
  [ORANGE, TEAL, PALE, WINE, ORANGE, TEAL].forEach((colour, index) => {
    const x = -0.52 + index * 0.21;
    const flag: [number, number][] = [
      [-0.07, 0],
      [0.07, 0],
      [0, -0.16],
    ];
    kit.cut(flag, 0.01, colour, [x, 1.2 + 0.34 * x ** 2, -0.48], [0, 0, 0], 0.003);
  });
}

/** Papers under a small wind turbine and a plant. */
function papersOnEnergy(kit: Kit) {
  const top = table(kit, 1.25, COPPER);
  sheets(
    kit,
    range(6).map((sheet) => [-0.4 + sheet * 0.16, top + 0.012, 0.18]),
    9,
  );

  kit.turned(
    [
      [0.05, 0],
      [0.025, 0.6],
    ],
    PALE,
    [-0.25, top, -0.15],
  );
  kit.ball(0.04, ORANGE, [-0.25, top + 0.61, -0.1]);
  for (const blade of range(3)) {
    const outline: [number, number][] = [
      [-0.02, 0],
      [0.035, 0.08],
      [0.008, 0.32],
      [-0.012, 0.32],
    ];
    const turn: Point = [0, 0, 0.3 + (blade * Math.PI * 2) / 3];
    kit.cut(outline, 0.012, PALE, [-0.25, top + 0.61, -0.08], turn, 0.004);
  }

  kit.turned(
    [
      [0, 0],
      [0.09, 0],
      [0.12, 0.18],
      [0, 0.18],
    ],
    ORANGE,
    [0.35, top, -0.12],
  );
  for (const leaf of range(7)) {
    const lean = (leaf - 3) * 0.33;
    const outline: [number, number][] = [
      [0, 0],
      [0.05, 0.15],
      [0, 0.4 - Math.abs(lean) * 0.08],
      [-0.05, 0.15],
    ];
    kit.cut(
      outline,
      0.012,
      leaf % 2 ? TEAL : LEAF,
      [0.35, top + 0.17, -0.12 + (leaf % 3) * 0.03],
      [0, 0, lean],
      0.005,
    );
  }
}

/** A glass of pisco, its bottle, and the box of sensors that smells it. */
function electronicNose(kit: Kit) {
  const top = table(kit);
  const glass = kit.matte("#cfe6e8", { transparent: true, opacity: 0.45, roughness: 0.1 });

  kit.turned(
    [
      [0, 0],
      [0.13, 0],
      [0.14, 0.02],
      [0.14, 0.4],
      [0.05, 0.52],
      [0.05, 0.68],
      [0.065, 0.7],
    ],
    GLASS,
    [-0.42, top, 0],
  );
  kit.box([0.2, 0.18, 0.01], ORANGE, [-0.42, top + 0.2, 0.145]);
  kit.turned(
    [
      [0, 0],
      [0.09, 0],
      [0.012, 0.02],
      [0.012, 0.14],
      [0.08, 0.2],
      [0.09, 0.32],
    ],
    glass,
    [-0.08, top, 0.12],
  );

  kit.box([0.5, 0.42, 0.4], ORANGE, [0.31, top + 0.21, -0.02]);
  for (const row of range(2)) {
    for (const column of range(4)) {
      kit.ball(0.036, INK, [0.145 + column * 0.11, top + 0.27 - row * 0.12, 0.18]);
    }
  }
  kit.tube(
    [
      [0.28, top + 0.42, 0],
      [0.2, top + 0.7, 0.05],
      [-0.04, top + 0.68, 0.12],
      [-0.08, top + 0.38, 0.12],
    ],
    0.022,
    INK,
  );
}

function readingTable(kit: Kit) {
  const top = table(kit, 1.2, COPPER);
  const places = range(9).map((sheet): Point => [
    -0.48 + (sheet % 5) * 0.24,
    top + 0.012 + sheet * 0.003,
    -0.15 + (sheet % 2) * 0.32,
  ]);
  sheets(kit, places, 5);

  for (const x of [-0.42, 0, 0.42]) stool(kit, x, 0.52, ORANGE);
  kit.tube(
    [
      [0, 1.46, 0],
      [0, 1.28, 0],
    ],
    0.012,
    INK,
  );
  kit.turned(
    [
      [0.04, 0.16],
      [0.3, 0],
    ],
    INK,
    [0, 1.13, 0],
  );
}

/** Sheets of plastic with copper in them, and the tubes they are tested in. */
function copper(kit: Kit) {
  const top = table(kit);
  const metal = kit.matte(COPPER, { metalness: 0.35, roughness: 0.4 });

  for (const sheet of range(5)) {
    const at: Point = [-0.33 + sheet * 0.012, top + 0.02 + sheet * 0.035, 0];
    kit.box([0.42, 0.025, 0.4], metal, at, [0, sheet * 0.05, 0]);
  }

  for (const tube of range(4)) {
    const at: Point = [0.11 + tube * 0.13, top + 0.02, 0.05];
    kit.turned(
      [
        [0, 0],
        [0.04, 0.03],
        [0.04, 0.36],
      ],
      tube % 2 ? COPPER : "#9fc7d6",
      at,
    );
  }
  kit.box([0.52, 0.05, 0.16], INK, [0.3, top + 0.2, 0.05]);
}

/** A microscope beside an article marked by its readers. */
function microscope(kit: Kit) {
  board(kit, (context, wide, high) => {
    context.fillStyle = PALE;
    context.fillRect(0, 0, wide, high);
    context.fillStyle = INK;
    context.fillRect(80, 80, 620, 46);

    context.fillStyle = STONE;
    for (const line of range(9)) {
      context.fillRect(80, 190 + line * 58, 390, 22);
      context.fillRect(550, 190 + line * 58, line < 5 ? 390 : 0, 22);
    }

    context.fillStyle = ORANGE;
    context.fillRect(80, 306, 390, 22);
    context.fillRect(80, 364, 250, 22);
    context.fillStyle = TEAL;
    context.beginPath();
    context.arc(745, 590, 110, 0, Math.PI * 2);
    context.fill();
  });

  const top = table(kit, 1.2, TEAL, 0.2);
  kit.box([0.3, 0.05, 0.34], INK, [-0.2, top + 0.025, 0.2]);
  kit.box([0.07, 0.42, 0.08], INK, [-0.2, top + 0.24, 0.08]);
  kit.box([0.24, 0.03, 0.22], STONE, [-0.2, top + 0.17, 0.24]);
  kit.turned(
    [
      [0, 0],
      [0.035, 0],
      [0.055, 0.1],
      [0.055, 0.34],
      [0.07, 0.34],
      [0.07, 0.4],
      [0, 0.4],
    ],
    ORANGE,
    [-0.2, top + 0.24, 0.24],
    [-0.25, 0, 0],
  );
  sheets(
    kit,
    [
      [0.2, top + 0.012, 0.25],
      [0.4, top + 0.015, 0.15],
    ],
    4,
  );
}
