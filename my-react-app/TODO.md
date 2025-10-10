# Layout Fix TODO - Right Side Visibility Issue

## Problem
Users cannot see the right side of pages due to layout overflow issues.

## Root Causes Identified
- Headers using `width: '100vw'` causing horizontal overflow
- Global CSS has `overflow-x: hidden` masking the real issue
- Some containers not properly responsive

## Tasks to Complete

### ✅ Analysis Complete
- [x] Identified root causes in header width and overflow issues

### 🔄 Implementation Steps
- [ ] Fix global CSS issues in `style.css`
- [ ] Fix header width in `AdminHome.jsx`
- [ ] Fix header width in `StudentsList.jsx`
- [ ] Fix header width in `ApprovalPage.jsx`
- [ ] Test the application to verify fixes

### 📋 Files to Edit
1. `my-react-app/src/style.css` - Global styles
2. `my-react-app/src/components/AdminHome.jsx` - Header width fix
3. `my-react-app/src/components/StudentsList.jsx` - Header width fix
4. `my-react-app/src/components/ApprovalPage.jsx` - Header width fix

### 🎯 Expected Outcome
- Right side of all pages should be fully visible
- No horizontal scrolling issues
- Proper responsive behavior across screen sizes
