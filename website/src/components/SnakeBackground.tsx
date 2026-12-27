import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

export default function SnakeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const snakeLength = 10;
    const segmentSize = 20;
    const snake: Point[] = [];
    let target: Point = { x: width / 2, y: height / 2 };

    for (let i = 0; i < snakeLength; i++) {
      snake.push({ x: target.x - i * segmentSize, y: target.y });
    }

    // Precompute segment colours once instead of rebuilding strings every frame.
    const startColor = { r: 59, g: 130, b: 246 };
    const endColor = { r: 255, g: 255, b: 255 };
    const segmentColors = snake.map((_, index) => {
      const t = index / (snakeLength - 1);
      const r = Math.round(startColor.r + (endColor.r - startColor.r) * t);
      const g = Math.round(startColor.g + (endColor.g - startColor.g) * t);
      const b = Math.round(startColor.b + (endColor.b - startColor.b) * t);
      return `rgba(${r},${g},${b},0.6)`;
    });

    let rafId = 0;
    let running = false;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = snake.length - 1; i >= 0; i--) {
        const segment = snake[i];
        ctx.fillStyle = segmentColors[i];
        ctx.beginPath();
        ctx.arc(segment.x, segment.y, segmentSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const animate = () => {
      snake[0].x += (target.x - snake[0].x) * 0.15;
      snake[0].y += (target.y - snake[0].y) * 0.15;

      for (let i = 1; i < snake.length; i++) {
        const dx = snake[i - 1].x - snake[i].x;
        const dy = snake[i - 1].y - snake[i].y;
        snake[i].x += dx * 0.3;
        snake[i].y += dy * 0.3;
      }

      draw();

      // The snake only needs to animate while it is still catching up with the pointer.
      const settled = snake.every(
        (segment) => Math.abs(segment.x - target.x) < 0.2 && Math.abs(segment.y - target.y) < 0.2,
      );
      if (settled) {
        running = false;
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
    };

    const start = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(animate);
    };

    const handleMouse = (event: MouseEvent) => {
      target = { x: event.clientX, y: event.clientY };
      start();
    };

    const handleTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      target = { x: touch.clientX, y: touch.clientY };
      start();
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });

    draw();
    start();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      start();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("resize", handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-0" />;
}
