import { Component, inject, input } from '@angular/core';
import { ConferenceSession } from '../../models/session.model';
import { SessionService } from '../../services/session';

@Component({
  selector: 'app-session-card',
  templateUrl: './session-card.html',
  styleUrl: './session-card.css',
})
export class SessionCard {
  protected readonly sessionService = inject(SessionService);
  readonly session = input.required<ConferenceSession>();
}
