import myrequest from '@/utils/request';

/**
 * 标签相关API
 */

// 获取所有标签
export const getAllTags = () => {
  return myrequest.get('/tags');
};

// 添加标签
export const addTag = (name: string) => {
  return myrequest.post('/tags', { name });
};

// 删除标签
export const deleteTag = (tagId: number) => {
  return myrequest.delete(`/tags/${tagId}`);
};

// 绑定标签到服务器
export const bindTagsToServer = (serverId: number, tagIds: number[]) => {
  return myrequest.post(`/server/${serverId}/tags`, { tagIds });
};

// 获取服务器的标签
export const getServerTags = (serverId: number) => {
  return myrequest.get(`/server/${serverId}/tags`);
};

// 解绑服务器的标签
export const unbindTagFromServer = (serverId: number, tagId: number) => {
  return myrequest.delete(`/server/${serverId}/tags/${tagId}`);
};

