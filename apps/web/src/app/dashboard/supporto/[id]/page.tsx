import { SupportoDettaglioPage } from '@/views/dashboard/SupportoDettaglioPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupportoDettaglioPage id={id} />;
}
