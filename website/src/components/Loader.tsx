
export default function FinancialGrowthLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
      
      {/* Loader CSS */}
      <div className="loader" />

      {/* CSS embutido */}
      <style >{`
        .loader {
          width: 70px;
          aspect-ratio: 1;
          display: grid;
        }

        .loader::before,
        .loader::after {
          content: "";
          grid-area: 1 / 1;
          --c: no-repeat radial-gradient(
            farthest-side,
            #10b981 92%,
            #0000
          );
          background:
            var(--c) 50% 0,
            var(--c) 50% 100%,
            var(--c) 100% 50%,
            var(--c) 0 50%;
          background-size: 12px 12px;
          animation: l12 1s infinite;
        }

        .loader::before {
          margin: 4px;
          filter: hue-rotate(45deg);
          background-size: 8px 8px;
          animation-timing-function: linear;
        }

        @keyframes l12 {
          100% {
            transform: rotate(0.5turn);
          }
        }
      `}</style>
    </div>
  );
}
