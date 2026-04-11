import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import PostForm from '../components/PostForm';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { getPostById, updatePost } from '../db/database';
import type { Post, Category, PostImage } from '../types';
import { downloadPostCalendarEvent } from '../utils/calendar';

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast, showSuccess, showError } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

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

  const handleSubmit = async (data: {
    title: string;
    content: string;
    category: Category;
    tags: string[];
    images: PostImage[];
    notes: string;
    scheduledAt: string | null;
  }, options?: { addToCalendar?: boolean }) => {
    if (!id) return;
    try {
      await updatePost(id, data);
      if (options?.addToCalendar && data.scheduledAt) {
        const added = downloadPostCalendarEvent(data);
        showSuccess(added ? '已保存，并生成日历文件' : '已保存，但生成日历失败');
      } else {
        showSuccess('保存成功');
      }
      setTimeout(() => {
        navigate(`/detail/${id}`);
      }, 500);
    } catch {
      showError('保存失败，请重试');
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Layout title="编辑" showBack>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">加载中...</div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout title="编辑" showBack>
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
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
    <Layout title="编辑" showBack>
      <PostForm
        initialData={post}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isEditing
      />
      <Toast {...toast} />
    </Layout>
  );
}
