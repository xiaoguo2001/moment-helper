// 历史分类类型（用于兼容旧数据展示）
export type LegacyCategory =
  | 'thinking'
  | 'case'
  | 'deal'
  | 'ad'
  | 'empathy'
  | 'insight'
  | 'other';

// 当前分类类型（用于新建、编辑、筛选）
export type CurrentCategory =
  | 'value'
  | 'trust'
  | 'persona'
  | 'conversion'
  | 'other';

// 兼容新旧分类的总类型
export type Category = LegacyCategory | CurrentCategory;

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
  scheduledAt: string | null;
  calendarAddedAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

// 历史分类配置
export const LEGACY_CATEGORIES: Record<LegacyCategory, string> = {
  thinking: '思考型',
  case: '案例型',
  deal: '成交晒单型',
  ad: '广告型',
  empathy: '共情型',
  insight: '行业洞察型',
  other: '其他',
};

// 当前分类配置
export const CURRENT_CATEGORIES: Record<CurrentCategory, string> = {
  value: '价值输出型',
  trust: '信任证据型',
  persona: '生活人格型',
  conversion: '直接转化型',
  other: '其他',
};

// 统一分类配置（用于展示旧数据）
export const CATEGORY_LABELS: Record<Category, string> = {
  ...LEGACY_CATEGORIES,
  ...CURRENT_CATEGORIES,
};

export const CURRENT_CATEGORY_DESCRIPTIONS: Record<Exclude<CurrentCategory, 'other'>, string> = {
  value: '思考、观察、行业洞察',
  trust: '成交、案例、数据、客户故事',
  persona: '真实生活、没业务痕迹',
  conversion: '广告、促销、服务介绍',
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
  category?: CurrentCategory;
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
  scheduledAt: string | null;
}

// 备忘录类型
export interface Memo {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}
