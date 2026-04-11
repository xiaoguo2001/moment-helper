import Dexie, { type EntityTable } from 'dexie';
import type { Post, PostImage, Memo } from '../types';
import { compressImages } from '../utils/imageUtils';

// 定义数据库
class PyqDatabase extends Dexie {
  posts!: EntityTable<Post, 'id'>;
  memos!: EntityTable<Memo, 'id'>;

  constructor() {
    super('PyqContentDB');
    this.version(2).stores({
      posts: 'id, title, content, category, status, createdAt, publishedAt, updatedAt',
      memos: 'id, content, createdAt, updatedAt',
    });
    this.version(3).stores({
      posts: 'id, title, content, category, status, createdAt, scheduledAt, publishedAt, updatedAt',
      memos: 'id, content, createdAt, updatedAt',
    }).upgrade(async tx => {
      await tx.table('posts').toCollection().modify((post: Post) => {
        if (post.scheduledAt === undefined) {
          post.scheduledAt = null;
        }
      });
    });
    this.version(4).stores({
      posts: 'id, title, content, category, status, createdAt, scheduledAt, calendarAddedAt, publishedAt, updatedAt',
      memos: 'id, content, createdAt, updatedAt',
    }).upgrade(async tx => {
      await tx.table('posts').toCollection().modify((post: Post) => {
        if (post.calendarAddedAt === undefined) {
          post.calendarAddedAt = null;
        }
      });
    });
  }
}

const db = new PyqDatabase();

// 生成唯一ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// 创建新内容
export async function createPost(data: {
  title: string;
  content: string;
  category: string;
  tags: string[];
  images: PostImage[];
  notes: string;
  scheduledAt: string | null;
}): Promise<string> {
  const id = generateId();
  const now = new Date().toISOString();

  const post: Post = {
    id,
    title: data.title,
    content: data.content,
    category: data.category as Post['category'],
    tags: data.tags,
    status: 'draft',
    images: data.images,
    notes: data.notes,
    createdAt: now,
    scheduledAt: data.scheduledAt,
    calendarAddedAt: null,
    publishedAt: null,
    updatedAt: now,
  };

  await db.posts.add(post);
  return id;
}

// 更新内容
export async function updatePost(id: string, data: Partial<Post>): Promise<void> {
  const existingPost = await db.posts.get(id);
  if (!existingPost) return;

  const shouldResetCalendarAdded =
    data.scheduledAt !== undefined && data.scheduledAt !== existingPost.scheduledAt ||
    data.title !== undefined && data.title !== existingPost.title ||
    data.content !== undefined && data.content !== existingPost.content ||
    data.category !== undefined && data.category !== existingPost.category ||
    data.notes !== undefined && data.notes !== existingPost.notes;

  await db.posts.update(id, {
    ...data,
    ...(shouldResetCalendarAdded ? { calendarAddedAt: null } : {}),
    updatedAt: new Date().toISOString(),
  });
}

// 删除内容
export async function deletePost(id: string): Promise<void> {
  await db.posts.delete(id);
}

// 获取所有内容
export async function getAllPosts(): Promise<Post[]> {
  return sortPostsBySchedule(await db.posts.toArray());
}

// 根据ID获取内容
export async function getPostById(id: string): Promise<Post | undefined> {
  return db.posts.get(id);
}

// 搜索内容
export async function searchPosts(keyword: string): Promise<Post[]> {
  const lowerKeyword = keyword.toLowerCase();
  const allPosts = await db.posts.toArray();

  return sortPostsBySchedule(allPosts.filter(post =>
    post.title.toLowerCase().includes(lowerKeyword) ||
    post.content.toLowerCase().includes(lowerKeyword) ||
    post.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
  ));
}

