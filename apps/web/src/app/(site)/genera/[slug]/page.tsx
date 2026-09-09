import { QrTypePage } from '@/views/QrTypePage';

/** Next.js 15: i parametri dinamici arrivano come Promise. */
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <QrTypePage slug={slug} />;
}
