import { IdeaLabModificaPage } from '@/views/dashboard/IdeaLabEditorPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <IdeaLabModificaPage id={id} />;
}
