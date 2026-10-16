import { ModuloModificaPage } from '@/views/dashboard/ModuliPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModuloModificaPage id={id} />;
}
