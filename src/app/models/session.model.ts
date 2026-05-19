export type Framework = 'Angular' | 'React';
export type SessionLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ConferenceSession {
  id: string;
  title: string;
  speaker: string;
  framework: Framework;
  level: SessionLevel;
  duration: number;
  description: string;
  featured: boolean;
}

export type FrameworkFilter = Framework | 'All';
export type LevelFilter = SessionLevel | 'All';
export type FeaturedFilter = 'All' | 'Yes' | 'No';
