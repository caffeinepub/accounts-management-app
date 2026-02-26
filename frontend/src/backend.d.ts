import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BusinessProfile {
    owner: Principal;
    logo: string;
    name: string;
    address: string;
}
export type Time = bigint;
export interface BillVoucher {
    status: Status;
    statusNumber: string;
    content: string;
    kind: string;
    user: Principal;
    reference: string;
    statusDescription: string;
    number: string;
    timestamp: Time;
}
export interface Notification {
    id: string;
    kind: Kind;
    read: boolean;
    recipient: Principal;
    message: string;
    timestamp: Time;
}
export interface BusinessProfileInput {
    logo: string;
    name: string;
    address: string;
}
export interface WorkOrder {
    status: Status;
    statusNumber: string;
    total: number;
    item: string;
    unit: string;
    user: Principal;
    description: string;
    statusDescription: string;
    vendor: string;
    number: string;
    timestamp: Time;
    quantity: bigint;
    price: number;
}
export interface PurchaseOrder {
    status: Status;
    statusNumber: string;
    total: number;
    item: string;
    unit: string;
    user: Principal;
    description: string;
    statusDescription: string;
    vendor: string;
    number: string;
    timestamp: Time;
    quantity: bigint;
    price: number;
}
export interface PaymentOrder {
    status: Status;
    statusNumber: string;
    billVoucher: string;
    user: Principal;
    description: string;
    statusDescription: string;
    number: string;
    timestamp: Time;
    amount: number;
}
export interface UserProfile {
    name: string;
    email: string;
}
export enum Kind {
    billVoucher = "billVoucher",
    purchaseOrder = "purchaseOrder",
    paymentOrder = "paymentOrder",
    workOrder = "workOrder"
}
export enum Status {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveBillVoucher(number: string): Promise<void>;
    approvePaymentOrder(number: string): Promise<void>;
    approvePurchaseOrder(number: string): Promise<void>;
    approveWorkOrder(number: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBusinessProfile(profileInput: BusinessProfileInput): Promise<string>;
    createPaymentOrder(billVoucher: string, amount: number, description: string): Promise<string>;
    createPurchaseOrder(vendor: string, item: string, price: number, quantity: bigint, unit: string, description: string): Promise<string>;
    createWorkOrder(vendor: string, item: string, price: number, quantity: bigint, unit: string, description: string): Promise<string>;
    deleteBusinessProfile(name: string): Promise<void>;
    getAllBillVouchers(): Promise<Array<BillVoucher>>;
    getAllBusinessProfiles(): Promise<Array<BusinessProfile>>;
    getAllNotifications(): Promise<Array<Notification>>;
    getAllPaymentOrders(): Promise<Array<PaymentOrder>>;
    getAllPurchaseOrders(): Promise<Array<PurchaseOrder>>;
    getAllWorkOrders(): Promise<Array<WorkOrder>>;
    getBillVouchersByUser(user: Principal): Promise<Array<BillVoucher>>;
    getBusinessProfilesByCaller(): Promise<Array<BusinessProfile>>;
    getBusinessProfilesByUser(user: Principal): Promise<Array<BusinessProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPaymentOrdersByUser(user: Principal): Promise<Array<PaymentOrder>>;
    getPurchaseOrdersByUser(user: Principal): Promise<Array<PurchaseOrder>>;
    getUnreadNotifications(): Promise<Array<Notification>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWorkOrdersByUser(user: Principal): Promise<Array<WorkOrder>>;
    isCallerAdmin(): Promise<boolean>;
    markAllNotificationsRead(): Promise<void>;
    markNotificationRead(id: string): Promise<void>;
    rejectBillVoucher(number: string, description: string): Promise<void>;
    rejectPaymentOrder(number: string, description: string): Promise<void>;
    rejectPurchaseOrder(number: string, description: string): Promise<void>;
    rejectWorkOrder(number: string, description: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitBillVoucher(kind: string, reference: string, content: string): Promise<string>;
    updateBusinessProfile(name: string, updatedProfileInput: BusinessProfileInput): Promise<void>;
}
