import {
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import html2canvas from "html2canvas";
import {
  Upload,
  Download,
  LogOut,
  Move,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Lock,
  Layers,
  Shield,
  X,
} from "lucide-react";
import svgPaths from "@/imports/IconButtonTogglable-1/svg-zg6a88hmtt";
import svgPaths2 from "@/imports/IconButtonTogglable-2/svg-zi3xpz3zec";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

// ── Types ────────────────────────────────────────────────────────────────────

type Role = "social_media" | "marketing" | "ead";

interface UserAccount {
  email: string;
  name: string;
  role: Role;
  avatar: string;
}

interface TextPos {
  x: number; // % of canvas width  (0–100)
  y: number; // % of canvas height (0–100)
}

interface CoverData {
  tituloFundo: string;
  titulo: string;
  subtitulo: string;
  subtitulo2: string;
  data: string;
  cta: string;
  bgImage: string | null;
  bgOpacity: number;
  positions: {
    titulo: TextPos;
    subtitulo: TextPos;
    data: TextPos;
    cta: TextPos;
  };
}

type DraggableField = keyof CoverData["positions"];

// ── Constants ────────────────────────────────────────────────────────────────

// Figma canvas (export resolution)
const CW = 1080;
const CH = 1920;

// Preview display size
const PW = 360;
const PH = 640;

// CSS scale factor
const SCALE = PW / CW; // ≈ 0.333

// Figma element positions (px in 1080×1920 space)
const FIG = {
  // Navy banner container
  bannerLeft: 97,
  bannerTop: 1273.4,
  bannerW: 886.188,
  bannerH: 277.061,
  // Play button
  playLeft: 439.54,
  playTop: 1451.81,
  playSize: 197.1,
  // Title "behind" (palavras sobrepostas)
  titleBehindLeft: 164.53,
  titleBehindTop: 1245,
  titleBehindW: 742.667,
  titleBehindH: 113.259,
  // Title "front" (palavras a frente)
  titleFrontLeft: 167.13,
  titleFrontTop: 1294.14,
  titleFrontW: 597.977,
  titleFrontH: 103.776,
  // Subtitle
  subtitleLeft: 167.94,
  subtitleTop: 1351.4,
  subtitleW: 688.47,
  subtitleH: 150.443,
};

// Default text positions (% of canvas)
const DEFAULT_POSITIONS: CoverData["positions"] = {
  titulo: {
    x: (FIG.titleBehindLeft / CW) * 100,
    y: (FIG.titleBehindTop / CH) * 100,
  },
  subtitulo: {
    x: (FIG.subtitleLeft / CW) * 100,
    y: (FIG.subtitleTop / CH) * 100,
  },
  data: { x: 72.0, y: 3.5 },
  cta: { x: 15.4, y: 88.5 },
};

// Template 2 Figma positions (px in 1080×1920 space)
const FIG2 = {
  titleBehindLeft: 172.82,
  titleBehindTop: 1050.9,
  titleFrontLeft: 174.58,
  titleFrontTop: 1208.51,
  subtitleLeft: 172.41,
  subtitleTop: 1287.9,
  bannerLeft: 77,
  bannerTop: 1116.31,
  bannerW: 927.387,
  bannerH: 401.319,
  playLeft: 436.67,
  playTop: 1394.81,
  playSize: 185.889,
};

const DEFAULT_POSITIONS_T2: CoverData["positions"] = {
  titulo: {
    x: (FIG2.titleBehindLeft / CW) * 100,
    y: (FIG2.titleBehindTop / CH) * 100,
  },
  subtitulo: {
    x: (FIG2.subtitleLeft / CW) * 100,
    y: (FIG2.subtitleTop / CH) * 100,
  },
  data: { x: 72.0, y: 3.5 },
  cta: { x: 40.0, y: 88.5 },
};

const DEFAULT_COVER: CoverData = {
  tituloFundo: "PALAVRAS SOBREPOSTAS",
  titulo: "PALAVRAS A FRENTE",
  subtitulo: "FRASES MENORES TEXTO TESTE",
  subtitulo2: "FRASES MENORES TEXTO TESTE",
  data: "28 JUN 2025",
  cta: "ASSISTA AGORA",
  bgImage: null,
  bgOpacity: 0.65,
  positions: DEFAULT_POSITIONS,
};

const ROLE_META: Record<
  Role,
  {
    label: string;
    color: string;
    desc: string;
    canEdit: boolean;
  }
> = {
  social_media: {
    label: "Social Media",
    color: "#FF8928",
    desc: "Editar e exportar todas as capas",
    canEdit: true,
  },
  marketing: {
    label: "Marketing",
    color: "#003D62",
    desc: "Aprovar templates e exportar",
    canEdit: true,
  },
  ead: {
    label: "EAD",
    color: "#7C3AED",
    desc: "Usar templates aprovados",
    canEdit: false,
  },
};

const DEMO_USERS: UserAccount[] = [
  {
    email: "ana.lima@unorte.edu.br",
    name: "Ana Lima",
    role: "social_media",
    avatar: "AL",
  },
  {
    email: "carlos.mota@unorte.edu.br",
    name: "Carlos Mota",
    role: "marketing",
    avatar: "CM",
  },
  {
    email: "beatriz.s@unorte.edu.br",
    name: "Beatriz Souza",
    role: "ead",
    avatar: "BS",
  },
];

const APPROVED_TEMPLATES: CoverData[] = [
  {
    ...DEFAULT_COVER,
    tituloFundo: "NOVO CURSO",
    titulo: "DE DIREITO",
    subtitulo: "Inscrições abertas",
    subtitulo2: "para o 2º semestre",
    data: "2025",
    cta: "SAIBA MAIS",
  },
  {
    ...DEFAULT_COVER,
    tituloFundo: "SEMANA",
    titulo: "ACADÊMICA",
    subtitulo: "Palestras e workshops",
    subtitulo2: "exclusivos para alunos",
    data: "JUL 2025",
    cta: "PARTICIPE",
  },
  {
    ...DEFAULT_COVER,
    tituloFundo: "EAD SEM",
    titulo: "FRONTEIRAS",
    subtitulo: "Aprenda no seu ritmo",
    subtitulo2: "de onde você estiver",
    data: "2025",
    cta: "INSCREVA-SE",
  },
];

// ── Crop helper ──────────────────────────────────────────────────────────────

async function getCroppedImg(
  src: string,
  crop: { x: number; y: number; width: number; height: number },
): Promise<string> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = rej;
    img.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = crop.width;
  canvas.height = crop.height;
  canvas
    .getContext("2d")!
    .drawImage(
      img,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      crop.width,
      crop.height,
    );
  return canvas.toDataURL("image/jpeg", 0.92);
}

