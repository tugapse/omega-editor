import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import {
  CreateProjectRequest,
  MessageResponse,
  ProjectAssetIndexResponse,
  ProjectResponse,
  ProjectRevisionResponse,
  ProjectTemplate,
  UpdateProjectRequest,
} from '../models/omega-api.models';

/**
 * Service for handling all project-related API interactions.
 * It provides methods for creating, listing, retrieving, updating, and deleting projects.
 * @injectable()
 */
@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private readonly projectsUrl = `${this.apiUrl}/projects`;

  /**
   * Creates a new project.
   * Corresponds to POST /api/projects
   * @param payload The data for the new project.
   * @returns An observable of the created project response.
   */
  createProject(payload: CreateProjectRequest): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(this.projectsUrl, payload);
  }

  /**
   * Lists the templates a project can be created from.
   * Corresponds to GET /api/project-templates
   * @returns An observable array of available project templates.
   */
  listTemplates(): Observable<ProjectTemplate[]> {
    return this.http.get<ProjectTemplate[]>(`${this.apiUrl}/project-templates`);
  }

  /**
   * Lists all projects owned by the user.
   * Corresponds to GET /api/projects
   * @returns An observable array of project responses.
   */
  listProjects(): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(this.projectsUrl);
  }

  /**
   * Retrieves a specific project by its ID.
   * Corresponds to GET /api/projects/{project_id}
   * @param projectId The UUID of the project.
   * @returns An observable of the project response.
   */
  getProjectById(projectId: string): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.projectsUrl}/${projectId}`);
  }

  /**
   * Retrieves the asset index for a specific project.
   * Corresponds to GET /api/projects/{project_id}/assets
   * @param projectId The UUID of the project.
   * @returns An observable of the project's asset index.
   */
  getProjectAssets(projectId: string): Observable<ProjectAssetIndexResponse> {
    return this.http.get<ProjectAssetIndexResponse>(`${this.projectsUrl}/${projectId}/assets`);
  }

  /**
   * Partially updates project metadata.
   * Corresponds to PATCH /api/projects/{project_id}
   * @param projectId The UUID of the project.
   * @param payload The fields to update.
   * @returns An observable of the updated project response.
   */
  updateProject(
    projectId: string,
    payload: UpdateProjectRequest,
  ): Observable<ProjectResponse> {
    return this.http.patch<ProjectResponse>(
      `${this.projectsUrl}/${projectId}`,
      payload,
    );
  }

  /** A copy of the project (new ids; the trash is not copied). */
  duplicateProject(projectId: string, name?: string): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${this.projectsUrl}/${projectId}/duplicate`, name ? { name } : {});
  }

  /** The project as a zip (manifest.json, files/, thumbnails/). */
  exportProject(projectId: string): Observable<Blob> {
    return this.http.get(`${this.projectsUrl}/${projectId}/export`, { responseType: 'blob' });
  }

  /** A new project from a zip made by exportProject. */
  importProject(file: File, name?: string): Observable<ProjectResponse> {
    const form = new FormData();
    form.append('file', file, file.name);
    if (name) form.append('name', name);
    return this.http.post<ProjectResponse>(`${this.projectsUrl}/import`, form);
  }

  /** A template's picture (when `preview` is true). */
  getTemplatePreview(templateId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/project-templates/${templateId}/preview`, { responseType: 'blob' });
  }

  /** The project's picture (404 when none of its scenes has one). */
  getThumbnail(projectId: string): Observable<Blob> {
    return this.http.get(`${this.projectsUrl}/${projectId}/thumbnail`, { responseType: 'blob' });
  }

  /** Tells the API the editor opened this scene of the project ("Last opened", "Continue"). */
  markOpened(projectId: string, sceneId: string): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${this.projectsUrl}/${projectId}/opened`, { sceneId });
  }

  /** Lightweight revision check supporting conditional ETag / 304 Not Modified. */
  getRevision(projectId: string, etag?: string): Observable<HttpResponse<ProjectRevisionResponse>> {
    const headers = etag ? new HttpHeaders({ 'If-None-Match': etag }) : undefined;
    return this.http.get<ProjectRevisionResponse>(`${this.projectsUrl}/${projectId}/revision`, {
      observe: 'response',
      headers,
    });
  }

  /**
   * Deletes a project and all associated assets.
   * Corresponds to DELETE /api/projects/{project_id}
   * @param projectId The UUID of the project.
   * @returns An observable with the success message from the API.
   */
  deleteProject(projectId: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.projectsUrl}/${projectId}`);
  }
}