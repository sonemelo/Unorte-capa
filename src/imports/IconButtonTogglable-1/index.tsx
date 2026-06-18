import svgPaths from "./svg-zg6a88hmtt";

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
    <div className="absolute contents h-[256.838px] left-[161.23px] top-[1245px] w-[755.368px]">
      <div className="absolute flex h-[150.443px] items-center justify-center left-[167.94px] top-[1351.4px] w-[688.47px]">
        <div className="flex-none rotate-[-3.75deg]">
          <div className="[word-break:break-word] font-['Montserrat:Light',sans-serif] leading-[0] not-italic relative text-[47.77px] text-white tracking-[-3.8216px] uppercase whitespace-nowrap">
            <p className="leading-[1.11] mb-0">frases menores texto teste</p>
            <p className="leading-[1.11]">frases menores texto teste</p>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[113.259px] items-center justify-center left-[164.53px] top-[1245px] w-[742.667px]">
        <div className="flex-none rotate-[-3.75deg]">
          <p className="[word-break:break-word] font-['Montserrat:Black',sans-serif] leading-[1.11] not-italic relative text-[58.342px] text-white tracking-[-4.6674px] uppercase whitespace-nowrap">palavras sobrepostas</p>
        </div>
      </div>
      <div className="absolute flex h-[103.776px] items-center justify-center left-[167.13px] top-[1294.14px] w-[597.977px]">
        <div className="flex-none rotate-[-3.75deg]">
          <p className="[word-break:break-word] font-['Montserrat:Black',sans-serif] leading-[1.11] not-italic relative text-[58.342px] text-shadow-[0px_-3.312px_3.312px_rgba(0,0,0,0.47),0px_-9.936px_9.936px_rgba(0,0,0,0.41),0px_-19.872px_9.936px_rgba(0,0,0,0.24),0px_-33.119px_13.248px_rgba(0,0,0,0.07),0px_-52.991px_13.248px_rgba(0,0,0,0.01)] text-white tracking-[-4.6674px] uppercase whitespace-nowrap">palavras a frente</p>
        </div>
      </div>
    </div>
  );
}

function ArteCapa() {
  return (
    <div className="absolute contents left-[97px] top-[1245px]" data-name="ARTE CAPA">
      <div className="absolute flex h-[277.061px] items-center justify-center left-[97px] top-[1273.4px] w-[886.188px]">
        <div className="flex-none rotate-[-3.75deg]">
          <div className="h-[220.345px] relative w-[873.638px]" data-name="background">
            <div className="absolute inset-[0_0_0_0.85%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 866.178 220.345">
                <path clipRule="evenodd" d={svgPaths.pf340a00} fill="var(--fill-0, #124565)" fillRule="evenodd" id="background" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex items-center justify-center left-[439.54px] size-[197.1px] top-[1451.81px]">
        <div className="flex-none rotate-[-3.75deg]">
          <Play />
        </div>
      </div>
      <Group />
    </div>
  );
}

export default function IconButtonTogglable() {
  return (
    <div className="relative size-full" style={{ backgroundImage: "linear-gradient(208.973deg, rgb(236, 76, 27) 51.583%, rgb(18, 69, 101) 77.374%)" }} data-name="Icon button togglable">
      <ArteCapa />
    </div>
  );
}