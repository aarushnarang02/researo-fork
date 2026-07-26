// User Types
export interface User {
  id: string;
  email: string;
  type: "student" | "professor" | "business" | "admin";
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  userId: string;
  user?: User;
  name: string;
  email: string;
  phone?: string;
  university?: string;
  degree?: string;
  graduationYear?: number;
  skills?: string[];
  bio?: string;
  profileImage?: string;
  resume?: string;
  linkedinProfile?: string;
  githubProfile?: string;
  interests?: string[];
  appliedProjects?: StudentApplication[];
  proposedProjects?: Project[];
  notifications?: Notification[];
  createdAt: string;
  updatedAt: string;
}

export interface Professor {
  id: string;
  userId: string;
  user?: User;
  name: string;
  email: string;
  phone?: string;
  university?: string;
  department?: string;
  designation?: string;
  specialization?: string[];
  bio?: string;
  profileImage?: string;
  researchInterests?: string[];
  linkedinProfile?: string;
  scholarProfile?: string;
  orcidId?: string;
  hIndex?: number;
  citationsCount?: number;
  projectsPosted?: Project[];
  applicationsReceived?: ProfessorApplication[];
  webinarsHosted?: Webinar[];
  blogsWritten?: Blog[];
  notifications?: Notification[];
  createdAt: string;
  updatedAt: string;
}

export interface Business {
  id: string;
  userId: string;
  user?: User;
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  companySize?: string;
  industry?: string;
  website?: string;
  description?: string;
  profileImage?: string;
  linkedinProfile?: string;
  projectsPosted?: Project[];
  applicationsReceived?: BusinessApplication[];
  notifications?: Notification[];
  createdAt: string;
  updatedAt: string;
}

// Project Types
export interface Project {
  id: string;
  title: string;
  description: string;
  type: "professor" | "student" | "business";
  category: string;
  subcategory?: string;
  status: "OPEN" | "ONGOING" | "CLOSED";
  deadline?: string;
  duration?: string;
  funding?: number;
  eligibility?: string;
  requirements?: string;
  skillsRequired?: string[];
  location?: string;
  isRemote?: boolean;
  maxApplicants?: number;
  currentApplicants?: number;
  selectedApplicationId?: string;
  professorId?: string;
  studentId?: string;
  businessId?: string;
  professor?: Professor;
  student?: Student;
  business?: Business;
  professorApplications?: ProfessorApplication[];
  studentApplications?: StudentApplication[];
  businessApplications?: BusinessApplication[];
  createdAt: string;
  updatedAt: string;
}

// Application Types
export interface StudentApplication {
  id: string;
  projectId: string;
  studentId: string;
  project?: Project;
  student?: Student;
  coverLetter?: string;
  proposedSolution?: string;
  relevantSkills?: string;
  availability?: string;
  status: "PENDING" | "IN_REVIEW" | "ACCEPTED" | "REJECTED";
  appliedAt: string;
}

export interface ProfessorApplication {
  id: string;
  projectId: string;
  professorId: string;
  project?: Project;
  professor?: Professor;
  researchProposal?: string;
  collaborationInterest?: string;
  relevantExperience?: string;
  proposedTimeline?: string;
  status: "PENDING" | "IN_REVIEW" | "ACCEPTED" | "REJECTED";
  appliedAt: string;
}

export interface BusinessApplication {
  id: string;
  projectId: string;
  businessId: string;
  project?: Project;
  business?: Business;
  proposal?: string;
  partnershipType?: string;
  investmentCapacity?: string;
  expectedOutcomes?: string;
  status: "PENDING" | "IN_REVIEW" | "ACCEPTED" | "REJECTED";
  appliedAt: string;
}

// Content Types
export interface Blog {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  tags?: string[];
  category?: string;
  isPublished: boolean;
  likesCount?: number;
  dislikesCount?: number;
  commentsCount?: number;
  viewsCount?: number;
  professorId: string;
  professor?: Professor;
  comments?: Comment[];
  likes?: Like[];
  dislikes?: Dislike[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Webinar {
  id: string;
  title: string;
  description: string;
  scheduledAt: string;
  duration?: number;
  meetingLink?: string;
  isLive?: boolean;
  maxAttendees?: number;
  currentAttendees?: number;
  featuredImage?: string;
  tags?: string[];
  category?: string;
  professorId: string;
  professor?: Professor;
  attendees?: WebinarAttendee[];
  createdAt: string;
  updatedAt: string;
}

export interface WebinarAttendee {
  id: string;
  webinarId: string;
  studentId?: string;
  professorId?: string;
  businessId?: string;
  webinar?: Webinar;
  student?: Student;
  professor?: Professor;
  business?: Business;
  registeredAt: string;
}

// Discussion Types
export interface Discussion {
  id: string;
  title: string;
  content: string;
  category?: string;
  tags?: string[];
  likesCount?: number;
  dislikesCount?: number;
  commentsCount?: number;
  viewsCount?: number;
  authorId: string;
  authorType: "student" | "professor" | "business";
  student?: Student;
  professor?: Professor;
  business?: Business;
  comments?: Comment[];
  likes?: Like[];
  dislikes?: Dislike[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorType: "student" | "professor" | "business";
  blogId?: string;
  discussionId?: string;
  webinarId?: string;
  student?: Student;
  professor?: Professor;
  business?: Business;
  blog?: Blog;
  discussion?: Discussion;
  webinar?: Webinar;
  createdAt: string;
  updatedAt: string;
}

// Engagement Types
export interface Like {
  id: string;
  userId: string;
  userType: "student" | "professor" | "business";
  blogId?: string;
  discussionId?: string;
  blog?: Blog;
  discussion?: Discussion;
  student?: Student;
  professor?: Professor;
  business?: Business;
  createdAt: string;
}

export interface Dislike {
  id: string;
  userId: string;
  userType: "student" | "professor" | "business";
  blogId?: string;
  discussionId?: string;
  blog?: Blog;
  discussion?: Discussion;
  student?: Student;
  professor?: Professor;
  business?: Business;
  createdAt: string;
}

// Notification Types
export interface Notification {
  id: string;
  type: string;
  content: string;
  isRead: boolean;
  redirectionLink?: string;
  studentId?: string;
  professorId?: string;
  businessId?: string;
  projectId?: string;
  blogId?: string;
  webinarId?: string;
  discussionId?: string;
  student?: Student;
  professor?: Professor;
  business?: Business;
  project?: Project;
  blog?: Blog;
  webinar?: Webinar;
  discussion?: Discussion;
  createdAt: string;
  updatedAt: string;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  type: "student" | "professor" | "business";
  name: string;
  university?: string;
  companyName?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Route Parameters
export interface RouteParams {
  id?: string;
  tabName?: string;
  slug?: string;
}