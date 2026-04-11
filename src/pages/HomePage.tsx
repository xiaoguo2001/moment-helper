import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import PostCard from '../components/PostCard';
import Toast from '../components/Toast';
import { usePosts } from '../hooks/usePosts';
import { CalendarPlus, FileText } from 'lucide-react';
import type { CurrentCategory, PostStatus } from '../types';
import { CURRENT_CATEGORIES, CURRENT_CATEGORY_DESCRIPTIONS } from '../types';
import { markPostsCalendarAdded } from '../db/database';
import { useToast } from '../hooks/useToast';
import { downloadPostsCalendarEvents } from '../utils/calendar';

export default function HomePage() {
  const guideCategories: Array<Exclude<CurrentCategory, 'other'>> = ['value', 'trust', 'persona', 'conversion'];
  const { toast, showSuccess, showInfo, showError } = useToast();

  const {
    posts,
    loading,
    filters,
    loadPosts,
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

  const scheduledPosts = posts.filter(post => post.scheduledAt);
  const pendingCalendarPosts = scheduledPosts.filter(post => !post.calendarAddedAt);

  const handleBatchAddCalendar = async () => {
    if (pendingCalendarPosts.length === 0) {
      showInfo('当前没有待加入日历的已排期内容');
      return;
    }

    const downloaded = downloadPostsCalendarEvents(pendingCalendarPosts);
    if (!downloaded) {
      showError('生成日历文件失败');
      return;
    }

    await markPostsCalendarAdded(pendingCalendarPosts.map(post => post.id));
    await loadPosts();
    showSuccess(`已生成 1 个日历文件，包含 ${pendingCalendarPosts.length} 条排期`);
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

        {pendingCalendarPosts.length > 0 && (
          <button
            onClick={handleBatchAddCalendar}
            className="w-full py-3 bg-green-500 text-white text-sm font-medium rounded-lg active:bg-green-600 flex items-center justify-center gap-2"
          >
            <CalendarPlus size={16} />
            一键加入日历（{pendingCalendarPosts.length}条）
          </button>
        )}

        <section className="bg-white rounded-xl border border-gray-100 p-3">
          <div className="grid grid-cols-2 gap-2">
            {guideCategories.map(key => (
              <div
                key={key}
                className="rounded-lg bg-gray-50 px-3 py-2"
              >
                <div className="text-sm font-medium leading-5 text-gray-800">{CURRENT_CATEGORIES[key]}</div>
                <div className="text-[11px] leading-4 text-gray-500 mt-0.5">
                  {CURRENT_CATEGORY_DESCRIPTIONS[key]}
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
      <Toast {...toast} />
    </Layout>
  );
}
