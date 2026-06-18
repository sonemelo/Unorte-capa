import svgPaths from "./svg-zi3xpz3zec";

function Play() {
  return (
    <div className="relative size-[185.363px]" data-name="play">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 185.363 185.363">
        <g id="play">
          <path d={svgPaths.p3f1fb100} fill="var(--fill-0, #EC4C1B)" id="Ellipse 2" />
          <path clipRule="evenodd" d={svgPaths.p130b0080} fill="var(--fill-0, #D5D5D4)" fillRule="evenodd" id="Ellipse 3" />
          <path d={svgPaths.pbb56280} fill="var(--fill-0, #EC4C1B)" id="Polygon 1" />
          <path d={svgPaths.p1b082880} fill="var(--fill-0, #EC4C1B)" id="Ellipse 3_2" />
        </g>
      </svg>
    </div>
  );
}

function Group() {
  return (
    <div className="absolute contents h-[345.335px] left-[172.32px] top-[1050.9px] w-[806.421px]">
      <div className="absolute flex h-[107.98px] items-center justify-center left-[172.41px] top-[1287.9px] w-[683.304px]">
        <div className="flex-none rotate-[0.17deg]">
          <div className="[word-break:break-word] font-['Montserrat:Light',sans-serif] leading-[0] not-italic relative text-[47.77px] text-white tracking-[-3.8216px] uppercase whitespace-nowrap">
            <p className="leading-[1.11] mb-0">frases menores texto teste</p>
            <p className="leading-[1.11]">frases menores texto teste</p>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[172.335px] items-center justify-center left-[172.82px] top-[1050.9px] w-[805.919px]">
        <div className="flex-none rotate-[0.17deg]">
          <p className="[word-break:break-word] font-['Montserrat:Black',sans-serif] leading-[0.82] not-italic relative text-[104px] text-white tracking-[-3.12px] uppercase w-[805.43px]">palavras sobrepostas</p>
        </div>
      </div>
      <div className="absolute flex h-[66.725px] items-center justify-center left-[174.58px] top-[1208.51px] w-[595.186px]">
        <div className="flex-none rotate-[0.17deg]">
          <p className="[word-break:break-word] font-['Montserrat:Black',sans-serif] leading-[1.11] not-italic relative text-[58.342px] text-shadow-[0px_-3.312px_3.312px_rgba(0,0,0,0.47),0px_-9.936px_9.936px_rgba(0,0,0,0.41),0px_-19.872px_9.936px_rgba(0,0,0,0.24),0px_-33.119px_13.248px_rgba(0,0,0,0.07),0px_-52.991px_13.248px_rgba(0,0,0,0.01)] text-white tracking-[-4.6674px] uppercase whitespace-nowrap">palavras a frente</p>
        </div>
      </div>
    </div>
  );
}

function ArteCapa() {
  return (
    <div className="absolute contents h-[626.318px] left-[48.2px] top-[992.17px] w-[986.582px]" data-name="ARTE CAPA">
      <div className="absolute flex h-[401.319px] items-center justify-center left-[77px] top-[1116.31px] w-[927.387px]">
        <div className="flex-none rotate-[0.16deg]">
          <div className="h-[398.688px] relative w-[926.258px]" data-name="background">
            <div className="absolute inset-[0_2.41%_2.07%_1.74%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 887.801 390.289">
                <path clipRule="evenodd" d={svgPaths.p23eec5b0} fill="var(--fill-0, #124565)" fillRule="evenodd" id="background" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex items-center justify-center left-[436.67px] size-[185.889px] top-[1394.81px]">
        <div className="flex-none rotate-[0.16deg]">
          <Play />
        </div>
      </div>
      <Group />
    </div>
  );
}

export default function IconButtonTogglable() {
  return (
    <div className="relative size-full" style={{ backgroundImage: "linear-gradient(162.488deg, rgb(236, 76, 27) 60.917%, rgb(18, 69, 101) 79.947%)" }} data-name="Icon button togglable">
      <ArteCapa />
      <div className="absolute flex inset-[43.81%_-42.85%_-45.25%_-37.82%] items-center justify-center" style={{ containerType: "size" }}>
        <div className="flex-none h-[hypot(46.8891cqw,49.4752cqh)] rotate-[-43.52deg] w-[hypot(53.1109cqw,-50.5248cqh)]">
          <div className="relative size-full" data-name="elemento line">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1430.05 1330.17">
              <path d={svgPaths.p2ae24180} id="elemento line" opacity="0.33" stroke="url(#paint0_linear_2_17)" strokeWidth="1.5" />
              <defs>
                <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_2_17" x1="241.316" x2="947.154" y1="208.354" y2="909.315">
                  <stop offset="0.465388" stopColor="white" />
                  <stop offset="1" stopColor="#C4CFD2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}