import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto my-12 bg-blanco rounded-2xl p-8 text-center shadow-sm space-y-4">
      <h1 className="text-2xl font-bold text-verde">Página no encontrada</h1>
      <p className="text-sm text-piedra">
        La propiedad o sección que buscás no está disponible.
      </p>
      <Link
        href="/"
        className="inline-block bg-cobre hover:bg-cobre-claro text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
