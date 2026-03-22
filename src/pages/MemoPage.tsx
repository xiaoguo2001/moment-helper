import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import { getAllMemos, createMemo, updateMemo, deleteMemo } from '../db/database';
import type { Memo } from '../types';
import { StickyNote, Trash2, Edit3, Check, X } from 'lucide-react';
import { formatDate } from '../utils/date';

export default function MemoPage() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [newContent, setNewContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  // 加载备忘录
  const loadMemos = async () => {
    const data = await getAllMemos();
    setMemos(data);
  };

  useEffect(() => {
    loadMemos();
  }, []);

  // 新建备忘录
  const handleCreate = async () => {
    if (!newContent.trim()) return;
    await createMemo(newContent.trim());
    setNewContent('');
    await loadMemos();
  };

  // 开始编辑
  const startEdit = (memo: Memo) => {
    setEditingId(memo.id);
    setEditContent(memo.content);
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!editingId || !editContent.trim()) return;
    await updateMemo(editingId, editContent.trim());
    setEditingId(null);
    setEditContent('');
    await loadMemos();
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  // 删除备忘录
  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这条备忘录吗？')) {
      await deleteMemo(id);
      await loadMemos();
    }
  };

  return (
    <Layout title="备忘录">
      <div className="p-4 space-y-4">
        {/* 新建输入区 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="写点什么..."
            className="w-full resize-none border-none outline-none text-sm min-h-[80px] bg-transparent"
            rows={3}
          />
          <div className="flex justify-end pt-2">
            <button
              onClick={handleCreate}
              disabled={!newContent.trim()}
              className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              添加
            </button>
          </div>
        </div>

        {/* 备忘录列表 */}
        {memos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <StickyNote size={48} className="mb-4 text-gray-300" />
            <p className="text-sm">还没有备忘录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {memos.map(memo => (
              <div
                key={memo.id}
                className="bg-yellow-50 rounded-lg p-4 shadow-sm border border-yellow-200"
              >
                {editingId === memo.id ? (
                  // 编辑模式
                  <div>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full resize-none border border-yellow-300 rounded p-2 text-sm min-h-[60px] bg-white"
                      rows={2}
                    />
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={cancelEdit}
                        className="p-2 text-gray-500"
                      >
                        <X size={18} />
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        className="p-2 text-green-500"
                      >
                        <Check size={18} />
                      </button>
                    </div>
                  </div>
                ) : (
                  // 显示模式
                  <div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{memo.content}</p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-yellow-200">
                      <span className="text-xs text-gray-400">
                        {formatDate(memo.createdAt)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(memo)}
                          className="p-1 text-gray-400 hover:text-blue-500"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(memo.id)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </Layout>
  );
}