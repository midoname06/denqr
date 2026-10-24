import { AdminSupportoDettaglioPage } from '@/views/admin/AdminSupportoDettaglioPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminSupportoDettaglioPage id={id} />;
}
