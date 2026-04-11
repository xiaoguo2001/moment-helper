import { useState, useEffect, useRef } from 'react';
import { CalendarPlus, Save, X } from 'lucide-react';
import type { Post, Category, CurrentCategory, PostImage } from '../types';
import { CATEGORY_LABELS, CURRENT_CATEGORIES } from '../types';
import ImageUploader from './ImageUploader';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../utils/date';

interface PostFormProps {
  initialData?: Post;
  onSubmit: (data: {
    title: string;
    content: string;
    category: Category;
    tags: string[];
    images: PostImage[];
    notes: string;
    scheduledAt: string | null;
  }, options?: { addToCalendar?: boolean }) => void | Promise<void>;
  onCancel?: () => void;
  isEditing?: boolean;
}

export default function PostForm({ initialData, onSubmit, onCancel, isEditing = false }: PostFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [category, setCategory] = useState<Category>(initialData?.category || 'value');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<PostImage[]>(initialData?.images || []);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [scheduledAt, setScheduledAt] = useState(toDateTimeLocalValue(initialData?.scheduledAt));
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const submitModeRef = useRef<'save' | 'calendar'>('save');
  const isLegacyCategory = initialData ? category !== 'value' && category !== 'trust' && category !== 'persona' && category !== 'conversion' && category !== 'other' : false;

  // 预览URL清理
  useEffect(() => {
    return () => {
      // 清理组件时释放预览URL
    };
  }, [images]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    await onSubmit({
      title: title.trim(),
      content: content.trim(),
      category,
      tags: tags.filter(t => t.trim()),
      images,
      notes: notes.trim(),
      scheduledAt: fromDateTimeLocalValue(scheduledAt),
    }, {
      addToCalendar: submitModeRef.current === 'calendar',
    });

    submitModeRef.current = 'save';
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      {/* 标题 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          标题（可选）
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="给这条朋友圈起个标题"
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        />
      </div>

      {/* 正文 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          正文内容 <span className="text-red-500">*</span>
        </label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="写下你的朋友圈内容..."
          rows={6}
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 resize-none"
          required
        />
        {/* 18字换行预览 */}
        {content && (
          <div className="mt-2">
            <div className="text-xs text-gray-400 mb-1">预览（18字换行）</div>
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
              <p className="content-18chars whitespace-pre-wrap">{content}</p>
            </div>
          </div>
        )}
      </div>

      {/* 分类 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          分类 <span className="text-red-500">*</span>
        </label>
        <button
          type="button"
          onClick={() => setShowCategoryPicker(true)}
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-left flex items-center justify-between"
        >
          <span>{CATEGORY_LABELS[category]}</span>
          <span className="text-gray-400">▼</span>
        </button>
        {isEditing && initialData && isLegacyCategory && (
          <p className="mt-2 text-xs text-amber-600">
            当前内容沿用旧分类“{CATEGORY_LABELS[initialData.category]}”，如果不手动修改，保存时会继续保留。
          </p>
        )}
      </div>

      {/* 计划发布时间 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          计划发布时间
        </label>
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={e => setScheduledAt(e.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        />
        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            不填也可以，未排期的内容会排在所有已排期内容后面。
          </p>
          {scheduledAt && (
            <button
              type="button"
              onClick={() => setScheduledAt('')}
              className="text-xs text-blue-500"
            >
              清空
            </button>
          )}
        </div>
      </div>

      {/* 标签 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          标签（可选）
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="输入标签后回车添加"
            className="flex-1 px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-4 py-2.5 bg-blue-500 text-white text-sm rounded-lg active:bg-blue-600"
          >
            添加
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full"
              >
                #{tag}
                <button type="button" onClick={() => handleRemoveTag(tag)}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 图片 */}
      <ImageUploader images={images} onChange={setImages} />

      {/* 备注 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          备注（可选）
        </label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="添加一些备注..."
          rows={2}
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 resize-none"
        />
      </div>

      {/* 按钮 */}
      <div className="space-y-3 pt-2">
        {scheduledAt && (
          <button
            type="submit"
            onClick={() => { submitModeRef.current = 'calendar'; }}
            disabled={!content.trim()}
            className="w-full py-3 bg-green-500 text-white text-sm font-medium rounded-lg active:bg-green-600 disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2"
          >
            <CalendarPlus size={16} />
            {isEditing ? '保存并加入日历' : '保存并加入日历'}
          </button>
        )}

        <div className="flex gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg active:bg-gray-200"
            >
              取消
            </button>
          )}
          <button
            type="submit"
            onClick={() => { submitModeRef.current = 'save'; }}
            disabled={!content.trim()}
            className="flex-1 py-3 bg-blue-500 text-white text-sm font-medium rounded-lg active:bg-blue-600 disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2"
          >
            <Save size={16} />
            {isEditing ? '仅保存修改' : '仅保存'}
          </button>
        </div>
      </div>

      {/* 分类选择器 */}
      {showCategoryPicker && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCategoryPicker(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4" onClick={e => e.stopPropagation()}>
            <div className="text-center text-sm text-gray-500 mb-3">选择分类</div>
            <div className="text-xs text-gray-400 mb-3 text-center">
              新建和重新分类时使用以下 5 个新分类
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(CURRENT_CATEGORIES) as [CurrentCategory, string][]).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => { setCategory(key); setShowCategoryPicker(false); }}
                  className={`py-3 text-sm rounded-lg ${category === key ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
