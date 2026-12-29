export interface Diary {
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

export interface DiaryAccount {
  readonly id: number;
  readonly status?: number;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
  readonly idDiary: number;
  readonly idAccount: number;
}

export interface CreateDiaryRequest {
  readonly name: string;
  readonly description?: string;
  readonly idUser?: number;
}

export interface UpdateDiaryRequest {
  readonly name?: string;
  readonly description?: string;
}
