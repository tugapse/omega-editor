import { ChangeDetectionStrategy, Component, computed, DestroyRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectResponse } from '../../api/models/omega-api.models';
import { UserBarComponent } from '../user-bar/user-bar.component';
import { HomeService } from './home.service';
import { ProjectsPage } from './projects-page/projects-page';
import { ProjectPage } from './project-page/project-page';
import { NewProjectDialog } from './project-dialogs/new-project-dialog';
import { DeleteProjectDialog } from './project-dialogs/delete-project-dialog';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.home');

/**
 * The projects hub: `/home` lists the projects, `/home/:project` shows one.
 * The page comes from the URL, so reload and Back keep where you are.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, UserBarComponent, ProjectsPage, ProjectPage, NewProjectDialog, DeleteProjectDialog],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  protected readonly tr = tr;

  readonly home = inject(HomeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  readonly projectId = signal<string | null>(null);
  readonly project = computed(() => this.home.find(this.projectId()));
  /** The URL names a project the list does not have (deleted, or someone else's). */
  readonly notFound = computed(() => !!this.projectId() && !this.home.loading() && !this.home.loadError() && !this.project());

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.projectId.set(params.get('project'));
      this.home.dialog.set(null);
      window.scrollTo?.({ top: 0 });
    });
    this.home.load();
  }

  onCreated(event: { project: ProjectResponse; openEditor: boolean }): void {
    this.home.dialog.set(null);
    if (event.openEditor) this.home.openInEditor(event.project);
    else this.home.openProjectPage(event.project);
  }

  onDeleted(): void {
    this.home.dialog.set(null);
    if (this.projectId()) this.router.navigate(['/home']);
  }

  /** "/" goes to the search box (when not typing elsewhere). */
  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (event.key !== '/' || this.home.dialog()) return;
    const el = event.target as HTMLElement | null;
    if (el?.closest?.('input, textarea, select, [contenteditable]')) return;
    const search = document.querySelector<HTMLInputElement>('.search input');
    if (!search) return;
    event.preventDefault();
    search.focus();
  }
}
