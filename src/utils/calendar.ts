import type { Post } from '../types';
import { CATEGORY_LABELS } from '../types';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatUtcForIcs(dateString: string): string {
  return new Date(dateString)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

function buildFilename(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `朋友圈提醒-${year}${month}${day}-${hours}${minutes}.ics`;
}

export function downloadPostCalendarEvent(
  post: Pick<Post, 'title' | 'content' | 'category' | 'scheduledAt' | 'notes'>
): boolean {
  if (!post.scheduledAt) return false;

  const start = new Date(post.scheduledAt);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const summary = escapeIcsText(post.title || '朋友圈提醒');
  const description = escapeIcsText([
    `分类：${CATEGORY_LABELS[post.category]}`,
    post.content ? `文案：${post.content}` : '',
    post.notes ? `备注：${post.notes}` : '',
    '提示：发完后记得回到文案库标记为已发布。',
  ].filter(Boolean).join('\n'));

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PyqContentDB//Calendar Reminder//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@pyqhelper.local`,
    `DTSTAMP:${formatUtcForIcs(new Date().toISOString())}`,
    `DTSTART:${formatUtcForIcs(start.toISOString())}`,
    `DTEND:${formatUtcForIcs(end.toISOString())}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:朋友圈提醒',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildFilename(post.scheduledAt);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
