import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <main class="app-content">
      <router-outlet />
    </main>

    <nav class="bottom-nav" aria-label="Hauptnavigation">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"
         class="nav-item" aria-label="Heute">
        <span class="nav-icon">🏠</span>
        <span class="nav-label">Heute</span>
      </a>
      <a routerLink="/routines" routerLinkActive="active"
         class="nav-item" aria-label="Routinen">
        <span class="nav-icon">📋</span>
        <span class="nav-label">Routinen</span>
      </a>
      <a routerLink="/schedule" routerLinkActive="active"
         class="nav-item" aria-label="Tagesplan">
        <span class="nav-icon">📅</span>
        <span class="nav-label">Plan</span>
      </a>
      <a routerLink="/store" routerLinkActive="active"
         class="nav-item" aria-label="Store">
        <span class="nav-icon">⭐</span>
        <span class="nav-label">Store</span>
      </a>
      <a routerLink="/settings" routerLinkActive="active"
         class="nav-item" aria-label="Einstellungen">
        <span class="nav-icon">⚙️</span>
        <span class="nav-label">Mehr</span>
      </a>
    </nav>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }

    .app-content {
      flex: 1;
      max-width: 40rem;
      margin: 0 auto;
      width: 100%;
    }

    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-around;
      background: var(--surface);
      border-top: 1px solid var(--border);
      padding: 0.4rem 0 env(safe-area-inset-bottom, 0.4rem);
      z-index: 50;
    }

    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.15rem;
      text-decoration: none;
      color: var(--text-secondary);
      padding: 0.35rem 0.75rem;
      border-radius: 0.75rem;
      transition: color 0.2s;
      min-width: 3.5rem;

      &:hover, &:focus-visible { color: var(--primary); }

      &.active {
        color: var(--primary);
        .nav-icon { transform: scale(1.15); }
      }
    }
    .nav-icon { font-size: 1.35rem; transition: transform 0.2s; }
    .nav-label { font-size: 0.65rem; font-weight: 600; }
  `],
})
export class App {}
