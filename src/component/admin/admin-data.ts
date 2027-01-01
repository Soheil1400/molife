"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export async function adminFetch<T>(params: Record<string, string | number>, body?: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const search = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
  const response = await fetch(`/api/admin?${search}`, {
    cache: "no-store", credentials: "same-origin", signal,
    ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "ارتباط با سرور برقرار نشد.");
  return result as T;
}

export function useAdminQuery<T>(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["admin", params],
    queryFn: ({ signal }) => adminFetch<T>(params, undefined, signal),
    staleTime: 0, gcTime: 0, retry: false, refetchOnWindowFocus: true,
  });
}

export function useAdminMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => adminFetch<{ ok: boolean }>({}, body),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["admin"] }); },
  });
}
