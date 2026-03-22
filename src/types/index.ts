// 分类类型
export type Category = 'thinking' | 'case' | 'deal' | 'ad' | 'empathy' | 'insight' | 'other';

// 状态类型
export type PostStatus = 'draft' | 'published' | 'archived' | 'favorite';

// 图片类型
export interface PostImage {
  id: string;
  name: string;
  type: string;
  blob: Blob;
}

// 朋友圈内容
export interface Post {
  id: string;
  title: string;
  content: string;
  category: Category;
  tags: string[];
  status: PostStatus;
  images: PostImage[];
  notes: string;
  createdAt: string;
  publishedAt: string | null;
  updatedAt: string;
}

// 分类配置
export const CATEGORIES: Record<Category, string> = {
  thinking: '思考型',
  case: '案例型',
  deal: '成交晒单型',
  ad: '广告型',
  empathy: '共情型',
  insight: '行业洞察型',
  other: '其他',
};

// 状态配置
export const STATUS: Record<PostStatus, string> = {
  draft: '待发布',
  published: '已发布',
  archived: '废弃',
  favorite: '收藏',
};

// 筛选条件
export interface FilterOptions {
  category?: Category;
  status?: PostStatus;
  hasImages?: boolean;
  searchKeyword?: string;
}

// 新建/编辑表单数据
export interface PostFormData {
  title: string;
  content: string;
  category: Category;
  tags: string[];
  images: PostImage[];
  notes: string;
}

// 备忘录类型
export interface Memo {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}