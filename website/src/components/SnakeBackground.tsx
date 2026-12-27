import { useEffect, useRef } from "react";

export default function SnakeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Menos bolinhas agora
    const snakeLength = 10; // antes 20
    const segmentSize = 20; // cada bolinha um pouco maior
    const snake: { x: number; y: number }[] = [];
    let target = { x: width / 2, y: height / 2 };

    for (let i = 0; i < snakeLength; i++) {
      snake.push({ x: target.x - i * segmentSize, y: target.y });
    }

    // Mouse e toque
    const handleMouse = (e: MouseEvent) => target = { x: e.clientX, y: e.clientY };
    const handleTouch = (e: TouchEvent) => target = { x: e.touches[0].clientX, y: e.touches[0].clientY };

    window.addEventListener("mousemove", handleMouse);
    window.addEventListener("touchmove", handleTouch);

    // Gradiente azul -> branco com transparência
    const getSegmentColor = (index: number) => {
      const t = index / (snakeLength - 1);
      const startColor = { r: 59, g: 130, b: 246 }; // #3B82F6
      const endColor = { r: 255, g: 255, b: 255 };   // branco
      const r = Math.round(startColor.r + (endColor.r - startColor.r) * t);
      const g = Math.round(startColor.g + (endColor.g - startColor.g) * t);
      const b = Math.round(startColor.b + (endColor.b - startColor.b) * t);
      return `rgba(${r},${g},${b},0.6)`; // 0.6 transparência
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Move cada segmento
      snake[0].x += (target.x - snake[0].x) * 0.15;
      snake[0].y += (target.y - snake[0].y) * 0.15;

      for (let i = 1; i < snake.length; i++) {
        const dx = snake[i - 1].x - snake[i].x;
        const dy = snake[i - 1].y - snake[i].y;
        snake[i].x += dx * 0.3;
        snake[i].y += dy * 0.3;
      }

      // Desenha a cobra
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        ctx.fillStyle = getSegmentColor(i);
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, segmentSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-0" />;
}
