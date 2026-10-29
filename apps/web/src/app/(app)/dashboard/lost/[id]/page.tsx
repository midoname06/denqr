import { LostDettaglioPage } from '@/views/dashboard/LostPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LostDettaglioPage id={id} />;
}
