import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import PostCard from '../components/PostCard';
import { usePosts } from '../hooks/usePosts';
import { FileText } from 'lucide-react';
import type { CurrentCategory, PostStatus } from '../types';
import { CURRENT_CATEGORIES, CURRENT_CATEGORY_DESCRIPTIONS } from '../types';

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

  const handleCategoryChange = (category?: CurrentCategory) => {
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

        <section className="bg-white rounded-xl border border-gray-100 p-3 space-y-2">
          <div>
            <h2 className="text-sm font-medium text-gray-900">分类说明</h2>
            <p className="text-[11px] leading-4 text-gray-500 mt-0.5">
              新内容统一用这 5 种分类，旧内容继续保留原分类显示。
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(CURRENT_CATEGORIES) as [CurrentCategory, string][]).map(([key, label]) => (
              <div
                key={key}
                className={`rounded-lg bg-gray-50 px-3 py-2 ${
                  key === 'other' ? 'col-span-2' : ''
                }`}
              >
                <div className="text-sm font-medium leading-5 text-gray-800">{label}</div>
                <div className="text-[11px] leading-4 text-gray-500 mt-0.5">
                  {key === 'other' ? '暂时不适合归类的内容。' : CURRENT_CATEGORY_DESCRIPTIONS[key]}
                </div>
              </div>
            ))}
          </div>
        </section>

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
