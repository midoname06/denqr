import { Radice, metadataRadice, viewportRadice } from '@/components/radice/Radice';

export const metadata = metadataRadice;
export const viewport = viewportRadice;

/**
 * Layout radice di dashboard, admin, OAuth e pagine ospitate /p e /f: non
 * hanno versioni per lingua nel percorso. La dashboard prende la lingua
 * dell'account (`LinguaAccount`, che aggiorna anche `<html lang>`).
 */
export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return <Radice lang="it">{children}</Radice>;
}
