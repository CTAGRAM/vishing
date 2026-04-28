export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          phone_hash: string | null
          region_code: string | null
          language_preference: string
          sensitivity_level: string
          cti_opt_in: boolean
          family_guardian_opt_in: boolean
          plan_tier: string
          plan_expires_at: string | null
          onboarding_completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          phone_hash?: string | null
          region_code?: string | null
          language_preference?: string
          sensitivity_level?: string
          cti_opt_in?: boolean
          family_guardian_opt_in?: boolean
          plan_tier?: string
          plan_expires_at?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          phone_hash?: string | null
          region_code?: string | null
          language_preference?: string
          sensitivity_level?: string
          cti_opt_in?: boolean
          family_guardian_opt_in?: boolean
          plan_tier?: string
          plan_expires_at?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      sessions: {
        Row: {
          id: string
          user_id: string
          started_at: string
          ended_at: string | null
          duration_seconds: number | null
          peak_risk_score: number | null
          final_risk_level: string | null
          attack_classification: string | null
          cam_states_visited: string[] | null
          categories_detected: string[] | null
          intervention_triggered: boolean
          user_action: string | null
          is_reported_to_cti: boolean
          session_mode: string
          language_detected: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          started_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          peak_risk_score?: number | null
          final_risk_level?: string | null
          attack_classification?: string | null
          cam_states_visited?: string[] | null
          categories_detected?: string[] | null
          intervention_triggered?: boolean
          user_action?: string | null
          is_reported_to_cti?: boolean
          session_mode?: string
          language_detected?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          started_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          peak_risk_score?: number | null
          final_risk_level?: string | null
          attack_classification?: string | null
          cam_states_visited?: string[] | null
          categories_detected?: string[] | null
          intervention_triggered?: boolean
          user_action?: string | null
          is_reported_to_cti?: boolean
          session_mode?: string
          language_detected?: string
          created_at?: string
        }
      }
      threat_signals: {
        Row: {
          id: string
          session_id: string
          category: string
          detected_at_seconds: number | null
          detection_layer: string | null
          weight_applied: number | null
          cam_state_at_detection: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          category: string
          detected_at_seconds?: number | null
          detection_layer?: string | null
          weight_applied?: number | null
          cam_state_at_detection?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          category?: string
          detected_at_seconds?: number | null
          detection_layer?: string | null
          weight_applied?: number | null
          cam_state_at_detection?: string | null
          created_at?: string
        }
      }
    }
  }
}
