import { ipc } from './bridge.js';

export function listPhotos({ directory, tagId, limit = 200, offset = 0 } = {}) {
  return ipc.invoke('list_photos', {
    directory: directory ?? null,
    tagId:     tagId     ?? null,
    limit,
    offset,
  });
}

export function getPhoto(id) {
  return ipc.invoke('get_photo', { id });
}

export function getPhotoCount({ directory, tagId } = {}) {
  return ipc.invoke('get_photo_count', {
    directory: directory ?? null,
    tagId:     tagId     ?? null,
  });
}
