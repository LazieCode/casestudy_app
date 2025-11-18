import { User, Space, CaseStudy } from './types';

// --- Keys for localStorage ---
const USERS_KEY = 'casequill_users';
const SPACES_KEY = 'casequill_spaces';
const SESSION_KEY = 'casequill_user_session';

// --- Helper Functions ---
const getUsers = (): User[] => {
  const usersJson = localStorage.getItem(USERS_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getSpaces = (): Space[] => {
  const spacesJson = localStorage.getItem(SPACES_KEY);
  return spacesJson ? JSON.parse(spacesJson) : [];
};

const saveSpaces = (spaces: Space[]) => {
  localStorage.setItem(SPACES_KEY, JSON.stringify(spaces));
};

// --- User Management ---
export const signUpUser = (email: string, password: string): User | { error: string } => {
  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: 'A user with this email already exists.' };
  }
  const newUser: User = {
    id: `user_${Date.now()}`,
    email,
    password, // In a real app, hash this!
  };
  users.push(newUser);
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
  return newUser;
};

export const signInUser = (email: string, password: string): User | { error: string } => {
  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return { error: 'No user found with this email.' };
  }
  if (user.password !== password) {
    return { error: 'Incorrect password.' };
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
};

export const getActiveUserSession = (): User | null => {
  const sessionJson = localStorage.getItem(SESSION_KEY);
  return sessionJson ? JSON.parse(sessionJson) : null;
};

export const logout = () => {
  localStorage.removeItem(SESSION_KEY);
};

// --- Space Management ---
export const createSpace = (spaceName: string, owner: User): Space => {
  const spaces = getSpaces();
  const newSpace: Space = {
    id: `space_${Date.now()}`,
    name: spaceName,
    spaceCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    ownerId: owner.id,
    memberIds: [owner.id], // Owner is automatically a member
  };
  spaces.push(newSpace);
  saveSpaces(spaces);
  return newSpace;
};

export const getSpacesForUser = (userId: string): { owned: Space[], shared: Space[] } => {
  const allSpaces = getSpaces();
  const owned = allSpaces.filter(s => s.ownerId === userId);
  const shared = allSpaces.filter(s => s.memberIds.includes(userId) && s.ownerId !== userId);
  return { owned, shared };
};

export const joinSpaceWithCode = (spaceCode: string, userId: string): Space | { error: string } => {
  const spaces = getSpaces();
  const spaceIndex = spaces.findIndex(s => s.spaceCode.toUpperCase() === spaceCode.toUpperCase().trim());

  if (spaceIndex === -1) {
    return { error: 'Invalid space code. Please check the code and try again.' };
  }
  
  const space = spaces[spaceIndex];

  if (space.memberIds.includes(userId)) {
    return { error: 'You are already a member of this space.' };
  }

  space.memberIds.push(userId);
  spaces[spaceIndex] = space;
  saveSpaces(spaces);
  
  return space;
};


// --- Case Study Management ---
export const getCaseStudiesForSpace = (spaceId: string): CaseStudy[] => {
  const studiesJson = localStorage.getItem(`casequill_studies_${spaceId}`);
  return studiesJson ? JSON.parse(studiesJson) : [];
};

export const saveCaseStudiesForSpace = (spaceId: string, caseStudies: CaseStudy[]) => {
  localStorage.setItem(`casequill_studies_${spaceId}`, JSON.stringify(caseStudies));
};
