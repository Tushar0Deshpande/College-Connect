import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// --- AUTH-SPECIFIC ROUTES (Public) ---
const authApi = {
  login: (email, password) =>
    axios.post(`${API_URL}/api/users/login`, { email, password }),
  
  register: (name, email, password) =>
    axios.post(`${API_URL}/api/users/register`, { name, email, password }),
};

// --- PROTECTED API INSTANCE ---
const axiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (userInfo && userInfo.token) {
      config.headers.Authorization = `Bearer ${userInfo.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- MAIN API OBJECT ---
export const api = {
  // --- User Routes ---
  getCurrentUser: () => axiosInstance.get('/users/profile').then(res => res.data),
  getAllUsers: () => axiosInstance.get('/users').then(res => res.data),
  updateProfile: (profileData) => axiosInstance.put('/users/profile', profileData).then(res => res.data),

  // --- Post Routes ---
  getPosts: () => axiosInstance.get('/posts').then(res => res.data),
  createPost: (content, isAnonymous = false, images = [], pollData = null) => {
    const body = { content, isAnonymous, images };
    if (pollData) {
      body.isPoll = true;
      body.pollQuestion = pollData.question;
      body.pollOptions = pollData.options;
    }
    return axiosInstance.post('/posts', body).then(res => res.data);
  },
  likePost: (postId) => axiosInstance.put(`/posts/${postId}/like`).then(res => res.data),
  votePoll: (postId, optionIndex) => axiosInstance.put(`/posts/${postId}/vote`, { optionIndex }).then(res => res.data),
  commentOnPost: (postId, text, isAnonymous = false) =>
    axiosInstance.post(`/posts/${postId}/comments`, { text, isAnonymous }).then(res => res.data),

  // --- Event Routes ---
  getEvents: () => axiosInstance.get('/events').then(res => res.data),
  createEvent: (eventData) => axiosInstance.post('/events', eventData).then(res => res.data),
  updateEvent: (eventId, eventData) => axiosInstance.put(`/events/${eventId}`, eventData).then(res => res.data),
  deleteEvent: (eventId) => axiosInstance.delete(`/events/${eventId}`).then(res => res.data),
  rsvpToEvent: (eventId) => axiosInstance.put(`/events/${eventId}/rsvp`).then(res => res.data),

  // --- Confession Routes ---
  getConfessions: () => axiosInstance.get('/confessions').then(res => res.data),
  createConfession: (content) => axiosInstance.post('/confessions', { content }).then(res => res.data),
  reactToConfession: (confessionId, reaction) =>
    axiosInstance.put(`/confessions/${confessionId}/react`, { reaction }).then(res => res.data),

  // --- Connection Routes ---
  sendConnectionRequest: (userId) => axiosInstance.post(`/connections/request/${userId}`).then(res => res.data),
  acceptConnectionRequest: (requestId) => axiosInstance.put(`/connections/accept/${requestId}`).then(res => res.data),
  rejectConnectionRequest: (requestId) => axiosInstance.put(`/connections/reject/${requestId}`).then(res => res.data),
  getPendingRequests: () => axiosInstance.get('/connections/pending').then(res => res.data),
  getSentRequests: () => axiosInstance.get('/connections/sent').then(res => res.data),
  getFriends: () => axiosInstance.get('/connections/friends').then(res => res.data),
  getConnectionStatus: (userId) => axiosInstance.get(`/connections/status/${userId}`).then(res => res.data),

  // --- Message Routes ---
  getConversations: () => axiosInstance.get('/messages').then(res => res.data),
  getMessages: (userId) => axiosInstance.get(`/messages/${userId}`).then(res => res.data),
  sendMessage: (receiverId, text) => axiosInstance.post(`/messages/${receiverId}`, { text }).then(res => res.data),
};

export { authApi };