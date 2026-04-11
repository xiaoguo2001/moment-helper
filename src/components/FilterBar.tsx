import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import type { CurrentCategory, PostStatus } from '../types';
import { CURRENT_CATEGORIES, STATUS } from '../types';

interface FilterBarProps {
  category?: CurrentCategory;
  status?: PostStatus;
  hasImages?: boolean;
  onCategoryChange: (category?: CurrentCategory) => void;
  onStatusChange: (status?: PostStatus) => void;
  onHasImagesChange: (hasImages?: boolean) => void;
}

export default function FilterBar({
  category,
  status,
  hasImages,
  onCategoryChange,
  onStatusChange,
  onHasImagesChange,
}: FilterBarProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  const hasFilters = category || status || hasImages !== undefined;

  const clearAllFilters = () => {
    onCategoryChange(undefined);
    onStatusChange(undefined);
    onHasImagesChange(undefined);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {/* 分类筛选 */}
        <button
          onClick={() => setShowCategoryPicker(true)}
          className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-full whitespace-nowrap ${
            category ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600'
          }`}
        >
          {category ? CURRENT_CATEGORIES[category] : '分类'}
          <ChevronDown size={14} />
        </button>

        {/* 状态筛选 */}
        <button
          onClick={() => setShowStatusPicker(true)}
          className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-full whitespace-nowrap ${
            status ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600'
          }`}
        >
          {status ? STATUS[status] : '状态'}
          <ChevronDown size={14} />
        </button>

        {/* 图片筛选 */}
        <button
          onClick={() => onHasImagesChange(hasImages === true ? undefined : true)}
          className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-full whitespace-nowrap ${
            hasImages === true ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600'
          }`}
        >
          有图
        </button>

        {/* 清除筛选 */}
        {hasFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-500"
          >
            <X size={14} />
            清除
          </button>
        )}
      </div>

      {/* 分类选择器 */}
      {showCategoryPicker && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCategoryPicker(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4" onClick={e => e.stopPropagation()}>
            <div className="text-center text-sm text-gray-500 mb-3">选择分类</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { onCategoryChange(undefined); setShowCategoryPicker(false); }}
                className={`py-3 text-sm rounded-lg ${!category ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                全部
              </button>
              {(Object.entries(CURRENT_CATEGORIES) as [CurrentCategory, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { onCategoryChange(key); setShowCategoryPicker(false); }}
                  className={`py-3 text-sm rounded-lg ${category === key ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 状态选择器 */}
      {showStatusPicker && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowStatusPicker(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4" onClick={e => e.stopPropagation()}>
            <div className="text-center text-sm text-gray-500 mb-3">选择状态</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { onStatusChange(undefined); setShowStatusPicker(false); }}
                className={`py-3 text-sm rounded-lg ${!status ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                全部
              </button>
              {(Object.entries(STATUS) as [PostStatus, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { onStatusChange(key); setShowStatusPicker(false); }}
                  className={`py-3 text-sm rounded-lg ${status === key ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
