
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "ai_cache": {
                  Row: {
                    "created_at": string,"input_hash": string,"kind": string,"result": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"input_hash": string,"kind": string,"result": NonNullable<Json>
                  }
                  Update: {
                    "created_at"?: string,"input_hash"?: string,"kind"?: string,"result"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"ai_jobs": {
                  Row: {
                    "attempts": number,"created_at": string,"finished_at": string | null,"id": string,"input": NonNullable<Json>,"input_hash": string,"kind": string,"last_error": string | null,"next_run_at": string,"result": Json | null,"started_at": string | null,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"input": NonNullable<Json>,"input_hash": string,"kind": string,"last_error"?: string | null,"next_run_at"?: string,"result"?: Json | null,"started_at"?: string | null,"status"?: string,"user_id": string
                  }
                  Update: {
                    "attempts"?: number,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"input"?: NonNullable<Json>,"input_hash"?: string,"kind"?: string,"last_error"?: string | null,"next_run_at"?: string,"result"?: Json | null,"started_at"?: string | null,"status"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ai_jobs_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"ai_usage": {
                  Row: {
                    "calls": number,"created_at": string,"day": string,"model": string
                  }
                  ComputedFields: never
                  Insert: {
                    "calls"?: number,"created_at"?: string,"day": string,"model": string
                  }
                  Update: {
                    "calls"?: number,"created_at"?: string,"day"?: string,"model"?: string
                  }
                  Relationships: [
                    
                  ]
                },"app_config": {
                  Row: {
                    "id": boolean,"latest_version": string,"min_version_code": number,"update_url": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: boolean,"latest_version": string,"min_version_code": number,"update_url"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "id"?: boolean,"latest_version"?: string,"min_version_code"?: number,"update_url"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"attempts": {
                  Row: {
                    "answers": NonNullable<Json>,"band": number | null,"band_is_floor": boolean,"band_pending": boolean,"content_version": number | null,"current_section": number | null,"deadline_at": string | null,"elapsed_seconds": number | null,"feedback_mode": string | null,"id": string,"is_review": boolean,"max_score": number | null,"mode": string,"notes": string | null,"overall_band": number | null,"parent_id": string | null,"parts": (number)[],"program": string,"raw_score": number | null,"scaled_score": Json | null,"section_deadlines": Json | null,"sections": (string)[],"skill": string | null,"started_at": string,"status": string,"submitted_at": string | null,"test_ref": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"band"?: number | null,"band_is_floor"?: boolean,"band_pending"?: boolean,"content_version"?: number | null,"current_section"?: number | null,"deadline_at"?: string | null,"elapsed_seconds"?: number | null,"feedback_mode"?: string | null,"id"?: string,"is_review"?: boolean,"max_score"?: number | null,"mode": string,"notes"?: string | null,"overall_band"?: number | null,"parent_id"?: string | null,"parts"?: (number)[],"program": string,"raw_score"?: number | null,"scaled_score"?: Json | null,"section_deadlines"?: Json | null,"sections"?: (string)[],"skill"?: string | null,"started_at"?: string,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"user_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"band"?: number | null,"band_is_floor"?: boolean,"band_pending"?: boolean,"content_version"?: number | null,"current_section"?: number | null,"deadline_at"?: string | null,"elapsed_seconds"?: number | null,"feedback_mode"?: string | null,"id"?: string,"is_review"?: boolean,"max_score"?: number | null,"mode"?: string,"notes"?: string | null,"overall_band"?: number | null,"parent_id"?: string | null,"parts"?: (number)[],"program"?: string,"raw_score"?: number | null,"scaled_score"?: Json | null,"section_deadlines"?: Json | null,"sections"?: (string)[],"skill"?: string | null,"started_at"?: string,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "attempts_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"badges": {
                  Row: {
                    "code": string,"created_at": string,"earned_at": string,"id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"earned_at"?: string,"id"?: string,"user_id": string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"earned_at"?: string,"id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "badges_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"consents": {
                  Row: {
                    "created_at": string,"granted": boolean,"id": number,"kind": string,"policy_version": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"granted": boolean,"id"?: never,"kind": string,"policy_version": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"granted"?: boolean,"id"?: never,"kind"?: string,"policy_version"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "consents_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"content_reports": {
                  Row: {
                    "created_at": string,"id": string,"note": string,"ref": string,"resolved": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"note": string,"ref": string,"resolved"?: boolean,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"note"?: string,"ref"?: string,"resolved"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "content_reports_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"ielts_profiles": {
                  Row: {
                    "created_at": string,"current_band": number | null,"days_per_week": number,"difficulties": (string)[],"exam_date": string | null,"exam_experience": string | null,"id": number,"minutes_per_day": number,"module": string,"purpose": string | null,"target_l": number | null,"target_overall": number | null,"target_r": number | null,"target_s": number | null,"target_w": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"minutes_per_day"?: number,"module"?: string,"purpose"?: string | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"minutes_per_day"?: number,"module"?: string,"purpose"?: string | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ielts_profiles_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"kind": string,"link": string | null,"read_at": string | null,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"kind": string,"link"?: string | null,"read_at"?: string | null,"title": string,"user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"link"?: string | null,"read_at"?: string | null,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "ai_daily_limit": number,"created_at": string,"display_name": string | null,"id": number,"onboarded_at": string | null,"program": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_daily_limit"?: number,"created_at"?: string,"display_name"?: string | null,"id"?: never,"onboarded_at"?: string | null,"program"?: string,"user_id": string
                  }
                  Update: {
                    "ai_daily_limit"?: number,"created_at"?: string,"display_name"?: string | null,"id"?: never,"onboarded_at"?: string | null,"program"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"streaks": {
                  Row: {
                    "created_at": string,"current": number,"id": number,"last_day": string | null,"longest": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current"?: number,"id"?: never,"last_day"?: string | null,"longest"?: number,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"current"?: number,"id"?: never,"last_day"?: string | null,"longest"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "streaks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"toeic_profiles": {
                  Row: {
                    "created_at": string,"exam_date": string | null,"id": number,"target_score": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"exam_date"?: string | null,"id"?: never,"target_score"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"exam_date"?: string | null,"id"?: never,"target_score"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "toeic_profiles_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"user_settings": {
                  Row: {
                    "created_at": string,"id": number,"locale": string,"paused_until": string | null,"reminder_time": string | null,"send_audio_to_ai": boolean,"theme": string,"timezone": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: never,"locale"?: string,"paused_until"?: string | null,"reminder_time"?: string | null,"send_audio_to_ai"?: boolean,"theme"?: string,"timezone"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: never,"locale"?: string,"paused_until"?: string | null,"reminder_time"?: string | null,"send_audio_to_ai"?: boolean,"theme"?: string,"timezone"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_settings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"xp_events": {
                  Row: {
                    "amount": number,"created_at": string,"id": string,"kind": string,"ref": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"id"?: string,"kind": string,"ref"?: string | null,"user_id": string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"id"?: string,"kind"?: string,"ref"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "xp_events_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "xp_total":
{ Args: { "p_user": string }; Returns: number
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
