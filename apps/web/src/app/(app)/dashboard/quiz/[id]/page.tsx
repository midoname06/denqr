import { QuizDettaglioPage } from '@/views/dashboard/QuizPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuizDettaglioPage id={id} />;
}
