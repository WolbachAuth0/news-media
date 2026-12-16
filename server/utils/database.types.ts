// Hand-authored to match supabase/schema.sql. Shaped like the Supabase CLI's
// `gen types typescript` output so it can be swapped for a generated file later
// without touching call sites.

export type Json
  = | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          slug: string
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          slug: string
          name: string
          sort_order: number
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      articles: {
        Row: {
          id: string
          category_id: string
          slug: string
          title: string
          teaser: string
          body: string
          published_at: string
          created_at: string
        }
        Insert: {
          id?: string
          category_id: string
          slug: string
          title: string
          teaser: string
          body: string
          published_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          category_id?: string
          slug?: string
          title?: string
          teaser?: string
          body?: string
          published_at?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'articles_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          }
        ]
      }
      article_reads: {
        Row: {
          id: string
          article_id: string
          owner_sub: string
          read_at: string
        }
        Insert: {
          id?: string
          article_id: string
          owner_sub: string
          read_at?: string
        }
        Update: {
          id?: string
          article_id?: string
          owner_sub?: string
          read_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'article_reads_article_id_fkey'
            columns: ['article_id']
            isOneToOne: false
            referencedRelation: 'articles'
            referencedColumns: ['id']
          }
        ]
      }
      bookmarks: {
        Row: {
          id: string
          article_id: string
          user_sub: string
          created_at: string
        }
        Insert: {
          id?: string
          article_id: string
          user_sub: string
          created_at?: string
        }
        Update: {
          id?: string
          article_id?: string
          user_sub?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'bookmarks_article_id_fkey'
            columns: ['article_id']
            isOneToOne: false
            referencedRelation: 'articles'
            referencedColumns: ['id']
          }
        ]
      }
      comments: {
        Row: {
          id: string
          article_id: string
          user_sub: string
          author_name: string
          body: string
          created_at: string
        }
        Insert: {
          id?: string
          article_id: string
          user_sub: string
          author_name: string
          body: string
          created_at?: string
        }
        Update: {
          id?: string
          article_id?: string
          user_sub?: string
          author_name?: string
          body?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comments_article_id_fkey'
            columns: ['article_id']
            isOneToOne: false
            referencedRelation: 'articles'
            referencedColumns: ['id']
          }
        ]
      }
      user_subscriptions: {
        Row: {
          sub: string
          is_subscribed: boolean
          subscribed_at: string | null
          updated_at: string
        }
        Insert: {
          sub: string
          is_subscribed?: boolean
          subscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          sub?: string
          is_subscribed?: boolean
          subscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      check_and_record_read: {
        Args: {
          p_owner_sub: string
          p_article_id: string
          p_limit: number
        }
        Returns: {
          allowed: boolean
          already_unlocked: boolean
          read_count: number
        }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
