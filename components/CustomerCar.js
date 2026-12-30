import { bodyShapes, hasTallBody, toDrawing } from "@/lib/carBodies";

// The see-through car on the customer home page. parts says how each one is
// going, like { battery: "done" }. A part that isn't in it stays blue.
// The names of the parts are in lib/customerHome.js, and the shapes of the
// cars in lib/carBodies.js.

const partColors = {
  done: "text-brand",
  fixing: "text-[#ff4d4d]",
  waiting: "text-white",
};

// For each part: its dot, the end of the line to its label, and the corner where
// the label starts. Labels above the car grow up and the others grow down.
const pointers = {
  radiator: { dot: [298, 408], end: [165, 263], corner: [60, 263], grow: "up", maxWidth: "21%" },
  engine: { dot: [518, 412], end: [474, 236], corner: [442, 236], grow: "up", maxWidth: "17%" },
  battery: { dot: [600, 300], end: [747, 236], corner: [747, 275], grow: "up" },
  frontBrakes: { dot: [326, 645], end: [200, 920], corner: [152, 920], grow: "down" },
  rearShocks: { dot: [1128, 694], end: [1270, 956], corner: [1257, 956], grow: "down" },
};

// On tall cars the labels above the car are higher, to stay clear of the roof.
const tallPointers = {
  ...pointers,
  radiator: { ...pointers.radiator, end: [150, 143], corner: [40, 143], maxWidth: "19%" },
  engine: { ...pointers.engine, end: [420, 116], corner: [375, 116], maxWidth: "15%" },
  battery: { ...pointers.battery, end: [670, 120], corner: [640, 120], maxWidth: "18%" },
  rearShocks: { ...pointers.rearShocks, end: [1270, 976], corner: [1257, 976] },
};

// The part of the drawing that shows. Tall cars show more above the roof.
const view = { left: 18, width: 1682, height: 1194 };
const getTop = (bodyType) => (hasTallBody(bodyType) ? -92 : 28);

