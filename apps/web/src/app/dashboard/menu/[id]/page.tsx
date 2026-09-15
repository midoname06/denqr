import { MenuModificaPage } from '@/views/dashboard/MenuModificaPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MenuModificaPage id={id} />;
}
