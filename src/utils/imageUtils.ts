/**
 * 压缩图片
 * @param blob 原始图片 Blob
 * @param maxSizeKB 目标最大大小（KB），默认 800KB
 * @param quality 初始压缩质量，默认 0.8
 * @returns 压缩后的 Blob
 */
export async function compressImage(
  blob: Blob,
  maxSizeKB: number = 800,
  quality: number = 0.8
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = async () => {
      URL.revokeObjectURL(url);

      // 如果图片已经小于目标大小，直接返回
      if (blob.size <= maxSizeKB * 1024) {
        resolve(blob);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('无法创建 Canvas'));
        return;
      }

      // 计算压缩后的尺寸
      let width = img.width;
      let height = img.height;
      const maxDimension = 1920; // 最大边长

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // 绘制图片
      ctx.drawImage(img, 0, 0, width, height);

      // 尝试压缩
      let currentQuality = quality;
      let resultBlob: Blob | null = null;

      // 逐步降低质量直到满足大小要求
      while (currentQuality > 0.1) {
        const tempBlob = await new Promise<Blob>((res) => {
          canvas.toBlob(
            (b) => res(b!),
            'image/jpeg',
            currentQuality
          );
        });

        if (tempBlob.size <= maxSizeKB * 1024) {
          resultBlob = tempBlob;
          break;
        }

        currentQuality -= 0.1;
      }

      // 如果还是太大，最后一次使用最低质量
      if (!resultBlob) {
        resultBlob = await new Promise<Blob>((res) => {
          canvas.toBlob(
            (b) => res(b!),
            'image/jpeg',
            0.1
          );
        });
      }

      resolve(resultBlob);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败'));
    };

    img.src = url;
  });
}

/**
 * 批量压缩图片
 * @param images 图片数组
 * @param maxSizeKB 目标最大大小（KB）
 * @param onProgress 进度回调
 * @returns 压缩后的图片数组
 */
export async function compressImages(
  images: { id: string; name: string; type: string; blob: Blob }[],
  maxSizeKB: number = 800,
  onProgress?: (current: number, total: number) => void
): Promise<{ id: string; name: string; type: string; blob: Blob }[]> {
  const results = [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const compressedBlob = await compressImage(img.blob, maxSizeKB);
    results.push({
      ...img,
      blob: compressedBlob,
      type: 'image/jpeg', // 压缩后统一为 jpeg
    });

    if (onProgress) {
      onProgress(i + 1, images.length);
    }
  }

  return results;
}

/**
 * 保存图片到相册
 * @param blob 图片 Blob
 * @param filename 文件名
 * @returns 'success' | 'cancelled' | 'error'
 */
export async function saveImageToAlbum(
  blob: Blob,
  filename: string
): Promise<'success' | 'cancelled' | 'error'> {
  try {
    // 尝试使用 Web Share API（移动端支持较好）
    if (navigator.share && navigator.canShare) {
      const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });

      // 检查是否可以分享文件
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '保存图片',
          });
          return 'success';
        } catch (shareError: unknown) {
          // 检查是否是用户取消
          if (shareError instanceof Error && shareError.name === 'AbortError') {
            return 'cancelled';
          }
          // 其他错误，尝试降级方案
          console.log('分享失败，尝试降级方案');
        }
      }
    }

    // 降级方案：使用下载链接
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return 'success';
  } catch (error) {
    console.error('保存图片失败:', error);
    return 'error';
  }
}

/**
 * 批量保存图片到相册
 * @param images 图片数组
 * @param onProgress 进度回调
 */
export async function saveImagesToAlbum(
  images: { id: string; name: string; blob: Blob }[],
  onProgress?: (current: number, total: number) => void
): Promise<{ success: number; cancelled: number; failed: number }> {
  let success = 0;
  let cancelled = 0;
  let failed = 0;

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const filename = img.name || `image_${Date.now()}_${i}.jpg`;
    const result = await saveImageToAlbum(img.blob, filename);

    if (result === 'success') {
      success++;
    } else if (result === 'cancelled') {
      cancelled++;
    } else {
      failed++;
    }

    if (onProgress) {
      onProgress(i + 1, images.length);
    }
  }

  return { success, cancelled, failed };
}

/**
 * 直接下载图片到相册（不弹分享菜单）
 * @param blob 图片 Blob
 * @param filename 文件名
 * @returns 是否成功
 */
export async function downloadImageToAlbum(blob: Blob, filename: string): Promise<boolean> {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('下载图片失败:', error);
    return false;
  }
}

/**
 * 批量下载图片到相册
 * @param images 图片数组
 * @param onProgress 进度回调
 */
export async function downloadImagesToAlbum(
  images: { id: string; name: string; blob: Blob }[],
  onProgress?: (current: number, total: number) => void
): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const filename = img.name || `image_${Date.now()}_${i}.jpg`;
    const result = await downloadImageToAlbum(img.blob, filename);

    if (result) {
      success++;
    } else {
      failed++;
    }

    if (onProgress) {
      onProgress(i + 1, images.length);
    }
  }

  return { success, failed };
}

/**
 * 分享图片（用于分享到朋友圈等）
 * @param blob 图片 Blob
 * @param filename 文件名
 * @returns 'success' | 'cancelled' | 'error'
 */
export async function shareImage(
  blob: Blob,
  filename: string
): Promise<'success' | 'cancelled' | 'error'> {
  try {
    if (navigator.share && navigator.canShare) {
      const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });

      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '分享图片',
          });
          return 'success';
        } catch (shareError: unknown) {
          if (shareError instanceof Error && shareError.name === 'AbortError') {
            return 'cancelled';
          }
          console.log('分享失败');
        }
      }
    }

    // 不支持分享，尝试下载
    const downloadResult = await downloadImageToAlbum(blob, filename);
    return downloadResult ? 'success' : 'error';
  } catch (error) {
    console.error('分享图片失败:', error);
    return 'error';
  }
}