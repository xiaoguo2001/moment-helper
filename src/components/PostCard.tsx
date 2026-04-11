import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image, Star, CheckCircle, Calendar, BellRing } from 'lucide-react';
import type { Post } from '../types';
import { CATEGORY_LABELS, STATUS } from '../types';
import { formatDate, formatScheduleDateTime } from '../utils/date';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const prevPostIdRef = useRef<string | null>(null);

  // 只在 post.id 变化时才创建新的图片 URL
  useEffect(() => {
    // 如果是同一个 post，不做任何处理
    if (prevPostIdRef.current === post.id) {
      return;
    }

    prevPostIdRef.current = post.id;

    // 清理旧的 URL
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }

    // 创建新的 URL
    if (post.images.length > 0) {
      const newUrl = URL.createObjectURL(post.images[0].blob);
      setImageUrl(newUrl);
    } else {
      setImageUrl(null);
    }

    // 组件卸载时清理
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [post.id]); // 只依赖 post.id

  const hasMultipleImages = post.images.length > 1;

  return (
    <div
      onClick={() => navigate(`/detail/${post.id}`)}
      className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
    >
      {/* 顶部：状态和分类 */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded ${
            post.status === 'published' ? 'bg-green-100 text-green-700' :
            post.status === 'favorite' ? 'bg-yellow-100 text-yellow-700' :
            post.status === 'archived' ? 'bg-gray-100 text-gray-500' :
            'bg-blue-100 text-blue-700'
          }`}>
            {STATUS[post.status]}
          </span>
          <span className="text-xs text-gray-400">
            {CATEGORY_LABELS[post.category]}
          </span>
        </div>
        <span className={`text-xs ${post.scheduledAt ? 'text-blue-600' : 'text-gray-400'}`}>
          {post.scheduledAt ? formatScheduleDateTime(post.scheduledAt) : '未排期'}
        </span>
      </div>

      {/* 内容区域 */}
      <div className="flex gap-3">
        {/* 文字内容 */}
        <div className="flex-1 min-w-0">
          {/* 标题 */}
          {post.title && (
            <h3 className="text-sm font-medium text-gray-900 mb-1 truncate">
              {post.title}
            </h3>
          )}

          {/* 正文预览 */}
          <p className="text-sm text-gray-600 line-clamp-2">
            {post.content}
          </p>

          {/* 标签 */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {post.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">
                  #{tag}
                </span>
              ))}
              {post.tags.length > 3 && (
                <span className="text-xs text-gray-400">+{post.tags.length - 3}</span>
              )}
            </div>
          )}
        </div>

        {/* 图片预览 - 简化逻辑，不显示加载动画 */}
        {imageUrl && (
          <div className="relative w-16 h-16 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
            <img
              src={imageUrl}
              alt=""
              className="w-full h-full object-cover rounded"
              loading="lazy"
            />
            {hasMultipleImages && (
              <div className="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-1 rounded flex items-center gap-0.5">
                <Image size={10} />
                {post.images.length}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 图标指示器 */}
      <div className="flex items-center gap-2 mt-2">
        <span className="flex items-center gap-1 text-xs text-gray-400">
          <Calendar size={12} />
          {post.scheduledAt ? '计划发布' : `创建于 ${formatDate(post.createdAt)}`}
        </span>
        {post.calendarAddedAt && (
          <span className="flex items-center gap-1 text-xs text-purple-500">
            <BellRing size={12} />
            已加入日历
          </span>
        )}
        {post.status === 'published' && (
          <span className="flex items-center gap-1 text-xs text-green-500">
            <CheckCircle size={12} />
            已发
          </span>
        )}
        {post.status === 'favorite' && (
          <span className="flex items-center gap-1 text-xs text-yellow-500">
            <Star size={12} />
            收藏
          </span>
        )}
        {post.images.length > 0 && !imageUrl && (
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Image size={12} />
            {post.images.length}张图片
          </span>
        )}
      </div>
    </div>
  );
}
