import { Lock } from 'lucide-react';

export default function AccessTrialGate() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden"
      style={{
        backgroundColor: '#2B2B29',
        backgroundImage:
          'radial-gradient(circle at 20% 20%, rgba(184, 152, 74, 0.14), transparent 45%), radial-gradient(circle at 80% 75%, rgba(184, 152, 74, 0.12), transparent 45%), radial-gradient(circle at 50% 50%, rgba(15, 15, 14, 0.45), rgba(15, 15, 14, 0.82))',
      }}
    >
      <div className="w-full max-w-[440px] bg-[#161614]/95 border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.65)] px-8 sm:px-12 py-12 text-center">
        <div className="mx-auto w-12 h-12 rounded-full border border-[#D4AF5A]/75 flex items-center justify-center mb-6">
          <Lock className="w-5 h-5 text-[#D4AF5A]" strokeWidth={1.75} />
        </div>

        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D4AF5A] mb-3">
          ACCESS SUSPENDED
        </p>

        <h1
          className="text-3xl sm:text-4xl font-normal text-[#F5F5F0] tracking-tight mb-4"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          Trial Period: Ended
        </h1>

        <p className="text-sm text-[#B8B8B0] leading-relaxed max-w-xs mx-auto">
          Please contact the developer to reactivate this website.
        </p>
      </div>
    </div>
  );
}
