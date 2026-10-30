import { VoteModificaPage } from '@/views/dashboard/VoteEditorPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VoteModificaPage id={id} />;
}
