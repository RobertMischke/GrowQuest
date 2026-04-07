import { Injectable, signal } from '@angular/core';
import { UserProgress } from '../models';

const STORAGE_KEYS = {
  progress: 'growquest_progress',
  settings: 'growquest_settings',
  routines: 'growquest_routines',
  appointments: 'growquest_appointments',
  storeItems: 'growquest_store_items',
} as const;

@Injectable({ providedIn: 'root' })
export class StorageService {
  save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      console.error('Failed to save data to localStorage');
    }
  }

  load<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  }

  exportAll(): string {
    const data: Record<string, unknown> = {};
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const value = this.load(key);
      if (value !== null) {
        data[name] = value;
      }
    });
    return JSON.stringify(data, null, 2);
  }

  importAll(json: string): boolean {
    try {
      const data = JSON.parse(json) as Record<string, unknown>;
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        if (data[name] !== undefined) {
          this.save(key, data[name]);
        }
      });
      return true;
    } catch {
      return false;
    }
  }

  get keys() {
    return STORAGE_KEYS;
  }
}
