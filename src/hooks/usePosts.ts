import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getAllPosts,
  searchPosts,
  filterPosts,
  deletePost as deletePostFromDb,
  markAsPublished as markPublished,
  markAsDraft as markDraft,
  toggleFavorite as toggleFav,
} from '../db/database';
import type { Post, FilterOptions } from '../types';

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({});
  const isFirstLoad = useRef(true);

  // 加载内容
  const loadPosts = useCallback(async () => {
    // 只有首次加载才显示 loading，后续刷新保持之前的数据
    if (isFirstLoad.current) {
      setLoading(true);
    }

    try {
      let result: Post[];

      if (filters.searchKeyword) {
        result = await searchPosts(filters.searchKeyword);
      } else if (filters.category || filters.status || filters.hasImages !== undefined) {
        result = await filterPosts({
          category: filters.category,
          status: filters.status,
          hasImages: filters.hasImages,
        });
      } else {
        result = await getAllPosts();
      }

      setPosts(result);
    } catch (error) {
      console.error('加载内容失败:', error);
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  }, [filters]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // 删除内容
  const deletePost = useCallback(async (id: string) => {
    await deletePostFromDb(id);
    await loadPosts();
  }, [loadPosts]);

  // 标记已发布
  const markAsPublished = useCallback(async (id: string) => {
    await markPublished(id);
    await loadPosts();
  }, [loadPosts]);

  // 标记待发布
  const markAsDraft = useCallback(async (id: string) => {
    await markDraft(id);
    await loadPosts();
  }, [loadPosts]);

  // 切换收藏
  const toggleFavorite = useCallback(async (id: string) => {
    await toggleFav(id);
    await loadPosts();
  }, [loadPosts]);

  // 更新筛选条件
  const updateFilters = useCallback((newFilters: Partial<FilterOptions>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // 清除筛选
  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  return {
    posts,
    loading,
    filters,
    loadPosts,
    deletePost,
    markAsPublished,
    markAsDraft,
    toggleFavorite,
    updateFilters,
    clearFilters,
  };
}