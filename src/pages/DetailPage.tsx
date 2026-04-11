import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Copy,
  Edit,
  Trash2,
  CheckCircle,
  Circle,
  Star,
  Image as ImageIcon,
  FileText,
  Calendar,
  Download,
  Share2,
} from 'lucide-react';
import Layout from '../components/Layout';
import Toast from '../components/Toast';
import ImagePreview from '../components/ImagePreview';
import { useToast } from '../hooks/useToast';
import { getPostById, deletePost, updatePost, markAsPublished, markAsDraft } from '../db/database';
import { copyToClipboard } from '../utils/clipboard';
import { downloadImagesToAlbum, shareImage } from '../utils/imageUtils';
import { formatDateTime, formatScheduleDateTime } from '../utils/date';
import type { Post } from '../types';
import { CATEGORY_LABELS, STATUS } from '../types';

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast, showSuccess, showError } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [previewImages, setPreviewImages] = useState<Post['images'] | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    if (!id) return;
    setLoading(true);
    const data = await getPostById(id);
    setPost(data || null);
    setLoading(false);
  };

  const handleCopy = async () => {
    if (!post) return;
    const result = await copyToClipboard(post.content);
    if (result.success) {
      showSuccess('复制成功');
    } else {
      showError(result.message);
    }
  };

  // 复制文案 + 直接保存图片到相册（不弹分享菜单）
  const handleCopyAndSave = async () => {
    if (!post) return;

    let copySuccess = false;

    // 复制文案
    const result = await copyToClipboard(post.content);
    copySuccess = result.success;

    // 保存图片
    if (post.images.length > 0) {
      const saveResult = await downloadImagesToAlbum(post.images);

      // 显示结果
      if (copySuccess) {
        if (saveResult.success > 0) {
          showSuccess(`文案已复制，${saveResult.success}张图片已保存到相册`);
        } else {
          showSuccess('文案已复制，图片保存失败');
        }
      } else {
        showError('复制失败');
      }
    } else {
      // 没有图片
      if (copySuccess) {
        showSuccess('文案已复制');
      } else {
        showError('复制失败');
      }
    }
  };

  // 分享到朋友圈：复制文案 + 分享第一张图片
  const handleShareToMoments = async () => {
    if (!post) return;

    // 先复制文案
    const result = await copyToClipboard(post.content);

    // 如果有图片，分享第一张
    if (post.images.length > 0) {
      const firstImage = post.images[0];
      const shareResult = await shareImage(firstImage.blob, firstImage.name);

      if (result.success) {
        if (shareResult === 'success') {
          showSuccess('文案已复制，请在朋友圈中粘贴并发送');
        } else if (shareResult === 'cancelled') {
          showSuccess('文案已复制，分享已取消');
        } else {
          showSuccess('文案已复制，图片分享失败');
        }
      } else {
        showError('复制失败');
      }
    } else {
      // 没有图片
      if (result.success) {
        showSuccess('文案已复制，请在朋友圈中粘贴并发送');
      } else {
        showError('复制失败');
      }
    }
  };

  const handleEdit = () => {
    navigate(`/edit/${id}`);
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deletePost(id);
      showSuccess('删除成功');
      setTimeout(() => navigate('/'), 500);
    } catch {
      showError('删除失败');
    }
  };

  const handleTogglePublished = async () => {
    if (!post || !id) return;
    try {
      if (post.status === 'published') {
        await markAsDraft(id);
        showSuccess('已标记为待发布');
      } else {
        await markAsPublished(id);
        showSuccess('已标记为已发布');
      }
      loadPost();
    } catch {
      showError('操作失败');
    }
  };

  const handleToggleFavorite = async () => {
    if (!post || !id) return;
    try {
      const newStatus = post.status === 'favorite' ? 'draft' : 'favorite';
      await updatePost(id, { status: newStatus });
      showSuccess(newStatus === 'favorite' ? '已收藏' : '已取消收藏');
      loadPost();
    } catch {
      showError('操作失败');
    }
  };

  const handleImageClick = (index: number) => {
    if (post) {
      setPreviewImages(post.images);
      setPreviewIndex(index);
    }
  };

  const getImageUrl = (blob: Blob): string => {
    return URL.createObjectURL(blob);
  };

  if (loading) {
    return (
      <Layout title="详情" showBack>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">加载中...</div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout title="详情" showBack>
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <FileText size={48} className="mb-4 text-gray-300" />
          <p>内容不存在或已删除</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-blue-500 text-sm"
          >
            返回首页
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="详情"
      showBack
      rightAction={
        <button
          onClick={handleEdit}
          className="p-2 text-blue-500"
        >
          <Edit size={20} />
        </button>
      }
    >
      <div className="p-4 space-y-4">
        {/* 状态和分类 */}
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded ${
            post.status === 'published' ? 'bg-green-100 text-green-700' :
            post.status === 'favorite' ? 'bg-yellow-100 text-yellow-700' :
            post.status === 'archived' ? 'bg-gray-100 text-gray-500' :
            'bg-blue-100 text-blue-700'
          }`}>
            {STATUS[post.status]}
          </span>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
            {CATEGORY_LABELS[post.category]}
          </span>
        </div>

        {/* 标题 */}
        {post.title && (
          <h1 className="text-lg font-medium text-gray-900">
            {post.title}
          </h1>
        )}

        {/* 正文 - 18字自动换行 */}
        <div className="bg-white rounded-lg p-4 border border-gray-100">
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed content-18chars">
            {post.content}
          </p>
        </div>

        {/* 标签 */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map(tag => (
              <span
                key={tag}
                className="text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 图片 */}
        {post.images.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <ImageIcon size={16} />
              图片（{post.images.length}张）
            </div>
            <div className="grid grid-cols-3 gap-2">
              {post.images.map((img, index) => (
                <button
                  key={img.id}
                  onClick={() => handleImageClick(index)}
                  className="aspect-square rounded overflow-hidden"
                >
                  <img
                    src={getImageUrl(img.blob)}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 备注 */}
        {post.notes && (
          <div className="space-y-1">
            <div className="text-sm text-gray-500">备注</div>
            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              {post.notes}
            </p>
          </div>
        )}

        {/* 时间信息 */}
        <div className="space-y-2 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            计划发布时间：{post.scheduledAt ? formatScheduleDateTime(post.scheduledAt) : '未设置'}
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            创建时间：{formatDateTime(post.createdAt)}
          </div>
          {post.publishedAt && (
            <div className="flex items-center gap-2">
              <CheckCircle size={14} />
              发布时间：{formatDateTime(post.publishedAt)}
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="space-y-3 pt-4">
          {/* 复制保存按钮 - 主要操作 */}
          <button
            onClick={handleCopyAndSave}
            className="w-full py-3 bg-blue-500 text-white text-sm font-medium rounded-lg active:bg-blue-600 flex items-center justify-center gap-2"
          >
            <Download size={16} />
            复制保存
          </button>

          {/* 分享朋友圈按钮 */}
          {post.images.length > 0 && (
            <button
              onClick={handleShareToMoments}
              className="w-full py-3 bg-green-500 text-white text-sm font-medium rounded-lg active:bg-green-600 flex items-center justify-center gap-2"
            >
              <Share2 size={16} />
              分享朋友圈
            </button>
          )}

          {/* 仅复制正文按钮 */}
          <button
            onClick={handleCopy}
            className="w-full py-3 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg active:bg-gray-200 flex items-center justify-center gap-2"
          >
            <Copy size={16} />
            仅复制正文
          </button>

          {/* 状态操作 */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleTogglePublished}
              className={`py-3 text-sm font-medium rounded-lg flex items-center justify-center gap-2 ${
                post.status === 'published'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {post.status === 'published' ? (
                <>
                  <CheckCircle size={16} />
                  已发布
                </>
              ) : (
                <>
                  <Circle size={16} />
                  标记已发布
                </>
              )}
            </button>
            <button
              onClick={handleToggleFavorite}
              className={`py-3 text-sm font-medium rounded-lg flex items-center justify-center gap-2 ${
                post.status === 'favorite'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Star size={16} />
              {post.status === 'favorite' ? '已收藏' : '收藏'}
            </button>
          </div>

          {/* 删除按钮 */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full py-3 bg-red-50 text-red-500 text-sm font-medium rounded-lg flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            删除
          </button>
        </div>
      </div>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-4">删除后无法恢复，确定要删除这条内容吗？</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-500 text-white text-sm font-medium rounded-lg"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 图片预览 */}
      {previewImages && (
        <ImagePreview
          images={previewImages}
          initialIndex={previewIndex}
          onClose={() => setPreviewImages(null)}
        />
      )}

      <Toast {...toast} />
    </Layout>
  );
}
