import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import {
  Firestore,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ConferenceSession,
  FeaturedFilter,
  Framework,
  FrameworkFilter,
  SessionLevel,
  LevelFilter,
} from '../models/session.model';

const DEMO_SESSIONS: ConferenceSession[] = [
  {
    id: 'modern-angular-signals',
    title: 'Modern Angular Signals',
    speaker: 'Giulia Rossi',
    framework: 'Angular',
    level: 'Beginner',
    duration: 30,
    description:
      'Build reactive UI state with signal(), computed(), and clean component boundaries.',
    featured: true,
  },
  {
    id: 'zoneless-angular',
    title: 'Zoneless Angular',
    speaker: 'Marco Bianchi',
    framework: 'Angular',
    level: 'Advanced',
    duration: 35,
    description:
      'Understand the new rendering model and why fine-grained reactivity matters.',
    featured: true,
  },
  {
    id: 'react-hooks-deep-dive',
    title: 'React Hooks Deep Dive',
    speaker: 'Sara Conti',
    framework: 'React',
    level: 'Intermediate',
    duration: 40,
    description:
      'Explore effect lifecycles, memoization, and practical patterns for modern React apps.',
    featured: false,
  },
  {
    id: 'angular-control-flow',
    title: 'Angular Control Flow',
    speaker: 'Luca Ferri',
    framework: 'Angular',
    level: 'Beginner',
    duration: 25,
    description:
      'Replace structural directives with @if, @for, and a template syntax made for readability.',
    featured: false,
  },
  {
    id: 'frontend-architecture-patterns',
    title: 'Frontend Architecture Patterns',
    speaker: 'Elena Greco',
    framework: 'React',
    level: 'Advanced',
    duration: 45,
    description:
      'Compare pragmatic component architecture choices across Angular and React teams.',
    featured: true,
  },
  {
    id: 'firebase-for-frontend-developers',
    title: 'Firebase for Frontend Developers',
    speaker: 'Davide Romano',
    framework: 'Angular',
    level: 'Intermediate',
    duration: 30,
    description:
      'Connect a frontend-only app to Cloud Firestore with realtime updates and no custom backend.',
    featured: false,
  },
  {
    id: 'angular-hydration-field-notes',
    title: 'Angular Hydration Field Notes',
    speaker: 'Riccardo Degni',
    framework: 'Angular',
    level: 'Intermediate',
    duration: 30,
    description:
      'Practical lessons for faster Angular apps with hydration, SSR-ready components, and clean data boundaries.',
    featured: true,
  },
  {
    id: 'signal-first-component-design',
    title: 'Signal-first Component Design',
    speaker: 'Riccardo Degni',
    framework: 'Angular',
    level: 'Advanced',
    duration: 35,
    description:
      'Design standalone Angular components around local state, derived data, and predictable template updates.',
    featured: true,
  },
  {
    id: 'react-server-components-pragmatic-tour',
    title: 'React Server Components: A Pragmatic Tour',
    speaker: 'Riccardo Degni',
    framework: 'React',
    level: 'Intermediate',
    duration: 30,
    description:
      'A practical look at server components, client boundaries, and the tradeoffs for frontend teams.',
    featured: true,
  },
];

export interface SessionDraft {
  title: string;
  speaker: string;
  framework: Framework;
  level: SessionLevel;
  duration: number;
  description: string;
  featured: boolean;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly firestore = inject(Firestore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sessionsCollection = collection(this.firestore, 'sessions');
  private deleteToastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly sessions = signal<ConferenceSession[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly seeding = signal(false);
  readonly emptying = signal(false);
  readonly deletingIds = signal<ReadonlySet<string>>(new Set());
  readonly showDeleteToast = signal(false);

  readonly searchTerm = signal('');
  readonly selectedFramework = signal<FrameworkFilter>('All');
  readonly selectedLevel = signal<LevelFilter>('All');
  readonly selectedFeatured = signal<FeaturedFilter>('All');

  readonly filteredSessions = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const framework = this.selectedFramework();
    const level = this.selectedLevel();
    const featured = this.selectedFeatured();

    return this.sessions().filter((session) => {
      const matchesSearch =
        !search ||
        session.title.toLowerCase().includes(search) ||
        session.speaker.toLowerCase().includes(search) ||
        session.description.toLowerCase().includes(search);

      const matchesFramework =
        framework === 'All' || session.framework === framework;
      const matchesLevel = level === 'All' || session.level === level;
      const matchesFeatured =
        featured === 'All' ||
        (featured === 'Yes' && session.featured) ||
        (featured === 'No' && !session.featured);

      return matchesSearch && matchesFramework && matchesLevel && matchesFeatured;
    });
  });

