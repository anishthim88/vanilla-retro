export const COLUMN_CONFIG = {
  mad: {
    label: 'Mad',
    emoji: '😤',
    colorClass: 'text-col-mad',
    gradientClass: 'gradient-col-mad',
    badgeClass: 'bg-rose-100 text-rose-600',
    dotColor: 'hsl(350, 89%, 60%)',
  },
  sad: {
    label: 'Sad',
    emoji: '😢',
    colorClass: 'text-col-sad',
    gradientClass: 'gradient-col-sad',
    badgeClass: 'bg-sky-100 text-sky-600',
    dotColor: 'hsl(199, 89%, 48%)',
  },
  glad: {
    label: 'Glad',
    emoji: '😊',
    colorClass: 'text-col-glad',
    gradientClass: 'gradient-col-glad',
    badgeClass: 'bg-emerald-100 text-emerald-600',
    dotColor: 'hsl(152, 76%, 44%)',
  },
  action: {
    label: 'Action Items',
    emoji: '✅',
    colorClass: 'text-col-action',
    gradientClass: 'gradient-col-action',
    badgeClass: 'bg-violet-100 text-violet-600',
    dotColor: 'hsl(263, 70%, 50%)',
  },
};

const PARTICIPANT_COLORS = [
  'hsl(245, 72%, 59%)',
  'hsl(152, 76%, 44%)',
  'hsl(350, 89%, 60%)',
  'hsl(199, 89%, 48%)',
  'hsl(30, 90%, 55%)',
  'hsl(263, 70%, 50%)',
];

export function getParticipantColor(index) {
  return PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length];
}
