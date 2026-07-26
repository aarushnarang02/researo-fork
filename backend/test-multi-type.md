# Multi-Type Project Feature Test Plan

## Summary
This feature allows creating a single project that accepts applications from multiple user types (Students, Professors, Businesses) with role-based field visibility.

## Database Changes
- ✅ Added `ApplicantType` enum: STUDENT, PROFESSOR, BUSINESS
- ✅ Added `allowedApplicantTypes` array field to Project model
- ✅ Added `professorCategory` and `professorSubcategory` fields
- ✅ Migration completed successfully

## Backend Changes
- ✅ Created `createMultiTypeProject` endpoint at `/project/multi-type`
- ✅ Updated `getProjectsByType` to filter by user role
- ✅ Added route mapping in projectsRoutes.ts

## Frontend Changes
- ✅ Updated Project interface with new fields
- ✅ Modified CreateProjectModal to support multi-select collaboration types
- ✅ Added role-based field visibility in ProjectDetailsModal
- ✅ Added badges showing allowed applicant types
- ✅ Updated fetch to include userRole parameter for filtering

## Test Cases

### 1. Project Creation with Multiple Types
**Test:** Professor creates project for Students + Professors
- Navigate to Projects section
- Click "Create Project"
- Select both "Students" and "Professors" checkboxes
- Fill in common fields (topic, description, tags, duration, deadline)
- Fill in student-specific fields (eligibility, desirable skills)
- Fill in professor-specific fields (category, subcategory)
- Submit form

**Expected Result:**
- Project created successfully with `allowedApplicantTypes: ['STUDENT', 'PROFESSOR']`
- All filled fields saved correctly
- Notifications sent to both students and professors

### 2. Role-Based Filtering
**Test:** Different users see appropriate projects

**As Student:**
- Browse projects
- Should only see projects with `STUDENT` in allowedApplicantTypes OR empty allowedApplicantTypes (backward compatibility)

**As Professor:**
- Browse projects
- Should only see projects with `PROFESSOR` in allowedApplicantTypes OR empty allowedApplicantTypes

**As Business:**
- Browse projects
- Should only see projects with `BUSINESS` in allowedApplicantTypes OR empty allowedApplicantTypes

### 3. Role-Based Field Visibility
**Test:** Users only see relevant fields in project details

**Student viewing multi-type project:**
- Click "View Details" on a project open to Students + Professors
- Should see:
  - Badges showing "Students" and "Professors"
  - Student-specific fields (Eligibility Criteria, Desirable Skills)
  - Should NOT see professor-specific fields (Category, Subcategory)

**Professor viewing multi-type project:**
- Click "View Details" on same project
- Should see:
  - Badges showing "Students" and "Professors"
  - Professor-specific fields (Category, Subcategory)
  - Should NOT see student-specific fields

### 4. Backward Compatibility
**Test:** Old projects without allowedApplicantTypes still work

- Old projects (created before feature) have empty `allowedApplicantTypes`
- Should be visible to ALL user types
- Should show ALL fields regardless of user role

### 5. Form Validation
**Test:** Cannot deselect all collaboration types
- Try to uncheck all collaboration type checkboxes
- At least one must remain selected

### 6. Multi-Type Note Display
**Test:** Info message when multiple types selected
- Select 2 or more collaboration types
- Blue info box should appear explaining one project will be created for all types

## API Endpoints to Test

### POST /project/multi-type
```json
{
  "creatorId": "professor-uuid",
  "creatorType": "professor",
  "allowedApplicantTypes": ["STUDENT", "PROFESSOR"],
  "topic": "AI Research Project",
  "techDescription": "Machine learning research",
  "tags": ["AI", "ML", "Research"],
  "duration": "6 months",
  "deadline": "2026-03-01",
  "isFunded": true,
  "eligibility": "Graduate students only",
  "desirable": "Python, TensorFlow",
  "professorCategory": "Computer Science",
  "professorSubcategory": "Machine Learning"
}
```

**Expected Response:** 201 Created with project object

### GET /project?userRole=student
**Expected:** Returns only projects where STUDENT is in allowedApplicantTypes or array is empty

### GET /project?userRole=professor
**Expected:** Returns only projects where PROFESSOR is in allowedApplicantTypes or array is empty

### GET /project?userRole=business
**Expected:** Returns only projects where BUSINESS is in allowedApplicantTypes or array is empty

## Known Issues
- None related to multi-type feature
- Pre-existing TypeScript errors in other controllers (chatController, enhancedChatController) unrelated to this feature

## Manual Testing Checklist
- [ ] Create multi-type project (Students + Professors)
- [ ] Verify project appears for students
- [ ] Verify project appears for professors
- [ ] Verify project does NOT appear for businesses
- [ ] Student views details - sees only student fields
- [ ] Professor views details - sees only professor fields
- [ ] Apply to project as student
- [ ] Apply to project as professor
- [ ] Verify old projects still visible to all users
- [ ] Verify old projects show all fields to all users
