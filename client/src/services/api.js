// This file simulates an API call.
const MOCK_DATA = {
    currentUser: { id: 1, name: 'Tushar', profilePicture: 'https://placehold.co/100x100/7C3AED/FFFFFF?text=T&font=inter', bio: 'CS student exploring the MERN stack. Coffee, code, and chill vibes.', interests: ['React', 'Node.js', 'Gaming', 'Photography'] },
    users: [
        { id: 1, name: 'Tushar', profilePicture: 'https://placehold.co/100x100/7C3AED/FFFFFF?text=T&font=inter' },
        { id: 2, name: 'Alia Roy', profilePicture: 'https://placehold.co/100x100/EC4899/FFFFFF?text=A&font=inter' },
        { id: 3, name: 'Rohan Shah', profilePicture: 'https://placehold.co/100x100/F59E0B/FFFFFF?text=R&font=inter' }
    ],
    posts: [
        { id: 1, authorId: 2, content: 'That new sci-fi series on Netprime is insane! Anyone else binge-watching?', likes: [1, 3], comments: [{ userId: 3, text: "Yess! The visuals are stunning."}], timestamp: "2h ago"},
        { id: 2, authorId: 3, content: 'Mid-term exam schedule is out. So much for a social life next month. 🥲 #StudentLife', likes: [1, 2, 3], comments: [], timestamp: "1d ago" }
    ],
    events: [
        { id: 1, title: 'Startup Weekend: AI Edition', date: 'Oct 18', location: 'Innovation Hub', rsvps: [2, 3], creatorId: 2 },
        { id: 2, title: 'Open Mic Night', date: 'Oct 22', location: 'Campus Cafe', rsvps: [1, 3], creatorId: 3 }
    ]
};


const simulateApiCall = (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data);
        }, 1000); // 1 second delay
    });
};

// The new, primary way to get data
export const api = {
    getCurrentUser: () => simulateApiCall(MOCK_DATA.currentUser),
    getPosts: () => simulateApiCall(MOCK_DATA.posts),
    getEvents: () => simulateApiCall(MOCK_DATA.events),
    getUsers: () => simulateApiCall(MOCK_DATA.users),
};

// We also export MOCK_DATA directly to fix the login simulation in AuthContext
export { MOCK_DATA };