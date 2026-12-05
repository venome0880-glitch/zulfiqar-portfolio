import { useState } from 'react';

export default function Hero({ brandTitle }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setTilt({ x, y });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      id="home"
      className="hero-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div className="hero-wordmark-wrap">
        <h1
          className="hero-wordmark"
          style={{
            transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
          }}
        >
          {brandTitle}
        </h1>
      </div>
    </section>
  );
}