// ── Figma SVG sub-components ──────────────────────────────────────────────────

function FigmaPlay() {
  return (
    <div
      style={{
        position: "relative",
        width: 185.363,
        height: 185.363,
      }}
    >
      <svg
        style={{
          position: "absolute",
          display: "block",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 185.363 185.363"
      >
        <path d={svgPaths.p3f1fb100} fill="#EC4C1B" />
        <path
          clipRule="evenodd"
          d={svgPaths.p130b0080}
          fill="#D5D5D4"
          fillRule="evenodd"
        />
        <path d={svgPaths.pbb56280} fill="#EC4C1B" />
        <path d={svgPaths.p1b082880} fill="#EC4C1B" />
      </svg>
    </div>
  );
}

function FigmaBanner() {
  return (
    <div
      style={{
        height: 220.345,
        position: "relative",
        width: 873.638,
      }}
    >
      <div
        style={{ position: "absolute", inset: "0 0 0 0.85%" }}
      >
        <svg
          style={{
            display: "block",
            width: "100%",
            height: "100%",
          }}
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 866.178 220.345"
        >
          <path
            clipRule="evenodd"
            d={svgPaths.pf340a00}
            fill="#124565"
            fillRule="evenodd"
          />
        </svg>
      </div>
    </div>
  );
}

// ── CoverContent: renders at 1080×1920, faithfully matching Figma ─────────────

interface ContentProps {
  data: CoverData;
  templateId?: 1 | 2;
  dragging?: DraggableField | null;
  onDragStart?: (
    field: DraggableField,
    e: React.MouseEvent,
  ) => void;
}

function CoverContentT1({
  data,
  dragging,
  onDragStart,
}: ContentProps) {
  // Offset from "behind" title to "in front" title (from Figma coordinates)
  const frontOffsetX =
    ((FIG.titleFrontLeft - FIG.titleBehindLeft) / CW) * 100;
  const frontOffsetY =
    ((FIG.titleFrontTop - FIG.titleBehindTop) / CH) * 100;

  const dragStyle = (
    field: DraggableField,
  ): React.CSSProperties =>
    dragging === field
      ? {
          outline: "3px dashed rgba(255,255,255,0.7)",
          borderRadius: 6,
          padding: "4px 8px",
        }
      : { padding: "4px 8px" };

  return (
    <div
      style={{
        position: "relative",
        width: CW,
        height: CH,
        backgroundImage:
          "linear-gradient(208.973deg, rgb(236, 76, 27) 51.583%, rgb(18, 69, 101) 77.374%)",
        overflow: "hidden",
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      {/* User background image */}
      {data.bgImage && (
        <img
          src={data.bgImage}
          alt=""
          crossOrigin="anonymous"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: data.bgOpacity,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* UNORTE wordmark (fixed top-left) */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 80,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div
          style={{
            fontWeight: 900,
            fontSize: 72,
            color: "white",
            letterSpacing: -2,
            lineHeight: 1,
          }}
        >
          UNORTE
        </div>
        <div
          style={{
            fontWeight: 300,
            fontSize: 22,
            color: "rgba(255,255,255,0.6)",
            letterSpacing: 5,
            textTransform: "uppercase",
            lineHeight: 1.4,
            maxWidth: 420,
          }}
        >
          Centro Universitário do Norte de São Paulo - Unorte
        </div>
      </div>

      {/* Draggable: Date badge */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.data.x}%`,
          top: `${data.positions.data.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 30,
          ...dragStyle("data"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("data", e)
            : undefined
        }
      >
        <div
          style={{
            background: "rgba(255, 137, 40, 0.9)",
            borderRadius: 12,
            padding: "10px 32px",
            display: "inline-block",
          }}
        >
          <span
            style={{
              fontWeight: 700,
              fontSize: 40,
              color: "white",
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {data.data}
          </span>
        </div>
      </div>

      {/* ── Figma: Navy banner (exact position from import) ── */}
      <div
        style={{
          position: "absolute",
          left: FIG.bannerLeft,
          top: FIG.bannerTop,
          width: FIG.bannerW,
          height: FIG.bannerH,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: "rotate(-3.75deg)",
            flexShrink: 0,
          }}
        >
          <FigmaBanner />
        </div>
      </div>

      {/* ── Figma: Play button (exact position from import) ── */}
      <div
        style={{
          position: "absolute",
          left: FIG.playLeft,
          top: FIG.playTop,
          width: FIG.playSize,
          height: FIG.playSize,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            transform: "rotate(-3.75deg)",
            flexShrink: 0,
          }}
        >
          <FigmaPlay />
        </div>
      </div>

      {/* ── Draggable: Title "behind" (palavras sobrepostas) ── */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.titulo.x}%`,
          top: `${data.positions.titulo.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 15,
          ...dragStyle("titulo"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("titulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(-3.75deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <p
            style={{
              fontWeight: 900,
              fontSize: 58.342,
              color: "white",
              letterSpacing: -4.6674,
              textTransform: "uppercase",
              lineHeight: 1.11,
              wordBreak: "break-word",
              whiteSpace: "nowrap",
              margin: 0,
            }}
          >
            {data.tituloFundo}
          </p>
        </div>
      </div>

      {/* ── Title "in front" — same drag group, offset by Figma delta ── */}
      <div
        style={{
          position: "absolute",
          left: `calc(${data.positions.titulo.x}% + ${frontOffsetX.toFixed(4)}%)`,
          top: `calc(${data.positions.titulo.y}% + ${frontOffsetY.toFixed(4)}%)`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 18,
          padding: "4px 8px",
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("titulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(-3.75deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <p
            style={{
              fontWeight: 900,
              fontSize: 58.342,
              color: "white",
              letterSpacing: -4.6674,
              textTransform: "uppercase",
              lineHeight: 1.11,
              wordBreak: "break-word",
              whiteSpace: "nowrap",
              margin: 0,
              textShadow:
                "0px -3.312px 3.312px rgba(0,0,0,0.47), 0px -9.936px 9.936px rgba(0,0,0,0.41), 0px -19.872px 9.936px rgba(0,0,0,0.24), 0px -33.119px 13.248px rgba(0,0,0,0.07)",
            }}
          >
            {data.titulo}
          </p>
        </div>
      </div>

      {/* ── Draggable: Subtitulo (two lines, matching Figma) ── */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.subtitulo.x}%`,
          top: `${data.positions.subtitulo.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 20,
          ...dragStyle("subtitulo"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("subtitulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(-3.75deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontWeight: 300,
              fontSize: 47.77,
              color: "white",
              letterSpacing: -3.8216,
              textTransform: "uppercase",
              lineHeight: 1.11,
              wordBreak: "break-word",
              whiteSpace: "nowrap",
            }}
          >
            <p style={{ lineHeight: 1.11, margin: 0 }}>
              {data.subtitulo}
            </p>
            <p style={{ lineHeight: 1.11, margin: 0 }}>
              {data.subtitulo2}
            </p>
          </div>
        </div>
      </div>

      {/* ── Draggable: CTA ── */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.cta.x}%`,
          top: `${data.positions.cta.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 30,
          ...dragStyle("cta"),
        }}
        onMouseDown={
          onDragStart ? (e) => onDragStart("cta", e) : undefined
        }
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 40,
            color: "#FFAC5C",
            textTransform: "uppercase",
            letterSpacing: 6,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {data.cta}
          <span style={{ fontSize: 28, opacity: 0.8 }}>▶</span>
        </div>
      </div>
    </div>
  );
}

// ── Template 2 SVG helpers ────────────────────────────────────────────────────

function FigmaBanner2() {
  return (
    <div
      style={{
        height: 398.688,
        position: "relative",
        width: 926.258,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0 2.41% 2.07% 1.74%",
        }}
      >
        <svg
          style={{
            display: "block",
            width: "100%",
            height: "100%",
          }}
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 887.801 390.289"
        >
          <path
            clipRule="evenodd"
            d={svgPaths2.p23eec5b0}
            fill="#124565"
            fillRule="evenodd"
          />
        </svg>
      </div>
    </div>
  );
}

function FigmaLines2() {
  return (
    <div
      style={{
        position: "absolute",
        top: "43.81%",
        left: "-37.82%",
        right: "-42.85%",
        bottom: "-45.25%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <svg
        style={{
          width: "100%",
          height: "100%",
          transform: "rotate(-43.52deg)",
        }}
        fill="none"
        viewBox="0 0 1430.05 1330.17"
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          d={svgPaths2.p2ae24180}
          opacity="0.33"
          stroke="url(#paint0_linear_t2)"
          strokeWidth="1.5"
        />
        <defs>
          <linearGradient
            id="paint0_linear_t2"
            gradientUnits="userSpaceOnUse"
            x1="241.316"
            x2="947.154"
            y1="208.354"
            y2="909.315"
          >
            <stop offset="0.465388" stopColor="white" />
            <stop offset="1" stopColor="#C4CFD2" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// ── CoverContentT2 ────────────────────────────────────────────────────────────

function CoverContentT2({
  data,
  dragging,
  onDragStart,
}: ContentProps) {
  const frontOffsetX =
    ((FIG2.titleFrontLeft - FIG2.titleBehindLeft) / CW) * 100;
  const frontOffsetY =
    ((FIG2.titleFrontTop - FIG2.titleBehindTop) / CH) * 100;

  const dragStyle = (
    field: DraggableField,
  ): React.CSSProperties =>
    dragging === field
      ? {
          outline: "3px dashed rgba(255,255,255,0.7)",
          borderRadius: 6,
          padding: "4px 8px",
        }
      : { padding: "4px 8px" };

  return (
    <div
      style={{
        position: "relative",
        width: CW,
        height: CH,
        backgroundImage:
          "linear-gradient(162.488deg, rgb(236, 76, 27) 60.917%, rgb(18, 69, 101) 79.947%)",
        overflow: "hidden",
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      {data.bgImage && (
        <img
          src={data.bgImage}
          alt=""
          crossOrigin="anonymous"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: data.bgOpacity,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* UNORTE wordmark */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 80,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div
          style={{
            fontWeight: 900,
            fontSize: 72,
            color: "white",
            letterSpacing: -2,
            lineHeight: 1,
          }}
        >
          UNORTE
        </div>
        <div
          style={{
            fontWeight: 300,
            fontSize: 22,
            color: "rgba(255,255,255,0.6)",
            letterSpacing: 5,
            textTransform: "uppercase",
            lineHeight: 1.4,
            maxWidth: 420,
          }}
        >
          Centro Universitário do Norte de São Paulo - Unorte
        </div>
      </div>

      {/* Decorative lines */}
      <FigmaLines2 />

      {/* Date badge */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.data.x}%`,
          top: `${data.positions.data.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 30,
          ...dragStyle("data"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("data", e)
            : undefined
        }
      >
        <div
          style={{
            background: "rgba(255,137,40,0.9)",
            borderRadius: 12,
            padding: "10px 32px",
            display: "inline-block",
          }}
        >
          <span
            style={{
              fontWeight: 700,
              fontSize: 40,
              color: "white",
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {data.data}
          </span>
        </div>
      </div>

      {/* Navy banner */}
      <div
        style={{
          position: "absolute",
          left: FIG2.bannerLeft,
          top: FIG2.bannerTop,
          width: FIG2.bannerW,
          height: FIG2.bannerH,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: "rotate(0.16deg)",
            flexShrink: 0,
          }}
        >
          <FigmaBanner2 />
        </div>
      </div>

      {/* Play button */}
      <div
        style={{
          position: "absolute",
          left: FIG2.playLeft,
          top: FIG2.playTop,
          width: FIG2.playSize,
          height: FIG2.playSize,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            transform: "rotate(0.16deg)",
            flexShrink: 0,
          }}
        >
          <FigmaPlay />
        </div>
      </div>

      {/* TituloFundo — 104px, wrapping */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.titulo.x}%`,
          top: `${data.positions.titulo.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 15,
          ...dragStyle("titulo"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("titulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(0.17deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <p
            style={{
              fontWeight: 900,
              fontSize: 104,
              color: "white",
              letterSpacing: -3.12,
              textTransform: "uppercase",
              lineHeight: 0.82,
              wordBreak: "break-word",
              width: 805,
              margin: 0,
            }}
          >
            {data.tituloFundo}
          </p>
        </div>
      </div>

      {/* Titulo — 58px, with shadow, offset from behind */}
      <div
        style={{
          position: "absolute",
          left: `calc(${data.positions.titulo.x}% + ${frontOffsetX.toFixed(4)}%)`,
          top: `calc(${data.positions.titulo.y}% + ${frontOffsetY.toFixed(4)}%)`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 18,
          padding: "4px 8px",
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("titulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(0.17deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <p
            style={{
              fontWeight: 900,
              fontSize: 58.342,
              color: "white",
              letterSpacing: -4.6674,
              textTransform: "uppercase",
              lineHeight: 1.11,
              wordBreak: "break-word",
              whiteSpace: "nowrap",
              margin: 0,
              textShadow:
                "0px -3.312px 3.312px rgba(0,0,0,0.47), 0px -9.936px 9.936px rgba(0,0,0,0.41), 0px -19.872px 9.936px rgba(0,0,0,0.24), 0px -33.119px 13.248px rgba(0,0,0,0.07)",
            }}
          >
            {data.titulo}
          </p>
        </div>
      </div>

      {/* Subtítulos */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.subtitulo.x}%`,
          top: `${data.positions.subtitulo.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 20,
          ...dragStyle("subtitulo"),
        }}
        onMouseDown={
          onDragStart
            ? (e) => onDragStart("subtitulo", e)
            : undefined
        }
      >
        <div
          style={{
            transform: "rotate(0.17deg)",
            transformOrigin: "left center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontWeight: 300,
              fontSize: 47.77,
              color: "white",
              letterSpacing: -3.8216,
              textTransform: "uppercase",
              lineHeight: 1.11,
              wordBreak: "break-word",
              whiteSpace: "nowrap",
            }}
          >
            <p style={{ lineHeight: 1.11, margin: 0 }}>
              {data.subtitulo}
            </p>
            <p style={{ lineHeight: 1.11, margin: 0 }}>
              {data.subtitulo2}
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div
        style={{
          position: "absolute",
          left: `${data.positions.cta.x}%`,
          top: `${data.positions.cta.y}%`,
          cursor: onDragStart ? "move" : "default",
          zIndex: 30,
          ...dragStyle("cta"),
        }}
        onMouseDown={
          onDragStart ? (e) => onDragStart("cta", e) : undefined
        }
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 40,
            color: "#FFAC5C",
            textTransform: "uppercase",
            letterSpacing: 6,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {data.cta}{" "}
          <span style={{ fontSize: 28, opacity: 0.8 }}>▶</span>
        </div>
      </div>
    </div>
  );
}

// ── CoverContent dispatcher ───────────────────────────────────────────────────

function CoverContent({
  templateId = 1,
  ...rest
}: ContentProps) {
  return templateId === 2 ? (
    <CoverContentT2 {...rest} />
  ) : (
    <CoverContentT1 {...rest} />
  );
}

// ── CoverPreview: scaled wrapper for the editor ───────────────────────────────

interface PreviewProps extends ContentProps {
  previewRef: React.RefObject<HTMLDivElement>;
}

function CoverPreview({
  previewRef,
  data,
  templateId,
  dragging,
  onDragStart,
}: PreviewProps) {
  return (
    <div
      ref={previewRef}
      style={{
        width: PW,
        height: PH,
        overflow: "hidden",
        flexShrink: 0,
        position: "relative",
      }}
    >
      <div
        style={{
          width: CW,
          height: CH,
          transform: `scale(${SCALE})`,
          transformOrigin: "top left",
        }}
      >
        <CoverContent
          data={data}
          templateId={templateId}
          dragging={dragging}
          onDragStart={onDragStart}
        />
      </div>
    </div>
  );
}

// ── CropModal ────────────────────────────────────────────────────────────────

function CropModal({
  src,
  onConfirm,
  onClose,
}: {
  src: string;
  onConfirm: (url: string) => void;
  onClose: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedPixels, setCroppedPixels] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const onCropComplete = useCallback(
    (
      _: unknown,
      cap: {
        x: number;
        y: number;
        width: number;
        height: number;
      },
    ) => setCroppedPixels(cap),
    [],
  );

  const handleConfirm = async () => {
    if (!croppedPixels) return;
    onConfirm(await getCroppedImg(src, croppedPixels));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div
        className="bg-card rounded-2xl shadow-2xl overflow-hidden"
        style={{ width: 480, maxWidth: "95vw" }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h3 className="font-semibold text-sm text-foreground">
              Recortar imagem
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Proporção 9:16 — Instagram Stories
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>
        <div
          className="relative bg-black"
          style={{ height: 380 }}
        >
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={9 / 16}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
        <div className="px-5 py-3 border-b border-border flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-10">
            Zoom
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(+e.target.value)}
            className="flex-1 accent-primary"
          />
          <span className="text-xs text-muted-foreground w-10 text-right font-mono">
            {zoom.toFixed(1)}×
          </span>
        </div>
        <div className="flex gap-3 px-5 py-4">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors"
            style={{ background: "#FF8928" }}
          >
            Aplicar recorte
          </button>
        </div>
      </div>
    </div>
  );
}

// ── AuthScreen ────────────────────────────────────────────────────────────────

function AuthScreen({
  onLogin,
}: {
  onLogin: (u: UserAccount) => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [showDemo, setShowDemo] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleGoogle = async () => {
    if (!isSupabaseConfigured) {
      // No credentials yet — show demo selector
      setShowDemo(true);
      return;
    }
    setOauthLoading(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: { hd: "unorte.edu.br" }, // suggest Google Workspace domain
      },
    });
    if (err) {
      setError(err.message);
      setOauthLoading(false);
    }
    // On success the page redirects — onAuthStateChange in App handles the rest
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith("@unorte.edu.br")) {
      setError("Apenas emails @unorte.edu.br são permitidos.");
      return;
    }
    const found = DEMO_USERS.find((u) => u.email === email);
    if (found) onLogin(found);
    else setError("Email não encontrado no sistema demo.");
  };

  return (
    <div
      className="min-h-screen flex items-stretch"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Left visual */}
      <div
        className="hidden lg:flex flex-col items-start justify-between w-[480px] shrink-0 p-12 relative overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(208.973deg, rgb(236, 76, 27) 51.583%, rgb(18, 69, 101) 77.374%)",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 28,
              color: "white",
              letterSpacing: -1,
            }}
          >
            UNORTE
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 300,
              fontSize: 10,
              color: "rgba(255,255,255,0.6)",
              letterSpacing: 2.5,
              textTransform: "uppercase",
              marginTop: 4,
            }}
          >
            Centro Universitário
          </div>
        </div>

        {/* Mini preview of the Figma template */}
        <div
          style={{
            filter: "drop-shadow(0 24px 60px rgba(0,0,0,0.55))",
            alignSelf: "center",
          }}
        >
          <div
            style={{
              width: PW * 0.72,
              height: PH * 0.72,
              overflow: "hidden",
              borderRadius: 8,
            }}
          >
            <div
              style={{
                width: CW,
                height: CH,
                transform: `scale(${(PW * 0.72) / CW})`,
                transformOrigin: "top left",
              }}
            >
              <CoverContent data={DEFAULT_COVER} />
            </div>
          </div>
        </div>

        <p
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 300,
            fontSize: 14,
            color: "rgba(255,255,255,0.72)",
            lineHeight: 1.5,
            maxWidth: 280,
          }}
        >
          Gerador de capas para vídeos do Instagram. Crie, edite
          e exporte em 1080×1920 px.
        </p>

        <div
          className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full"
          style={{ background: "rgba(255,255,255,0.05)" }}
        />
      </div>

      {/* Right auth */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: 24,
                color: "#EC4C1B",
                letterSpacing: -0.5,
              }}
            >
              UNORTE
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 300,
                fontSize: 9,
                color: "#64748B",
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              Gerador de Capas
            </div>
          </div>

          <h2
            className="text-2xl font-bold text-foreground mb-1"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Entrar
          </h2>
          <p className="text-sm text-muted-foreground mb-8">
            Use seu email institucional para acessar.
          </p>

          {/* Google button */}
          <button
            onClick={handleGoogle}
            disabled={oauthLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-border bg-card hover:bg-muted transition-colors text-sm font-medium text-foreground mb-4 disabled:opacity-60"
          >
            {oauthLoading ? (
              <RefreshCw
                size={16}
                className="animate-spin text-muted-foreground"
              />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path
                  fill="#4285F4"
                  d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                />
                <path
                  fill="#34A853"
                  d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
                />
                <path
                  fill="#FBBC05"
                  d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
                />
                <path
                  fill="#EA4335"
                  d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"
                />
              </svg>
            )}
            {oauthLoading
              ? "Redirecionando..."
              : "Continuar com Google"}
          </button>
          {!isSupabaseConfigured && (
            <p className="text-center text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-4">
              Supabase não configurado — modo demonstração
              ativo.
            </p>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              ou
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {!showDemo ? (
            <form
              onSubmit={handleEmailLogin}
              className="space-y-3"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="seu@unorte.edu.br"
                className="w-full px-4 py-3 rounded-xl border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {error && (
                <div className="flex items-start gap-2 text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">
                  <AlertCircle
                    size={12}
                    className="mt-0.5 shrink-0"
                  />
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: "#EC4C1B" }}
              >
                Entrar com email
              </button>
            </form>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground text-center mb-3">
                Modo demonstração — selecione um perfil:
              </p>
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  onClick={() => onLogin(u)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent transition-colors text-left"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{
                      background: ROLE_META[u.role].color,
                    }}
                  >
                    {u.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {u.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {ROLE_META[u.role].label} · {u.email}
                    </div>
                  </div>
                </button>
              ))}
              <button
                onClick={() => setShowDemo(false)}
                className="w-full text-xs text-muted-foreground hover:text-foreground py-2 transition-colors"
              >
                ← Voltar
              </button>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center mt-6">
            Acesso restrito a emails{" "}
            <span className="text-foreground font-medium">
              @unorte.edu.br
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── EditorApp ─────────────────────────────────────────────────────────────────

function EditorApp({
  user,
  onLogout,
}: {
  user: UserAccount;
  onLogout: () => void;
}) {
  const [cover, setCover] = useState<CoverData>(DEFAULT_COVER);
  const [templateId, setTemplateId] = useState<1 | 2>(1);
  const [dragging, setDragging] =
    useState<DraggableField | null>(null);
  const [dragStart, setDragStart] = useState<{
    mx: number;
    my: number;
    px: number;
    py: number;
  } | null>(null);
  const [showBg, setShowBg] = useState(true);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<
    number | null
  >(null);
  const [tab, setTab] = useState<
    "texto" | "imagem" | "galeria"
  >("texto");

  const previewRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const canEdit = ROLE_META[user.role].canEdit;

  // ── Drag & drop ────────────────────────────────────────────────────────────

  const handleDragStart = useCallback(
    (field: DraggableField, e: React.MouseEvent) => {
      if (!canEdit) return;
      e.preventDefault();
      setDragging(field);
      setDragStart({
        mx: e.clientX,
        my: e.clientY,
        px: cover.positions[field].x,
        py: cover.positions[field].y,
      });
    },
    [cover.positions, canEdit],
  );

  useEffect(() => {
    if (!dragging || !dragStart || !previewRef.current) return;
    const rect = previewRef.current.getBoundingClientRect();

    const onMove = (e: MouseEvent) => {
      const dx =
        ((e.clientX - dragStart.mx) / rect.width) * 100;
      const dy =
        ((e.clientY - dragStart.my) / rect.height) * 100;
      setCover((prev) => ({
        ...prev,
        positions: {
          ...prev.positions,
          [dragging]: {
            x: Math.max(0, Math.min(90, dragStart.px + dx)),
            y: Math.max(0, Math.min(97, dragStart.py + dy)),
          },
        },
      }));
    };
    const onUp = () => {
      setDragging(null);
      setDragStart(null);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, dragStart]);

  // ── Image upload ───────────────────────────────────────────────────────────

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCropSrc(URL.createObjectURL(f));
    e.target.value = "";
  };

  // ── Export (captures the hidden full-size element) ─────────────────────────

  const handleExport = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      await document.fonts.ready;
      const canvas = await html2canvas(exportRef.current, {
        scale: 1,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        width: CW,
        height: CH,
        logging: false,
      });
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `capa-unorte-${Date.now()}.png`;
      link.click();
      setExported(true);
      setTimeout(() => setExported(false), 3000);
    } finally {
      setExporting(false);
    }
  };

  const update = (
    field: keyof CoverData,
    value: string | number | null,
  ) => setCover((prev) => ({ ...prev, [field]: value }));

  const switchDesignTemplate = (id: 1 | 2) => {
    setTemplateId(id);
    setCover((prev) => ({
      ...prev,
      positions:
        id === 2 ? DEFAULT_POSITIONS_T2 : DEFAULT_POSITIONS,
    }));
  };

  const applyTemplate = (idx: number) => {
    setSelectedTemplate(idx);
    setCover({ ...APPROVED_TEMPLATES[idx] });
  };

  const displayData = {
    ...cover,
    bgOpacity: showBg ? cover.bgOpacity : 0,
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-background"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── Header ── */}
      <header
        className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0"
        style={{ boxShadow: "0 1px 0 rgba(0,0,0,0.06)" }}
      >
        <div className="flex items-center gap-3">
          <span
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 17,
              color: "#EC4C1B",
              letterSpacing: -0.5,
            }}
          >
            UNORTE
          </span>
          <span className="text-muted-foreground text-xs hidden sm:inline">
            / Gerador de Capas
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background">
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: ROLE_META[user.role].color }}
            />
            <span className="text-xs font-medium text-foreground">
              {ROLE_META[user.role].label}
            </span>
          </div>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ background: ROLE_META[user.role].color }}
          >
            {user.avatar}
          </div>
          <span className="hidden sm:block text-sm font-medium text-foreground">
            {user.name}
          </span>
          <button
            onClick={onLogout}
            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
            title="Sair"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Left sidebar ── */}
        <aside className="w-72 shrink-0 border-r border-border bg-card overflow-y-auto flex flex-col">
          {!canEdit && (
            <div className="m-4 flex items-start gap-2 p-3 rounded-xl bg-purple-50 border border-purple-100">
              <Lock
                size={14}
                className="text-purple-500 mt-0.5 shrink-0"
              />
              <div>
                <p className="text-xs font-semibold text-purple-700">
                  Modo EAD
                </p>
                <p className="text-xs text-purple-500 mt-0.5">
                  Selecione um template aprovado na aba Galeria.
                </p>
              </div>
            </div>
          )}

          {/* Template switcher */}
          <div className="p-3 border-b border-border">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-2">
              Layout
            </p>
            <div className="flex gap-2">
              {([1, 2] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => switchDesignTemplate(id)}
                  className={`flex-1 rounded-xl overflow-hidden border-2 transition-all ${templateId === id ? "border-primary shadow-sm" : "border-border hover:border-primary/40"}`}
                >
                  <div
                    style={{
                      aspectRatio: "9/16",
                      backgroundImage:
                        id === 1
                          ? "linear-gradient(208.973deg, rgb(236,76,27) 51.583%, rgb(18,69,101) 77.374%)"
                          : "linear-gradient(162.488deg, rgb(236,76,27) 60.917%, rgb(18,69,101) 79.947%)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      padding: 6,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Montserrat',sans-serif",
                        fontWeight: 900,
                        fontSize: 8,
                        color: "white",
                        textTransform: "uppercase",
                        letterSpacing: -0.3,
                        lineHeight: 1.1,
                      }}
                    >
                      {id === 1
                        ? "PALAVRAS\nA FRENTE"
                        : "PALAVRAS\nSOBREPOSTAS"}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Montserrat',sans-serif",
                        fontWeight: 300,
                        fontSize: 5.5,
                        color: "rgba(255,255,255,0.8)",
                        marginTop: 2,
                      }}
                    >
                      Frases menores
                    </div>
                  </div>
                  <div className="px-2 py-1.5 border-t border-border bg-card flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">
                      Layout {id}
                    </span>
                    {templateId === id && (
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {(["texto", "imagem", "galeria"] as const).map(
              (t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-3 text-xs font-medium capitalize transition-colors border-b-2 ${
                    tab === t
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t === "texto"
                    ? "Texto"
                    : t === "imagem"
                      ? "Imagem"
                      : "Galeria"}
                </button>
              ),
            )}
          </div>

          {/* Tab: Texto */}
          {tab === "texto" && (
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Move size={11} />
                <span>
                  Arraste os textos no preview para reposicionar
                </span>
              </div>

              {[
                {
                  field: "tituloFundo" as const,
                  label: "Título (fundo)",
                  rows: 2,
                  placeholder: "PALAVRAS SOBREPOSTAS",
                },
                {
                  field: "titulo" as const,
                  label: "Título (frente)",
                  rows: 2,
                  placeholder: "PALAVRAS A FRENTE",
                },
                {
                  field: "subtitulo" as const,
                  label: "Subtítulo 1",
                  rows: 2,
                  placeholder: "Frases menores texto...",
                },
                {
                  field: "subtitulo2" as const,
                  label: "Subtítulo 2",
                  rows: 2,
                  placeholder: "Frases menores texto...",
                },
              ].map(({ field, label, rows, placeholder }) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wide">
                    {label}
                  </label>
                  <textarea
                    disabled={!canEdit}
                    value={cover[field]}
                    onChange={(e) =>
                      update(field, e.target.value)
                    }
                    rows={rows}
                    placeholder={placeholder}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              ))}

              {[
                {
                  field: "data" as const,
                  label: "Data",
                  placeholder: "28 JUN 2025",
                },
                {
                  field: "cta" as const,
                  label: "CTA",
                  placeholder: "ASSISTA AGORA",
                },
              ].map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wide">
                    {label}
                  </label>
                  <input
                    disabled={!canEdit}
                    type="text"
                    value={cover[field]}
                    onChange={(e) =>
                      update(field, e.target.value)
                    }
                    placeholder={placeholder}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              ))}

              {canEdit && (
                <button
                  onClick={() =>
                    setCover((p) => ({
                      ...p,
                      positions: DEFAULT_POSITIONS,
                    }))
                  }
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground border border-border hover:bg-muted transition-colors"
                >
                  <RefreshCw size={11} />
                  Redefinir posições
                </button>
              )}
            </div>
          )}

          {/* Tab: Imagem */}
          {tab === "imagem" && (
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
                  Imagem de fundo
                </label>
                {cover.bgImage ? (
                  <div
                    className="relative rounded-xl overflow-hidden border border-border group"
                    style={{ aspectRatio: "9/16" }}
                  >
                    <img
                      src={cover.bgImage}
                      alt="Fundo"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white text-xs font-medium text-foreground"
                      >
                        Trocar
                      </button>
                      <button
                        onClick={() => update("bgImage", null)}
                        className="px-3 py-1.5 rounded-lg bg-red-500 text-xs font-medium text-white"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    disabled={!canEdit}
                    onClick={() => fileRef.current?.click()}
                    className="w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 py-8 hover:border-primary hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload
                      size={20}
                      className="text-muted-foreground"
                    />
                    <span className="text-xs text-muted-foreground">
                      Clique para enviar
                    </span>
                    <span className="text-xs text-muted-foreground/60">
                      JPG, PNG, WEBP
                    </span>
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {cover.bgImage && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                      Opacidade
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowBg(!showBg)}
                        className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showBg ? (
                          <Eye size={13} />
                        ) : (
                          <EyeOff size={13} />
                        )}
                      </button>
                      <span className="text-xs font-mono text-muted-foreground">
                        {Math.round(cover.bgOpacity * 100)}%
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={cover.bgOpacity}
                    onChange={(e) =>
                      update("bgOpacity", +e.target.value)
                    }
                    className="w-full accent-primary"
                    disabled={!canEdit}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Transparente</span>
                    <span>Opaco</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab: Galeria */}
          {tab === "galeria" && (
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Shield size={12} className="text-green-500" />
                <span className="text-xs text-muted-foreground">
                  Templates aprovados pelo Marketing
                </span>
              </div>
              {APPROVED_TEMPLATES.map((tpl, i) => (
                <button
                  key={i}
                  onClick={() => applyTemplate(i)}
                  className={`w-full text-left rounded-xl border-2 overflow-hidden transition-all ${
                    selectedTemplate === i
                      ? "border-primary shadow-sm"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div
                    className="relative"
                    style={{
                      aspectRatio: "9/16",
                      backgroundImage:
                        "linear-gradient(208.973deg, rgb(236, 76, 27) 51.583%, rgb(18, 69, 101) 77.374%)",
                    }}
                  >
                    <div className="absolute inset-0 p-3 flex flex-col justify-end">
                      <div
                        style={{
                          fontFamily:
                            "'Montserrat', sans-serif",
                          fontWeight: 900,
                          fontSize: 11,
                          color: "white",
                          textTransform: "uppercase",
                          lineHeight: 1.1,
                        }}
                      >
                        {tpl.titulo}
                      </div>
                      <div
                        style={{
                          fontFamily:
                            "'Montserrat', sans-serif",
                          fontWeight: 300,
                          fontSize: 7,
                          color: "rgba(255,255,255,0.8)",
                          marginTop: 3,
                        }}
                      >
                        {tpl.subtitulo}
                      </div>
                    </div>
                    {selectedTemplate === i && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <CheckCircle
                          size={12}
                          className="text-white"
                        />
                      </div>
                    )}
                  </div>
                  <div className="px-3 py-2 border-t border-border bg-card">
                    <span className="text-xs font-medium text-foreground">
                      Template {i + 1}
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      <span className="text-xs text-muted-foreground">
                        Aprovado
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* ── Center: Preview ── */}
        <main className="flex-1 flex flex-col items-center justify-start overflow-auto bg-muted p-6 gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Layers size={12} />
            <span>
              Preview (escala 1:3 → exporta 1080×1920 px)
            </span>
          </div>

          <div
            style={{
              boxShadow:
                "0 28px 80px rgba(0,0,0,0.25), 0 4px 16px rgba(0,0,0,0.12)",
              borderRadius: 10,
              overflow: "hidden",
              cursor: dragging ? "grabbing" : "default",
              flexShrink: 0,
            }}
          >
            <CoverPreview
              previewRef={previewRef}
              data={displayData}
              templateId={templateId}
              dragging={dragging}
              onDragStart={
                canEdit ? handleDragStart : undefined
              }
            />
          </div>

          {canEdit && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Move size={11} />
              <span>
                Arraste os textos coloridos para reposicionar
              </span>
            </div>
          )}
        </main>

        {/* ── Right: Export panel ── */}
        <aside className="w-64 shrink-0 border-l border-border bg-card overflow-y-auto flex flex-col">
          <div className="p-4 border-b border-border">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">
              Exportar
            </h3>
            <div className="space-y-2 text-xs mb-4">
              {[
                ["Dimensões", "1080 × 1920 px"],
                ["Formato", "PNG"],
                ["Proporção", "9:16"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {k}
                  </span>
                  <span className="font-mono text-foreground">
                    {v}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60"
              style={{
                background: exporting
                  ? "#999"
                  : exported
                    ? "#22C55E"
                    : "#EC4C1B",
              }}
            >
              {exporting ? (
                <>
                  <RefreshCw
                    size={15}
                    className="animate-spin"
                  />
                  Gerando...
                </>
              ) : exported ? (
                <>
                  <CheckCircle size={15} />
                  Download iniciado!
                </>
              ) : (
                <>
                  <Download size={15} />
                  Gerar Capa
                </>
              )}
            </button>
          </div>

          <div className="p-4 space-y-3">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Conteúdo atual
            </h3>
            {(
              [
                "tituloFundo",
                "titulo",
                "subtitulo",
                "subtitulo2",
                "data",
                "cta",
              ] as (
                | DraggableField
                | "tituloFundo"
                | "subtitulo2"
              )[]
            ).map((f) => (
              <div key={f} className="flex items-start gap-2">
                <div
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ background: "#EC4C1B" }}
                />
                <div className="overflow-hidden">
                  <div className="text-xs text-muted-foreground capitalize">
                    {f === "tituloFundo"
                      ? "Título (fundo)"
                      : f === "titulo"
                        ? "Título (frente)"
                        : f === "subtitulo"
                          ? "Subtítulo 1"
                          : f === "subtitulo2"
                            ? "Subtítulo 2"
                            : f}
                  </div>
                  <div className="text-xs font-medium text-foreground truncate">
                    {(cover[f as keyof CoverData] as string) ||
                      "—"}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 mt-auto border-t border-border">
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  background: ROLE_META[user.role].color,
                }}
              />
              <span className="text-xs font-semibold text-foreground">
                {ROLE_META[user.role].label}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {ROLE_META[user.role].desc}
            </p>
            {user.role === "marketing" && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-green-600 font-medium">
                <CheckCircle size={11} />
                Pode aprovar templates
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ── Hidden full-size export element (1080×1920, no transform) ── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: "calc(100vw + 20px)",
          zIndex: -1,
          pointerEvents: "none",
          width: CW,
          height: CH,
        }}
      >
        <div ref={exportRef}>
          <CoverContent data={cover} templateId={templateId} />
        </div>
      </div>

      {/* ── Crop modal ── */}
      {cropSrc && (
        <CropModal
          src={cropSrc}
          onConfirm={(url) => {
            setCover((p) => ({ ...p, bgImage: url }));
            setCropSrc(null);
          }}
          onClose={() => setCropSrc(null)}
        />
      )}
    </div>
  );
}

// ── Supabase user resolver ────────────────────────────────────────────────────

async function resolveSupabaseUser(
  sbUser: User,
): Promise<UserAccount | null> {
  const email = sbUser.email ?? "";

  // Enforce domain restriction client-side (Supabase RLS handles server-side)
  if (!email.endsWith("@unorte.edu.br")) {
    await supabase.auth.signOut();
    return null;
  }

  // Fetch profile (role + name) from the profiles table
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, name")
    .eq("id", sbUser.id)
    .single();

  const name: string =
    profile?.name ??
    (sbUser.user_metadata?.full_name as string | undefined) ??
    email.split("@")[0].replace(/[._]/g, " ");

  const role: Role = (profile?.role as Role) ?? "ead";

  // Auto-create profile on first login
  if (!profile) {
    await supabase.from("profiles").upsert({
      id: sbUser.id,
      email,
      name,
      role: "ead",
    });
  }

  const avatar = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return { email, name, role, avatar };
}

// ── App root ──────────────────────────────────────────────────────────────────

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: 28,
            color: "#EC4C1B",
            letterSpacing: -1,
          }}
        >
          UNORTE
        </div>
        <RefreshCw
          size={20}
          className="animate-spin text-muted-foreground"
        />
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured); // only show loader when Supabase is active

  const handleLogout = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setUser(null);
  };

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Restore existing session on mount (handles OAuth redirect)
    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (session?.user) {
          const account = await resolveSupabaseUser(
            session.user,
          );
          setUser(account);
        }
        setLoading(false);
      });

    // Listen for login / logout events
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          const account = await resolveSupabaseUser(
            session.user,
          );
          setUser(account);
        } else if (event === "SIGNED_OUT") {
          setUser(null);
        }
        setLoading(false);
      },
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <LoadingScreen />;

  return user ? (
    <EditorApp user={user} onLogout={handleLogout} />
  ) : (
    <AuthScreen onLogin={setUser} />
  );
}