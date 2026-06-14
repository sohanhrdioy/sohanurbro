import { useEffect, useState } from "react";

const LOGOS = [
  { label: "Ae", color: "#D8B8FF", bg: "#2A1B5C", deep: "#0F0830", side: "left" as const, top: "8%", offset: -10, depth: 0.35, rotBase: -12 },
  { label: "Pr", color: "#E4B8FF", bg: "#3B1E70", deep: "#1A0A3A", side: "left" as const, top: "58%", offset: -30, depth: 0.6, rotBase: 8 },
  { label: "Ps", color: "#5BC8FF", bg: "#0A2E54", deep: "#001428", side: "right" as const, top: "12%", offset: -20, depth: 0.5, rotBase: 14 },
  { label: "Ai", color: "#FFB347", bg: "#5C1F00", deep: "#2B0A00", side: "right" as const, top: "62%", offset: -5, depth: 0.3, rotBase: -10 },
];

export function FloatingLogos() {
  const [y, setY] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    const onScroll = () => setY(window.scrollY);
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setMouse({ x: nx, y: ny, active: true });
    };
    const onLeave = () => setMouse((m) => ({ ...m, active: false }));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden hidden md:block"
      style={{ perspective: "1200px" }}
      aria-hidden
    >
      {LOGOS.map((l, i) => {
        const translateY = y * l.depth;
        const wobble = Math.sin((y + i * 200) / 380) * 6;
        const tilt = Math.cos((y + i * 150) / 500) * 10;
        const sideStyle = l.side === "left" ? { left: `${l.offset}px` } : { right: `${l.offset}px` };

        const parallaxStrength = 32 * (0.4 + l.depth);
        const mx = mouse.x * parallaxStrength;
        const my = mouse.y * parallaxStrength;
        const mouseRotY = mouse.x * 14;
        const mouseRotX = -mouse.y * 12;
        const reactScale = mouse.active ? 1.04 : 1;

        const rotY = l.rotBase + tilt + mouseRotY;
        const rotX = wobble + mouseRotX;
        const rotZ = wobble * 0.4 + mouse.x * 3;

        return (
          <div
            key={l.label}
            className="absolute animate-float"
            style={{
              top: l.top,
              ...sideStyle,
              transform: `translate3d(${mx}px, ${-translateY + my}px, 0)`,
              animationDelay: `${i * 0.4}s`,
              transformStyle: "preserve-3d",
              transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div
              className="relative w-[clamp(110px,11vw,170px)] aspect-square"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${reactScale})`,
                transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Deep shadow layer (back face for 3D thickness) */}
              <div
                className="absolute inset-0 rounded-[26%]"
                style={{
                  background: l.deep,
                  transform: "translateZ(-22px)",
                  filter: "blur(2px)",
                  boxShadow: `0 40px 80px -20px ${l.color}55`,
                }}
              />
              {/* Edge / side layers — stacked translateZ to fake depth */}
              {[-16, -10, -4].map((z, idx) => (
                <div
                  key={z}
                  className="absolute inset-0 rounded-[26%]"
                  style={{
                    background: `linear-gradient(135deg, ${l.deep}, ${l.bg})`,
                    transform: `translateZ(${z}px)`,
                    opacity: 0.55 + idx * 0.1,
                  }}
                />
              ))}
              {/* Front face */}
              <div
                className="absolute inset-0 rounded-[26%] flex items-center justify-center font-black italic select-none overflow-hidden"
                style={{
                  background: `linear-gradient(155deg, ${l.bg} 0%, ${l.deep} 100%)`,
                  boxShadow: `
                    inset 0 2px 0 0 ${l.color}55,
                    inset 0 -3px 8px 0 rgba(0,0,0,0.55),
                    inset 0 0 0 1.5px ${l.color}66,
                    0 30px 60px -15px ${l.color}66
                  `,
                  transform: "translateZ(2px)",
                }}
              >
                {/* Glossy highlight sweep */}
                <div
                  className="absolute inset-0 opacity-70"
                  style={{
                    background: "linear-gradient(160deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.08) 35%, transparent 55%)",
                    mixBlendMode: "screen",
                  }}
                />
                {/* Inner soft glow */}
                <div
                  className="absolute inset-3 rounded-[22%]"
                  style={{
                    boxShadow: `inset 0 0 30px ${l.color}33`,
                  }}
                />
                <span
                  className="relative text-[clamp(2.4rem,3.2vw,3.8rem)] tracking-tight"
                  style={{
                    color: l.color,
                    textShadow: `0 2px 0 rgba(0,0,0,0.5), 0 0 18px ${l.color}aa, 0 -1px 0 ${l.color}44`,
                  }}
                >
                  {l.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
