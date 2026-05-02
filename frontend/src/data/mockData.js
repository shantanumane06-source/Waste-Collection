// ─────────────────────────────────────────────
//  Mock Data – EcoCollect
// ─────────────────────────────────────────────

export const mockBookings = [
  {
    id: "#B2041",
    type: "Dry Waste",
    typeIcon: "🗞️",
    addr: "12, MG Road, Solapur",
    date: "Apr 6, 2025",
    time: "9:00 AM",
    status: "completed",
    collector: "Ramesh Shankar",
    subscription: "One-Time",
    payment: "Cash",
    amount: 40,
  },
  {
    id: "#B2042",
    type: "Wet Waste",
    typeIcon: "🥬",
    addr: "45, Station Road, Solapur",
    date: "Apr 7, 2025",
    time: "11:00 AM",
    status: "confirmed",
    collector: "Kaveri Joshi",
    subscription: "Weekly",
    payment: "Online",
    amount: 30,
  },
  {
    id: "#B2043",
    type: "E-Waste",
    typeIcon: "💻",
    addr: "78, Market Yard, Solapur",
    date: "Apr 8, 2025",
    time: "3:00 PM",
    status: "pending",
    collector: "Unassigned",
    subscription: "One-Time",
    payment: "Cash",
    amount: 80,
  },
  {
    id: "#B2044",
    type: "Plastic Waste",
    typeIcon: "🧴",
    addr: "22, Civil Lines, Solapur",
    date: "Apr 9, 2025",
    time: "10:00 AM",
    status: "pending",
    collector: "Unassigned",
    subscription: "Monthly",
    payment: "Online",
    amount: 50,
  },
];

export const mockCollectorRequests = [
  {
    id: "#R501",
    addr: "12, MG Road, Solapur",
    type: "Dry Waste",
    typeIcon: "🗞️",
    time: "9:00 AM Today",
    subscription: "One-Time",
    payment: "Cash",
    distance: "0.8 km",
    userName: "Aarav Sharma",
  },
  {
    id: "#R502",
    addr: "45, Station Rd, Solapur",
    type: "Wet Waste",
    typeIcon: "🥬",
    time: "10:30 AM Today",
    subscription: "Weekly",
    payment: "Online",
    distance: "1.2 km",
    userName: "Sneha Patil",
  },
  {
    id: "#R503",
    addr: "7, Camp Area, Solapur",
    type: "E-Waste",
    typeIcon: "💻",
    time: "2:00 PM Today",
    subscription: "One-Time",
    payment: "Cash",
    distance: "2.1 km",
    userName: "Anita Desai",
  },
  {
    id: "#R504",
    addr: "90, Hotgi Road, Solapur",
    type: "Plastic Waste",
    typeIcon: "🧴",
    time: "4:00 PM Today",
    subscription: "Monthly",
    payment: "Online",
    distance: "3.4 km",
    userName: "Vikas Nair",
  },
];

export const mockUsers = [
  { id: "#U001", name: "Aarav Sharma",   email: "aarav@email.com",  bookings: 14, status: "active",   joined: "Jan 2024" },
  { id: "#U002", name: "Sneha Patil",    email: "sneha@email.com",  bookings: 7,  status: "active",   joined: "Mar 2024" },
  { id: "#U003", name: "Vikas Nair",     email: "vikas@email.com",  bookings: 3,  status: "inactive", joined: "Feb 2024" },
  { id: "#U004", name: "Anita Desai",    email: "anita@email.com",  bookings: 22, status: "active",   joined: "Dec 2023" },
  { id: "#U005", name: "Rahul Mehta",    email: "rahul@email.com",  bookings: 0,  status: "blocked",  joined: "Apr 2024" },
  { id: "#U006", name: "Priya Kulkarni", email: "priya@email.com",  bookings: 9,  status: "active",   joined: "Nov 2023" },
  { id: "#U007", name: "Suresh Kamble",  email: "suresh@email.com", bookings: 5,  status: "active",   joined: "May 2024" },
];

export const mockCollectors = [
  { id: "#C001", name: "Ramesh Shankar", vehicle: "MH12XY5678", zone: "Central", rating: 4.8, pickups: 420, status: "active"  },
  { id: "#C002", name: "Dilip Raut",     vehicle: "MH14AB1234", zone: "North",   rating: 4.5, pickups: 310, status: "active"  },
  { id: "#C003", name: "Kaveri Joshi",   vehicle: "MH12CD9876", zone: "South",   rating: 4.9, pickups: 512, status: "active"  },
  { id: "#C004", name: "Santosh More",   vehicle: "MH15EF5432", zone: "East",    rating: 3.9, pickups: 198, status: "on_leave"},
  { id: "#C005", name: "Meera Bhosale",  vehicle: "MH12GH1357", zone: "West",    rating: 4.7, pickups: 378, status: "active"  },
];

export const mockAdminBookings = [
  { id: "#B2041", user: "Aarav Sharma",   type: "Dry",     date: "Apr 6, 9:00 AM",  collector: "Ramesh S.", status: "completed"  },
  { id: "#B2042", user: "Sneha Patil",    type: "Wet",     date: "Apr 6, 11:00 AM", collector: "Kaveri J.", status: "in_progress"},
  { id: "#B2043", user: "Anita Desai",    type: "E-Waste", date: "Apr 7, 3:00 PM",  collector: "Assigned",  status: "pending"    },
  { id: "#B2044", user: "Vikas Nair",     type: "Plastic", date: "Apr 7, 10:00 AM", collector: "Dilip R.",  status: "pending"    },
  { id: "#B2045", user: "Priya Kulkarni", type: "Dry",     date: "Apr 8, 9:00 AM",  collector: "—",         status: "unassigned" },
];

export const mockComplaints = [
  { id: "#C801", user: "Sneha Patil",  issue: "Missed Pickup",      date: "Apr 5", priority: "high",   status: "open"     },
  { id: "#C802", user: "Vikas Nair",   issue: "Late Arrival",        date: "Apr 4", priority: "medium", status: "open"     },
  { id: "#C803", user: "Aarav Sharma", issue: "Billing Issue",       date: "Apr 3", priority: "low",    status: "resolved" },
  { id: "#C804", user: "Anita Desai",  issue: "Collector Behavior",  date: "Apr 2", priority: "high",   status: "open"     },
  { id: "#C805", user: "Rahul Mehta",  issue: "App Not Working",     date: "Apr 1", priority: "medium", status: "resolved" },
];