export default function CustomerCar({ parts, bodyType, className }) {
  const points = hasTallBody(bodyType) ? tallPointers : pointers;
  const shape = bodyShapes[bodyType];

  return (
    <svg
      viewBox={`${view.left} ${getTop(bodyType)} ${view.width} ${view.height}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <g className="text-[#93c5f5]" stroke="currentColor">
        {shape ? <Body shape={shape} /> : <SedanBody />}
        <Wheel x={715} y={432} far />
        <Wheel x={1448} y={668} far />
        <Wheel x={345} y={640} />
        <Wheel x={1078} y={866} />
      </g>

      <Part status={parts.battery} pointer={points.battery}>
        <Box top="532 316 595 285 677 312 613 340" height={66} />
        <path d="M578 309a18 7 0 1 0 36 0a18 7 0 1 0-36 0" />
      </Part>
      <Part status={parts.engine} pointer={points.engine}>
        <Box top="420 420 535 365 632 398 520 455" height={30} />
        <Box top="390 455 527 388 662 428 527 498" height={95} />
        <path d="M435 447l105-52M480 470l108-54" strokeWidth="2" />
      </Part>
      <Part status={parts.radiator} pointer={points.radiator}>
        <Radiator />
      </Part>
      <Part status={parts.frontBrakes} pointer={points.frontBrakes}>
        <BrakeDisc x={688} y={457} />
        <BrakeDisc x={362} y={626} />
      </Part>
      <Part status={parts.rearShocks} pointer={points.rearShocks}>
        <Shock x={1390} y={528} />
        <Shock x={1127} y={666} />
      </Part>
    </svg>
  );
}

function Part({ status, pointer, children }) {
  const [dotX, dotY] = pointer.dot;

  return (
    <g
      stroke="currentColor"
      strokeWidth="3"
      className={`transition-colors ${partColors[status] ?? "text-[#93c5f5]/45"}`}
    >
      {/* Only parts with a repair are filled in. */}
      <g fill="currentColor" fillOpacity={status ? 0.2 : 0}>
        {children}
      </g>
      {status && (
        <>
          {/* The labels are hidden on small screens, so the lines are too. */}
          <path d={toPath([pointer.dot, pointer.end])} strokeWidth="2.5" className="hidden @2xl:block" />
          <circle cx={dotX} cy={dotY} r="8" fill="currentColor" />
        </>
      )}
    </g>
  );
}

// Any car but the sedan. The near side is bright, and the inside is faint.
function Body({ shape }) {
  const { hood, roof, back, posts, doors, seats, bed } = shape;
  const windshield = hood.at(-1);
  const backWindow = back[0];
  const tail = back.at(-1);
  const roofFront = roof[0];
  const roofBack = roof.at(-1);
  // The windows and roof lean in from the sides.
  const nearSide = 0;
  const farSide = 0.94;
  const nearRoof = 0.12;
  const farRoof = 0.82;

  const lower = (side) => [...hood, ...back].map((point) => toDrawing(point, side));
  const upper = (base, top) => [
    toDrawing(windshield, base),
    ...roof.map((point) => toDrawing(point, top)),
    toDrawing(backWindow, base),
  ];
  const across = (point, from = nearSide, to = farSide) =>
    toPath([toDrawing(point, from), toDrawing(point, to)]);
  const [wheelX, wheelY] = toDrawing([seats[0] - 0.13, windshield[1] - 10], 0.7);
  const beltAt = (length) => [length, getHeight([windshield, backWindow], length)];

  return (
    <>
      {/* The outline. */}
      <g strokeWidth="4.5">
        <path d={toPath(lower(nearSide), 26)} />
        <path d={toPath(upper(nearSide, nearRoof), 14)} />
        <path d={toPath(upper(farSide, farRoof), 14)} />
        <path d={across(roofFront, nearRoof, farRoof)} />
        <path d={across(roofBack, nearRoof, farRoof)} />
        <path d={across(backWindow)} />
        <path d={toPath(back.map((point) => toDrawing(point, farSide)), 26)} />
        <path d={across(tail)} />
        <path d="M460 710 958 868" />
        <path d={toPath([[235, 627], toDrawing(hood[0], nearSide)])} />
        <path d="M235 627C240 440 420 440 455 600Q462 660 460 710" />
        <path d="M958 868C955 660 1190 680 1200 924" />
        <path d={toPath([[1200, 924], toDrawing(tail, nearSide)])} />
      </g>

      {/* The far side, windows, doors and lights. */}
      <g strokeWidth="2.5" opacity="0.55">
        <path d={toPath(hood.map((point) => toDrawing(point, farSide)), 26)} />
        <path d={across(hood[2])} />
        <path d={across(windshield)} />
        <path d="M1316 670C1320 500 1540 500 1555 730" />
        {!bed && <path d={toPath([toDrawing(windshield, nearSide), toDrawing(backWindow, nearSide)])} />}
        <path d={toPath([toDrawing(windshield, farSide), toDrawing(backWindow, farSide)])} />
        {posts.map((length) => {
          const top = [length, getHeight(roof, length)];
          return (
            <g key={length}>
              <path d={toPath([toDrawing(beltAt(length), nearSide), toDrawing(top, nearRoof)])} />
              <path d={toPath([toDrawing(beltAt(length), farSide), toDrawing(top, farRoof)])} />
            </g>
          );
        })}
        {doors.map((length) => (
          <path
            key={length}
            d={toPath([toDrawing(beltAt(length), nearSide), toDrawing([length, -10], nearSide)])}
          />
        ))}
        {/* The headlight and the back lights. */}
        <path d={toPath(getLight(hood[0], hood[1], 0.04, 0.24), 6, true)} />
        <path d={toPath(getLight(tail, back.at(-2), 0.05, 0.16), 6, true)} />
        <path d={toPath(getLight(tail, back.at(-2), 0.78, 0.89), 6, true)} />
        {/* The steering wheel. */}
        <ellipse cx={wheelX} cy={wheelY} rx="26" ry="42" />
      </g>

      {/* The seats, floor and bed. */}
      <g strokeWidth="2" opacity="0.38">
        <path d={toPath([[470, 560], [620, 640], [965, 745]], 30)} />
        <path d={toPath([toDrawing([0.2, 0], 0.9), toDrawing([1, 0], 0.9)])} />
        {seats.flatMap((length) =>
          [0.18, 0.56].map((side) => (
            <path key={`${length}-${side}`} d={getSeat(length, side)} />
          )),
        )}
      </g>
      {bed && <Bed start={bed} end={back[1]} from={nearSide} to={farSide} />}
    </>
  );
}

function Bed({ start, end: [end, height], from, to }) {
  const floor = 95;
  const corners = [
    [start, from + 0.06],
    [end - 0.03, from + 0.06],
    [end - 0.03, to - 0.06],
    [start, to - 0.06],
  ];

  return (
    <g strokeWidth="2.5" opacity="0.6">
      <path d={toPath(corners.map(([length, side]) => toDrawing([length, height], side)), 0, true)} />
      <path d={toPath(corners.map(([length, side]) => toDrawing([length, floor], side)), 0, true)} />
      {corners.map(([length, side]) => (
        <path
          key={`${length}-${side}`}
          d={toPath([toDrawing([length, height], side), toDrawing([length, floor], side)])}
        />
      ))}
    </g>
  );
}

function SedanBody() {
  return (
    <>
      {/* The outline. */}
      <g strokeWidth="4.5">
        <path d="M235 627 190 596Q172 570 165 540V452L400 480Q480 492 560 512L970 628 1190 680 1360 742" />
        <path d="M560 510 740 385Q820 376 900 402 960 424 1005 456L1185 650" />
        <path d="M740 385 868 306 1010 240Q1070 240 1130 258 1205 284 1268 318L1493 492" />
        <path d="M1005 456 1268 318" />
        <path d="M500 290Q600 268 720 286L870 306 1145 380 1345 440 1493 476 1610 540Q1636 562 1650 590L1646 760 1400 886Q1300 940 1200 924" />
        <path d="M1360 742 1510 640 1650 590" />
        <path d="M460 710 958 868" />
        <path d="M235 627C240 440 420 440 455 600Q462 660 460 710" />
        <path d="M958 868C955 660 1190 680 1200 924" />
      </g>

      {/* The hood, doors, lights and bumpers. */}
      <g strokeWidth="2.5" opacity="0.55">
        <path d="M165 452Q300 330 500 290" />
        <path d="M165 540 235 560M172 462l70 10-4 32-62-18z" />
        <path d="M250 440Q420 330 640 330L740 385" />
        <path d="M610 560C600 340 820 290 822 480Q820 540 806 575" />
        <path d="M1316 670C1320 500 1540 500 1555 730" />
        <path d="M825 390Q845 470 822 518L980 565 1330 672" />
        <path d="M990 458Q990 560 980 628M554 522V600L670 636V540" />
        <path d="M1360 742V895M1574 650l60-40v30l-60 40z" />
        <path d="M1370 750l60-40v30l-60 40zM1240 900 1410 905 1646 775" />
        <path d="M470 560Q540 620 620 655L955 762M620 640 965 745" />
        <path d="M1115 262 1165 380M1270 330 1345 440" />
        <path d="M850 396a36 56 8 1 0 72 0a36 56 8 1 0-72 0" />
      </g>

      {/* The seats, floor and trunk. */}
      <g strokeWidth="2" opacity="0.35">
        <path d="M872 560 900 530 972 492 935 662 850 640zM850 640 780 672 866 698 935 662" />
        <path d="M1082 436 1150 400 1130 560 1060 540z" />
        <path d="M1190 556 1265 512 1240 640 1170 625zM1280 510 1350 468 1325 672 1255 640z" />
        <path d="M670 636 755 595V500M755 595 1010 545M940 670 1200 560" />
        <path d="M965 740 1200 618 1360 655M1200 618V700L1380 815V860L1295 914V860L1175 820M1258 776V830M1295 860 1380 815" />
        <path d="M912 306Q950 270 992 262V292L930 318z" />
        <path d="M360 430a45 16 0 1 0 90 0a45 16 0 1 0-90 0M250 520 420 430M480 500 640 440" />
      </g>
    </>
  );
}

function Wheel({ x, y, far = false }) {
  const spokes = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

  return (
    <g transform={`translate(${x} ${y}) rotate(-14)`} opacity={far ? 0.6 : 1}>
      <ellipse rx="110" ry="126" strokeWidth="3.5" />
      <ellipse cx="14" cy="-4" rx="110" ry="126" strokeWidth="2" opacity="0.5" />
      <ellipse rx="82" ry="98" strokeWidth="2.5" opacity="0.75" />
      <ellipse rx="74" ry="89" strokeWidth="1.5" opacity="0.5" />
      <ellipse rx="20" ry="24" strokeWidth="2.5" opacity="0.75" />
      <g strokeWidth="2" opacity="0.6">
        {spokes.map((angle) => (
          // Squeezed sideways, because the wheel is seen at an angle.
          <path key={angle} d="M-5-24-9-88M5-24 9-88" transform={`scale(0.84 1) rotate(${angle})`} />
        ))}
      </g>
    </g>
  );
}

// top lists the four corners of the lid: left, back, right, front.
function Box({ top, height }) {
  const [leftX, leftY, , , rightX, rightY, frontX, frontY] = top.split(" ").map(Number);

  return (
    <>
      <polygon points={top} />
      <path d={`M${leftX} ${leftY}v${height}L${frontX} ${frontY + height}V${frontY}z`} />
      <path d={`M${rightX} ${rightY}v${height}L${frontX} ${frontY + height}V${frontY}z`} />
    </>
  );
}

function Radiator() {
  const fins = Array.from({ length: 15 }, (_, index) => 262 + index * 12.5);

  return (
    <>
      <path d="M250 430 445 325V438L250 546z" />
      <path d="M250 430 445 325 473 334 278 440zM445 325l28 9V448L445 438M250 546l28 8 0-114" />
      <path d="M473 350Q500 380 492 420" fill="none" />
      <g strokeWidth="1.75">
        {fins.map((x) => {
          const y = 430 - (x - 250) * 0.54;
          return <path key={x} d={`M${x} ${y}v114`} />;
        })}
      </g>
    </>
  );
}

function BrakeDisc({ x, y }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-14)`}>
      <ellipse rx="55" ry="70" />
      <ellipse rx="25" ry="32" />
      {/* The caliper. */}
      <path d="M18-80Q70-60 74 10L54 12Q50-40 16-58z" />
    </g>
  );
}

