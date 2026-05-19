import { Component } from '@angular/core';
import { SessionList } from './components/session-list/session-list';

@Component({
  selector: 'app-root',
  imports: [SessionList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
