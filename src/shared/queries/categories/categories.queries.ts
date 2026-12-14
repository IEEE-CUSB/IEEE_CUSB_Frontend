import { useQuery } from '@tanstack/react-query';
import { categoriesApi, CategoryQueryParams } from './categories.api';
import { QUERY_KEYS } from '@/shared/constants/apiConstants';

export const useGetCategories = (params?: CategoryQueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.CATEGORIES.ALL, params],
    queryFn: () => categoriesApi.getCategories(params),
  });
};

