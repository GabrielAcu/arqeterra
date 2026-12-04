export default function ArqeterraLogo({
  className = 'w-11 h-11',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logo Arqeterra Bienes Raíces"
    >
      {/* Cinta exterior izquierda + pierna derecha superior en dorado */}
      <path
        d="M14 85L48 16L62 44.5C59.2 47.4 56.4 49.6 53.5 51.3L48 40L25.5 85H14Z"
        fill="#D9A44E"
      />
      {/* Cinta interior dorada (pico interno + pierna derecha inferior) */}
      <path
        d="M32 70.5L48 39L57 57.2L67 77.5L71 85H59.5L48 61.5L40.5 76.2L32 70.5Z"
        fill="#C9923F"
      />
      {/* Cinta curva blanca ascendente que cruza la A */}
      <path
        d="M27.5 85L36.8 68.5C38.6 65.3 41.6 63.3 45.2 62.3L57.8 58.6C63.6 56.9 68.2 53.2 71.2 47.8L76 57.4C72 64.2 66.2 68.8 58.6 71L45.4 74.8C43.2 75.5 41.5 76.8 40.3 78.8L36.8 85H27.5Z"
        fill="#FFFCF6"
      />
      {/* Tramo inferior derecho blanco */}
      <path
        d="M72.8 64.5L83 85H73L65.5 70C68.3 68.5 70.8 66.7 72.8 64.5Z"
        fill="#FFFCF6"
      />
    </svg>
  );
}
