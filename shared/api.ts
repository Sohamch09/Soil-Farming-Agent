/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/** Soil and Distributor domain models */
export interface Soil {
  id?: string;
  name: string;
  type: string; // Category
  description: string;
  suitableCrops: string[];
  imageUrl?: string | null;
  createdAt?: number;
  updatedAt?: number;
}

export interface Distributor {
  id?: string;
  name: string;
  location: string;
  contact: string; // phone/email
  cropsAvailable: string[]; // seeds/crops available
  createdAt?: number;
  updatedAt?: number;
}

export type LogActionType =
  | "SOIL_CREATED"
  | "SOIL_UPDATED"
  | "SOIL_DELETED"
  | "DISTRIBUTOR_CREATED"
  | "DISTRIBUTOR_UPDATED"
  | "DISTRIBUTOR_DELETED";

export interface LogAction {
  id?: string;
  type: LogActionType;
  message: string;
  userId?: string | null;
  at: number; // epoch ms
}
