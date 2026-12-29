/** The things that stand outside the laboratory, each modelled around zero. */

import { COPPER, INK, LEAF, NIGHT, ORANGE, PALE, SEA, STONE, TEAL, WINE } from "./colours";
import { randomFrom, range, type Kit, type Point } from "./kit";

/** A balloon with the students' equipment below it. It is 7.5 tall. */
export function balloon(kit: Kit) {
  inflate(kit);
  hangEquipment(kit);
}

function inflate(kit: Kit) {
  const radiusAt = (share: number) => 2.35 * Math.sin(Math.PI * share ** 0.72) ** 0.8;
  const heightAt = (share: number) => -1.5 + 5.2 * share;

  const skin = range(61).map((step): [number, number] => [
    Math.max(0, radiusAt(Math.min(step / 60, 0.9999))),
    heightAt(step / 60),
  ]);
  kit.turned(skin, kit.matte("#eef0f5", { roughness: 0.35 }));

  for (const seam of range(28)) {
    const angle = (seam / 28) * Math.PI * 2;
    const line = range(29).map((step): Point => {
      const share = (step + 1) / 30;
      const radius = radiusAt(share) + 0.006;
      return [radius * Math.cos(angle), heightAt(share), radius * Math.sin(angle)];
    });
    kit.tube(line, 0.011, "#a9acbc");
  }
}

function hangEquipment(kit: Kit) {
  const [top, floor] = [-3, -3.75];
  const frame = "#34343f";

  kit.tube(
    [
      [0, -1.45, 0],
      [0, -2.1, 0],
    ],
    0.03,
    frame,
  );
  kit.turned(
    [
      [0.03, 0.1],
      [0.3, 0],
    ],
    ORANGE,
    [0, -2.15, 0],
  );
  for (const x of [-0.62, 0.62]) {
    for (const z of [-0.4, 0.4]) {
      kit.tube(
        [
          [0, -2.12, 0],
          [x / 2, -2.55, z / 2],
          [x, top, z],
        ],
        0.012,
        frame,
      );
      kit.box([0.05, top - floor, 0.05], frame, [x, (top + floor) / 2, z]);
    }
  }
  for (const y of [top, floor]) kit.box([1.36, 0.06, 0.9], frame, [0, y, 0]);

  for (const [x, colour] of [
    [-0.38, ORANGE],
    [0, PALE],
    [0.38, TEAL],
  ] as const) {
    kit.box([0.3, 0.36, 0.3], colour, [x, floor + 0.23, 0.2]);
    kit.box([0.3, 0.24, 0.3], PALE, [x, floor + 0.53, -0.1]);
    kit.ball(0.045, INK, [x, floor + 0.27, 0.36]);
  }

  for (const side of [-1, 1]) {
    kit.box([0.72, 0.03, 0.42], SEA, [side * 1.06, top + 0.02, 0], [0.5, 0, side * -0.12]);
  }
}

/** Two bodies that fall around each other, and the waves they send out. */
export function gravitationalWaves(kit: Kit) {
  const tilt = 0.42;
  const wave = (turn: number): Point[] =>
    range(90).map((step) => {
      const angle = 0.6 + step * 0.115;
      const radius = 0.22 + angle * 0.13;
      return [
        radius * Math.cos(angle + turn),
        radius * Math.sin(angle + turn) * tilt,
        radius * Math.sin(angle + turn) * -0.9,
      ];
    });

  kit.tube(wave(0), 0.026, ORANGE);
  kit.tube(wave(Math.PI), 0.026, PALE);
  kit.ball(0.23, "#0c0c12", [-0.3, 0.05, 0.1]);
  kit.ball(0.17, "#0c0c12", [0.32, -0.05, -0.1]);
}

/** One telescope on its tripod. `aim` leans it to the left, or to the right below zero. */
export function telescope(kit: Kit, aim: number) {
  const top = 0.62;
  for (const [dx, dz] of [
    [-0.24, 0.12],
    [0.24, 0.12],
    [0, -0.2],
  ]) {
    kit.tube(
      [
        [0, top, 0],
        [dx / 2, top / 2, dz / 2],
        [dx, 0, dz],
      ],
      0.02,
      INK,
    );
  }

  const lean = -aim - (aim > 0 ? 0.25 : -0.25);
  kit.turned(
    [
      [0, -0.42],
      [0.1, -0.42],
      [0.1, 0.45],
      [0.13, 0.45],
      [0.13, 0.62],
      [0.11, 0.62],
    ],
    PALE,
    [0, top + 0.1, 0],
    [0.3, 0, lean],
  );
  kit.ball(0.07, ORANGE, [0, top + 0.02, 0.1]);
}

