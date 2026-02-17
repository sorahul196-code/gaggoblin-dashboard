import { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { uploadImageToTelegram } from '@/utils/telegramUpload';
import { useAppStore } from '@/store/appStore';

interface ImageUploaderProps {
  onImageUploaded: (fileId: string) => void;
  caption: string;
}

export function ImageUploader({ onImageUploaded, caption }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedFileId, setUploadedFileId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useAppStore();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  const handleFile = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file', 'error');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size should be less than 5MB', 'error');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to Telegram
    setIsUploading(true);
    const result = await uploadImageToTelegram(file, caption);
    setIsUploading(false);

    if (result.success && result.fileId) {
      setUploadedFileId(result.fileId);
      onImageUploaded(result.fileId);
      showToast('Image uploaded successfully!', 'success');
    } else {
      showToast(result.error || 'Failed to upload image', 'error');
      setPreview(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const clearImage = () => {
    setPreview(null);
    setUploadedFileId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (preview) {
    return (
      <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-900/50">
        <img
          src={preview}
          alt="Preview"
          className="w-full h-48 object-contain bg-slate-950"
        />
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        )}
        <button
          onClick={clearImage}
          className="absolute top-2 right-2 p-1 bg-slate-800/80 hover:bg-slate-700 rounded-full transition-colors"
          disabled={isUploading}
        >
          <X className="w-4 h-4 text-slate-300" />
        </button>
        {uploadedFileId && (
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded text-xs text-emerald-400">
            Uploaded
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`
        relative border-2 border-dashed rounded-lg p-6 cursor-pointer
        transition-all duration-200
        ${isDragging 
          ? 'border-emerald-500 bg-emerald-500/10' 
          : 'border-slate-700 hover:border-slate-600 bg-slate-900/30 hover:bg-slate-900/50'
        }
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-3">
        <div className={`
          p-3 rounded-full transition-colors
          ${isDragging ? 'bg-emerald-500/20' : 'bg-slate-800'}
        `}>
          {isDragging ? (
            <ImageIcon className="w-6 h-6 text-emerald-400" />
          ) : (
            <Upload className="w-6 h-6 text-slate-400" />
          )}
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-300 font-medium">
            {isDragging ? 'Drop image here' : 'Click or drag image here'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            PNG, JPG, GIF up to 5MB
          </p>
        </div>
      </div>
    </div>
  );
}
