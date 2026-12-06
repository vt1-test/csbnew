export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'learner' | 'instructor' | 'admin';
export type ActivityType =
  | 'glossary'
  | 'flashcards'
  | 'quiz'
  | 'matching'
  | 'crossword'
  | 'adventure';
export type CourseStatus = 'draft' | 'published' | 'archived';

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  organisation: string | null;
  created_at: string;
  updated_at: string;
  last_seen_at: string | null;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  status: CourseStatus;
  pass_mark: number;
  certificate_enabled: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Term = {
  id: string;
  course_id: string;
  term: string;
  definition: string;
  answer_key: string;
  sort_order: number;
  crossword_eligible: boolean;
  created_at: string;
  updated_at: string;
};

export type Attempt = {
  id: string;
  user_id: string;
  course_id: string;
  activity: ActivityType;
  score: number;
  correct: number;
  total: number;
  duration_seconds: number;
  passed: boolean;
  detail: Json | null;
  started_at: string;
  completed_at: string;
};

export type Progress = {
  user_id: string;
  course_id: string;
  activity: ActivityType;
  best_score: number;
  attempts_count: number;
  last_attempt_at: string | null;
  completed: boolean;
};

export type Certificate = {
  id: string;
  user_id: string;
  course_id: string;
  verify_code: string;
  issued_at: string;
  final_score: number;
  pdf_path: string | null;
};

export type CrosswordPuzzle = {
  id: string;
  course_id: string;
  title: string;
  rows: number;
  cols: number;
  layout: Json;
  seed: number;
  is_active: boolean;
  created_at: string;
};

export type Enrollment = {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
};

export type AuditLogEntry = {
  id: number;
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  payload: Json | null;
  created_at: string;
};

export type AdminStats = {
  users: number;
  courses: number;
  attempts_7d: number;
  certificates: number;
  avg_score: number;
  by_activity: Record<string, number> | null;
};

export type CertificateVerification = {
  full_name: string | null;
  course_title: string;
  issued_at: string;
  final_score: number;
};

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row, Insert, Update, Relationships extends Relationship[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: '12' };
  public: {
    Tables: {
      profiles: Table<
        Profile,
        {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          organisation?: string | null;
          created_at?: string;
          updated_at?: string;
          last_seen_at?: string | null;
        },
        Partial<Omit<Profile, 'id' | 'created_at'>>
      >;
      courses: Table<
        Course,
        {
          id?: string;
          slug: string;
          title: string;
          description?: string | null;
          cover_url?: string | null;
          status?: CourseStatus;
          pass_mark?: number;
          certificate_enabled?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<Course, 'id' | 'created_at'>>,
        [
          {
            foreignKeyName: 'courses_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ]
      >;
      terms: Table<
        Term,
        {
          id?: string;
          course_id: string;
          term: string;
          definition: string;
          sort_order?: number;
          crossword_eligible?: boolean;
          created_at?: string;
          updated_at?: string;
        },
        Partial<Omit<Term, 'id' | 'answer_key' | 'created_at'>>,
        [
          {
            foreignKeyName: 'terms_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      crossword_puzzles: Table<
        CrosswordPuzzle,
        {
          id?: string;
          course_id: string;
          title?: string;
          rows: number;
          cols: number;
          layout: Json;
          seed: number;
          is_active?: boolean;
          created_at?: string;
        },
        Partial<Omit<CrosswordPuzzle, 'id' | 'created_at'>>,
        [
          {
            foreignKeyName: 'crossword_puzzles_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      enrollments: Table<
        Enrollment,
        {
          id?: string;
          user_id: string;
          course_id: string;
          enrolled_at?: string;
          completed_at?: string | null;
        },
        Partial<Omit<Enrollment, 'id' | 'user_id' | 'course_id'>>,
        [
          {
            foreignKeyName: 'enrollments_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enrollments_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      attempts: Table<
        Attempt,
        {
          id?: string;
          user_id: string;
          course_id: string;
          activity: ActivityType;
          score: number;
          correct?: number;
          total?: number;
          duration_seconds?: number;
          passed?: boolean;
          detail?: Json | null;
          started_at?: string;
          completed_at?: string;
        },
        Partial<Omit<Attempt, 'id' | 'user_id' | 'course_id'>>,
        [
          {
            foreignKeyName: 'attempts_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempts_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      progress: Table<
        Progress,
        {
          user_id: string;
          course_id: string;
          activity: ActivityType;
          best_score?: number;
          attempts_count?: number;
          last_attempt_at?: string | null;
          completed?: boolean;
        },
        Partial<Omit<Progress, 'user_id' | 'course_id' | 'activity'>>,
        [
          {
            foreignKeyName: 'progress_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'progress_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      certificates: Table<
        Certificate,
        {
          id?: string;
          user_id: string;
          course_id: string;
          verify_code?: string;
          issued_at?: string;
          final_score: number;
          pdf_path?: string | null;
        },
        Partial<Omit<Certificate, 'id' | 'user_id' | 'course_id'>>,
        [
          {
            foreignKeyName: 'certificates_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'certificates_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ]
      >;
      audit_log: Table<
        AuditLogEntry,
        {
          id?: number;
          actor_id?: string | null;
          action: string;
          entity: string;
          entity_id?: string | null;
          payload?: Json | null;
          created_at?: string;
        },
        Partial<Omit<AuditLogEntry, 'id' | 'created_at'>>,
        [
          {
            foreignKeyName: 'audit_log_actor_id_fkey';
            columns: ['actor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ]
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      verify_certificate: {
        Args: { p_code: string };
        Returns: CertificateVerification[];
      };
      admin_stats: {
        Args: Record<string, never>;
        Returns: AdminStats;
      };
      is_staff: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      activity_type: ActivityType;
      course_status: CourseStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