/** An open-air screen with Saturn on it, and the chairs in front. */
export function openAirScreen(kit: Kit) {
  const random = randomFrom(14);
  const sky = kit.printed(
    (context, wide, high) => {
      context.fillStyle = NIGHT;
      context.fillRect(0, 0, wide, high);
      context.fillStyle = PALE;
      for (const _ of range(70)) {
        context.fillRect(random() * wide, random() * high, 7, 7);
      }

      const ring = (from: number, to: number) => {
        context.strokeStyle = PALE;
        context.lineWidth = 34;
        context.beginPath();
        context.ellipse(wide / 2, high / 2, 330, 84, -0.32, from, to);
        context.stroke();
      };
      ring(Math.PI, Math.PI * 2);
      context.fillStyle = ORANGE;
      context.beginPath();
      context.arc(wide / 2, high / 2, 170, 0, Math.PI * 2);
      context.fill();
      ring(0, Math.PI);
    },
    1024,
    640,
  );

  kit.box([2.05, 1.3, 0.06], INK, [0, 0.95, -0.35]);
  kit.box([1.95, 1.2, 0.02], sky, [0, 0.95, -0.31], [0, 0, 0], 0.004);
  for (const x of [-0.85, 0.85]) kit.box([0.06, 0.4, 0.06], INK, [x, 0.2, -0.35]);

  for (const x of [-0.66, -0.22, 0.22, 0.66]) {
    kit.box([0.26, 0.04, 0.22], ORANGE, [x, 0.17, 0.25]);
    kit.box([0.26, 0.2, 0.03], ORANGE, [x, 0.27, 0.36]);
    for (const leg of [-0.1, 0.1]) kit.box([0.03, 0.17, 0.2], INK, [x + leg, 0.085, 0.25]);
  }
}

/** A post with arrows that point to every side. */
export function signpost(kit: Kit) {
  kit.box([0.08, 1.75, 0.08], INK, [0, 0.87, 0]);
  kit.ball(0.07, ORANGE, [0, 1.78, 0]);

  const arrows: [number, number, string, number][] = [
    [1.55, 1, PALE, 0.1],
    [1.26, -1, ORANGE, -0.08],
    [0.97, 1, TEAL, -0.12],
    [0.68, -1, PALE, 0.09],
  ];
  for (const [y, side, colour, lean] of arrows) {
    const outline: [number, number][] = [
      [-0.16, -0.1],
      [0.34, -0.1],
      [0.47, 0],
      [0.34, 0.1],
      [-0.16, 0.1],
    ];
    const facing =
      side > 0 ? outline : outline.map(([x, up]): [number, number] => [-x, up]).reverse();
    kit.cut(facing, 0.04, colour, [0, y, 0.07], [0, 0, lean], 0.01);
  }
}

/** A probe on a cable, that goes down a well 1.5 deep to measure the soil. */
export function soilProbe(kit: Kit) {
  for (const [x, z] of [
    [-0.24, 0.1],
    [0.24, 0.1],
    [0, -0.2],
  ]) {
    kit.tube(
      [
        [0, 0.72, 0],
        [x / 2, 0.36, z / 2],
        [x, 0, z],
      ],
      0.02,
      INK,
    );
  }
  kit.ball(0.06, ORANGE, [0, 0.72, 0]);
  kit.tube(
    [
      [0, 0.7, 0],
      [0, -0.3, 0],
      [0, -0.8, 0],
    ],
    0.012,
    INK,
  );

  kit.turned(
    [
      [0, 0],
      [0.07, 0.03],
      [0.09, 0.1],
      [0.09, 0.48],
      [0.03, 0.55],
      [0, 0.55],
    ],
    PALE,
    [0, -1.3, 0],
  );
  for (const y of [-1.14, -0.94]) {
    kit.turned(
      [
        [0.092, 0],
        [0.1, 0.03],
        [0.092, 0.06],
      ],
      ORANGE,
      [0, y, 0],
    );
  }
}

