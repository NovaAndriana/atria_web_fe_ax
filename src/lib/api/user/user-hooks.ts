"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ky from "ky";
import {
  addUserAddress,
  deleteUserAddress,
  getUser,
  getUserAddresses,
  selectUserAddress,
  updateUser,
  updateUserAddress,
} from "./user-api";
import {
  UpdateUserWithFilePayload,
  User,
  DeliveryAddress,
} from "./user-schema";
import { checkoutKeys } from "../checkout/checkout-hooks";
import { UpdateAddressPayload } from "@/components/pages/checkout/EditAddressDialog";
import { useSession } from "next-auth/react";

export type TGuestInfo = {
  mug_id: number;
  mug_device_id: string;
  mug_ip_address: string | null;
  mug_user_agent: string | null;
  mug_last_login: Date | null;
  mug_created_at: Date | null;
  mug_updated_at: Date | null;
  mug_is_active: boolean | null;
};

const initializeGuestSession = async (deviceId: string) => {
  const response = await ky.post("/api/guest", {
    json: { device_id: deviceId },
  });
  return response.json<{ status: string }>();
};

export const useInitializeGuestSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: initializeGuestSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestInfo"] });
    },
    onError: (error) => {
      console.error("Failed to initialize guest session:", error);
    },
  });
};

const fetchGuestInfo = async (): Promise<TGuestInfo> => {
  const response = await ky.get(`/api/guest/info`);
  const data = (await response.json()) as { data: TGuestInfo };
  return data.data;
};

export const useGuestInfo = (options?: { enabled: boolean } | undefined) => {
  return useQuery<TGuestInfo>({
    queryKey: ["guestInfo"],
    queryFn: () => fetchGuestInfo(),
    enabled: options ? options.enabled : true,
  });
};

export const USER_QUERY_KEY = "user";

export function useUser() {
  const { status } = useSession();
  return useQuery<User, Error>({
    queryKey: [USER_QUERY_KEY],
    queryFn: getUser,
    enabled: status === "authenticated",
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation<
    User,
    Error,
    { payload: UpdateUserWithFilePayload; userId: number }
  >({
    mutationFn: ({ payload, userId }) => updateUser(payload, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
    },
  });
}

// Mutation hook to add new address
export const useAddAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addUserAddress,
    onSuccess: (newAddress) => {
      queryClient.setQueryData<DeliveryAddress[]>(
        checkoutKeys.addresses(),
        (oldAddresses) => {
          if (!oldAddresses) return [newAddress];
          return [...oldAddresses, newAddress];
        }
      );
    },
    onError: (error) => {
      console.error("Failed to add address:", error);
    },
  });
};

export const useUpdateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateAddressPayload) => updateUserAddress(payload),
    onSuccess: (updatedAddress) => {
      // Update the addresses cache with the updated address
      queryClient.setQueryData<DeliveryAddress[]>(
        checkoutKeys.addresses(),
        (oldAddresses) => {
          if (!oldAddresses) return [updatedAddress];
          return oldAddresses.map((addr) =>
            addr.id === updatedAddress.id ? updatedAddress : addr
          );
        }
      );
    },
    onError: (error) => {
      console.error("Failed to update address:", error);
    },
  });
};

// Mutation hook to delete address
export const useDeleteAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUserAddress,
    onSuccess: (_, deletedId) => {
      queryClient.setQueryData<DeliveryAddress[]>(
        checkoutKeys.addresses(),
        (oldAddresses) => {
          if (!oldAddresses) return [];
          return oldAddresses.filter(
            (addr) => addr.id.toString() !== deletedId
          );
        }
      );
    },
    onError: (error) => {
      console.error("Failed to delete address:", error);
    },
  });
};

// Mutation hook to select address
export const useSelectAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectUserAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: checkoutKeys.addresses() });
    },
    onError: (error) => {
      console.error("Failed to select address:", error);
    },
  });
};

export const useUserAddresses = () => {
  return useQuery({
    queryKey: checkoutKeys.addresses(),
    queryFn: getUserAddresses,
  });
};