function Shock({ x, y }) {
  const coils = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <g transform={`translate(${x} ${y})`} fill="none">
      <ellipse rx="38" ry="14" />
      <path d="M-38 0-26 18H26L38 0M0-18V178" />
      <g strokeWidth="2.5">
        {coils.map((index) => (
          <ellipse key={index} cy={32 + index * 17} rx="32" ry="12" transform="rotate(-4)" />
        ))}
      </g>
    </g>
  );
}

// Where the label of a part goes on the drawing, as CSS.
export function getLabelPosition(partId, bodyType) {
  const { corner, grow, maxWidth } = (hasTallBody(bodyType) ? tallPointers : pointers)[partId];
  const [x, y] = corner;
  const top = ((y - getTop(bodyType)) / view.height) * 100;

  return {
    left: `${((x - view.left) / view.width) * 100}%`,
    maxWidth,
    ...(grow === "up" ? { bottom: `${100 - top}%` } : { top: `${top}%` }),
  };
}

// Joins the points with lines. radius rounds the corners between them.
function toPath(points, radius = 0, closed = false) {
  const last = points.length - 1;
  const steps = points.map(([x, y], index) => {
    if (index === 0) return `M${x} ${y}`;
    if (index === last || radius === 0) return `L${x} ${y}`;
    const before = moveToward([x, y], points[index - 1], radius);
    const after = moveToward([x, y], points[index + 1], radius);
    return `L${before.join(" ")}Q${x} ${y} ${after.join(" ")}`;
  });
  return steps.join("") + (closed ? "Z" : "");
}

