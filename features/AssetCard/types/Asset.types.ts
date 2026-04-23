export interface Asset {
  _id: string;
  type: "image" | "video" | "design";
  url: string;

  // add more fields if needed
  title?: string;
  createdAt?: string;
}