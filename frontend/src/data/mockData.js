export const stats = [
  { label: 'Residents', value: 248, trend: '+3.2%', direction: 'up' },
  { label: 'Occupancy', value: '92%', trend: '-1.1%', direction: 'down' },
  { label: 'Late Entries (7d)', value: 18, trend: '-12%', direction: 'up' },
  { label: 'Open Complaints', value: 9, trend: '+1', direction: 'up' },
];

export const students = [
  { name: 'Ananya Rao', room: 'A-204', guardian: 'Rao (Father)', phone: '9876543210', qr: 'QR-1204', status: 'Active' },
  { name: 'Ravi Kumar', room: 'B-112', guardian: 'Kumar (Mother)', phone: '9845098450', qr: 'QR-1112', status: 'Flagged' },
  { name: 'Meera Iyer', room: 'C-305', guardian: 'Iyer (Father)', phone: '9811122233', qr: 'QR-1305', status: 'Active' },
  { name: 'Arjun Verma', room: 'A-108', guardian: 'Verma (Father)', phone: '9822233344', qr: 'QR-1108', status: 'Inactive' },
];

export const accessLogs = [
  { time: '09:15 PM', student: 'Ananya Rao', status: 'Entry', rule: 'Within curfew' },
  { time: '10:45 PM', student: 'Ravi Kumar', status: 'Late Entry', rule: 'Exceeded curfew' },
  { time: '07:05 AM', student: 'Meera Iyer', status: 'Exit', rule: 'Leave approved' },
  { time: '07:22 AM', student: 'Arjun Verma', status: 'Blocked', rule: 'Room fee pending' },
];

export const rooms = [
  { block: 'A', room: 'A-204', capacity: 3, occupied: 3 },
  { block: 'A', room: 'A-108', capacity: 2, occupied: 2 },
  { block: 'B', room: 'B-112', capacity: 3, occupied: 2 },
  { block: 'C', room: 'C-305', capacity: 4, occupied: 4 },
];

export const leaves = [
  { student: 'Ananya Rao', from: '2026-03-14', to: '2026-03-18', status: 'Approved', reason: 'Home visit' },
  { student: 'Ravi Kumar', from: '2026-03-12', to: '2026-03-13', status: 'Pending', reason: 'Medical check-up' },
  { student: 'Arjun Verma', from: '2026-03-15', to: '2026-03-16', status: 'Rejected', reason: 'Insufficient balance' },
];

export const fees = [
  { student: 'Ravi Kumar', head: 'Hostel Fee', mode: 'Online', amount: '₹42,000', status: 'Pending' },
  { student: 'Meera Iyer', head: 'Mess Fee', mode: 'Cash', amount: '₹2,500', status: 'Paid' },
  { student: 'Arjun Verma', head: 'Late Fine', mode: 'Online', amount: '₹500', status: 'Pending' },
];

export const complaints = [
  { student: 'Ananya Rao', ticket: '#CMP-142', category: 'Maintenance', status: 'Open', eta: 'Today' },
  { student: 'Ravi Kumar', ticket: '#CMP-139', category: 'Noise', status: 'In Progress', eta: '2 hrs' },
  { student: 'Meera Iyer', ticket: '#CMP-130', category: 'WiFi', status: 'Resolved', eta: 'Closed' },
];

export const alerts = [
  { label: 'Late entry threshold', detail: '3 late entries trigger flag + SMS to guardian' },
  { label: 'Blocked rooms', detail: 'Auto block when occupied == capacity' },
  { label: 'Fee overdue', detail: 'Disable QR after 7 days overdue' },
  { label: 'Leave exit guard', detail: 'Alert guard on exit without approved leave' },
];

export const reports = [
  { title: 'Occupancy', value: '92%', meta: 'Down 1.1% vs last week' },
  { title: 'Late Entries', value: '18', meta: '12% improvement this week' },
  { title: 'Resolution Time', value: '2.4 hrs', meta: 'Avg complaint closure' },
];
