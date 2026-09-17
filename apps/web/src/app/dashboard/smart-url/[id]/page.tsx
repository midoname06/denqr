import { SmartUrlModificaPage } from '@/views/dashboard/SmartUrlModificaPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SmartUrlModificaPage id={id} />;
}