  readonly totalFilteredSessions = computed(() => this.filteredSessions().length);

  readonly featuredSessions = computed(() =>
    this.filteredSessions().filter((session) => session.featured),
  );

  constructor() {
    const sessionsQuery = query(this.sessionsCollection, orderBy('title'));

    const unsubscribe = onSnapshot(
      sessionsQuery,
      (snapshot) => {
        const sessions = snapshot.docs.map((document) => ({
          ...(document.data() as ConferenceSession),
          id: document.id,
        }));

        this.sessions.set(sessions);
        this.loading.set(false);
        this.error.set(null);
      },
      (error) => {
        this.error.set(error.message);
        this.loading.set(false);
      },
    );

    this.destroyRef.onDestroy(() => {
      unsubscribe();
      this.clearDeleteToastTimeout();
    });
  }

  async seedDemoData(): Promise<void> {
    this.seeding.set(true);
    this.error.set(null);

    try {
      const batch = writeBatch(this.firestore);

      for (const session of DEMO_SESSIONS) {
        const sessionRef = doc(this.sessionsCollection, session.id);
        batch.set(sessionRef, session);
      }

      await batch.commit();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to seed demo data.';
      this.error.set(message);
    } finally {
      this.seeding.set(false);
    }
  }

  async addSession(draft: SessionDraft): Promise<void> {
    this.error.set(null);

    try {
      const sessionRef = doc(this.sessionsCollection);
      const session: ConferenceSession = {
        id: sessionRef.id,
        title: draft.title.trim(),
        speaker: draft.speaker.trim(),
        framework: draft.framework,
        level: draft.level,
        duration: draft.duration,
        description: draft.description.trim(),
        featured: draft.featured,
      };

      await setDoc(sessionRef, session);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to add session.';
      this.error.set(message);
      throw error;
    }
  }

  async deleteSession(id: string): Promise<void> {
    this.deletingIds.update((ids) => new Set(ids).add(id));
    this.error.set(null);

    try {
      await deleteDoc(doc(this.sessionsCollection, id));
      this.showTalkDeletedMessage();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to delete session.';
      this.error.set(message);
    } finally {
      this.deletingIds.update((ids) => {
        const nextIds = new Set(ids);
        nextIds.delete(id);
        return nextIds;
      });
    }
  }

  async emptyDemoData(): Promise<void> {
    this.emptying.set(true);
    this.error.set(null);

    try {
      const snapshot = await getDocs(this.sessionsCollection);
      const batch = writeBatch(this.firestore);

      for (const document of snapshot.docs) {
        batch.delete(document.ref);
      }

      await batch.commit();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to empty demo data.';
      this.error.set(message);
    } finally {
      this.emptying.set(false);
    }
  }

  private showTalkDeletedMessage(): void {
    this.clearDeleteToastTimeout();
    this.showDeleteToast.set(true);

    this.deleteToastTimeout = setTimeout(() => {
      this.showDeleteToast.set(false);
      this.deleteToastTimeout = null;
    }, 10000);
  }

  private clearDeleteToastTimeout(): void {
    if (this.deleteToastTimeout) {
      clearTimeout(this.deleteToastTimeout);
      this.deleteToastTimeout = null;
    }
  }
}
