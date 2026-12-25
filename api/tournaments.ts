import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { unwrapApiBody, type ApiBody } from "@/api/types";
import type { WishItemType } from "@/api/wishlist";

export const TOURNAMENT_ALLOWED_SIZES = [2, 4, 8, 16] as const;
export type TournamentSize = (typeof TOURNAMENT_ALLOWED_SIZES)[number];

export const isValidTournamentSize = (count: number): count is TournamentSize =>
  (TOURNAMENT_ALLOWED_SIZES as readonly number[]).includes(count);

// 토너먼트에 참가한 아이템 (id는 위시 아이템 id가 아니라 토너먼트 아이템 id)
export type TournamentItem = {
  id: number;
  slot: number;
  type: WishItemType;
  name: string;
  price: number;
  imageUrl: string | null;
};

export type TournamentWishItemRef = { id: number; type: WishItemType };

export type CreateTournamentRequest = {
  title: string;
  items: TournamentWishItemRef[];
};

export type CreateTournamentResponse = { id: number; createdAt: string };

export type TournamentSummary = {
  id: number;
  title: string;
  totalItems: number;
  isFinished: boolean;
  createdAt: string;
};

export type TournamentDetail = {
  id: number;
  totalItems: number;
  isFinished: boolean;
  currentRound: number;
  totalRounds: number;
  currentMatchIndex: number;
  createdAt: string;
  items: TournamentItem[];
};

export type TournamentRound = {
  round: number;
  totalRounds: number;
  matchIndex: number;
  matchesInRound: number;
  leftItem: TournamentItem;
  rightItem: TournamentItem;
};

export type SelectTournamentItemRequest = { selectedItemId: number };
export type SelectTournamentItemResponse = { isFinished: boolean };

export type TournamentResult = { winner: TournamentItem };

export type DeleteTournamentResponse = { message: string };

export const tournamentsApi = {
  getTournaments: async () =>
    unwrapApiBody((await apiClient.get<ApiBody<TournamentSummary[]>>(ENDPOINTS.tournaments.root)).data),

  createTournament: async (body: CreateTournamentRequest) =>
    unwrapApiBody((await apiClient.post<ApiBody<CreateTournamentResponse>>(
        ENDPOINTS.tournaments.root,
        body,
      )).data),

  getTournament: async (id: number) =>
    unwrapApiBody((await apiClient.get<ApiBody<TournamentDetail>>(ENDPOINTS.tournaments.detail(id))).data),

  deleteTournament: async (id: number) =>
    unwrapApiBody((await apiClient.delete<ApiBody<DeleteTournamentResponse>>(
        ENDPOINTS.tournaments.detail(id),
      )).data),

  getRound: async (id: number) =>
    unwrapApiBody((await apiClient.get<ApiBody<TournamentRound>>(ENDPOINTS.tournaments.round(id))).data),

  selectItem: async ({ id, ...body }: SelectTournamentItemRequest & { id: number }) =>
    unwrapApiBody((await apiClient.post<ApiBody<SelectTournamentItemResponse>>(
        ENDPOINTS.tournaments.select(id),
        body,
      )).data),

  getResult: async (id: number) =>
    unwrapApiBody((await apiClient.get<ApiBody<TournamentResult>>(ENDPOINTS.tournaments.result(id))).data),
};

export const tournamentsKeys = {
  all: ["tournaments"] as const,
  list: ["tournaments", "list"] as const,
  detail: (id: number) => ["tournaments", "detail", id] as const,
  round: (id: number) => ["tournaments", "round", id] as const,
  result: (id: number) => ["tournaments", "result", id] as const,
};

export const useTournaments = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: tournamentsKeys.list,
    queryFn: tournamentsApi.getTournaments,
    ...options,
  });

export const useTournament = (id: number, options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: tournamentsKeys.detail(id),
    queryFn: () => tournamentsApi.getTournament(id),
    ...options,
  });

export const useTournamentRound = (id: number, options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: tournamentsKeys.round(id),
    queryFn: () => tournamentsApi.getRound(id),
    staleTime: 0,
    retry: false,
    ...options,
  });

export const useTournamentResult = (id: number, options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: tournamentsKeys.result(id),
    queryFn: () => tournamentsApi.getResult(id),
    staleTime: Infinity,
    retry: false,
    ...options,
  });

export const useCreateTournament = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tournamentsApi.createTournament,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tournamentsKeys.list }),
  });
};

export const useDeleteTournament = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tournamentsApi.deleteTournament,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: tournamentsKeys.detail(id) });
      queryClient.removeQueries({ queryKey: tournamentsKeys.round(id) });
      queryClient.removeQueries({ queryKey: tournamentsKeys.result(id) });
      return queryClient.invalidateQueries({ queryKey: tournamentsKeys.list });
    },
  });
};

export const useSelectTournamentItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tournamentsApi.selectItem,
    onSuccess: ({ isFinished }, { id }) => {
      if (isFinished) {
        queryClient.removeQueries({ queryKey: tournamentsKeys.round(id) });
        return Promise.all([
          queryClient.invalidateQueries({ queryKey: tournamentsKeys.detail(id) }),
          queryClient.invalidateQueries({ queryKey: tournamentsKeys.list }),
        ]);
      }
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: tournamentsKeys.round(id) }),
        queryClient.invalidateQueries({ queryKey: tournamentsKeys.detail(id) }),
      ]);
    },
  });
};
