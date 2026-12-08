/**
 * Interruptor para pausar/bloquear toda la web por fin de período de prueba.
 * - true  => Página PAUSADA / BLOQUEADA ("Trial Period: Ended")
 * - false => Página ACTIVA normalmente
 *
 * También se puede controlar desde Vercel -> Settings -> Environment Variables
 * definiendo ACCES_TRIAL=true o ACCES_TRIAL=false (y haciendo Redeploy).
 */
export const ACCES_TRIAL = true;

export function isAccessTrialBlocked(): boolean {
  const envVal = process.env.ACCES_TRIAL ?? process.env.ACCESS_TRIAL;
  if (envVal !== undefined) {
    return envVal.trim().toLowerCase() === 'true';
  }
  return ACCES_TRIAL;
}
