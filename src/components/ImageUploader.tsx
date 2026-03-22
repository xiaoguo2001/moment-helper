import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { PostImage } from '../types';
import { generateId } from '../db/database';

interface ImageUploaderProps {
  images: PostImage[];
  onChange: (images: PostImage[]) => void;
  maxImages?: number;
}

export default function ImageUploader({ images, onChange, maxImages = 9 }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<Map<string, string>>(new Map());

  // 处理图片选择
  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = maxImages - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    const newImages: PostImage[] = [];
    const newPreviewUrls = new Map(previewUrls);

    for (const file of filesToProcess) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) continue;

      const id = generateId();
      const blob = file;

      // 创建预览URL
      const previewUrl = URL.createObjectURL(blob);
      newPreviewUrls.set(id, previewUrl);

      newImages.push({
        id,
        name: file.name,
        type: file.type,
        blob,
      });
    }

    onChange([...images, ...newImages]);
    setPreviewUrls(newPreviewUrls);

    // 清空input以便再次选择相同文件
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  // 删除图片
  const handleRemove = (id: string) => {
    const newImages = images.filter(img => img.id !== id);
    onChange(newImages);

    // 清理预览URL
    const url = previewUrls.get(id);
    if (url) {
      URL.revokeObjectURL(url);
      const newPreviewUrls = new Map(previewUrls);
      newPreviewUrls.delete(id);
      setPreviewUrls(newPreviewUrls);
    }
  };

  // 获取预览URL
  const getPreviewUrl = (image: PostImage): string => {
    const cached = previewUrls.get(image.id);
    if (cached) return cached;

    const url = URL.createObjectURL(image.blob);
    setPreviewUrls(prev => new Map(prev).set(image.id, url));
    return url;
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        图片（可选，最多{maxImages}张）
      </label>

      <div className="grid grid-cols-3 gap-2">
        {/* 已选图片 */}
        {images.map(image => (
          <div key={image.id} className="relative aspect-square">
            <img
              src={getPreviewUrl(image)}
              alt={image.name}
              className="w-full h-full object-cover rounded-lg"
            />
            <button
              type="button"
              onClick={() => handleRemove(image.id)}
              className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {/* 添加按钮 */}
        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 transition-colors"
          >
            <ImagePlus size={24} />
            <span className="text-xs mt-1">添加</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleSelect}
        className="hidden"
      />
    </div>
  );
}