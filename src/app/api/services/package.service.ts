import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import { MessageResponse } from '../models/omega-api.models';
import { CreatePackageRequest, PackageContentsRequest, PackageInstallResponse, PackageInstallResult, PackageResponse } from '../models/package.models';

/** The user's library of packages in the API, and the packages of a project. */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private readonly url = `${this.apiUrl}/packages`;

  list(): Observable<PackageResponse[]> {
    return this.http.get<PackageResponse[]>(this.url);
  }

  create(payload: CreatePackageRequest): Observable<PackageResponse> {
    return this.http.post<PackageResponse>(this.url, payload);
  }

  /** The package's next version, with these files. */
  publish(packageId: string, payload: PackageContentsRequest): Observable<PackageResponse> {
    return this.http.put<PackageResponse>(`${this.url}/${packageId}/contents`, payload);
  }

  describe(packageId: string, payload: { name?: string; description?: string }): Observable<PackageResponse> {
    return this.http.patch<PackageResponse>(`${this.url}/${packageId}`, payload);
  }

  /** Takes it out of the library; projects keep the files they have. */
  delete(packageId: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.url}/${packageId}`);
  }

  picture(packageId: string): Observable<Blob> {
    return this.http.get(`${this.url}/${packageId}/thumbnail`, { responseType: 'blob' });
  }

  /** Stores the package's picture (JPEG, PNG or WebP, up to 512 KB). */
  savePicture(packageId: string, image: Blob): Observable<PackageResponse> {
    return this.http.put<PackageResponse>(`${this.url}/${packageId}/thumbnail`, image, { headers: { 'Content-Type': image.type } });
  }

  /** The packages a project has. */
  installed(projectId: string): Observable<PackageInstallResponse[]> {
    return this.http.get<PackageInstallResponse[]>(`${this.apiUrl}/projects/${projectId}/packages`);
  }

  /** Puts a package in a project, or updates the files it has. */
  install(projectId: string, packageId: string): Observable<PackageInstallResult> {
    return this.http.post<PackageInstallResult>(`${this.apiUrl}/projects/${projectId}/packages/${packageId}`, null);
  }
}
