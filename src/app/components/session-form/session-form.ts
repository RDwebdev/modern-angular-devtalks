import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  max,
  min,
  minLength,
  required,
} from '@angular/forms/signals';
import { SessionDraft, SessionService } from '../../services/session';

const createEmptyDraft = (): SessionDraft => ({
  title: '',
  speaker: '',
  framework: 'Angular',
  level: 'Beginner',
  duration: 30,
  description: '',
  featured: false,
});

@Component({
  selector: 'app-session-form',
  imports: [FormField, FormRoot],
  templateUrl: './session-form.html',
  styleUrl: './session-form.css',
})
export class SessionForm {
  private readonly sessionService = inject(SessionService);
  private readonly destroyRef = inject(DestroyRef);
  private successTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly isOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly showSuccess = signal(false);
  protected readonly draft = signal<SessionDraft>(createEmptyDraft());
  protected readonly talkForm = form(this.draft, (talk) => {
    required(talk.title);
    minLength(talk.title, 4);
    required(talk.speaker);
    required(talk.description);
    minLength(talk.description, 12);
    min(talk.duration, 10);
    max(talk.duration, 90);
  });

  protected readonly canSubmit = computed(
    () => !this.talkForm().invalid() && !this.saving(),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.clearSuccessTimeout());
  }

  protected toggleForm(): void {
    this.isOpen.update((isOpen) => !isOpen);
  }

  protected async addTalk(): Promise<void> {
    if (!this.canSubmit()) {
      this.talkForm().markAsTouched();
      return;
    }

    this.saving.set(true);

    try {
      await this.sessionService.addSession(this.talkForm().value());
      this.draft.set(createEmptyDraft());
      this.showTalkAddedMessage();
    } finally {
      this.saving.set(false);
    }
  }

  private showTalkAddedMessage(): void {
    this.clearSuccessTimeout();
    this.showSuccess.set(true);

    this.successTimeout = setTimeout(() => {
      this.showSuccess.set(false);
      this.successTimeout = null;
    }, 10000);
  }

  private clearSuccessTimeout(): void {
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
      this.successTimeout = null;
    }
  }
}
