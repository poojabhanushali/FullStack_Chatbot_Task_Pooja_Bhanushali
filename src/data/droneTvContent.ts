export interface ServiceItem {
  id: string;
  number: string;
  category: 'Marketplace' | 'Geospatial' | 'Agriculture' | 'Media';
  title: string;
  summary: string;
  description: string;
  highlights: string[];
  image?: string;
  imageAlt?: string;
}

export interface TrainingProgram {
  id: string;
  category: 'Pilot Operations' | 'Mapping & GIS' | 'Agriculture' | 'Hardware';
  title: string;
  summary: string;
  focusAreas: string[];
  audience: string;
  note: string;
  image?: string;
  imageAlt?: string;
}

export const COMPANY_INFO = {
  brand: 'DroneTV',
  legalNote: 'Operated by Drone Academy Private Limited',
  tagline: 'India’s ecosystem hub for drones, GIS, AI, and robotics.',
  description:
    'DroneTV connects businesses, service providers, training institutes, and learners across India’s unmanned aerial and geospatial technology sectors through a B2B directory, digital media channel, and enquiry desk.',
  website: 'https://dronetv.in',
  email: 'bd@dronetv.in',
  phone: '+91 7520123555',
  phoneHref: 'tel:+917520123555',
  address:
    'DroneTv, 5A/6B, White Waters, Timber Lake Colony, Shaikpet, Hyderabad - 500008, India',
  city: 'Hyderabad, India',
};

export const HERO_MEDIA = {
  image: '/src/assets/images/hero_drone_survey_1798015441049.jpg',
  alt: 'Commercial multi-rotor survey drone flying over agricultural terrain and coastal highway infrastructure',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'gis-aerial-mapping',
    number: '01',
    category: 'Geospatial',
    title: 'GIS & Aerial Mapping Connections',
    summary:
      'Connect with aerial survey, photogrammetry, LiDAR, and remote sensing providers across India.',
    description:
      'Through the DroneTV directory, enterprises and project teams can discover geospatial service providers specializing in land surveying, photogrammetry workflows, LiDAR data collection, and GIS analysis.',
    highlights: [
      'Aerial surveying and land mapping specialists',
      'Photogrammetry and LiDAR service listings',
      'Remote sensing and GIS software ecosystem partners',
    ],
    image: '/src/assets/images/service_gis_mapping_1798015440971.jpg',
    imageAlt: 'High-altitude aerial photogrammetry view of terrain, solar arrays, and road infrastructure',
  },
  {
    id: 'agricultural-drones',
    number: '02',
    category: 'Agriculture',
    title: 'Agricultural Drone Solutions',
    summary:
      'Explore precision farming hardware, crop monitoring workflows, and agricultural spraying providers.',
    description:
      'DroneTV aggregates agricultural drone manufacturers, service operators, and technology partners supporting precision crop monitoring, spraying operations, and NDVI-focused field assessment.',
    highlights: [
      'Crop monitoring and field survey partners',
      'Agricultural spraying service providers',
      'Hardware and operational compliance guidance pathways',
    ],
    image: '/src/assets/images/service_agri_drone_1798015443113.jpg',
    imageAlt: 'Multi-rotor agricultural drone flying over uniform rows of green crops',
  },
  {
    id: 'b2b-marketplace',
    number: '03',
    category: 'Marketplace',
    title: 'B2B Marketplace & Directory',
    summary:
      'Centralized discovery for drone manufacturers, startups, RPTOs, and enterprise buyers.',
    description:
      'Designed as an ecosystem marketplace and directory, DroneTV bridges buyers, manufacturers, service providers, training institutes, pilots, and technology startups across Drone, GIS, AI, and Robotics.',
    highlights: [
      'Verified business and service provider listings',
      'Pilot, trainer, and institute networking pathways',
      'Dedicated enquiry routing to relevant teams',
    ],
  },
  {
    id: 'media-content-hub',
    number: '04',
    category: 'Media',
    title: 'Media Channel & Industry Insights',
    summary:
      'Interviews, industry news, event coverage, and digital publications for emerging technology leaders.',
    description:
      'DroneTV operates as a focused digital media channel covering developments across drones, geospatial systems, artificial intelligence, and robotics through interviews, features, and event reporting.',
    highlights: [
      'Industry interviews and founder conversations',
      'Digital magazines and sector insights',
      'Conference and ecosystem event coverage',
    ],
    image: '/src/assets/images/service_media_hub_1798015442214.jpg',
    imageAlt: 'Minimalist media studio desk featuring a commercial quadcopter drone and natural window light',
  },
];

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: 'dgca-rpc-workshop',
    category: 'Pilot Operations',
    title: 'DGCA Remote Pilot Certificate (RPC) Pathways',
    summary:
      'Guidance toward hands-on training programs for small and medium category drone operations.',
    focusAreas: [
      'Commercial drone operation fundamentals',
      'Safety procedures and regulatory orientation',
      'Connecting with recognized training institutes (RPTOs)',
    ],
    audience: 'Aspiring commercial pilots, students, and operations teams',
    note: 'Schedules, eligibility, fees, and certification specifics are confirmed directly with the training team or partner institute.',
    image: '/src/assets/images/training_pilot_workshop_1798015444253.jpg',
    imageAlt: 'Aviation instructor and student inspecting a commercial quadcopter on an open training field',
  },
  {
    id: 'gis-mapping-workshop',
    category: 'Mapping & GIS',
    title: 'GIS & Aerial Mapping Workshops',
    summary:
      'Practical workshops exploring photogrammetry, LiDAR concepts, Pix4D, and QGIS workflows.',
    focusAreas: [
      'Survey mission planning concepts',
      'Photogrammetry and LiDAR data overviews',
      'Desktop GIS workflows with Pix4D and QGIS',
    ],
    audience: 'Survey professionals, civil engineers, and geospatial students',
    note: 'Reach out via the enquiry form to request upcoming workshop availability and curriculum scope.',
  },
  {
    id: 'agri-drone-training',
    category: 'Agriculture',
    title: 'Agriculture Drone Operator Training',
    summary:
      'Orientation on precision crop spraying, field monitoring workflows, and NDVI mapping concepts.',
    focusAreas: [
      'Precision spraying operational basics',
      'Crop monitoring and field data capture',
      'Safety and operational compliance overview',
    ],
    audience: 'Agritech professionals, rural entrepreneurs, and students',
    note: 'Batch details and regional training locations are shared directly upon registration interest.',
  },
  {
    id: 'maintenance-fpv-workshop',
    category: 'Hardware',
    title: 'Drone Maintenance, Repair & FPV Building',
    summary:
      'Technical sessions focused on airframe assembly, soldering, tuning, and FPV system setups.',
    focusAreas: [
      'Core airframe assembly and component layout',
      'Soldering, diagnostics, and maintenance checks',
      'Flight controller tuning and custom FPV concepts',
    ],
    audience: 'Engineering students, robotics hobbyists, and maintenance technicians',
    note: 'Submit an enquiry to learn about hands-on session prerequisites and upcoming cohorts.',
  },
];

