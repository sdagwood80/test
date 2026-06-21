import { QuadrantConfig, Quadrant } from '../types';

export const QUADRANTS: QuadrantConfig[] = [
  {
    key: 'urgent-important',
    label: 'Do First',
    subtitle: 'Urgent & Important',
    color: '#E53935',
    icon: 'alert-circle',
  },
  {
    key: 'not-urgent-important',
    label: 'Schedule',
    subtitle: 'Not Urgent & Important',
    color: '#1E88E5',
    icon: 'calendar',
  },
  {
    key: 'urgent-not-important',
    label: 'Delegate',
    subtitle: 'Urgent & Not Important',
    color: '#FB8C00',
    icon: 'users',
  },
  {
    key: 'not-urgent-not-important',
    label: 'Eliminate',
    subtitle: 'Not Urgent & Not Important',
    color: '#43A047',
    icon: 'trash-2',
  },
];

export function getQuadrantByKey(key: Quadrant): QuadrantConfig | undefined {
  return QUADRANTS.find((q) => q.key === key);
}

export function getAllQuadrants(): QuadrantConfig[] {
  return QUADRANTS;
}
