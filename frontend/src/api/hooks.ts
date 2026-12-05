import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, type ApiEnvelope } from './client';

export type StaffRole = 'admin' | 'org_admin' | 'volunteer';

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  organizationId?: string | null;
}

export interface OrganizationItem {
  _id: string;
  name: string;
  description: string;
  services: string[];
  location: {
    region: string;
    city: string;
    address: string;
  };
  operatingHours: string;
  contacts: {
    phone?: string;
    hotline?: string;
    email?: string;
  };
  status: 'pending' | 'verified' | 'rejected';
}

export interface StoryItem {
  _id: string;
  content: string;
  purpose: string;
  language: 'am' | 'om' | 'en';
  status?: string;
  createdAt: string;
}

export interface QuestionItem {
  _id: string;
  text: string;
  language: 'am' | 'om' | 'en';
  answer?: string;
  isGeneralInfoLabel: boolean;
  createdAt: string;
}

export function useStaffSession() {
  return useQuery({
    queryKey: ['auth', 'me'],
    retry: false,
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ user: StaffUser }>>('/auth/me');
      return res.data.data?.user ?? null;
    },
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { email: string; password: string }) => {
      const res = await apiClient.post<ApiEnvelope<{ user: StaffUser }>>('/auth/login', body);
      return res.data.data!.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(['auth', 'me'], user);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSuccess: () => {
      queryClient.setQueryData(['auth', 'me'], null);
    },
  });
}

export function useVerifiedOrganizations(filters: { city?: string; service?: string }) {
  return useQuery({
    queryKey: ['organizations', filters],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (filters.city?.trim()) params.city = filters.city.trim();
      if (filters.service) params.service = filters.service;
      const res = await apiClient.get<ApiEnvelope<{ organizations: OrganizationItem[] }>>(
        '/organizations',
        { params },
      );
      return res.data.data?.organizations ?? [];
    },
  });
}

export function useApprovedStories(language?: string) {
  return useQuery({
    queryKey: ['stories', language],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ stories: StoryItem[] }>>('/stories', {
        params: language ? { language } : undefined,
      });
      return res.data.data?.stories ?? [];
    },
  });
}

export function useAnsweredQuestions(language?: string) {
  return useQuery({
    queryKey: ['questions', language],
    queryFn: async () => {
      const res = await apiClient.get<ApiEnvelope<{ questions: QuestionItem[] }>>('/questions', {
        params: language ? { language } : undefined,
      });
      return res.data.data?.questions ?? [];
    },
  });
}
