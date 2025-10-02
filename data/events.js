// data/events.js
// Initial events data. The app will persist changes to localStorage.
const INITIAL_EVENTS = [
  {
    id: 1,
    title: "Kilifi Beach Concert",
    date: "2025-11-15",
    time: "18:00",
    price: 800,
    available: 50,
    description: "Live music on Kilifi beach with local and regional artists."
  },
  {
    id: 2,
    title: "Mombasa Food Fest",
    date: "2025-12-05",
    time: "12:00",
    price: 500,
    available: 100,
    description: "Taste food from top chefs and street vendors."
  },
  {
    id: 3,
    title: "Nairobi Tech Talks",
    date: "2026-01-22",
    time: "09:30",
    price: 1200,
    available: 200,
    description: "A day of tech talks and networking for developers."
  }
];

// On first load, store events in localStorage
if (!localStorage.getItem('ticketwave_events')) {
  localStorage.setItem('ticketwave_events', JSON.stringify(INITIAL_EVENTS));
}
