// Project Categories for filtering and organization
export const ProjectCategories = {
  "Artificial Intelligence": [
    "Machine Learning",
    "Deep Learning", 
    "Natural Language Processing",
    "Computer Vision",
    "Robotics",
    "Neural Networks"
  ],
  "Data Science": [
    "Big Data Analytics",
    "Statistical Modeling",
    "Data Visualization",
    "Predictive Analytics",
    "Business Intelligence"
  ],
  "Software Engineering": [
    "Web Development",
    "Mobile App Development",
    "Software Architecture",
    "DevOps",
    "Cloud Computing",
    "Cybersecurity"
  ],
  "Biotechnology": [
    "Bioinformatics",
    "Genetic Engineering",
    "Drug Discovery",
    "Medical Devices",
    "Synthetic Biology"
  ],
  "Environmental Science": [
    "Climate Change",
    "Renewable Energy",
    "Sustainability",
    "Environmental Monitoring",
    "Green Technology"
  ],
  "Materials Science": [
    "Nanotechnology",
    "Advanced Materials",
    "3D Printing",
    "Composites",
    "Smart Materials"
  ],
  "Physics & Engineering": [
    "Quantum Computing",
    "Aerospace Engineering",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Optics & Photonics"
  ],
  "Chemistry": [
    "Organic Chemistry",
    "Inorganic Chemistry",
    "Physical Chemistry",
    "Analytical Chemistry",
    "Catalysis"
  ],
  "Mathematics": [
    "Applied Mathematics",
    "Statistics",
    "Computational Mathematics",
    "Operations Research",
    "Financial Mathematics"
  ]
} as const;

// User Types
export const USER_TYPES = {
  STUDENT: "student",
  PROFESSOR: "professor", 
  BUSINESS: "business",
  ADMIN: "admin"
} as const;

// Project Status
export const PROJECT_STATUS = {
  OPEN: "OPEN",
  ONGOING: "ONGOING", 
  CLOSED: "CLOSED"
} as const;

// Application Status
export const APPLICATION_STATUS = {
  PENDING: "PENDING",
  IN_REVIEW: "IN_REVIEW",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED"
} as const;

// Project Types
export const PROJECT_TYPES = {
  PROFESSOR: "professor",
  STUDENT: "student", 
  BUSINESS: "business"
} as const;