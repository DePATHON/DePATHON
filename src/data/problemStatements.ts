export type ProblemCategory = 'software' | 'hardware';

export interface SoftwareDomain {
  id: string;
  code: string;
  name: string;
  shortName: string;
  problems: SoftwareProblemStatement[];
}

export interface SoftwareProblemStatement {
  id: string;
  number: string;
  title: string;
  description: string;
  domainId: string;
  domainName: string;
  category: 'software';
}

export interface HardwareDomain {
  id: string;
  code: string;
  name: string;
  shortName: string;
  problems: HardwareProblemStatement[];
}

export interface HardwareProblemStatement {
  id: string;
  number: string;
  title: string;
  problem: string;
  expectedSolution: string;
  domainId: string;
  domainName: string;
  category: 'hardware';
}

export type ProblemStatement = SoftwareProblemStatement | HardwareProblemStatement;

export const SOFTWARE_DOMAINS: SoftwareDomain[] = [
  {
    id: 'agriculture-rural-development',
    code: '01',
    name: 'Agriculture & Rural Development',
    shortName: 'Agriculture',
    problems: [
      {
        id: 'SW-AG-01',
        number: 'PS 1',
        title: 'Agricultural Equipment Rental Platform',
        description:
          'Develop a platform that connects farmers who need agricultural machines with nearby farmers who own unused tractors, harvesters and other equipment for temporary rental.',
        domainId: 'agriculture-rural-development',
        domainName: 'Agriculture & Rural Development',
        category: 'software',
      },
      {
        id: 'SW-AG-02',
        number: 'PS 2',
        title: 'Agricultural Waste Buyer Discovery',
        description:
          'Develop a system that helps farmers identify nearby buyers, shops or industries interested in purchasing agricultural waste instead of burning or dumping it.',
        domainId: 'agriculture-rural-development',
        domainName: 'Agriculture & Rural Development',
        category: 'software',
      },
      {
        id: 'SW-AG-03',
        number: 'PS 3',
        title: 'Smart Irrigation Scheduling Platform',
        description:
          'Create a smart irrigation scheduling platform that distributes shared water resources among farmers based on crop requirements, available water and individual turns.',
        domainId: 'agriculture-rural-development',
        domainName: 'Agriculture & Rural Development',
        category: 'software',
      },
      {
        id: 'SW-AG-04',
        number: 'PS 4',
        title: 'Cold Storage Discovery & Booking',
        description:
          'Develop a cold storage discovery and booking platform that helps farmers find available storage space before their harvested fruits and vegetables get spoiled.',
        domainId: 'agriculture-rural-development',
        domainName: 'Agriculture & Rural Development',
        category: 'software',
      },
      {
        id: 'SW-AG-05',
        number: 'PS 5',
        title: 'AI-Based Crop Spoilage Risk Prediction',
        description:
          'Develop an AI-based system that predicts the risk of crop spoilage during transportation using crop type, storage conditions, temperature and travel delays.',
        domainId: 'agriculture-rural-development',
        domainName: 'Agriculture & Rural Development',
        category: 'software',
      },
    ],
  },
  {
    id: 'healthcare-medical-technology',
    code: '02',
    name: 'Healthcare & Medical Technology',
    shortName: 'Healthcare',
    problems: [
      {
        id: 'SW-HC-01',
        number: 'PS 1',
        title: 'Medicine Expiry Tracking System',
        description:
          'Develop a medicine expiry tracking system that alerts small clinics and medical stores about medicines approaching expiry so they can prevent unnecessary wastage.',
        domainId: 'healthcare-medical-technology',
        domainName: 'Healthcare & Medical Technology',
        category: 'software',
      },
      {
        id: 'SW-HC-02',
        number: 'PS 2',
        title: 'Emergency Blood Donor & Bank Locator',
        description:
          'Create a platform that connects emergency blood seekers with nearby verified blood banks and available blood donors based on blood group and location.',
        domainId: 'healthcare-medical-technology',
        domainName: 'Healthcare & Medical Technology',
        category: 'software',
      },
      {
        id: 'SW-HC-03',
        number: 'PS 3',
        title: 'Post-Discharge Patient Follow-Up System',
        description:
          'Develop a patient follow-up system that reminds patients about post-discharge checkups, prescribed medicines and follow-up appointments.',
        domainId: 'healthcare-medical-technology',
        domainName: 'Healthcare & Medical Technology',
        category: 'software',
      },
      {
        id: 'SW-HC-04',
        number: 'PS 4',
        title: 'Consent-Based Medical Report Repository',
        description:
          'Develop a system that helps patients store and access their medical reports from different hospitals in one organized digital location with proper consent.',
        domainId: 'healthcare-medical-technology',
        domainName: 'Healthcare & Medical Technology',
        category: 'software',
      },
      {
        id: 'SW-HC-05',
        number: 'PS 5',
        title: 'AI-Based Medicine Shortage Prediction',
        description:
          'Build an AI-based system that predicts medicine stock shortages in hospitals by analysing historical consumption, current inventory and patient demand.',
        domainId: 'healthcare-medical-technology',
        domainName: 'Healthcare & Medical Technology',
        category: 'software',
      },
    ],
  },
  {
    id: 'education-student-development',
    code: '03',
    name: 'Education & Student Development',
    shortName: 'Education',
    problems: [
      {
        id: 'SW-ED-01',
        number: 'PS 1',
        title: 'Textbook & Study Material Exchange',
        description:
          'Develop a platform where students can exchange or donate unused textbooks, practical journals and study materials to students who cannot afford new ones.',
        domainId: 'education-student-development',
        domainName: 'Education & Student Development',
        category: 'software',
      },
      {
        id: 'SW-ED-02',
        number: 'PS 2',
        title: 'Scholarship Discovery & Deadline Tracker',
        description:
          'Create a scholarship tracking system that helps students discover scholarships for which they are eligible and alerts them before application deadlines.',
        domainId: 'education-student-development',
        domainName: 'Education & Student Development',
        category: 'software',
      },
      {
        id: 'SW-ED-03',
        number: 'PS 3',
        title: 'Skill Gap Analysis Platform',
        description:
          "Develop a skill gap analysis platform that compares students' existing skills with the skills required in selected job roles and recommends what they need to learn.",
        domainId: 'education-student-development',
        domainName: 'Education & Student Development',
        category: 'software',
      },
      {
        id: 'SW-ED-04',
        number: 'PS 4',
        title: 'Offline-First Learning Platform',
        description:
          'Develop an offline-first learning platform that allows students in low-network areas to access downloaded study materials and synchronize their progress when internet becomes available.',
        domainId: 'education-student-development',
        domainName: 'Education & Student Development',
        category: 'software',
      },
      {
        id: 'SW-ED-05',
        number: 'PS 5',
        title: 'AI-Based Academic Risk Prediction',
        description:
          'Build an AI-based academic risk prediction system that identifies students who may need academic support by analysing attendance, assessment performance and learning progress.',
        domainId: 'education-student-development',
        domainName: 'Education & Student Development',
        category: 'software',
      },
    ],
  },
  {
    id: 'environment-sustainability',
    code: '04',
    name: 'Environment & Sustainability',
    shortName: 'Environment',
    problems: [
      {
        id: 'SW-EN-01',
        number: 'PS 1',
        title: 'Public Water Leak Reporting Platform',
        description:
          'Develop a public reporting platform where citizens can report leaking public water taps, damaged pipelines and overflowing water tanks with photos and location details.',
        domainId: 'environment-sustainability',
        domainName: 'Environment & Sustainability',
        category: 'software',
      },
      {
        id: 'SW-EN-02',
        number: 'PS 2',
        title: 'Reusable Goods Exchange Platform',
        description:
          'Create a reusable goods exchange platform that connects households and businesses having unused furniture, electronics and materials with people who need them.',
        domainId: 'environment-sustainability',
        domainName: 'Environment & Sustainability',
        category: 'software',
      },
      {
        id: 'SW-EN-03',
        number: 'PS 3',
        title: 'Surplus Food Redistribution Platform',
        description:
          'Develop a food redistribution platform that connects restaurants, hotels and event organizers with nearby NGOs to distribute safe surplus food before it becomes waste.',
        domainId: 'environment-sustainability',
        domainName: 'Environment & Sustainability',
        category: 'software',
      },
      {
        id: 'SW-EN-04',
        number: 'PS 4',
        title: 'Village Groundwater Monitoring Platform',
        description:
          'Develop a groundwater monitoring platform that records water levels from wells in different villages and identifies areas experiencing declining groundwater levels.',
        domainId: 'environment-sustainability',
        domainName: 'Environment & Sustainability',
        category: 'software',
      },
      {
        id: 'SW-EN-05',
        number: 'PS 5',
        title: 'AI-Based Waste Segregation System',
        description:
          'Develop an AI-based waste segregation system that identifies different waste categories from images and suggests appropriate recycling or disposal methods.',
        domainId: 'environment-sustainability',
        domainName: 'Environment & Sustainability',
        category: 'software',
      },
    ],
  },
  {
    id: 'cybersecurity-digital-safety',
    code: '05',
    name: 'Cybersecurity & Digital Safety',
    shortName: 'Cybersecurity',
    problems: [
      {
        id: 'SW-CS-01',
        number: 'PS 1',
        title: 'Suspicious Message Reporting Platform',
        description:
          'Develop a suspicious message reporting platform where users can submit SMS, email or message screenshots and receive basic warnings about common fraud indicators.',
        domainId: 'cybersecurity-digital-safety',
        domainName: 'Cybersecurity & Digital Safety',
        category: 'software',
      },
      {
        id: 'SW-CS-02',
        number: 'PS 2',
        title: 'Mobile App Privacy Permission Checker',
        description:
          'Create a privacy permission checker that explains which permissions mobile applications request and highlights permissions that may be unnecessary for their stated functionality.',
        domainId: 'cybersecurity-digital-safety',
        domainName: 'Cybersecurity & Digital Safety',
        category: 'software',
      },
      {
        id: 'SW-CS-03',
        number: 'PS 3',
        title: 'Phishing URL Detection System',
        description:
          'Develop a phishing URL detection system that analyses website addresses and identifies suspicious patterns commonly associated with fake login and payment websites.',
        domainId: 'cybersecurity-digital-safety',
        domainName: 'Cybersecurity & Digital Safety',
        category: 'software',
      },
      {
        id: 'SW-CS-04',
        number: 'PS 4',
        title: 'Cyber Fraud Security Awareness Simulator',
        description:
          'Develop a security awareness simulator that presents realistic fake online shopping, banking and social media scenarios to teach users how to recognize cyber fraud.',
        domainId: 'cybersecurity-digital-safety',
        domainName: 'Cybersecurity & Digital Safety',
        category: 'software',
      },
      {
        id: 'SW-CS-05',
        number: 'PS 5',
        title: 'AI-Based Fraud Pattern Detection System',
        description:
          'Build an AI-based fraud pattern detection system that analyses anonymized transaction patterns and identifies unusual activities for further investigation.',
        domainId: 'cybersecurity-digital-safety',
        domainName: 'Cybersecurity & Digital Safety',
        category: 'software',
      },
    ],
  },
];