// 筛选内容
export async function filterPosts(options: {
  category?: string;
  status?: string;
  hasImages?: boolean;
}): Promise<Post[]> {
  let posts = await db.posts.toArray();

  if (options.category) {
    posts = posts.filter(post => post.category === options.category);
  }

  if (options.status) {
    posts = posts.filter(post => post.status === options.status);
  }

  if (options.hasImages !== undefined) {
    posts = posts.filter(post =>
      options.hasImages ? post.images.length > 0 : post.images.length === 0
    );
  }

  return sortPostsBySchedule(posts);
}

function sortPostsBySchedule(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    if (a.scheduledAt && b.scheduledAt) {
      const scheduleDiff = new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
      if (scheduleDiff !== 0) return scheduleDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    if (a.scheduledAt && !b.scheduledAt) return -1;
    if (!a.scheduledAt && b.scheduledAt) return 1;

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

// 标记为已发布（自动压缩图片）
export async function markAsPublished(id: string): Promise<void> {
  const post = await db.posts.get(id);
  if (!post) return;

  // 如果有图片，先压缩
  if (post.images.length > 0) {
    const compressedImages = await compressImages(post.images, 800);
    await db.posts.update(id, {
      status: 'published',
      images: compressedImages,
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  } else {
    await db.posts.update(id, {
      status: 'published',
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
}

// 标记为待发布
export async function markAsDraft(id: string): Promise<void> {
  await db.posts.update(id, {
    status: 'draft',
    updatedAt: new Date().toISOString(),
  });
}

// 收藏/取消收藏
export async function toggleFavorite(id: string): Promise<boolean> {
  const post = await db.posts.get(id);
  if (!post) return false;

  const newStatus = post.status === 'favorite' ? 'draft' : 'favorite';
  await db.posts.update(id, {
    status: newStatus,
    updatedAt: new Date().toISOString(),
  });

  return newStatus === 'favorite';
}

export async function markPostsCalendarAdded(ids: string[]): Promise<void> {
  if (ids.length === 0) return;

  const now = new Date().toISOString();
  await db.transaction('rw', db.posts, async () => {
    for (const id of ids) {
      await db.posts.update(id, {
        calendarAddedAt: now,
        updatedAt: now,
      });
    }
  });
}

// ============ 备忘录相关操作 ============

// 获取所有备忘录
export async function getAllMemos(): Promise<Memo[]> {
  return db.memos.orderBy('createdAt').reverse().toArray();
}

// 创建备忘录
export async function createMemo(content: string): Promise<string> {
  const id = generateId();
  const now = new Date().toISOString();

  await db.memos.add({
    id,
    content,
    createdAt: now,
    updatedAt: now,
  });

  return id;
}

// 更新备忘录
export async function updateMemo(id: string, content: string): Promise<void> {
  await db.memos.update(id, {
    content,
    updatedAt: new Date().toISOString(),
  });
}

// 删除备忘录
export async function deleteMemo(id: string): Promise<void> {
  await db.memos.delete(id);
}

// ============ 存储相关操作 ============

// 批量压缩所有已发布内容的图片
export async function compressAllPublishedImages(
  onProgress?: (current: number, total: number) => void
): Promise<{ total: number; compressed: number }> {
  const posts = await db.posts.where('status').equals('published').toArray();
  const postsWithImages = posts.filter(p => p.images.length > 0);

  let compressed = 0;
  for (let i = 0; i < postsWithImages.length; i++) {
    const post = postsWithImages[i];
    const compressedImages = await compressImages(post.images, 800);
    await db.posts.update(post.id, { images: compressedImages });
    compressed++;

    if (onProgress) {
      onProgress(i + 1, postsWithImages.length);
    }
  }

  return { total: postsWithImages.length, compressed };
}

// 获取存储使用情况
export async function getStorageUsage(): Promise<{ used: number; quota: number }> {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate();
    return {
      used: estimate.usage || 0,
      quota: estimate.quota || 0,
    };
  }
  return { used: 0, quota: 0 };
}

// 格式化存储大小
export function formatStorageSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export { db };