export const INTEREST_OPTIONS: string[] = [
  'GIS & Aerial Mapping Connections',
  'Agricultural Drone Solutions',
  'B2B Marketplace & Directory Listing',
  'Media Channel & Industry Coverage',
  'DGCA Remote Pilot Certificate (RPC) Pathways',
  'GIS & Aerial Mapping Workshops',
  'Agriculture Drone Operator Training',
  'Drone Maintenance, Repair & FPV Building',
  'General Partnership / Business Enquiry',
  'Other',
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Explore or ask the assistant',
    description:
      'Browse DroneTV services and training areas or use the guided support assistant to find answers quickly.',
  },
  {
    step: '02',
    title: 'Share your requirement',
    description:
      'Submit a student, customer, or business enquiry through the website form or directly inside the chat panel.',
  },
  {
    step: '03',
    title: 'Structured review & routing',
    description:
      'Every enquiry is stored in the PostgreSQL database with a unique reference code and reviewed by the team.',
  },
  {
    step: '04',
    title: 'Direct follow-up',
    description:
      'Coordinators update status from New through Contacted, In Progress, and Closed as they follow up.',
  },
];

export const WHY_DRONETV_POINTS = [
  {
    title: 'Focused ecosystem coverage',
    description:
      'Built specifically around drones, GIS, AI, and robotics in India rather than generic tech directories.',
  },
  {
    title: 'Dual pathway for learners and enterprises',
    description:
      'Serves both students exploring training workshops and businesses seeking service providers or listings.',
  },
  {
    title: 'Transparent, direct enquiries',
    description:
      'Requests are captured with clear reference tracking and routed directly without fabricated estimates.',
  },
];
