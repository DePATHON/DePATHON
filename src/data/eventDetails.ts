export interface EventDetailCardData {
  id: string;
  slot: string;
  title: string;
  subtitle?: string;
  description?: string;
  detailsLabel?: string;
  bullets?: readonly string[];
  subNote?: string;
  footerTag?: string;
  actionLabel?: string;
  summary: string;
}

export const EVENT_DETAIL_CARDS: readonly EventDetailCardData[] = [
  {
    id: 'card-01',
    slot: '01',
    title: 'EVENT OVERVIEW',
    subtitle: 'DEPATHON – Departmental Hackathon',
    description:
      'Organized by Computer Engineering & Artificial Intelligence Department.',
    detailsLabel: 'DETAILS:',
    bullets: [
      'Registration: 27 January',
      'Eligibility: 1st & 2nd Year',
      'Team Size: 2–4 Members',
      'No Rounds: 3',
      'Project Presentation: 10 Minutes',
    ],
    footerTag: 'CODE // INNOVATE // COMPETE',
    summary:
      'DEPATHON – Departmental Hackathon organized by Computer Engineering & Artificial Intelligence Department. Registration: 27 January, 2–4 Members, 3 Rounds.',
  },
  {
    id: 'card-02',
    slot: '02',
    title: 'TRACKS & DOMAINS',
    description:
      'Explore the challenges, discover innovative ideas, and choose a problem statement to build your solution.',
    actionLabel: 'VIEW PROBLEM STATEMENTS',
    summary:
      'Explore the challenges, discover innovative ideas, and choose a problem statement to build your solution.',
  },
  {
    id: 'card-03',
    slot: '03',
    title: 'RULES & GUIDELINES',
    bullets: [
      'Maintain originality; plagiarism is strictly prohibited.',
      'AI tools are permitted for development assistance.',
      'Complete your project within the given time limit.',
      'Follow the instructions provided by mentors and organizers.',
    ],
    actionLabel: 'VIEW ALL RULES',
    summary:
      'Maintain originality; AI tools are permitted for development assistance. Complete your project within the time limit and follow mentor instructions.',
  },
  {
    id: 'card-04',
    slot: '04',
    title: 'PRIZES & RECOGNITION',
    subtitle: '🏆 1st, 2nd & 3rd Position',
    subNote: 'Trophy + Certificate of Excellence',
    bullets: [
      '🤖 Best AI Utilization',
      '💡 Most Innovative Idea',
      '🎨 Best UI/UX Design',
    ],
    footerTag: 'CELEBRATE INNOVATION. REWARD EXCELLENCE. 🏆',
    summary:
      '1st, 2nd & 3rd Position receive Trophy + Certificate of Excellence, plus Best AI Utilization, Most Innovative Idea, and Best UI/UX Design.',
  },
];
