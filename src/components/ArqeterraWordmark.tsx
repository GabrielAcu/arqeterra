export default function ArqeterraWordmark({
  size = 'md',
}: {
  size?: 'sm' | 'md' | 'lg';
}) {
  const titleCls =
    size === 'lg'
      ? 'text-3xl sm:text-5xl md:text-6xl tracking-[0.2em]'
      : size === 'sm'
        ? 'text-xl sm:text-2xl tracking-[0.18em]'
        : 'text-2xl sm:text-3xl tracking-[0.18em]';

  const subCls =
    size === 'lg'
      ? 'text-[11px] sm:text-sm tracking-[0.35em]'
      : 'text-[9px] sm:text-[11px] tracking-[0.28em]';

  return (
    <div className="inline-flex flex-col items-center select-none">
      <span
        className={`font-brand font-medium uppercase leading-none ${titleCls}`}
      >
        <span className="text-[#FFFCF6]">ARQE</span>
        <span className="text-[#D9A44E]">TERRA</span>
      </span>
      <div className="w-full flex items-center justify-center gap-2 sm:gap-3 mt-1.5">
        <span className="h-[1.5px] flex-1 bg-[#D9A44E]/90" />
        <span
          className={`font-brand font-normal uppercase text-[#FFFCF6]/95 whitespace-nowrap ${subCls}`}
        >
          BIENES RAÍCES
        </span>
        <span className="h-[1.5px] flex-1 bg-[#D9A44E]/90" />
      </div>
    </div>
  );
}
