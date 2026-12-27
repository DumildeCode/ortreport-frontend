export interface DocumentType {
  readonly id: number;
  readonly name: string;
  readonly description: string | null;
  readonly status: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly idUser: number;
}

export interface CreateDocumentTypeRequest {
  readonly name: string;
  readonly description?: string;
  readonly idUser?: number;
}

export interface UpdateDocumentTypeRequest {
  readonly name?: string;
  readonly description?: string;
}
