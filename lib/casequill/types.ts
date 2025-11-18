export interface CaseStudyImage {
  id: string;
  src: string; // base64 data URL
  caption: string;
  section: 'challenge' | 'solution' | 'results';
}

export interface CaseStudy {
  id: string;
  spaceId: string; // Link to the parent space
  companyName: string;
  client: string;
  dateCompleted: string;
  industry: string;
  customIndustry: string;
  challenge: string;
  solution:string;
  results: string;
  takeaways: string;
  images: CaseStudyImage[];
  generatedTitle: string;
  generatedChallenge: string;
  generatedSolution: string;
  generatedResults: string;
}

export interface Space {
  id: string;
  name: string;
  spaceCode: string;
  ownerId: string; // The ID of the user who created it
  memberIds: string[]; // IDs of users who have access
  role?: 'ADMIN' | 'USER'; // Role of the current user in this space
}

export interface SpaceMember {
  id: string;
  userId: string;
  email: string;
  name: string | null;
  role: 'ADMIN' | 'USER';
  isOwner: boolean;
}

export interface User {
  id: string;
  email: string;
  password: string; // In a real app, this would be a hash
}


export type AuthView = 'signIn' | 'signUp';
export type AppView =
  | 'userDashboard'
  | 'spaceDashboard'
  | 'createCaseStudy'
  | 'spaceMembers';
