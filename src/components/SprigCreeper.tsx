const sprigs = Array.from({ length: 20 }, (_, index) => {
  const zigzagX = 90 - index * 4.2 + (index % 2 === 1 ? 14 : 0);

  return {
    left: Math.min(95, Math.max(5, zigzagX)),
    top: (index / 19) * 98,
    rotate: index % 2 === 0 ? 175 + (index % 3) * 8 : -5 + (index % 3) * 6,
    flip: index % 2 === 1,
    scale: 0.85 + (index % 4) * 0.1,
  };
});

export default function SprigCreeper() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {sprigs.map((sprig, index) => (
        <img
          key={index}
          src="/images/spice-sprig.svg"
          alt=""
          decoding="async"
          className="absolute opacity-70"
          style={{
            left: `${sprig.left}%`,
            top: `${sprig.top}%`,
            width: "clamp(5rem, 11vw, 11rem)",
            transform: `translate(-50%, -50%) rotate(${sprig.rotate}deg) scaleX(${sprig.flip ? -1 : 1}) scale(${sprig.scale})`,
          }}
        />
      ))}
    </div>
  );
}
