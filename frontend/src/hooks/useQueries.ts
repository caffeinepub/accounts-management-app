import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
  PurchaseOrder,
  WorkOrder,
  BillVoucher,
  PaymentOrder,
  Notification,
  UserProfile,
  BusinessProfile,
  BusinessProfileInput,
  UserRole,
} from '../backend';

// ========== User Profile ==========

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor || !identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ========== Auth / Role ==========

export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserRole | null>({
    queryKey: ['callerUserRole', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30_000,
  });
}

// ========== Purchase Orders ==========

export function useGetUserPurchaseOrders() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PurchaseOrder[]>({
    queryKey: ['userPurchaseOrders', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getPurchaseOrdersByUser(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

// Alias for compatibility
export const useGetPurchaseOrdersByUser = useGetUserPurchaseOrders;

export function useGetAllPurchaseOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PurchaseOrder[]>({
    queryKey: ['allPurchaseOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPurchaseOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreatePurchaseOrder() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      vendor: string;
      item: string;
      price: number;
      quantity: bigint;
      unit: string;
      description: string;
    }) => {
      if (!actor || actorFetching) throw new Error('Session unavailable – please log in again');
      if (!identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.createPurchaseOrder(data.vendor, data.item, data.price, data.quantity, data.unit, data.description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPurchaseOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allPurchaseOrders'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
    },
  });
}

export function useApprovePurchaseOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (number: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approvePurchaseOrder(number);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPurchaseOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userPurchaseOrders'] });
    },
  });
}

export function useRejectPurchaseOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ number, description }: { number: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectPurchaseOrder(number, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPurchaseOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userPurchaseOrders'] });
    },
  });
}

// ========== Work Orders ==========

export function useGetUserWorkOrders() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<WorkOrder[]>({
    queryKey: ['userWorkOrders', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getWorkOrdersByUser(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

// Alias for compatibility
export const useGetWorkOrdersByUser = useGetUserWorkOrders;

export function useGetAllWorkOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<WorkOrder[]>({
    queryKey: ['allWorkOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateWorkOrder() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      vendor: string;
      item: string;
      price: number;
      quantity: bigint;
      unit: string;
      description: string;
    }) => {
      if (!actor || actorFetching) throw new Error('Session unavailable – please log in again');
      if (!identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.createWorkOrder(data.vendor, data.item, data.price, data.quantity, data.unit, data.description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userWorkOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allWorkOrders'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
    },
  });
}

export function useApproveWorkOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (number: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveWorkOrder(number);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allWorkOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userWorkOrders'] });
    },
  });
}

export function useRejectWorkOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ number, description }: { number: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectWorkOrder(number, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allWorkOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userWorkOrders'] });
    },
  });
}

// ========== Bill / Vouchers ==========

export function useGetUserBillVouchers() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<BillVoucher[]>({
    queryKey: ['userBillVouchers', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getBillVouchersByUser(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

// Alias for compatibility
export const useGetBillVouchersByUser = useGetUserBillVouchers;

export function useGetAllBillVouchers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BillVoucher[]>({
    queryKey: ['allBillVouchers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBillVouchers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSubmitBillVoucher() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { kind: string; reference: string; content: string }) => {
      if (!actor || actorFetching) throw new Error('Session unavailable – please log in again');
      if (!identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.submitBillVoucher(data.kind, data.reference, data.content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBillVouchers'] });
      queryClient.invalidateQueries({ queryKey: ['allBillVouchers'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
    },
  });
}

export function useApproveBillVoucher() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (number: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveBillVoucher(number);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allBillVouchers'] });
      queryClient.invalidateQueries({ queryKey: ['userBillVouchers'] });
    },
  });
}

export function useRejectBillVoucher() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ number, description }: { number: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectBillVoucher(number, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allBillVouchers'] });
      queryClient.invalidateQueries({ queryKey: ['userBillVouchers'] });
    },
  });
}

// ========== Payment Orders ==========

export function useGetUserPaymentOrders() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PaymentOrder[]>({
    queryKey: ['userPaymentOrders', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getPaymentOrdersByUser(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

// Alias for compatibility
export const useGetPaymentOrdersByUser = useGetUserPaymentOrders;

export function useGetAllPaymentOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PaymentOrder[]>({
    queryKey: ['allPaymentOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPaymentOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreatePaymentOrder() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { billVoucher: string; amount: number; description: string }) => {
      if (!actor || actorFetching) throw new Error('Session unavailable – please log in again');
      if (!identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.createPaymentOrder(data.billVoucher, data.amount, data.description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPaymentOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allPaymentOrders'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
    },
  });
}

export function useApprovePaymentOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (number: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approvePaymentOrder(number);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPaymentOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userPaymentOrders'] });
    },
  });
}

export function useRejectPaymentOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ number, description }: { number: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectPaymentOrder(number, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPaymentOrders'] });
      queryClient.invalidateQueries({ queryKey: ['userPaymentOrders'] });
    },
  });
}

// ========== Notifications ==========

export function useGetUnreadNotifications() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Notification[]>({
    queryKey: ['unreadNotifications', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUnreadNotifications();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 15_000,
  });
}

export function useGetAllNotifications() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Notification[]>({
    queryKey: ['allNotifications', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNotifications();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 15_000,
  });
}

export function useMarkNotificationRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markNotificationRead(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAllNotificationsRead();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });
}

// ========== Business Profiles ==========

export function useGetBusinessProfilesByCaller() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<BusinessProfile[]>({
    queryKey: ['businessProfiles', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBusinessProfilesByCaller();
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

export function useCreateBusinessProfile() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileInput: BusinessProfileInput) => {
      if (!actor || !identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.createBusinessProfile(profileInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessProfiles'] });
    },
  });
}

export function useUpdateBusinessProfile() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ originalName, profileInput }: { originalName: string; profileInput: BusinessProfileInput }) => {
      if (!actor || !identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.updateBusinessProfile(originalName, profileInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessProfiles'] });
    },
  });
}

export function useDeleteBusinessProfile() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor || !identity || identity.getPrincipal().isAnonymous()) {
        throw new Error('Session unavailable – please log in again');
      }
      return actor.deleteBusinessProfile(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessProfiles'] });
    },
  });
}

// ========== Helper ==========

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
  });
}
