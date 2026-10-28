import { IdeaLabDettaglioPage } from '@/views/dashboard/IdeaLabPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <IdeaLabDettaglioPage id={id} />;
}
