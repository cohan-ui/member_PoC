// One interface per spreadsheet tab. Field names match the column headers exactly.
export interface Policy { policy_id: string; membership_number: string; brand: string; cover_scale: string; state: string; hospital_product: string; hospital_excess: number; extras_product: string; extras_cover_type?: string | null; policy_start_date: string; benefit_year_start: string; benefit_year_end: string; premium_amount: number; premium_frequency: string; next_payment_date: string; payment_method_label: string; paid_to_date: string; status: string }
export interface Member { member_id: string; member_number?: string | null; policy_id: string; role: string; first_name: string; last_name: string; preferred_name: string; date_of_birth: string; email: string | null; mobile: string | null; login_email: string | null; demo_password: string | null; demo_mfa_code: string | null; can_login: boolean }
export interface ExtrasLimit { limit_id: string; policy_id: string; member_id: string; service_category: string; icon_key: string; limit_type: string; annual_limit: number; used_amount: number; period_start: string; period_end: string; waiting_period_ends: string | null }
export interface Claim { claim_id: string; policy_id: string; member_id: string; claim_type: "Hospital" | "Extras"; service_category: string; provider_name: string; service_date: string; lodged_date: string; processed_date: string | null; status: "Processing" | "Paid" | "Declined" | "More info needed"; amount_charged: number; benefit_paid: number | null; out_of_pocket: number | null; paid_to?: string | null; lodged_via?: string | null; receipt_file?: string | null }
export interface Alert { alert_id: string; severity: "warning" | "info" | "error" | "success"; title: string; body: string; link_text: string | null; link_url: string | null; audience: string; start_at: string; end_at: string; is_active: boolean; is_dismissible: boolean }
export interface MarketingMessage { message_id: string; icon_key: string; title: string; body: string; cta_label: string; cta_target: string; audience: string; priority: number; start_date: string; end_date: string; is_active: boolean }
export interface Dismissal { dismissal_id: string; member_id: string; item_type: "alert" | "marketing_message"; item_id: string; dismissed_at: string }
export interface Article { article_id: string; title: string; summary: string; tag: string; image_file: string | null; read_minutes: number; published_date: string; body_file: string | null; priority: number; is_active: boolean }
export interface InboxMessage { message_id: string; member_id: string; category: string; subject: string; preview: string; received_at: string; is_read: boolean }
export interface QuickAction { action_id: string; label: string; icon_key: string; keywords: string; target_route: string; group_name: string; show_in: "search" | "menu" | "both"; sort_order: number }
export interface ClaimItem { item_id: string; claim_id: string; item_description: string; provider_charge: number; benefit_paid: number | null }
export interface ServiceCategory { service_category: string; icon_key: string; description: string }
export interface CoverBenefit { benefit_id: string; product_type: "hospital" | "extras"; product_name: string; benefit_name: string; description: string; is_included: boolean; is_key: boolean; sort_order: number }
export interface PolicyDocument { document_id: string; product_type: "hospital" | "extras"; title: string; file_url: string | null }
export interface Setting { key: string; value: string | number | null; notes: string }

export interface Db {
  policies: Policy[]; members: Member[]; extras_limits: ExtrasLimit[]; claims: Claim[]; alerts: Alert[];
  marketing_messages: MarketingMessage[]; dismissals: Dismissal[]; articles: Article[];
  inbox_messages: InboxMessage[]; quick_actions: QuickAction[]; settings: Setting[];
  claim_items: ClaimItem[]; service_categories: ServiceCategory[]; cover_benefits: CoverBenefit[]; documents: PolicyDocument[];
}
export type TabName = keyof Db;
