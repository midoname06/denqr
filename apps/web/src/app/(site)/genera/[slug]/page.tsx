import type { Metadata } from 'next';
import { QrTypePage } from '@/views/QrTypePage';
import { QR_TYPES_BY_SLUG, SLUG_ALIASES } from '@/mock/qrTypes';
import { getPageContent } from '@/mock/pageContent';
import { descrizioneBreve, pagina } from '@/lib/seo';

/**
 * Titolo e descrizione di ogni tipo di QR, ricavati dai testi della pagina:
 * "Generatore QR Code WiFi gratis" e il sottotitolo dell'hero. Gli alias
 * (es. /genera/pdf) hanno come canonico la pagina del tipo principale.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const principale = SLUG_ALIASES[slug] ?? slug;
  const tipo = QR_TYPES_BY_SLUG.get(principale);
  if (!tipo) return {};
  const contenuto = getPageContent(principale);
  return pagina({
    path: `/genera/${principale}`,
    title: `Generatore QR Code ${tipo.name} gratis`,
    description: descrizioneBreve(contenuto?.heroSubtitle || `${tipo.description}. Crea il tuo QR Code ${tipo.name} gratis con DenQr.`),
  });
}

/** Next.js 15: i parametri dinamici arrivano come Promise. */
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <QrTypePage slug={slug} />;
}
