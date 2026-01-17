
export type Priority = 'low' | 'medium' | 'high';

export interface Schedule {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime?: string;
  location?: string;
  priority: Priority;
  reminder?: string;
  memo?: string;
  color: string;
}

export type CanvasItemType = 'sticker' | 'photo' | 'text';

export interface Sticker {
  id: string;
  type: CanvasItemType;
  src: string; // Image URL or Text content
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
  width?: number;
  height?: number;
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  photo?: string;
  stickers: Sticker[];
  weather?: string;
  mood?: string;
}
