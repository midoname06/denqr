import { VoteDettaglioPage } from '@/views/dashboard/VotePage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VoteDettaglioPage id={id} />;
}
