import { Injectable, inject, signal, computed } from '@angular/core';
import { Appointment } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private storage = inject(StorageService);

  readonly appointments = signal<Appointment[]>([]);

  readonly todayAppointments = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return this.appointments()
      .filter((a) => a.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  constructor() {
    this.loadAppointments();
  }

  private loadAppointments(): void {
    const saved = this.storage.load<Appointment[]>(this.storage.keys.appointments);
    if (saved?.length) {
      this.appointments.set(saved);
    } else {
      this.loadDemoData();
    }
  }

  private async loadDemoData(): Promise<void> {
    try {
      const response = await fetch('assets/data/appointments.json');
      const data = (await response.json()) as Appointment[];
      // Update demo dates to today
      const today = new Date().toISOString().split('T')[0];
      const updated = data.map((a, i) => ({
        ...a,
        date: i < 2 ? today : a.date,
      }));
      this.appointments.set(updated);
      this.storage.save(this.storage.keys.appointments, updated);
    } catch {
      console.error('Failed to load demo appointments');
    }
  }

  saveAppointments(appointments: Appointment[]): void {
    this.appointments.set(appointments);
    this.storage.save(this.storage.keys.appointments, appointments);
  }

  async resetToDemo(): Promise<void> {
    this.storage.remove(this.storage.keys.appointments);
    await this.loadDemoData();
  }
}
