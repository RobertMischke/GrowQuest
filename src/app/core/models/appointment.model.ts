export interface Appointment {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime?: string;
  type: 'school' | 'doctor' | 'leisure' | 'sport' | 'other';
  icon: string;
  linkedRoutineId?: string;
  date: string; // YYYY-MM-DD
}
