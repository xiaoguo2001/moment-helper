import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PostImage } from '../types';

interface ImagePreviewProps {
  images: PostImage[];
  initialIndex?: number;
  onClose: () => void;
}

export default function ImagePreview({ images, initialIndex = 0, onClose }: ImagePreviewProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const getImageUrl = (image: PostImage): string => {
    return URL.createObjectURL(image.blob);
  };

  const handlePrev = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0));
  };

  if (images.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="text-sm">
          {currentIndex + 1} / {images.length}
        </span>
        <button
          onClick={onClose}
          className="p-2 text-white active:bg-white/20 rounded-full"
        >
          <X size={24} />
        </button>
      </div>

      {/* 图片区域 */}
      <div className="flex-1 flex items-center justify-center relative">
        <img
          src={getImageUrl(images[currentIndex])}
          alt={images[currentIndex].name}
          className="max-w-full max-h-full object-contain"
        />

        {/* 左右切换 */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-3 bg-black/30 text-white rounded-full active:bg-black/50"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black/30 text-white rounded-full active:bg-black/50"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>

      {/* 点击空白区域关闭 */}
      <div
        className="absolute inset-0 -z-10"
        onClick={onClose}
      />
    </div>
  );
}