type Bed = {
  from: number;
  to: number;
  floorAt: (x: number) => number;
  plants: number;
};

/** Algae rooted on the bed of the sea, that never reach the air. */
export function algae(kit: Kit, { from, to, floorAt, plants }: Bed) {
  const random = randomFrom(11);
  const colours = [TEAL, "#2f8f7c", WINE, "#b04a3a", LEAF];

  for (const _ of range(plants)) {
    const x = from + random() * (to - from);
    const root = floorAt(x) - 0.05;
    const tall = Math.max(0.2, Math.min(1 + random() * 1.7, -root - 0.35));
    const colour = colours[Math.floor(random() * colours.length)];
    const z = -0.15 - random() * 0.9;
    const sway = 0.12 + random() * 0.16;
    const phase = random() * 6;
    const at = (share: number): Point => [
      x + sway * Math.sin(share * 5 + phase) * share,
      root + tall * share,
      z,
    ];

    kit.tube([0, 0.25, 0.5, 0.75, 1].map(at), 0.028, colour);
    for (const blade of range(9)) {
      const long = 0.2 + 0.2 * random();
      const outline: [number, number][] = [
        [0, 0],
        [long * 0.5, 0.07],
        [long, 0.03],
        [long * 0.55, -0.06],
      ];
      kit.cut(outline, 0.02, colour, at((blade + 2) / 11), [
        0,
        0,
        blade % 2 ? 0.55 : Math.PI - 0.55,
      ]);
    }
  }
}

/** Adobe walls that nobody has dug out. The room they are in is 4.6 by 2.15. */
export function buriedWalls(kit: Kit) {
  const random = randomFrom(3);
  const tones = ["#f6c9a4", "#eeb98e", "#f9d6ba"];

  [6, 6, 5, 5, 3, 3, 2].forEach((bricks, row) => {
    for (const side of [-1, 1]) {
      for (const brick of range(bricks)) {
        const at: Point = [
          side * (2.05 - brick * 0.31 - (row % 2) * 0.08),
          0.11 + row * 0.215,
          (random() - 0.5) * 0.06,
        ];
        const tone = tones[Math.floor(random() * tones.length)];
        kit.box([0.29, 0.195, 0.5], tone, at, [0, (random() - 0.5) * 0.08, 0]);
      }
    }
  });

  kit.turned(
    [
      [0, 0],
      [0.12, 0.02],
      [0.2, 0.16],
      [0.12, 0.34],
      [0.08, 0.38],
      [0.11, 0.44],
    ],
    INK,
    [0, 0, 0.25],
  );
}

/** Rings around a beam, with the tracks that leave a collision. */
export function detector(kit: Kit) {
  const lying: Point = [Math.PI / 2, 0, 0];
  [INK, PALE, TEAL, PALE].forEach((colour, ring) => {
    const radius = 1.45 - ring * 0.325;
    const deep = 0.35 + ring * 0.12;
    const inner = radius - 0.2;
    kit.turned(
      [
        [radius, -deep],
        [radius, deep],
        [inner, deep],
        [inner, -deep],
        [radius, -deep],
      ],
      colour,
      [0, 0, 0],
      lying,
    );
  });

  for (const block of range(24)) {
    const angle = (block / 24) * Math.PI * 2;
    const at: Point = [1.35 * Math.cos(angle), 1.35 * Math.sin(angle), 0.4];
    kit.box([0.2, 0.13, 0.12], block % 6 ? ORANGE : COPPER, at, [0, 0, angle]);
  }

  const random = randomFrom(21);
  for (const track of range(13)) {
    const angle = (track / 13) * Math.PI * 2 + random() * 0.3;
    const bend = (random() - 0.5) * 0.9;
    const reach = 0.5 + random() * 0.65;
    const at = (share: number): Point => [
      reach * share * Math.cos(angle + bend * share),
      reach * share * Math.sin(angle + bend * share),
      0.72,
    ];
    kit.tube([0, 0.33, 0.66, 1].map(at), 0.014, ORANGE);
  }
  kit.ball(0.05, STONE, [0, 0, 0.72]);
}
