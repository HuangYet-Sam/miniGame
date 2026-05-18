import { DropResult } from 'react-beautiful-dnd';

export type Locale = 'zh' | 'en'

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  completed: boolean;
}

export interface TimelineDndProps {
  events: TimelineEvent[];
  onDragEnd: (result: DropResult) => void;
  onDelete: (id: string) => void;
}