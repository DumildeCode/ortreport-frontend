
export interface PaymentProof {
  readonly paymentRef: string;
  readonly hash: string;
  readonly size: number;
  readonly mimeType: string;
  readonly uploadedAt: string;
  readonly previewUrl?: string;
}
