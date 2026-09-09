import { api } from '@/lib/api';

export interface ApiFolder {
  id: string;
  name: string;
  color: string;
  parentId: string | null;
  count: number;
}

export async function listFolders(): Promise<ApiFolder[]> {
  const res = await api<{ folders: ApiFolder[] }>('/api/v1/folders');
  return res.folders;
}

export async function createFolder(input: {
  name: string;
  color?: string;
}): Promise<ApiFolder> {
  const res = await api<{ folder: ApiFolder }>('/api/v1/folders', {
    method: 'POST',
    body: input,
  });
  return res.folder;
}

export async function deleteFolder(id: string): Promise<void> {
  await api(`/api/v1/folders/${id}`, { method: 'DELETE' });
}
