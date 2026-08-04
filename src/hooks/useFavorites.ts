import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/favoriteApi';

export function useFavorites() {
  return useQuery({ queryKey: ['favorites'], queryFn: api.fetchFavorites });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.toggleFavorite,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favorites'] }),
  });
}
