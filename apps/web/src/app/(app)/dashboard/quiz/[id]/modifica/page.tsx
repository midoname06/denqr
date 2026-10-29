import { QuizModificaPage } from '@/views/dashboard/QuizEditorPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuizModificaPage id={id} />;
}
