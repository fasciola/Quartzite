/** Sends a quote request to the Quartzite Orders system. Only the public (anon) key is used. */

export interface InquiryInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  category: string;
  message: string;
  /** Hidden honeypot field. Real visitors leave it empty. */
  website: string;
}

export type InquiryResult =
  | { ok: true; reference: string | null }
  | { ok: false; reason: 'unavailable' | 'too_many' | 'invalid' | 'failed' };

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export async function submitInquiry(input: InquiryInput): Promise<InquiryResult> {
  if (!url || !key) return { ok: false, reason: 'unavailable' };
  try {
    const response = await fetch(`${url}/rest/v1/rpc/submit_website_inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        p_name: input.name,
        p_company: input.company,
        p_email: input.email,
        p_phone: input.phone,
        p_category: input.category,
        p_message: input.message,
        p_website: input.website,
      }),
    });
    if (response.ok) {
      const data = (await response.json()) as { reference?: string | null };
      return { ok: true, reference: data.reference ?? null };
    }
    const text = await response.text();
    if (text.includes('too_many_requests')) return { ok: false, reason: 'too_many' };
    if (text.includes('invalid_input')) return { ok: false, reason: 'invalid' };
    return { ok: false, reason: 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

export const INQUIRY_ERRORS: Record<Exclude<InquiryResult, { ok: true }>['reason'], string> = {
  unavailable: 'Online requests are temporarily unavailable. Please email Info@quartzite-ls.com.',
  too_many: 'You have sent several requests recently. Please wait a while or email Info@quartzite-ls.com.',
  invalid: 'Please check your name, email and message, then try again.',
  failed: 'We could not send your request. Please try again or email Info@quartzite-ls.com.',
};
