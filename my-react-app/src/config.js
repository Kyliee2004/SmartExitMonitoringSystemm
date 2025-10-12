// API Configuration
// This will use the production URL when deployed, or localhost for development
const API_URL = import.meta.env.VITE_API_URL || 
                (window.location.hostname === 'localhost' 
                  ? 'http://localhost:5000' 
                  : 'https://sems-backend-d5op.onrender.com');

export default API_URL;
