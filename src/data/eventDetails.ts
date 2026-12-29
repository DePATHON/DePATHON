export interface RuleSection {
  number: string;
  title: string;
  items: readonly string[];
}

export interface EventDetailCardData {
  id: string;
  slot: string;
  title: string;
  subtitle?: string;
  description?: string;
  detailsLabel?: string;
  bullets?: readonly string[];
  detailedSections?: readonly RuleSection[];
  detailedNote?: string;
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
    detailedSections: [
      {
        number: '01',
        title: 'Eligibility & Team Formation',
        items: [
          'Open to 1st & 2nd Year Computer Engineering students.',
          'Team size: 2–4 members.',
          'One participant can register with only one team.',
          'Every team must have a unique name and one Team Leader.',
        ],
      },
      {
        number: '02',
        title: 'Registration',
        items: [
          'Register through the official registration form.',
          'Submit accurate team and participant details.',
          'Join the official WhatsApp group for updates.',
          'Changes in team details require organizer approval.',
        ],
      },
      {
        number: '03',
        title: 'Problem Statement & Project',
        items: [
          'Select a problem statement from the official list.',
          'Research and understand the problem before development.',
          'Projects must be developed during the permitted competition period.',
          'Previously completed projects cannot be submitted as new projects.',
        ],
      },
      {
        number: '04',
        title: 'Technical Guidelines',
        items: [
          'Any suitable programming language or framework is permitted.',
          'AI tools are allowed for research, coding and debugging.',
          'Participants must understand their submitted work.',
          'Plagiarism and unauthorized project copying are strictly prohibited.',
          'Acknowledge external APIs, libraries and resources.',
        ],
      },
      {
        number: '05',
        title: 'Competition Rules',
        items: [
          'Development round duration: 4 Hours.',
          'Follow all instructions from mentors and organizers.',
          'Maintain discipline and fair competition.',
          'Rule violations may result in disqualification.',
        ],
      },
      {
        number: '06',
        title: 'Presentation Guidelines',
        items: [
          'Each shortlisted team gets 10 Minutes for presentation.',
          'Explain the problem, research, solution, technologies and future scope.',
          'Demonstrate your working project.',
          'Be prepared for questions from judges.',
          'Follow the presentation time limit.',
        ],
      },
      {
        number: '07',
        title: 'Judging Criteria',
        items: [
          'Innovation & Creativity – 25%',
          'Technical Implementation – 25%',
          'Problem Understanding – 20%',
          'Practical Impact – 15%',
          'Presentation & Communication – 15%',
        ],
      },
      {
        number: '08',
        title: 'General Conduct',
        items: [
          'Respect participants, mentors, judges and organizers.',
          'Maintain professional behaviour throughout the event.',
          'Do not damage college property or equipment.',
          'Follow official instructions and announcements.',
          "Judges' decisions will be final.",
        ],
      },
    ],
    detailedNote:
      'The organizing committee reserves the right to make necessary changes to the event guidelines.',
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
