// API Configuration - dynamically uses the current hostname so it works
// both on localhost and when accessed via IP address
const API_PORT = import.meta.env.VITE_API_PORT ?? "5000";
const API_HOST = `${window.location.protocol}//${window.location.hostname}:${API_PORT}`;
export const API_URL = `${API_HOST}/api`;
export const SOCKET_URL = API_HOST;

// App Configuration
export const APP_NAME = "Researo";
export const APP_DESCRIPTION = "Connecting Research, Innovation, and Collaboration";
export const APP_VERSION = "1.0.0";

// Brand Colors (matching the current theme but with Researo branding)
export const COLORS = {
  primary: "#2563eb",      // Blue instead of orange
  secondary: "#0f172a",    // Dark slate
  accent: "#1e40af",       // Darker blue
  background: "#ffffff",
  text: "#1f2937",
} as const;

// Routes
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  ABOUT: "/about",
  PROJECTS: "/projects",
  DISCUSSIONS: "/discussions",
  WEBINARS: "/webinars",
  BLOGS: "/blogs",
  PROFESSORS: "/professors",
  STUDENTS: "/students", 
  BUSINESSES: "/businesses",
  CONTACT: "/contact",
  FAQ: "/faq",
  PRIVACY: "/privacy-policy",
  FORGOT_PASSWORD: "/forgot-password",
} as const;