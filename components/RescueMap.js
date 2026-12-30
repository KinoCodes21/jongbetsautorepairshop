// With a location, a real OpenStreetMap map with a pin on it. Without one, a
// drawing that is labeled as an example.
export default function RescueMap({
  location,
  title = "Map of your location",
  className = "",
}) {
  if (location) {
    const { lat, lng } = location;
    const box = [lng - 0.006, lat - 0.004, lng + 0.006, lat + 0.004].join(",");
    const query = new URLSearchParams({ bbox: box, layer: "mapnik", marker: `${lat},${lng}` });
    return (
      <iframe
        title={title}
        src={`https://www.openstreetmap.org/export/embed.html?${query}`}
        className={`block w-full bg-[#ecedef] ${className}`}
      />
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ecedef] ${className}`}>
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <path d="M330-10C300 50 292 90 262 130S222 190 214 230H282C290 190 318 160 338 120S372 40 400-10Z" fill="#9edbe8" />
        <path d="M20 128h52v44H20zM176 20h58v40h-58z" fill="#cdebc8" />
        <g fill="none" stroke="#fff" strokeWidth="7">
          <path d="M-10 52 410 96M-10 112 410 178M-10 190 240 226M52-10 22 230M128-10 92 230M206-10 160 230M388-10 330 230" />
        </g>
        <g fill="none" stroke="#fff" strokeWidth="3">
          <path d="M-10 82 240 112M-10 20 260 48M90-10 58 230M168-10 128 230M-10 150 230 188" />
        </g>
        <path
          d="M70 62 122 68 104 129 326 166"
          fill="none"
          stroke="#1f4fff"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Pin x={70} y={62} color="#16a34a" />
        <Pin x={326} y={166} color="#e5342b" />
      </svg>
      <p className="absolute bottom-2 left-2 rounded bg-white/90 px-2 py-0.5 text-xs font-medium text-zinc-800">
        Example map
      </p>
    </div>
  );
}

function Pin({ x, y, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0C-3-8-10-12-10-19a10 10 0 0 1 20 0C10-12 3-8 0 0Z" fill={color} />
      <circle cy="-19" r="3.5" fill="#fff" />
    </g>
  );
}
