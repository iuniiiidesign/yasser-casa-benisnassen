export enum ServiceType {
  INVESTING = "investing",
  BUYING = "buying",
  SELLING = "selling",
  RENOVATING = "renovating"
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  services: ServiceType[];
  budget: string;
  message: string;
  createdAt: string;
  aiProposal?: string;
  status: "pending" | "contacted" | "completed";
}

export interface PropertyShowcase {
  id: string;
  title: string;
  type: string;
  location: string;
  description: string;
  imageUrl: string;
  tag: string;
  features: string[];
}
