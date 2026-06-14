export const API_BASE_URL = 'http://10.0.2.2:4000/api'; // 10.0.2.2 is the localhost alias for Android Emulators
export const SOCKET_URL = 'http://10.0.2.2:4000';

export const APP_NAME = 'خدماتي';

export const ORDER_STATUS = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  in_progress: 'قيد التنفيذ',
  delivered: 'تم التسليم',
  completed: 'مكتمل',
  cancelled: 'ملغي',
  disputed: 'متنازع عليه',
} as const;

export const ORDER_STATUS_COLOR = {
  pending: 'warning',
  confirmed: 'info',
  in_progress: 'primary',
  delivered: 'secondary',
  completed: 'success',
  cancelled: 'error',
  disputed: 'error',
} as const;

export const KYC_STATUS = {
  pending: 'قيد المراجعة',
  approved: 'موافق عليه',
  rejected: 'مرفوض',
} as const;

export const TICKET_STATUS = {
  open: 'مفتوح',
  in_progress: 'قيد المعالجة',
  resolved: 'محلول',
  closed: 'مغلق',
} as const;

export const MISSING_SERVICE_STATUS = {
  pending: 'قيد الانتظار',
  found: 'تم العثور',
  not_found: 'لم يُعثر عليه',
} as const;

export const WALLET_TRANSACTION_TYPE = {
  credit: 'إيداع',
  debit: 'خصم',
  withdrawal: 'سحب',
  topup: 'شحن',
  order_payment: 'دفع طلب',
  order_earning: 'أرباح طلب',
  refund: 'استرداد',
} as const;
