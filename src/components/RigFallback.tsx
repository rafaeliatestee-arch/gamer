import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type PointerEvent,
} from "react";
import vectorSource from "./rig-vector.svg?raw";

interface RigFallbackProps {
  progress?: number;
  motion?: boolean;
  color?: string;
  interactive?: boolean;
}

/** Layered SVG keeps the hardware story usable when WebGL is unavailable. */
export default function RigFallback({
  progress = 0,
  motion = false,
  color = "#ff5a1f",
  interactive = true,
}: RigFallbackProps) {
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const host = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const prefix = `volt-vector-${instanceId}`;
  const markup = useMemo(() => {
    const accent = /^#[a-fA-F0-9]{6}$/.test(color) ? color : "#ff5a1f";
    return vectorSource
      .replace(/id="([^"]+)"/g, (_, id: string) => `id="${prefix}-${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}-${id})`)
      .replace(/#ff(?:5424|582b|5526|572b|632e)/g, accent)
      .replace(
        "<svg ",
        '<svg style="width:100%;height:100%;display:block;overflow:visible" ',
      );
  }, [color, prefix]);

  useLayoutEffect(() => {
    const svg = art.current?.querySelector("svg");
    if (!svg) return;
    svg.setAttribute(
      "aria-label",
      "Computador VOLT com componentes separados pela rolagem: placa-mãe, cooler, memória, placa de vídeo, ventoinhas e vidro.",
    );
    svg.querySelectorAll<SVGGElement>("[data-part]").forEach((part) => {
      if (!part.hasAttribute("data-base-transform"))
        part.dataset.baseTransform = part.getAttribute("transform") ?? "";
    });
    // Native SVG animation does not need a JavaScript animation loop.
    svg.querySelectorAll<SVGGElement>(".rotor").forEach((rotor, index) => {
      if (rotor.querySelector("animateTransform")) return;
      const animation = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "animateTransform",
      );
      animation.setAttribute("attributeName", "transform");
      animation.setAttribute("type", "rotate");
      animation.setAttribute("from", "0");
      animation.setAttribute("to", "360");
      animation.setAttribute("dur", `${4 + index * 0.12}s`);
      animation.setAttribute("repeatCount", "indefinite");
      rotor.append(animation);
    });
    return () => {
      svg.pauseAnimations();
    };
  }, [markup]);

  useLayoutEffect(() => {
    const svg = art.current?.querySelector("svg");
    if (!svg) return;
    const p = Math.max(0, Math.min(1, progress));
    svg.dataset.progress = p.toFixed(3);
    svg.setAttribute(
      "viewBox",
      `${-65 * p} ${-15 * p} ${680 + p * 130} ${650 + p * 45}`,
    );
    svg.querySelectorAll<SVGGElement>("[data-part]").forEach((part) => {
      const dx = Number(part.dataset.dx ?? 0);
      const dy = Number(part.dataset.dy ?? 0);
      part.setAttribute(
        "transform",
        `translate(${(dx * p).toFixed(2)} ${(dy * p).toFixed(2)}) ${part.dataset.baseTransform ?? ""}`,
      );
      if (part.dataset.part === "glass")
        part.style.opacity = String(1 - p * 0.35);
    });
    const frame = svg.querySelector<SVGGElement>(".pc-frame");
    if (frame) frame.style.opacity = String(1 - p * 0.18);
  }, [markup, progress]);

  useEffect(() => {
    const svg = art.current?.querySelector("svg");
    if (!svg) return;
    if (motion) svg.unpauseAnimations();
    else {
      svg.pauseAnimations();
      if (art.current) art.current.style.transform = "none";
    }
  }, [markup, motion]);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (
      !interactive ||
      !motion ||
      event.pointerType !== "mouse" ||
      !host.current ||
      !art.current
    )
      return;
    const bounds = host.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    art.current.style.transform = `perspective(1100px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
  };
  const reset = () => {
    if (art.current)
      art.current.style.transform =
        "perspective(1100px) rotateY(0deg) rotateX(0deg)";
  };

  return (
    <div
      ref={host}
      data-vector-rig="interactive"
      onPointerMove={tilt}
      onPointerLeave={reset}
      style={{ width: "100%", height: "100%", perspective: 1100 }}
    >
      <div
        ref={art}
        dangerouslySetInnerHTML={{ __html: markup }}
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: "50% 52%",
          transition: motion ? "transform 180ms ease-out" : "none",
        }}
      />
    </div>
  );
}
