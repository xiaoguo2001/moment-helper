import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import PostCard from '../components/PostCard';
import { usePosts } from '../hooks/usePosts';
import { FileText } from 'lucide-react';
import type { Category, PostStatus } from '../types';

export default function HomePage() {
  const {
    posts,
    loading,
    filters,
    updateFilters,
    clearFilters,
  } = usePosts();

  const handleSearch = (keyword: string) => {
    updateFilters({ searchKeyword: keyword || undefined });
  };

  const handleCategoryChange = (category?: Category) => {
    updateFilters({ category });
  };

  const handleStatusChange = (status?: PostStatus) => {
    updateFilters({ status });
  };

  const handleHasImagesChange = (hasImages?: boolean) => {
    updateFilters({ hasImages });
  };

  return (
    <Layout title="朋友圈文案库">
      <div className="p-4 space-y-4">
        {/* 搜索栏 */}
        <SearchBar
          value={filters.searchKeyword || ''}
          onChange={handleSearch}
        />

        {/* 筛选栏 */}
        <FilterBar
          category={filters.category}
          status={filters.status}
          hasImages={filters.hasImages}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onHasImagesChange={handleHasImagesChange}
        />

        {/* 内容列表 */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-400">加载中...</div>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <FileText size={48} className="mb-4 text-gray-300" />
            <p className="text-sm">
              {filters.searchKeyword || filters.category || filters.status || filters.hasImages !== undefined
                ? '没有找到匹配的内容'
                : '还没有内容，点击下方新建'}
            </p>
            {(filters.searchKeyword || filters.category || filters.status || filters.hasImages !== undefined) && (
              <button
                onClick={clearFilters}
                className="mt-3 text-sm text-blue-500"
              >
                清除筛选条件
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </Layout>
  );
}