'use server';

import { updateItem, deleteItem } from '@/lib/aws/dynamo';

export async function toggleBlogPublishStatus(id: string, newStatus: boolean) {
  const data = await updateItem('blogs', { id }, {
    is_published: newStatus,
    updated_at: new Date().toISOString(),
  });
  return data;
}

export async function deleteBlogPostAction(id: string) {
  await deleteItem('blogs', { id });
  return { success: true };
}
