import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import {
  AssetResponse,
  MessageResponse,
  ProjectAssetIndexResponse,
  SceneData,
  UpdateAssetRequest,
  UpdateAssetTextRequest,
  UploadConflictMode,
} from '../models/omega-api.models';
import { EngineAssetType } from '@editor/models/asset-types';

/**
 * Service for handling all asset-related API interactions within a project.
 * It provides methods for listing, uploading, updating, deleting, and retrieving raw asset content.
 * @injectable()
 */
@Injectable({
  providedIn: 'root',
})
export class AssetService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private readonly baseUrl = `${this.apiUrl}/projects`;

  /**
   * Get an index of the project's assets with aggregation.
   * Corresponds to GET /api/projects/{project_id}/assets
   * @param projectId The ID of the project.
   * @param type Optional filter by asset type.
   * @param dir Optional filter by virtual_path prefix.
   * @returns {Observable<ProjectAssetIndexResponse>} An observable emitting the project asset index.
   */
  listAssets(
    projectId: string,
    type?: EngineAssetType,
    dir?: string,
  ): Observable<ProjectAssetIndexResponse> {
    let params = new HttpParams();
    if (type) {
      params = params.set('type', type);
    }
    if (dir) {
      params = params.set('dir', dir);
    }
    const url = `${this.baseUrl}/${projectId}/assets`;
    return this.http.get<ProjectAssetIndexResponse>(url, { params });
  }

  /**
   * Uploads a file to a project.
   * Corresponds to POST /api/projects/{project_id}/assets
   * @param projectId The ID of the project.
   * @param file The file to upload.
   * @param virtualPath The logical path for the asset.
   * @param assetType Explicit override for the asset type.
   * @param onConflict Conflict resolution mode for existing assets.
   * @returns {Observable<AssetResponse>} An observable emitting the response upon successful upload.
   */
  uploadAsset(
    projectId: string,
    file: File,
    virtualPath?: string,
    assetType?: string,
    onConflict?: UploadConflictMode,
  ): Observable<AssetResponse> {
    const url = `${this.baseUrl}/${projectId}/assets`;
    return this.http.post<AssetResponse>(url, this.uploadForm(file, virtualPath, assetType, onConflict));
  }

  /**
   * Same as uploadAsset, reporting progress: emits HttpEvents (upload
   * progress, then the response with the AssetResponse body). The type comes
   * from the file extension.
   * @param projectId The ID of the project.
   * @param file The file to upload.
   * @param folder The folder path where the asset should reside.
   * @param onConflict Conflict resolution mode for existing assets.
   * @param fileName Name to store the file under (defaults to the file's own).
   * @returns {Observable<HttpEvent<AssetResponse>>} An observable emitting progress events and the final response.
   */
  uploadAssetWithProgress(
    projectId: string,
    file: File,
    folder: string,
    onConflict: UploadConflictMode,
    fileName = file.name,
  ): Observable<HttpEvent<AssetResponse>> {
    const url = `${this.baseUrl}/${projectId}/assets`;
    const named = fileName === file.name ? file : new File([file], fileName, { type: file.type });
    return this.http.post<AssetResponse>(url, this.uploadForm(named, folder ? `${folder}/` : '', undefined, onConflict), {
      reportProgress: true,
      observe: 'events',
    });
  }

  /**
   * Constructs the FormData object for asset upload requests.
   * @param file The file object to append.
   * @param virtualPath Optional logical path for the asset.
   * @param assetType Optional explicit asset type.
   * @param onConflict Optional conflict resolution mode.
   * @returns {FormData} The constructed FormData object.
   */
  private uploadForm(file: File, virtualPath?: string, assetType?: string, onConflict?: UploadConflictMode): FormData {
    const formData = new FormData();
    formData.append('file', file, file.name);
    if (virtualPath) {
      formData.append('virtual_path', virtualPath);
    }
    if (assetType) {
      formData.append('asset_type', assetType);
    }
    if (onConflict) {
      formData.append('on_conflict', onConflict);
    }
    return formData;
  }

  /**
   * Updates asset metadata or relocates the file.
   * Corresponds to PATCH /api/projects/{project_id}/assets/{asset_id}
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @param payload The fields to update.
   * @returns {Observable<AssetResponse>} An observable emitting the updated asset response.
   */
  updateAsset(
    projectId: string,
    assetId: string,
    payload: UpdateAssetRequest,
  ): Observable<AssetResponse> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}`;
    return this.http.patch<AssetResponse>(url, payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  /**
   * Deletes an asset from the DB and storage.
   * Corresponds to DELETE /api/projects/{project_id}/assets/{asset_id}
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @param permanent If true, the deletion is permanent (bypassing trash).
   * @returns {Observable<MessageResponse>} An observable emitting the deletion confirmation message.
   */
  deleteAsset(projectId: string, assetId: string, permanent = false): Observable<MessageResponse> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}`;
    return this.http.delete<MessageResponse>(url, permanent ? { params: { permanent: '1' } } : {});
  }

  /** Assets in the project's trash (DELETE moves assets there). */
  listTrash(projectId: string): Observable<{ assets: AssetResponse[] }> {
    return this.http.get<{ assets: AssetResponse[] }>(`${this.baseUrl}/${projectId}/assets/trash`);
  }

  /** Takes an asset out of the trash (its old path, or "name (1).ext" when taken). */
  restoreAsset(projectId: string, assetId: string): Observable<AssetResponse> {
    return this.http.post<AssetResponse>(`${this.baseUrl}/${projectId}/assets/${assetId}/restore`, null);
  }

  /** Empties the trash bin for the specified project. */
  emptyTrash(projectId: string): Observable<{ removed: number }> {
    return this.http.delete<{ removed: number }>(`${this.baseUrl}/${projectId}/assets/trash`);
  }

  /** Text assets (scenes, materials...) that refer to the asset as asset://<id>. */
  getAssetUsages(projectId: string, assetId: string): Observable<{ usages: AssetResponse[] }> {
    return this.http.get<{ usages: AssetResponse[] }>(`${this.baseUrl}/${projectId}/assets/${assetId}/usages`);
  }

  /** Creates an empty folder within the project's asset structure. */
  createFolder(projectId: string, path: string): Observable<{ path: string }> {
    return this.http.post<{ path: string }>(`${this.baseUrl}/${projectId}/assets/folders`, { path });
  }

  /** Renames or moves a folder with everything in it (409 when the destination exists). */
  moveFolder(projectId: string, from: string, to: string): Observable<{ path: string; moved: number }> {
    return this.http.patch<{ path: string; moved: number }>(`${this.baseUrl}/${projectId}/assets/folders`, { from, to });
  }

  /** Moves the folder's files to the trash and removes the folder structure. */
  deleteFolder(projectId: string, path: string): Observable<{ trashed: number }> {
    return this.http.delete<{ trashed: number }>(`${this.baseUrl}/${projectId}/assets/folders`, { params: { path } });
  }
  /**
   * Streams the raw binary content of an asset.
   * Corresponds to GET /api/projects/{project_id}/assets/{asset_id}
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @returns {Observable<Blob>} An observable emitting the asset content as a Blob.
   */
  getRawAssetContent(projectId: string, assetId: string): Observable<Blob> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}`;
    return this.http.get(url, {
      responseType: 'blob',
    });
  }
  /**
   * Streams the raw text content of an asset.
   * Corresponds to GET /api/projects/{project_id}/assets/{asset_id}/text
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @returns {Observable<string>} An observable emitting the asset content as a string.
   */
  getTextAssetContent(projectId: string, assetId: string): Observable<string> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}/text`;
    return this.http.get(url, { responseType: 'text' });
  }

  /** A scene's or prefab's picture (404 when it has none). */
  getThumbnail(projectId: string, assetId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${projectId}/assets/${assetId}/thumbnail`, { responseType: 'blob' });
  }

  /** Stores a scene's or prefab's picture (JPEG, PNG or WebP, up to 512 KB). */
  saveThumbnail(projectId: string, assetId: string, image: Blob): Observable<{ thumbnailAt: string }> {
    return this.http.put<{ thumbnailAt: string }>(`${this.baseUrl}/${projectId}/assets/${assetId}/thumbnail`, image, {
      headers: { 'Content-Type': image.type || 'image/jpeg' },
    });
  }

  /**
   * Updates the text/code content of an asset.
   * Corresponds to PUT /api/projects/{project_id}/assets/{asset_id}/text
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @param payload The new text content payload.
   * @returns {Observable<AssetResponse>} An observable emitting the updated asset response.
   */
  updateRawAssetContent(
    projectId: string,
    assetId: string,
    payload: UpdateAssetTextRequest,
  ): Observable<AssetResponse> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}/text`;
    return this.http.put<AssetResponse>(url, payload);
  }

  /**
   * Replaces the binary content of an existing asset (images, audio, etc).
   * Corresponds to PUT /api/projects/{project_id}/assets/{asset_id}/raw
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @param file The new file to upload.
   * @returns {Observable<AssetResponse>} An observable emitting the updated asset response.
   */
  updateBinaryAssetContent(
    projectId: string,
    assetId: string,
    file: File,
  ): Observable<AssetResponse> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}/raw`;
    const formData = new FormData();
    formData.append('file', file);
    return this.http.put<AssetResponse>(url, formData);
  }

  /**
   * Updates the raw JSON content of a scene asset.
   * Corresponds to PUT /api/projects/{project_id}/assets/{asset_id}/text
   * @param projectId The ID of the project.
   * @param assetId The ID of the asset.
   * @param sceneData The new scene data as a JSON object.
   * @returns {Observable<AssetResponse>} An observable emitting the updated asset response.
   */
  saveSceneAsset(
    projectId: string,
    assetId: string,
    sceneData: SceneData,
  ): Observable<AssetResponse> {
    const url = `${this.baseUrl}/${projectId}/assets/${assetId}/text`;
    const payload: UpdateAssetTextRequest = {
      text: JSON.stringify(sceneData, null, 2),
    };
    return this.http.put<AssetResponse>(url, payload);
  }
}