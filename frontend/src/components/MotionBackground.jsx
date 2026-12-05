import { useEffect, useRef } from "react";

export default function MotionBackground() {
  const layerRef = useRef(null);

  useEffect(() => {
    let frameId;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 24;
      targetY = (e.clientY / window.innerHeight - 0.5) * 24;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      if (layerRef.current) {
        layerRef.current.style.setProperty("--mx", `${currentX.toFixed(2)}px`);
        layerRef.current.style.setProperty("--my", `${currentY.toFixed(2)}px`);
      }
      frameId = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className="motion-bg" ref={layerRef} aria-hidden="true">
      <div className="motion-orb orb-one" />
      <div className="motion-orb orb-two" />
      <div className="motion-orb orb-three" />
      <svg className="motion-grid" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <circle className="ring ring-slow" cx="980" cy="160" r="240" />
        <circle className="ring ring-reverse" cx="980" cy="160" r="340" />
        <circle className="ring ring-slow" cx="180" cy="680" r="280" />
      </svg>
    </div>
  );
}