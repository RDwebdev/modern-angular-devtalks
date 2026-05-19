import { Component, inject } from '@angular/core';
import { SessionCard } from '../session-card/session-card';
import { SessionFilters } from '../session-filters/session-filters';
import { SessionForm } from '../session-form/session-form';
import { SessionService } from '../../services/session';

@Component({
  selector: 'app-session-list',
  imports: [SessionCard, SessionFilters, SessionForm],
  templateUrl: './session-list.html',
  styleUrl: './session-list.css',
})
export class SessionList {
  protected readonly sessionService = inject(SessionService);
}
