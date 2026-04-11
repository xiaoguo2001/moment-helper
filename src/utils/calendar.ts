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

function buildFilename(prefix: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');

  return `${prefix}-${year}${month}${day}-${hours}${minutes}.ics`;
}

function buildCalendarEvent(
  post: Pick<Post, 'id' | 'title' | 'content' | 'category' | 'scheduledAt' | 'notes'>
): string | null {
  if (!post.scheduledAt) return null;

  const start = new Date(post.scheduledAt);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const summary = escapeIcsText(post.title || '朋友圈提醒');
  const description = escapeIcsText([
    `分类：${CATEGORY_LABELS[post.category]}`,
    post.content ? `文案：${post.content}` : '',
    post.notes ? `备注：${post.notes}` : '',
    '提示：发完后记得回到文案库标记为已发布。',
  ].filter(Boolean).join('\n'));

  return [
    'BEGIN:VEVENT',
    `UID:${post.id}@pyqhelper.local`,
    `DTSTAMP:${formatUtcForIcs(new Date().toISOString())}`,
    `DTSTART:${formatUtcForIcs(start.toISOString())}`,
    `DTEND:${formatUtcForIcs(end.toISOString())}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:AUDIO',
    'END:VALARM',
    'END:VEVENT',
  ].join('\r\n');
}

function downloadCalendarFile(filename: string, events: string[]): boolean {
  if (events.length === 0) return false;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PyqContentDB//Calendar Reminder//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}

export function downloadPostCalendarEvent(
  post: Pick<Post, 'id' | 'title' | 'content' | 'category' | 'scheduledAt' | 'notes'>
): boolean {
  const event = buildCalendarEvent(post);
  if (!event || !post.scheduledAt) return false;

  return downloadCalendarFile('朋友圈提醒', [event]);
}

export function downloadPostsCalendarEvents(
  posts: Array<Pick<Post, 'id' | 'title' | 'content' | 'category' | 'scheduledAt' | 'notes'>>
): boolean {
  const events = posts
    .map(buildCalendarEvent)
    .filter((event): event is string => Boolean(event));

  return downloadCalendarFile(buildFilename('朋友圈批量提醒'), events);
}
