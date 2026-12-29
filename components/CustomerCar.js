// The see-through car on the customer home page. parts says how each one is
// going, like { battery: "done" }. A part that isn't in it stays blue.
// The names of the parts are in lib/customerHome.js.

const partColors = {
  done: "text-brand",
  fixing: "text-[#ff4d4d]",
  waiting: "text-white",
};

// The dot on each part, and where the line to its label ends.
const pointers = {
  radiator: "M298 408 165 263",
  engine: "M518 412 474 236",
  battery: "M600 300 747 236",
  frontBrakes: "M326 645 200 920",
  rearShocks: "M1128 694 1270 956",
};

export default function CustomerCar({ parts, className }) {
  return (
    <svg
      viewBox="18 28 1682 1194"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <g className="text-[#93c5f5]" stroke="currentColor">
        <Body />
        <Wheel x={715} y={432} far />
        <Wheel x={1448} y={668} far />
        <Wheel x={345} y={640} />
        <Wheel x={1078} y={866} />
      </g>

      <Part status={parts.battery} pointer={pointers.battery}>
        <Box top="532 316 595 285 677 312 613 340" height={66} />
        <path d="M578 309a18 7 0 1 0 36 0a18 7 0 1 0-36 0" />
      </Part>
      <Part status={parts.engine} pointer={pointers.engine}>
        <Box top="420 420 535 365 632 398 520 455" height={30} />
        <Box top="390 455 527 388 662 428 527 498" height={95} />
        <path d="M435 447l105-52M480 470l108-54" strokeWidth="2" />
      </Part>
      <Part status={parts.radiator} pointer={pointers.radiator}>
        <Radiator />
      </Part>
      <Part status={parts.frontBrakes} pointer={pointers.frontBrakes}>
        <BrakeDisc x={688} y={457} />
        <BrakeDisc x={362} y={626} />
      </Part>
      <Part status={parts.rearShocks} pointer={pointers.rearShocks}>
        <Shock x={1390} y={528} />
        <Shock x={1127} y={666} />
      </Part>
    </svg>
  );
}

function Part({ status, pointer, children }) {
  const [dotX, dotY] = pointer.slice(1).split(" ");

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
          <path d={pointer} strokeWidth="2.5" className="hidden @2xl:block" />
          <circle cx={dotX} cy={dotY} r="8" fill="currentColor" />
        </>
      )}
    </g>
  );
}

function Body() {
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