export const HARDWARE_DOMAINS: HardwareDomain[] = [
  {
    id: 'agriculture-food-systems',
    code: '01',
    name: 'Agriculture & Food Systems',
    shortName: 'Agriculture & Food',
    problems: [
      {
        id: 'H01',
        number: 'H01',
        title: 'Soil Moisture and Watering Alert',
        problem:
          'People may water plants without checking whether the soil is already wet. This can waste water.',
        expectedSolution:
          'Make a low-voltage model that checks soil moisture and shows when the plant may need water. A small demo pump can be used.',
        domainId: 'agriculture-food-systems',
        domainName: 'Agriculture & Food Systems',
        category: 'hardware',
      },
      {
        id: 'H07',
        number: 'H07',
        title: 'Rainwater Storage Level Monitor',
        problem:
          'Homes and colleges may not know how much rainwater is stored in a tank or how much space is left.',
        expectedSolution:
          'Make a model that measures the water level in a storage tank and shows the approximate level.',
        domainId: 'agriculture-food-systems',
        domainName: 'Agriculture & Food Systems',
        category: 'hardware',
      },
    ],
  },
  {
    id: 'water-sanitation-environment',
    code: '02',
    name: 'Water, Sanitation & Environment',
    shortName: 'Water & Environment',
    problems: [
      {
        id: 'H02',
        number: 'H02',
        title: 'Water Tank Overflow Alert',
        problem: 'A water tank may overflow when nobody is watching the water level.',
        expectedSolution:
          'Make a low-voltage model that detects a high water level and gives an alert using an LED or buzzer.',
        domainId: 'water-sanitation-environment',
        domainName: 'Water, Sanitation & Environment',
        category: 'hardware',
      },
      {
        id: 'H03',
        number: 'H03',
        title: 'Basic Water Quality Reading Model',
        problem:
          'People may not have simple information about changes in some water-quality readings.',
        expectedSolution:
          'Make a model that shows selected readings such as water cloudiness and temperature. Clearly say that it cannot confirm whether water is safe to drink.',
        domainId: 'water-sanitation-environment',
        domainName: 'Water, Sanitation & Environment',
        category: 'hardware',
      },
      {
        id: 'H04',
        number: 'H04',
        title: 'Dustbin Fill-Level Indicator',
        problem: 'Cleaning staff may not know which public dustbins are almost full.',
        expectedSolution:
          'Make a dustbin model with a sensor that estimates how full it is and gives a light or sound alert.',
        domainId: 'water-sanitation-environment',
        domainName: 'Water, Sanitation & Environment',
        category: 'hardware',
      },
      {
        id: 'H11',
        number: 'H11',
        title: 'Indoor Air Condition Monitor',
        problem: 'People may not notice when indoor air becomes dusty or poorly ventilated.',
        expectedSolution:
          'Make a device that shows readings from an air-quality sensor and gives a reminder to improve ventilation. Explain that sensor readings have limits.',
        domainId: 'water-sanitation-environment',
        domainName: 'Water, Sanitation & Environment',
        category: 'hardware',
      },
    ],
  },
  {
    id: 'healthcare-well-being',
    code: '03',
    name: 'Healthcare & Well-being',
    shortName: 'Healthcare',
    problems: [
      {
        id: 'H09',
        number: 'H09',
        title: 'Medicine Time Reminder Box',
        problem:
          'Some people may forget the time when they need to take their prescribed medicine.',
        expectedSolution:
          'Make a reminder box that uses an LED or buzzer at a set time. It should only give reminders; it must not suggest or give medicine.',
        domainId: 'healthcare-well-being',
        domainName: 'Healthcare & Well-being',
        category: 'hardware',
      },
    ],
  },
  {
    id: 'public-services-transport-infrastructure',
    code: '04',
    name: 'Public Services, Transport & Infrastructure',
    shortName: 'Transport & Infra',
    problems: [
      {
        id: 'H08',
        number: 'H08',
        title: 'Parking Space Availability Indicator',
        problem: 'Drivers may waste time looking for an empty parking space in a busy area.',
        expectedSolution:
          'Make a small parking model that detects which spaces are occupied and which are empty, then shows the available spaces.',
        domainId: 'public-services-transport-infrastructure',
        domainName: 'Public Services, Transport & Infrastructure',
        category: 'hardware',
      },
      {
        id: 'H10',
        number: 'H10',
        title: 'Bridge Vibration Demo Model',
        problem:
          'Unusual movement or vibration in a bridge model can be used to demonstrate why structures need regular checking.',
        expectedSolution:
          'Make a small bridge model with a vibration sensor that records and displays unusual movement. This is only a learning model, not a real bridge safety test.',
        domainId: 'public-services-transport-infrastructure',
        domainName: 'Public Services, Transport & Infrastructure',
        category: 'hardware',
      },
    ],
  },
  {
    id: 'disaster-preparedness-community-safety',
    code: '05',
    name: 'Disaster Preparedness & Community Safety',
    shortName: 'Disaster & Safety',
    problems: [
      {
        id: 'H05',
        number: 'H05',
        title: 'Gas Sensor Alert Demonstration',
        problem: 'A warning about a possible gas leak may not reach people quickly enough.',
        expectedSolution:
          'Make a low-voltage gas-sensor model with a light or buzzer alert. Test it only in safe, controlled conditions. It is not a certified safety device.',
        domainId: 'disaster-preparedness-community-safety',
        domainName: 'Disaster Preparedness & Community Safety',
        category: 'hardware',
      },
      {
        id: 'H06',
        number: 'H06',
        title: 'Automatic Streetlight Model',
        problem:
          'Streetlights may stay on during the day or may not turn on when it gets dark.',
        expectedSolution:
          'Make a small streetlight model using an LDR sensor. It should switch low-voltage LEDs on or off depending on the light around it.',
        domainId: 'disaster-preparedness-community-safety',
        domainName: 'Disaster Preparedness & Community Safety',
        category: 'hardware',
      },
      {
        id: 'H12',
        number: 'H12',
        title: 'Local Flood-Level Alert Model',
        problem:
          'Heavy rain can cause water to collect in low areas. People may need a simple warning when water rises.',
        expectedSolution:
          'Make a water-level model with different alert levels using LEDs or a buzzer. It is only a prototype, not an official flood-warning system.',
        domainId: 'disaster-preparedness-community-safety',
        domainName: 'Disaster Preparedness & Community Safety',
        category: 'hardware',
      },
    ],
  },
];

export const TOTAL_SOFTWARE_PROBLEMS = SOFTWARE_DOMAINS.reduce(
  (acc, domain) => acc + domain.problems.length,
  0,
);

export const TOTAL_HARDWARE_PROBLEMS = HARDWARE_DOMAINS.reduce(
  (acc, domain) => acc + domain.problems.length,
  0,
);

export const TOTAL_PROBLEMS = TOTAL_SOFTWARE_PROBLEMS + TOTAL_HARDWARE_PROBLEMS;
