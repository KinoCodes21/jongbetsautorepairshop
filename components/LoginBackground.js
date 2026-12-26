import Image from "next/image";

// Decorative only. Each corner is anchored separately and sized in vw, so the
// shapes keep their proportions at any screen size.
export default function LoginBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <Image
        src="/car.webp"
        alt=""
        width={1620}
        height={728}
        priority
        className="absolute bottom-[2%] left-[-6%] h-auto w-[170%] max-w-none lg:bottom-[7.8%] lg:left-[23.4%] lg:w-[63.4%]"
      />

      {/* Top left */}
      <div className="absolute left-0 top-0 aspect-square w-[28vw] lg:w-[14vw]">
        <div className="absolute inset-0 bg-brand [clip-path:polygon(0_0,58%_0,0_57%)]" />
        <div className="absolute inset-0 bg-linear-45 from-brand from-25% to-transparent to-65% [clip-path:polygon(0_69%,69%_0,79%_0,0_79%)]" />
        <div className="absolute inset-0 bg-linear-45 from-brand from-20% to-transparent to-60% [clip-path:polygon(0_87%,87%_0,98%_0,0_98%)]" />
      </div>

      {/* Top right */}
      <div className="absolute right-0 top-0 aspect-[520/290] w-[54vw] lg:w-[27vw]">
        <div className="absolute inset-0 bg-linear-245 from-brand from-20% to-transparent to-80% [clip-path:polygon(78%_0,100%_0,100%_26%,8%_98%,0_82%)]" />
        <div className="absolute inset-0 bg-linear-245 from-brand/70 from-35% to-transparent to-70% [clip-path:polygon(23%_0,52%_0,10%_39%,0_32%)]" />
      </div>

      {/* Bottom left */}
      <div className="absolute bottom-0 left-0 hidden aspect-[510/375] w-[26.5vw] lg:block">
        <div className="absolute inset-0 bg-linear-to-r from-brand to-transparent to-52% [clip-path:polygon(0_0,53%_1%,50%_27%,0_26%)]" />
        <div className="absolute inset-0 bg-linear-to-r from-brand to-black to-76% [clip-path:polygon(0_40%,84%_40%,100%_63%,0_99%)]" />
      </div>

      {/* Bottom right */}
      <div className="absolute bottom-0 right-0 aspect-square w-[26vw] lg:w-[13.2vw]">
        <div className="absolute inset-0 bg-linear-45 from-transparent from-15% to-brand to-75% [clip-path:polygon(100%_0,100%_32%,33%_100%,0_100%)]" />
        <div className="absolute inset-0 bg-brand [clip-path:polygon(100%_38%,100%_100%,39%_100%)]" />
      </div>
    </div>
  );
}
