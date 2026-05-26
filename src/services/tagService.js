import { ipc } from './bridge.js';

export const listTags        = ()                  => ipc.invoke('list_tags');
export const createTag       = (payload)           => ipc.invoke('create_tag',        { payload });
export const updateTag       = (tagId, payload)    => ipc.invoke('update_tag',        { tagId, payload });
export const deleteTag       = (tagId)             => ipc.invoke('delete_tag',        { tagId });
export const applyTag        = (photoId, tagId)    => ipc.invoke('apply_tag',         { photoId, tagId });
export const removeTag       = (photoId, tagId)    => ipc.invoke('remove_tag',        { photoId, tagId });
export const getTagsForPhoto = (photoId)           => ipc.invoke('get_tags_for_photo', { photoId });
