export default function ArqeterraLogo({
  className = 'w-11 h-11',
}: {
  className?: string;
}) {
  return (
    <img
      src="/assets/logo-propuesta-3.jpg"
      alt="Logo Arqeterra Bienes Raíces"
      className={`${className} rounded-xl object-cover`}
    />
  );
}
