// ===== RE:ME API Service Abstraction Layer =====
//
// This module provides a clean API service that the frontend uses for all
// data operations. Currently it is backed by Supabase, but the interface
// is designed to map 1:1 to the Spring Boot REST API endpoints:
//
//   POST   /api/auth/register
//   POST   /api/auth/login
//   GET    /api/capsules
//   POST   /api/capsules
//   GET    /api/capsules/{id}
//   PUT    /api/capsules/{id}
//   DELETE /api/capsules/{id}
//   POST   /api/capsules/{id}/responses
//   GET    /api/reflections
//   POST   /api/reflections
//
// To switch to the Spring Boot backend, replace the Supabase calls in each
// method with fetch() calls to the corresponding REST endpoint. The rest of
// the frontend does not need to change.

import { supabase } from './supabase';
import type {
  Capsule,
  CapsuleQuestion,
  CapsuleResponse,
  CapsuleWithDetails,
  CreateCapsuleDTO,
  CreateReflectionDTO,
  DashboardStats,
  LoginDTO,
  Profile,
  Reflection,
  RegisterDTO,
  SavePresentResponsesDTO,
} from '@/types';
import { getEffectiveStatus } from '@/types';

// ===== AUTH =====

export const api = {
  // ----- Auth -----
  async register(dto: RegisterDTO): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signUp({
      email: dto.email,
      password: dto.password,
      options: {
        data: { display_name: dto.displayName },
      },
    });
    return { error: error?.message ?? null };
  },

  async login(dto: LoginDTO): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });
    return { error: error?.message ?? null };
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  async getProfile(): Promise<Profile | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase
      .from('profiles')
      .select('id, display_name, created_at')
      .eq('id', user.id)
      .maybeSingle();
    return data as Profile | null;
  },

  async updateProfile(displayName: string): Promise<{ error: string | null }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName })
      .eq('id', user.id);
    return { error: error?.message ?? null };
  },

  // ----- Capsules -----

  async getCapsules(): Promise<Capsule[]> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from('capsules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    return (data ?? []) as Capsule[];
  },

  async getCapsule(id: string): Promise<CapsuleWithDetails | null> {
    const { data: capsule } = await supabase
      .from('capsules')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!capsule) return null;

    const { data: questions } = await supabase
      .from('capsule_questions')
      .select('*')
      .eq('capsule_id', id)
      .order('created_at', { ascending: true });

    const { data: responses } = await supabase
      .from('capsule_responses')
      .select('*')
      .eq('capsule_id', id)
      .order('created_at', { ascending: true });

    const { data: reflection } = await supabase
      .from('reflections')
      .select('*')
      .eq('capsule_id', id)
      .maybeSingle();

    return {
      ...(capsule as Capsule),
      questions: (questions ?? []) as CapsuleQuestion[],
      responses: (responses ?? []) as CapsuleResponse[],
      reflection: (reflection as Reflection) ?? null,
    };
  },

  async createCapsule(dto: CreateCapsuleDTO): Promise<{ id: string | null; error: string | null }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { id: null, error: 'Not authenticated' };

    const { data: capsule, error } = await supabase
      .from('capsules')
      .insert({
        title: dto.title,
        message: dto.message,
        mood: dto.mood || null,
        category: dto.category || null,
        tags: dto.tags,
        location: dto.location || null,
        photo_url: dto.photo_url,
        song: dto.song || null,
        quote: dto.quote || null,
        unlock_date: dto.unlock_date,
        status: 'locked',
      })
      .select('id')
      .single();

    if (error || !capsule) return { id: null, error: error?.message ?? 'Failed to create capsule' };

    // Insert questions
    const questionRows = dto.questions.map((q) => ({
      capsule_id: capsule.id,
      question_text: q.question_text,
      is_custom: q.is_custom,
    }));
    const { data: insertedQuestions, error: qErr } = await supabase
      .from('capsule_questions')
      .insert(questionRows)
      .select('id, question_text');

    if (qErr) return { id: capsule.id, error: qErr.message };

    // Insert past responses — match by question_text
    const qMap = new Map<string, string>();
    (insertedQuestions ?? []).forEach((q: { id: string; question_text: string }) => {
      qMap.set(q.question_text, q.id);
    });

    const responseRows = dto.past_responses
      .map((r) => {
        const qid = qMap.get(r.question_text);
        if (!qid) return null;
        return {
          capsule_id: capsule.id,
          question_id: qid,
          answer: r.answer,
          response_type: 'past' as const,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (responseRows.length > 0) {
      const { error: rErr } = await supabase.from('capsule_responses').insert(responseRows);
      if (rErr) return { id: capsule.id, error: rErr.message };
    }

    return { id: capsule.id, error: null };
  },

  async deleteCapsule(id: string): Promise<{ error: string | null }> {
    const { error } = await supabase.from('capsules').delete().eq('id', id);
    return { error: error?.message ?? null };
  },

  async markCapsuleOpened(id: string): Promise<{ error: string | null }> {
    const { error } = await supabase
      .from('capsules')
      .update({ status: 'opened' })
      .eq('id', id);
    return { error: error?.message ?? null };
  },

  // ----- Responses -----

  async savePresentResponses(
    capsuleId: string,
    dto: SavePresentResponsesDTO
  ): Promise<{ error: string | null }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const rows = dto.responses.map((r) => ({
      capsule_id: capsuleId,
      question_id: r.question_id,
      answer: r.answer,
      response_type: 'present' as const,
    }));

    const { error } = await supabase.from('capsule_responses').insert(rows);
    return { error: error?.message ?? null };
  },

  // ----- Reflections -----

  async createReflection(dto: CreateReflectionDTO): Promise<{ error: string | null }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    // Upsert: if a reflection already exists for this capsule, update it
    const { data: existing } = await supabase
      .from('reflections')
      .select('id')
      .eq('capsule_id', dto.capsule_id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('reflections')
        .update({ content: dto.content, growth_score: dto.growth_score })
        .eq('id', existing.id);
      return { error: error?.message ?? null };
    }

    const { error } = await supabase.from('reflections').insert({
      capsule_id: dto.capsule_id,
      content: dto.content,
      growth_score: dto.growth_score,
    });
    return { error: error?.message ?? null };
  },

  async getReflections(): Promise<(Reflection & { capsule: Capsule })[]> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from('reflections')
      .select('*, capsule:capacules(*)')
      .order('created_at', { ascending: false });
    return (data ?? []) as (Reflection & { capsule: Capsule })[];
  },

  // ----- Dashboard Stats -----

  async getDashboardStats(): Promise<DashboardStats> {
    const capsules = await this.getCapsules();
    let locked = 0;
    let ready = 0;
    let opened = 0;
    for (const c of capsules) {
      const status = getEffectiveStatus(c);
      if (status === 'locked') locked++;
      else if (status === 'ready') ready++;
      else opened++;
    }
    return { total: capsules.length, locked, ready, opened };
  },
};
