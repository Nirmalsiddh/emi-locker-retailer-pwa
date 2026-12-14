export type DeviceStatus =
  | 'PENDING_ENROLLMENT'
  | 'UNLOCKED'
  | 'RESTRICTED_STAGE_1'
  | 'LOCKED'
  | 'UNINSTALLED';

export type CommandType =
  | 'LOCK'
  | 'UNLOCK'
  | 'EMI_ALERT'
  | 'SUSPEND_APPS'
  | 'UNSUSPEND_APPS'
  | 'SET_WALLPAPER'
  | 'REMOVE_WALLPAPER'
  | 'LOCK_CAMERA'
  | 'UNLOCK_CAMERA'
  | 'REBOOT'
  | 'UNINSTALL';

export type CommandDeliveryStatus = 'QUEUED' | 'SENT' | 'ACKED' | 'FAILED';
export type LoanStatus = 'ACTIVE' | 'OVERDUE' | 'CLOSED' | 'CANCELLED';

export interface RetailerProfile {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  keyBalance: number;
}

export interface DashboardResponse {
  retailer: RetailerProfile;
  counts: {
    lock: number;
    unlock: number;
    inactive: number;
    uninstall: number;
  };
}

export interface CreditLedgerEntry {
  id: string;
  retailerId: string;
  changeAmount: number;
  reason: string;
  referenceLoanId?: string | null;
  createdAt: string;
}

export interface DeviceSummary {
  id: string;
  imei1: string;
  imei2?: string | null;
  deviceModel?: string | null;
  androidVersion?: string | null;
  desiredStatus: DeviceStatus;
  actualStatus: DeviceStatus;
  autoLockEnabled: boolean;
  lastHeartbeatAt?: string | null;
  enrolledAt?: string | null;
  currentOuc?: string;
}

export interface AuditEvent {
  id: string;
  loanId: string;
  eventType: string;
  details?: Record<string, unknown> | null;
  createdAt: string;
}

export interface LoanRecord {
  id: string;
  retailerId: string;
  activationCode: string;
  customerName: string;
  mobile: string;
  alternateMobile?: string | null;
  financierName: string;
  photoUrl: string;
  idProofUrl?: string | null;
  addressProofUrl?: string | null;
  signatureUrl: string;
  agreementPdfUrl?: string | null;
  mandateEnabled: boolean;
  totalAmount: number;
  downPayment: number;
  emiAmount: number;
  emiCount: number;
  emiDueDay: number;
  nextDueDate: string;
  paidEmis: number;
  status: LoanStatus;
  createdAt: string;
  updatedAt: string;
  device?: DeviceSummary | null;
  auditEvents?: AuditEvent[];
}

export interface CreateLoanResponse {
  loan: LoanRecord;
  provisioningQrPayload: Record<string, unknown>;
}

export interface CommandLog {
  id: string;
  deviceId: string;
  commandType: CommandType;
  payloadJson?: Record<string, unknown> | null;
  deliveryStatus: CommandDeliveryStatus;
  fcmMessageId?: string | null;
  errorMessage?: string | null;
  issuedBy: string;
  createdAt: string;
  sentAt?: string | null;
  ackedAt?: string | null;
}
