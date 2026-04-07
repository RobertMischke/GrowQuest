import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AudioFeedbackService {
  private audioContext: AudioContext | null = null;
  readonly soundEnabled = signal(true);

  // Pentatonic scale notes for a friendly melody
  private readonly scaleFrequencies = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0,  // A5
    1046.5, // C6
    1174.66,// D6
    1318.51,// E6
  ];

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  playStepComplete(stepIndex: number): void {
    if (!this.soundEnabled()) return;

    const ctx = this.getContext();
    const freq = this.scaleFrequencies[stepIndex % this.scaleFrequencies.length];

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, ctx.currentTime);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.4);
  }

  playRoutineComplete(): void {
    if (!this.soundEnabled()) return;

    const ctx = this.getContext();
    const melody = [523.25, 659.25, 783.99, 1046.5];
    const noteLength = 0.15;

    melody.forEach((freq, i) => {
      const startTime = ctx.currentTime + i * noteLength;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, startTime);

      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + noteLength * 1.5);

      oscillator.start(startTime);
      oscillator.stop(startTime + noteLength * 1.5);
    });
  }

  playPurchase(): void {
    if (!this.soundEnabled()) return;

    const ctx = this.getContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  }

  toggleSound(): void {
    this.soundEnabled.update((v) => !v);
  }
}
