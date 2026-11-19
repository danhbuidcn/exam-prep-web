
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
                },"dictation_attempts": {
                  Row: {
                    "accuracy": number | null,"content_version": number,"created_at": string,"current_index": number,"finished_at": string | null,"hints": number[],"id": string,"item_ref": string,"mode": string,"results": NonNullable<Json>,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accuracy"?: number | null,"content_version"?: number,"created_at"?: string,"current_index"?: number,"finished_at"?: string | null,"hints"?: number[],"id"?: string,"item_ref": string,"mode": string,"results"?: NonNullable<Json>,"user_id": string
                  }
                  Update: {
                    "accuracy"?: number | null,"content_version"?: number,"created_at"?: string,"current_index"?: number,"finished_at"?: string | null,"hints"?: number[],"id"?: string,"item_ref"?: string,"mode"?: string,"results"?: NonNullable<Json>,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dictation_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"dictation_hint_days": {
                  Row: {
                    "hints": number,"item_ref": string,"sentence_index": number,"used_on": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hints"?: number,"item_ref": string,"sentence_index": number,"used_on": string,"user_id": string
                  }
                  Update: {
                    "hints"?: number,"item_ref"?: string,"sentence_index"?: number,"used_on"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dictation_hint_days_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"dictation_seen": {
                  Row: {
                    "attempt_id": string,"created_at": string,"item_ref": string,"seen_on": string,"sentence_index": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt_id": string,"created_at"?: string,"item_ref": string,"seen_on"?: string,"sentence_index": number,"user_id": string
                  }
                  Update: {
                    "attempt_id"?: string,"created_at"?: string,"item_ref"?: string,"seen_on"?: string,"sentence_index"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dictation_seen_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"grammar_checks": {
                  Row: {
                    "answers": NonNullable<Json>,"created_at": string,"finished_at": string | null,"id": string,"reached_tier": string | null,"start_tier": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"reached_tier"?: string | null,"start_tier": string,"user_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"reached_tier"?: string | null,"start_tier"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "grammar_checks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"grammar_mistakes": {
                  Row: {
                    "created_at": string,"exercise_ref": string,"id": string,"lesson_ref": string,"resolved_at": string | null,"user_answer": string,"user_id": string,"wrong_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"exercise_ref": string,"id"?: string,"lesson_ref": string,"resolved_at"?: string | null,"user_answer": string,"user_id": string,"wrong_count"?: number
                  }
                  Update: {
                    "created_at"?: string,"exercise_ref"?: string,"id"?: string,"lesson_ref"?: string,"resolved_at"?: string | null,"user_answer"?: string,"user_id"?: string,"wrong_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "grammar_mistakes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"grammar_progress": {
                  Row: {
                    "answers": NonNullable<Json>,"completed_at": string | null,"content_version": number,"correct_count": number,"created_at": string,"current_index": number,"id": string,"lesson_ref": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"content_version"?: number,"correct_count"?: number,"created_at"?: string,"current_index"?: number,"id"?: string,"lesson_ref": string,"user_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"content_version"?: number,"correct_count"?: number,"created_at"?: string,"current_index"?: number,"id"?: string,"lesson_ref"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "grammar_progress_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"ielts_profiles": {
                  Row: {
                    "created_at": string,"current_band": number | null,"days_per_week": number,"difficulties": (string)[],"exam_date": string | null,"exam_experience": string | null,"id": number,"milestone_ext": number[],"minutes_per_day": number,"module": string,"plan_start_date": string | null,"purpose": string | null,"road_start_unit": number | null,"target_l": number | null,"target_overall": number | null,"target_r": number | null,"target_s": number | null,"target_w": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"milestone_ext"?: number[],"minutes_per_day"?: number,"module"?: string,"plan_start_date"?: string | null,"purpose"?: string | null,"road_start_unit"?: number | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"milestone_ext"?: number[],"minutes_per_day"?: number,"module"?: string,"plan_start_date"?: string | null,"purpose"?: string | null,"road_start_unit"?: number | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id"?: string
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
                },"plan_items": {
                  Row: {
                    "content_parts": number[],"content_ref": string | null,"content_title": string | null,"content_type": string | null,"created_at": string,"day": string,"done_at": string | null,"id": string,"kind": string,"minutes": number,"optional": boolean,"plan_id": string,"position": number,"question_type": string | null,"skill": string | null,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content_parts"?: number[],"content_ref"?: string | null,"content_title"?: string | null,"content_type"?: string | null,"created_at"?: string,"day": string,"done_at"?: string | null,"id"?: string,"kind": string,"minutes": number,"optional"?: boolean,"plan_id": string,"position": number,"question_type"?: string | null,"skill"?: string | null,"status"?: string,"user_id": string
                  }
                  Update: {
                    "content_parts"?: number[],"content_ref"?: string | null,"content_title"?: string | null,"content_type"?: string | null,"created_at"?: string,"day"?: string,"done_at"?: string | null,"id"?: string,"kind"?: string,"minutes"?: number,"optional"?: boolean,"plan_id"?: string,"position"?: number,"question_type"?: string | null,"skill"?: string | null,"status"?: string,"user_id"?: string
                  }
                  Relationships: []
                },"plans": {
                  Row: {
                    "created_at": string,"focus_skill": string | null,"id": string,"is_extension": boolean,"milestone": number | null,"program": string,"tier": string,"user_id": string,"week_index": number,"week_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"focus_skill"?: string | null,"id"?: string,"is_extension"?: boolean,"milestone"?: number | null,"program"?: string,"tier": string,"user_id": string,"week_index": number,"week_start": string
                  }
                  Update: {
                    "created_at"?: string,"focus_skill"?: string | null,"id"?: string,"is_extension"?: boolean,"milestone"?: number | null,"program"?: string,"tier"?: string,"user_id"?: string,"week_index"?: number,"week_start"?: string
                  }
                  Relationships: []
                },"user_group_progress": {
                  Row: {
                    "completed_at": string,"created_at": string,"first_try_correct": number,"group_slug": string,"id": string,"program": string,"questions": number,"user_id": string,"words": number
                  }
                  ComputedFields: never
                  Insert: {
                    "completed_at"?: string,"created_at"?: string,"first_try_correct"?: number,"group_slug": string,"id"?: string,"program"?: string,"questions"?: number,"user_id": string,"words"?: number
                  }
                  Update: {
                    "completed_at"?: string,"created_at"?: string,"first_try_correct"?: number,"group_slug"?: string,"id"?: string,"program"?: string,"questions"?: number,"user_id"?: string,"words"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_group_progress_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"road_item_progress": {
                  Row: {
                    "created_at": string,"done_at": string,"id": string,"item_key": string,"kind": string,"program": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done_at"?: string,"id"?: string,"item_key": string,"kind": string,"program"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"done_at"?: string,"id"?: string,"item_key"?: string,"kind"?: string,"program"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "road_item_progress_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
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
                },"review_logs": {
                  Row: {
                    "card_id": string,"correct": boolean,"created_at": string,"exercise": string,"id": string,"rating": number,"reviewed_at": string,"session_id": string | null,"used_hint": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "card_id": string,"correct": boolean,"created_at"?: string,"exercise": string,"id"?: string,"rating": number,"reviewed_at"?: string,"session_id"?: string | null,"used_hint"?: boolean,"user_id": string
                  }
                  Update: {
                    "card_id"?: string,"correct"?: boolean,"created_at"?: string,"exercise"?: string,"id"?: string,"rating"?: number,"reviewed_at"?: string,"session_id"?: string | null,"used_hint"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "review_logs_card_id_fkey"
      columns: ["card_id"]
isOneToOne: false
      referencedRelation: "srs_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "review_logs_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"srs_cards": {
                  Row: {
                    "created_at": string,"difficulty": number,"direction": string,"due": string,"elapsed_days": number,"id": string,"lapses": number,"last_review": string | null,"reps": number,"scheduled_days": number,"stability": number,"state": string,"user_id": string,"user_word_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"difficulty"?: number,"direction": string,"due"?: string,"elapsed_days"?: number,"id"?: string,"lapses"?: number,"last_review"?: string | null,"reps"?: number,"scheduled_days"?: number,"stability"?: number,"state"?: string,"user_id": string,"user_word_id": string
                  }
                  Update: {
                    "created_at"?: string,"difficulty"?: number,"direction"?: string,"due"?: string,"elapsed_days"?: number,"id"?: string,"lapses"?: number,"last_review"?: string | null,"reps"?: number,"scheduled_days"?: number,"stability"?: number,"state"?: string,"user_id"?: string,"user_word_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "srs_cards_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "srs_cards_user_word_id_fkey"
      columns: ["user_word_id"]
isOneToOne: false
      referencedRelation: "user_words"
      referencedColumns: ["id"]
    }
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
                },"user_ideas": {
                  Row: {
                    "created_at": string,"id": string,"idea_ref": string | null,"text": string,"topic": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"idea_ref"?: string | null,"text": string,"topic"?: string | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"idea_ref"?: string | null,"text"?: string,"topic"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_ideas_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"user_settings": {
                  Row: {
                    "created_at": string,"grammar_explain_lang": string,"id": number,"locale": string,"reminder_time": string | null,"send_audio_to_ai": boolean,"theme": string,"timezone": string,"user_id": string,"vocab_batch": number,"vocab_exercises": (string)[],"vocab_mode": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"grammar_explain_lang"?: string,"id"?: never,"locale"?: string,"reminder_time"?: string | null,"send_audio_to_ai"?: boolean,"theme"?: string,"timezone"?: string,"user_id": string,"vocab_batch"?: number,"vocab_exercises"?: (string)[],"vocab_mode"?: string
                  }
                  Update: {
                    "created_at"?: string,"grammar_explain_lang"?: string,"id"?: never,"locale"?: string,"reminder_time"?: string | null,"send_audio_to_ai"?: boolean,"theme"?: string,"timezone"?: string,"user_id"?: string,"vocab_batch"?: number,"vocab_exercises"?: (string)[],"vocab_mode"?: string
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
                },"user_words": {
                  Row: {
                    "content_ref": string | null,"contexts": (string)[],"created_at": string,"custom_meaning_vi": string | null,"custom_text": string | null,"id": string,"kind": string,"source": string,"source_ref": string | null,"source_title": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content_ref"?: string | null,"contexts"?: (string)[],"created_at"?: string,"custom_meaning_vi"?: string | null,"custom_text"?: string | null,"id"?: string,"kind"?: string,"source": string,"source_ref"?: string | null,"source_title"?: string | null,"user_id": string
                  }
                  Update: {
                    "content_ref"?: string | null,"contexts"?: (string)[],"created_at"?: string,"custom_meaning_vi"?: string | null,"custom_text"?: string | null,"id"?: string,"kind"?: string,"source"?: string,"source_ref"?: string | null,"source_title"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_words_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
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
            "award_xp":
{ Args: { "p_user": string; "p_kind": string; "p_amount": number; "p_ref": string | null }; Returns: Json
                           }
            "dictation_add_hint":
{ Args: { "p_attempt": string; "p_index": number; "p_amount"?: number }; Returns: number
                           }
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
