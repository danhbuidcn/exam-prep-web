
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
                },"ai_keys": {
                  Row: {
                    "active": boolean,"base_url": string | null,"created_at": string,"id": string,"key_cipher": string,"key_last4": string,"model": string,"provider": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"base_url"?: string | null,"created_at"?: string,"id"?: string,"key_cipher": string,"key_last4": string,"model": string,"provider": string,"user_id": string
                  }
                  Update: {
                    "active"?: boolean,"base_url"?: string | null,"created_at"?: string,"id"?: string,"key_cipher"?: string,"key_last4"?: string,"model"?: string,"provider"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ai_keys_user_id_fkey"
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
                    "answers": NonNullable<Json>,"band": number | null,"band_is_floor": boolean,"band_pending": boolean,"content_version": number | null,"current_section": number | null,"deadline_at": string | null,"elapsed_seconds": number | null,"feedback_mode": string | null,"id": string,"is_review": boolean,"max_score": number | null,"mode": string,"notes": string | null,"overall_band": number | null,"parent_id": string | null,"parts": number[],"program": string,"raw_score": number | null,"scaled_score": Json | null,"section_deadlines": Json | null,"sections": (string)[],"skill": string | null,"started_at": string,"status": string,"submitted_at": string | null,"test_ref": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"band"?: number | null,"band_is_floor"?: boolean,"band_pending"?: boolean,"content_version"?: number | null,"current_section"?: number | null,"deadline_at"?: string | null,"elapsed_seconds"?: number | null,"feedback_mode"?: string | null,"id"?: string,"is_review"?: boolean,"max_score"?: number | null,"mode": string,"notes"?: string | null,"overall_band"?: number | null,"parent_id"?: string | null,"parts"?: number[],"program": string,"raw_score"?: number | null,"scaled_score"?: Json | null,"section_deadlines"?: Json | null,"sections"?: (string)[],"skill"?: string | null,"started_at"?: string,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"user_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"band"?: number | null,"band_is_floor"?: boolean,"band_pending"?: boolean,"content_version"?: number | null,"current_section"?: number | null,"deadline_at"?: string | null,"elapsed_seconds"?: number | null,"feedback_mode"?: string | null,"id"?: string,"is_review"?: boolean,"max_score"?: number | null,"mode"?: string,"notes"?: string | null,"overall_band"?: number | null,"parent_id"?: string | null,"parts"?: number[],"program"?: string,"raw_score"?: number | null,"scaled_score"?: Json | null,"section_deadlines"?: Json | null,"sections"?: (string)[],"skill"?: string | null,"started_at"?: string,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"user_id"?: string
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
                },"feedback": {
                  Row: {
                    "ai_job_id": string | null,"attempt_id": string | null,"created_at": string,"id": string,"kind": string,"lang": string,"overall": number | null,"result": NonNullable<Json>,"skill": string,"user_id": string,"writing_submission_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_job_id"?: string | null,"attempt_id"?: string | null,"created_at"?: string,"id"?: string,"kind": string,"lang"?: string,"overall"?: number | null,"result": NonNullable<Json>,"skill": string,"user_id": string,"writing_submission_id"?: string | null
                  }
                  Update: {
                    "ai_job_id"?: string | null,"attempt_id"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"lang"?: string,"overall"?: number | null,"result"?: NonNullable<Json>,"skill"?: string,"user_id"?: string,"writing_submission_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "feedback_ai_job_id_fkey"
      columns: ["ai_job_id"]
isOneToOne: false
      referencedRelation: "ai_jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "feedback_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: true
      referencedRelation: "speaking_attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "feedback_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "feedback_writing_submission_id_fkey"
      columns: ["writing_submission_id"]
isOneToOne: true
      referencedRelation: "writing_submissions"
      referencedColumns: ["id"]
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
                    "created_at": string,"current_band": number | null,"days_per_week": number,"difficulties": (string)[],"exam_date": string | null,"exam_experience": string | null,"id": number,"milestone_ext": number[],"minutes_per_day": number,"module": string,"plan_start_date": string | null,"purpose": string | null,"road_pace": number,"road_start_day": number | null,"road_start_unit": number | null,"target_l": number | null,"target_overall": number | null,"target_r": number | null,"target_s": number | null,"target_w": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"milestone_ext"?: number[],"minutes_per_day"?: number,"module"?: string,"plan_start_date"?: string | null,"purpose"?: string | null,"road_pace"?: number,"road_start_day"?: number | null,"road_start_unit"?: number | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"current_band"?: number | null,"days_per_week"?: number,"difficulties"?: (string)[],"exam_date"?: string | null,"exam_experience"?: string | null,"id"?: never,"milestone_ext"?: number[],"minutes_per_day"?: number,"module"?: string,"plan_start_date"?: string | null,"purpose"?: string | null,"road_pace"?: number,"road_start_day"?: number | null,"road_start_unit"?: number | null,"target_l"?: number | null,"target_overall"?: number | null,"target_r"?: number | null,"target_s"?: number | null,"target_w"?: number | null,"user_id"?: string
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
                },"shadowing_user_audio": {
                  Row: {
                    "audio_path": string,"created_at": string,"duration_seconds": number,"id": string,"sentences": Json,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audio_path": string,"created_at"?: string,"duration_seconds": number,"id"?: string,"sentences": Json,"title": string,"user_id": string
                  }
                  Update: {
                    "audio_path"?: string,"created_at"?: string,"duration_seconds"?: number,"id"?: string,"sentences"?: Json,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shadowing_user_audio_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"pronunciation_progress": {
                  Row: {
                    "best_percent": number,"created_at": string,"id": string,"last_percent": number,"passed_at": string | null,"step_code": string,"step_ref": string,"tries": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "best_percent": number,"created_at"?: string,"id"?: string,"last_percent": number,"passed_at"?: string | null,"step_code": string,"step_ref": string,"tries"?: number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "best_percent"?: number,"created_at"?: string,"id"?: string,"last_percent"?: number,"passed_at"?: string | null,"step_code"?: string,"step_ref"?: string,"tries"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pronunciation_progress_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"pronunciation_attempts": {
                  Row: {
                    "answers": NonNullable<Json>,"content_version": number,"created_at": string,"finished_at": string | null,"id": string,"item_refs": string[],"passed": boolean | null,"percent": number | null,"step_code": string,"step_ref": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"content_version"?: number,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"item_refs": string[],"passed"?: boolean | null,"percent"?: number | null,"step_code": string,"step_ref": string,"user_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"content_version"?: number,"created_at"?: string,"finished_at"?: string | null,"id"?: string,"item_refs"?: string[],"passed"?: boolean | null,"percent"?: number | null,"step_code"?: string,"step_ref"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pronunciation_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"pronunciation_mistakes": {
                  Row: {
                    "created_at": string,"fixed_at": string | null,"id": string,"item_ref": string,"label": string,"last_wrong_at": string,"step_code": string,"unit_no": number,"user_id": string,"wrong_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"fixed_at"?: string | null,"id"?: string,"item_ref": string,"label": string,"last_wrong_at"?: string,"step_code": string,"unit_no": number,"user_id": string,"wrong_count"?: number
                  }
                  Update: {
                    "created_at"?: string,"fixed_at"?: string | null,"id"?: string,"item_ref"?: string,"label"?: string,"last_wrong_at"?: string,"step_code"?: string,"unit_no"?: number,"user_id"?: string,"wrong_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "pronunciation_mistakes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"road_milestone_checks": {
                  Row: {
                    "attempt": number,"bands": Json,"created_at": string,"focus_skills": string[],"id": string,"low_skills": string[],"milestone": number,"overall": number,"passed": boolean,"program": string,"target": number,"user_id": string,"words": number,"words_missing": number,"words_needed": number
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt": number,"bands": Json,"created_at"?: string,"focus_skills"?: string[],"id"?: string,"low_skills"?: string[],"milestone": number,"overall": number,"passed": boolean,"program"?: string,"target": number,"user_id": string,"words": number,"words_missing"?: number,"words_needed": number
                  }
                  Update: {
                    "attempt"?: number,"bands"?: Json,"created_at"?: string,"focus_skills"?: string[],"id"?: string,"low_skills"?: string[],"milestone"?: number,"overall"?: number,"passed"?: boolean,"program"?: string,"target"?: number,"user_id"?: string,"words"?: number,"words_missing"?: number,"words_needed"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "road_milestone_checks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"road_unit_exams": {
                  Row: {
                    "created_at": string,"finished_at": string | null,"id": string,"passed": boolean | null,"program": string,"questions": Json,"score": number | null,"total": number,"unit": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"finished_at"?: string | null,"id"?: string,"passed"?: boolean | null,"program"?: string,"questions": Json,"score"?: number | null,"total": number,"unit": number,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"finished_at"?: string | null,"id"?: string,"passed"?: boolean | null,"program"?: string,"questions"?: Json,"score"?: number | null,"total"?: number,"unit"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "road_unit_exams_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"topic_lesson_progress": {
                  Row: {
                    "answers": Json,"completed_at": string | null,"item_id": string,"lesson_index": number,"step": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: Json,"completed_at"?: string | null,"item_id": string,"lesson_index": number,"step"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "answers"?: Json,"completed_at"?: string | null,"item_id"?: string,"lesson_index"?: number,"step"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_lesson_progress_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"short_writing_attempts": {
                  Row: {
                    "ai_job_id": string | null,"created_at": string,"id": string,"mode": string,"result": Json | null,"saved_at": string | null,"score": number | null,"status": string,"submitted_at": string | null,"text": string,"unit": number,"user_id": string,"variant": number,"word_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_job_id"?: string | null,"created_at"?: string,"id"?: string,"mode": string,"result"?: Json | null,"saved_at"?: string | null,"score"?: number | null,"status"?: string,"submitted_at"?: string | null,"text"?: string,"unit": number,"user_id": string,"variant"?: number,"word_count"?: number
                  }
                  Update: {
                    "ai_job_id"?: string | null,"created_at"?: string,"id"?: string,"mode"?: string,"result"?: Json | null,"saved_at"?: string | null,"score"?: number | null,"status"?: string,"submitted_at"?: string | null,"text"?: string,"unit"?: number,"user_id"?: string,"variant"?: number,"word_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "short_writing_attempts_user_id_fkey"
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
                  Relationships: [
                    {
      foreignKeyName: "plan_items_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_items_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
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
                  Relationships: [
                    {
      foreignKeyName: "plans_user_id_fkey"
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
                },"rewrite_attempts": {
                  Row: {
                    "ai_job_id": string | null,"audio_path": string | null,"card_key": string,"created_at": string,"feedback_id": string,"fixed_count": number,"id": string,"input_mode": string,"revealed": boolean,"text": string | null,"total": number,"user_id": string,"xp_awarded": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_job_id"?: string | null,"audio_path"?: string | null,"card_key": string,"created_at"?: string,"feedback_id": string,"fixed_count"?: number,"id"?: string,"input_mode": string,"revealed"?: boolean,"text"?: string | null,"total"?: number,"user_id": string,"xp_awarded"?: boolean
                  }
                  Update: {
                    "ai_job_id"?: string | null,"audio_path"?: string | null,"card_key"?: string,"created_at"?: string,"feedback_id"?: string,"fixed_count"?: number,"id"?: string,"input_mode"?: string,"revealed"?: boolean,"text"?: string | null,"total"?: number,"user_id"?: string,"xp_awarded"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "rewrite_attempts_ai_job_id_fkey"
      columns: ["ai_job_id"]
isOneToOne: false
      referencedRelation: "ai_jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewrite_attempts_feedback_id_fkey"
      columns: ["feedback_id"]
isOneToOne: false
      referencedRelation: "feedback"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rewrite_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"speaking_attempts": {
                  Row: {
                    "ai_job_id": string | null,"created_at": string,"id": string,"kind": string,"origin": string,"parts": number[],"prompt_ref": string | null,"status": string,"submitted_at": string | null,"test_ref": string | null,"topic": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_job_id"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"origin"?: string,"parts": number[],"prompt_ref"?: string | null,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"topic"?: string | null,"user_id": string
                  }
                  Update: {
                    "ai_job_id"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"origin"?: string,"parts"?: number[],"prompt_ref"?: string | null,"status"?: string,"submitted_at"?: string | null,"test_ref"?: string | null,"topic"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "speaking_attempts_ai_job_id_fkey"
      columns: ["ai_job_id"]
isOneToOne: false
      referencedRelation: "ai_jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "speaking_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"speaking_submissions": {
                  Row: {
                    "answer_index": number,"attempt_id": string,"audio_path": string | null,"content_version": number,"created_at": string,"duration_ms": number | null,"id": string,"metrics": Json | null,"origin": string,"part": number,"prompt_ref": string | null,"question": string | null,"status": string,"transcript": string | null,"user_id": string,"words": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "answer_index": number,"attempt_id": string,"audio_path"?: string | null,"content_version"?: number,"created_at"?: string,"duration_ms"?: number | null,"id"?: string,"metrics"?: Json | null,"origin"?: string,"part": number,"prompt_ref"?: string | null,"question"?: string | null,"status": string,"transcript"?: string | null,"user_id": string,"words"?: Json | null
                  }
                  Update: {
                    "answer_index"?: number,"attempt_id"?: string,"audio_path"?: string | null,"content_version"?: number,"created_at"?: string,"duration_ms"?: number | null,"id"?: string,"metrics"?: Json | null,"origin"?: string,"part"?: number,"prompt_ref"?: string | null,"question"?: string | null,"status"?: string,"transcript"?: string | null,"user_id"?: string,"words"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "speaking_submissions_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "speaking_attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "speaking_submissions_user_id_fkey"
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
                },"writing_attempts": {
                  Row: {
                    "created_at": string,"id": string,"module": string,"origin": string,"scope": string,"status": string,"submitted_at": string | null,"tasks": number[],"test_ref": string,"time_spent_seconds": number | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"module"?: string,"origin"?: string,"scope": string,"status"?: string,"submitted_at"?: string | null,"tasks": number[],"test_ref": string,"time_spent_seconds"?: number | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"module"?: string,"origin"?: string,"scope"?: string,"status"?: string,"submitted_at"?: string | null,"tasks"?: number[],"test_ref"?: string,"time_spent_seconds"?: number | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "writing_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"writing_speaking_mistakes": {
                  Row: {
                    "count": number,"created_at": string,"criterion": string,"feedback_id": string | null,"id": string,"last_fix": string | null,"last_quote": string | null,"last_seen_at": string,"skill": string,"type": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number,"created_at"?: string,"criterion": string,"feedback_id"?: string | null,"id"?: string,"last_fix"?: string | null,"last_quote"?: string | null,"last_seen_at"?: string,"skill": string,"type": string,"user_id": string
                  }
                  Update: {
                    "count"?: number,"created_at"?: string,"criterion"?: string,"feedback_id"?: string | null,"id"?: string,"last_fix"?: string | null,"last_quote"?: string | null,"last_seen_at"?: string,"skill"?: string,"type"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "writing_speaking_mistakes_feedback_id_fkey"
      columns: ["feedback_id"]
isOneToOne: false
      referencedRelation: "feedback"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "writing_speaking_mistakes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["user_id"]
    }
                  ]
                },"writing_submissions": {
                  Row: {
                    "ai_job_id": string | null,"attempt_id": string,"content_version": number,"created_at": string,"id": string,"origin": string,"prompt_ref": string,"saved_at": string | null,"status": string,"submitted_at": string | null,"task": number,"text": string,"time_spent_seconds": number | null,"user_id": string,"word_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_job_id"?: string | null,"attempt_id": string,"content_version"?: number,"created_at"?: string,"id"?: string,"origin"?: string,"prompt_ref": string,"saved_at"?: string | null,"status"?: string,"submitted_at"?: string | null,"task": number,"text"?: string,"time_spent_seconds"?: number | null,"user_id": string,"word_count"?: number
                  }
                  Update: {
                    "ai_job_id"?: string | null,"attempt_id"?: string,"content_version"?: number,"created_at"?: string,"id"?: string,"origin"?: string,"prompt_ref"?: string,"saved_at"?: string | null,"status"?: string,"submitted_at"?: string | null,"task"?: number,"text"?: string,"time_spent_seconds"?: number | null,"user_id"?: string,"word_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "writing_submissions_ai_job_id_fkey"
      columns: ["ai_job_id"]
isOneToOne: false
      referencedRelation: "ai_jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "writing_submissions_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "writing_attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "writing_submissions_user_id_fkey"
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
{ Args: { "p_amount": number,"p_kind": string,"p_ref": string | null,"p_user": string }; Returns: Json
                           },
"dictation_add_hint":
{ Args: { "p_amount"?: number,"p_attempt": string,"p_index": number }; Returns: number
                           },
"learned_word_count":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"reset_attempt":
{ Args: { "p_email": string }; Returns: string
                           },
"reset_done":
{ Args: { "p_email": string }; Returns: undefined
                           },
"reset_request":
{ Args: { "p_email": string,"p_ip": string }; Returns: string
                           },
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
