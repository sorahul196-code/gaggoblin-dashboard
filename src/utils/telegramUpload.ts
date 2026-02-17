import type { TelegramUploadResponse } from '@/types';

const BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '';
const CHAT_ID = import.meta.env.VITE_TELEGRAM_CHAT_ID || '';

/**
 * Upload an image to Telegram and get the file_id
 * This uses the Telegram Bot API to send a photo to a designated chat/channel
 * and extracts the file_id from the response.
 */
export async function uploadImageToTelegram(
  file: File,
  caption: string = ''
): Promise<{ success: boolean; fileId?: string; error?: string }> {
  try {
    if (!BOT_TOKEN || !CHAT_ID) {
      return {
        success: false,
        error: 'Telegram bot token or chat ID not configured'
      };
    }

    const formData = new FormData();
    formData.append('chat_id', CHAT_ID);
    formData.append('photo', file);
    if (caption) {
      formData.append('caption', caption);
    }

    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`,
      {
        method: 'POST',
        body: formData
      }
    );

    const data: TelegramUploadResponse = await response.json();

    if (!data.ok) {
      return {
        success: false,
        error: data.error || 'Failed to upload image to Telegram'
      };
    }

    // Get the largest photo size (best quality)
    const photos = data.result?.photo;
    if (!photos || photos.length === 0) {
      return {
        success: false,
        error: 'No photo data received from Telegram'
      };
    }

    // The last element is the largest size
    const largestPhoto = photos[photos.length - 1];
    const fileId = largestPhoto.file_id;

    return {
      success: true,
      fileId
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Format question text with image file_id
 * Returns format: [IMG:file_id] Caption
 */
export function formatImageQuestion(fileId: string, caption: string): string {
  if (!caption.trim()) {
    return `[IMG:${fileId} _]`;
  }
  return `[IMG:${fileId}] ${caption}`;
}

/**
 * Check if a question text contains an image
 */
export function hasImageInQuestion(question: string): boolean {
  return question.startsWith('[IMG:') && question.includes(']');
}

/**
 * Extract file_id from image question format
 */
export function extractFileIdFromQuestion(question: string): string | null {
  const match = question.match(/\[IMG:([^\]]+)\]/);
  return match ? match[1] : null;
}

/**
 * Extract caption from image question format
 */
export function extractCaptionFromQuestion(question: string): string {
  const match = question.match(/\[IMG:[^\]]+\]\s*(.*)/);
  return match ? match[1] : '';
}