function moveToward([x, y], [toX, toY], distance) {
  const share = Math.min(0.5, distance / Math.hypot(toX - x, toY - y));
  return [x + (toX - x) * share, y + (toY - y) * share];
}

// A backrest and a cushion, as wide as a third of the car.
function getSeat(length, side) {
  const [near, far] = [side, side + 0.27];
  const back = [[near, 0.09, 215], [near, 0.03, 45], [far, 0.03, 45], [far, 0.09, 215]];
  const cushion = [[near, 0.03, 45], [near, -0.14, 55], [far, -0.14, 55], [far, 0.03, 45]];
  return [back, cushion]
    .map((corners) => corners.map(([at, shift, height]) => toDrawing([length + shift, height], at)))
    .map((corners) => toPath(corners, 8, true))
    .join("");
}

// A light on the front or back end, between two of its points.
function getLight(bottom, top, from, to) {
  const at = (share, side) =>
    toDrawing(
      [
        bottom[0] + (top[0] - bottom[0]) * share,
        bottom[1] + (top[1] - bottom[1]) * share,
      ],
      side,
    );
  return [at(0.5, from), at(0.9, from), at(0.9, to), at(0.5, to)];
}

// The height of a line at some length along the car.
function getHeight(points, length) {
  const next = Math.max(1, points.findIndex(([end]) => end >= length));
  const [startLength, startHeight] = points[next - 1];
  const [endLength, endHeight] = points[next];
  const share = (length - startLength) / (endLength - startLength);
  return startHeight + (endHeight - startHeight) * share;
}
