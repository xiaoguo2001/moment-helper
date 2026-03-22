import { useState, useEffect } from 'react';
import { HardDrive, Package, RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { getStorageUsage, compressAllPublishedImages } from '../db/database';

export default function SettingsPage() {
  const { toast, showSuccess, showError } = useToast();
  const [storageUsed, setStorageUsed] = useState('计算中...');
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState('');

  useEffect(() => {
    loadStorageUsage();
  }, []);

  const loadStorageUsage = async () => {
    const { used } = await getStorageUsage();
    setStorageUsed(formatStorageUsed(used));
  };

  // 格式化存储大小显示
  const formatStorageUsed = (bytes: number): string => {
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) {
      const kb = bytes / 1024;
      return `${kb.toFixed(1)} KB`;
    }
    return `${mb.toFixed(1)} MB`;
  };

  // 一键压缩已发布图片
  const handleCompressAll = async () => {
    if (isCompressing) return;

    setIsCompressing(true);
    setCompressProgress('正在扫描...');

    try {
      const result = await compressAllPublishedImages((current, total) => {
        setCompressProgress(`压缩中 ${current}/${total}`);
      });

      if (result.total === 0) {
        showSuccess('没有需要压缩的图片');
      } else {
        showSuccess(`已压缩 ${result.compressed} 条内容的图片`);
        // 重新计算存储
        await loadStorageUsage();
      }
    } catch (error) {
      showError('压缩失败');
    } finally {
      setIsCompressing(false);
      setCompressProgress('');
    }
  };

  return (
    <Layout title="设置">
      <div className="p-4 space-y-6">
        {/* 存储信息 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <HardDrive size={20} className="text-blue-500" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">存储空间</h3>
              <p className="text-sm text-gray-500">查看和管理应用存储</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">已用空间</span>
              <span className="text-sm font-medium text-gray-900">{storageUsed}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: '30%' }}></div>
            </div>
          </div>
        </div>

        {/* 图片压缩 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <RefreshCw size={20} className="text-green-500" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">图片压缩</h3>
              <p className="text-sm text-gray-500">压缩已发布内容的图片以节省空间</p>
            </div>
          </div>

          <button
            onClick={handleCompressAll}
            disabled={isCompressing}
            className={`w-full py-3 text-sm font-medium rounded-lg flex items-center justify-center gap-2 ${
              isCompressing
                ? 'bg-gray-100 text-gray-400'
                : 'bg-green-500 text-white active:bg-green-600'
            }`}
          >
            {isCompressing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                {compressProgress || '压缩中...'}
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                一键压缩已发布图片
              </>
            )}
          </button>

          <p className="text-xs text-gray-400 mt-3">
            提示：已发布的图片将被压缩至约 800KB，可节省大量存储空间
          </p>
        </div>

        {/* 关于 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Package size={20} className="text-purple-500" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">朋友圈文案库</h3>
              <p className="text-sm text-gray-500">版本 v2.0</p>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
      <Toast {...toast} />
    </Layout>
  );
}