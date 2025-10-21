export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  nameKana?: string;
  category: SupplierCategory;
  status: SupplierStatus;
  postalCode?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  rating?: number;
  qualityRating?: number;
  deliveryRating?: number;
  priceRating?: number;
  createdAt: string;
  updatedAt: string;
}

export type SupplierCategory =
  | 'RAW_MATERIAL'
  | 'PARTS'
  | 'EQUIPMENT'
  | 'OUTSOURCING'
  | 'LOGISTICS'
  | 'IT_SERVICE'
  | 'OTHER';

export type SupplierStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'EVALUATION'
  | 'TERMINATED';

export interface RiskAssessment {
  id: string;
  supplierId: string;
  assessmentDate: string;
  financialRisk: number;
  operationalRisk: number;
  complianceRisk: number;
  geographicalRisk: number;
  cyberSecurityRisk: number;
  overallRiskLevel: RiskLevel;
  notes?: string;
  mitigationPlan?: string;
  nextReviewDate?: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RFQ {
  id: string;
  rfqNumber: string;
  title: string;
  description?: string;
  requestDate: string;
  responseDeadline: string;
  status: RFQStatus;
  items: RFQItem[];
  responses?: RFQResponse[];
}

export type RFQStatus = 'DRAFT' | 'SENT' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface RFQItem {
  id: string;
  itemNumber: number;
  partNumber?: string;
  description: string;
  quantity: number;
  unit: string;
  requiredDate?: string;
  specifications?: string;
}

export interface RFQResponse {
  id: string;
  rfqId: string;
  supplierId: string;
  responseDate: string;
  status: RFQResponseStatus;
  totalAmount?: number;
  currency: string;
  notes?: string;
}

export type RFQResponseStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'ACCEPTED' | 'REJECTED';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  orderDate: string;
  requiredDate: string;
  status: PurchaseOrderStatus;
  totalAmount: number;
  currency: string;
  notes?: string;
  items: PurchaseOrderItem[];
  deliveries?: Delivery[];
}

export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'CONFIRMED'
  | 'IN_PRODUCTION'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface PurchaseOrderItem {
  id: string;
  itemNumber: number;
  partNumber?: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
}

export interface Delivery {
  id: string;
  poId: string;
  deliveryNumber: string;
  scheduledDate: string;
  actualDate?: string;
  status: DeliveryStatus;
  quantity: number;
  receivedQuantity?: number;
  qualityStatus?: QualityStatus;
}

export type DeliveryStatus =
  | 'SCHEDULED'
  | 'SHIPPED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'DELAYED'
  | 'CANCELLED';

export type QualityStatus = 'PENDING' | 'PASSED' | 'FAILED' | 'CONDITIONAL';

export interface DashboardData {
  suppliers: {
    total: number;
    active: number;
    byStatus: Array<{ status: string; _count: number }>;
  };
  purchaseOrders: {
    total: number;
    thisMonth: number;
    byStatus: Array<{ status: string; _count: number }>;
  };
  risks: {
    distribution: Array<{ overallRiskLevel: string; _count: number }>;
    highRisk: Supplier[];
  };
  recentRFQs: RFQ[];
  upcomingDeliveries: Delivery[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
