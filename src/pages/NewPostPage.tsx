import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PostForm from '../components/PostForm';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { createPost } from '../db/database';
import type { Category, PostImage } from '../types';
import { downloadPostCalendarEvent } from '../utils/calendar';

export default function NewPostPage() {
  const navigate = useNavigate();
  const { toast, showSuccess, showError } = useToast();

  const handleSubmit = async (data: {
    title: string;
    content: string;
    category: Category;
    tags: string[];
    images: PostImage[];
    notes: string;
    scheduledAt: string | null;
  }, options?: { addToCalendar?: boolean }) => {
    try {
      await createPost(data);
      if (options?.addToCalendar && data.scheduledAt) {
        const added = downloadPostCalendarEvent(data);
        showSuccess(added ? '已保存，并生成日历文件' : '已保存，但生成日历失败');
      } else {
        showSuccess('保存成功');
      }
      setTimeout(() => {
        navigate('/');
      }, 500);
    } catch {
      showError('保存失败，请重试');
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <Layout title="新建朋友圈" showBack>
      <PostForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
      <Toast {...toast} />
    </Layout>
  );
}
