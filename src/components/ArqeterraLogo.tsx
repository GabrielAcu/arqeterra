export default function ArqeterraLogo({
  className = 'w-11 h-11',
}: {
  className?: string;
}) {
  return (
    <img
      src="/assets/logo-arqeterra.png"
      alt="Logo Arqeterra Bienes Raíces"
      className={`${className} object-contain`}
    />
  );
}
