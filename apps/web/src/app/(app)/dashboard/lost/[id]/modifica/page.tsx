import { LostModificaPage } from '@/views/dashboard/LostEditorPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LostModificaPage id={id} />;
}
