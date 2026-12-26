import type { LucideIcon } from 'lucide-react';
import { Cpu, Lock, Terminal, Trophy, UserPlus } from 'lucide-react';

export type MilestoneStatus = 'Completed' | 'Live' | 'Upcoming';

export interface DepathonMilestone {
  id: string;
  eventNumber: string;
  title: string;
  dateTime: string;
  description: string;
  status: MilestoneStatus;
  icon?: LucideIcon;
}

export interface DepathonTimelineMeta {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export const DEPATHON_TIMELINE_META: DepathonTimelineMeta = {
  eyebrow: 'DePATHON // EVENT TIMELINE',
  title: 'The Energy Conduit',
  subtitle: 'Five stages from initial registration to the final showcase. Dates and details are configurable placeholders.',
};

export const DEPATHON_MILESTONES: DepathonMilestone[] = [
  {
    id: 'registration-opens',
    eventNumber: '01',
    title: 'Registration Opens',
    dateTime: '28/12/26 • 12:00 PM',
    description: 'Registration for DePATHON officially begins.',
    status: 'Completed',
    icon: UserPlus,
  },
  {
    id: 'registration-closes',
    eventNumber: '02',
    title: 'Registration Closes',
    dateTime: '3/1/27 • 6:00 PM',
    description: 'Registration closes.',
    status: 'Live',
    icon: Lock,
  },
  {
    id: 'round-01-preliminary',
    eventNumber: '03',
    title: 'Round 01 – Preliminary Round',
    dateTime: 'Yet to be declared',
    description: 'Stay tuned for updates.',
    status: 'Upcoming',
    icon: Terminal,
  },
  {
    id: 'round-02-advanced',
    eventNumber: '04',
    title: 'Round 02 – Advanced Challenge',
    dateTime: 'Yet to be declared',
    description: 'Stay tuned for updates.',
    status: 'Upcoming',
    icon: Cpu,
  },
  {
    id: 'grand-finale',
    eventNumber: '05',
    title: 'Grand Finale',
    dateTime: 'Yet to be declared',
    description: 'Stay tuned for updates.',
    status: 'Upcoming',
    icon: Trophy,
  },
];

