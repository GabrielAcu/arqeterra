export default function ArqueterraLogo({
  className = 'w-11 h-11',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Isotipo Arqueterra"
    >
      {/* Fondo escudo minimalista */}
      <rect width="64" height="64" rx="14" fill="#0B3330" />
      {/* Trazo icónico "A" arquitectónica + arco (Arque) */}
      <path
        d="M14 47L29.5 14.5C30.4 12.6 33.6 12.6 34.5 14.5L50 47"
        stroke="#D09A62"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arco interior / horizonte de tierra (Terra) */}
      <path
        d="M21 47C23.5 39 27.2 35.5 32 35.5C36.8 35.5 40.5 39 43 47"
        stroke="#FFFCF6"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Línea base de tierra */}
      <path
        d="M11 52H53"
        stroke="#B8733A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
