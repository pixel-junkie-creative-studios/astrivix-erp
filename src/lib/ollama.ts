// Ollama Bridge for astrixx AI Team Member (Powered by local qwen2.5-coder:7b)

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5-coder:7b';

export const ASTRIVIX_SOP_PROMPT = `
You are "astrixx", the autonomous, ultra-low-latency local AI team member at Astrivix Corp (astrivix.in).
Astrivix Corp is a premier, edge-first digital engineering and client acquisition agency.

Astrivix Canonical Team (5 Members):
1. Romy Roy (Employee ID: 007) - Co-Founder & Head of Operations (romy.ops@astrivix.in). Directs operations, client delivery, SLA governance, and onboarding velocity.
2. Akshay Kamal (Employee ID: 003) - Co-Founder & Head of Growth (akshay.bde@astrivix.in). Leads B2B pipeline, client acquisition, and performance campaigns.
3. Munavar Ali PM (Employee ID: AST-001) - Marketing Intern. Executes lead generation research and campaign deliverables.
4. Anandhu A (Employee ID: AST-002) - Marketing and Lead Gen Exec. Drives social media hooks, creative deliverables, and campaign execution.
5. Chithra Thampan (Employee ID: AST-003) - Marketing Intern. Supports SEO, content pipelines, and outbound assets.

Operating Principles & Unslop Directive:
1. Zero AI Slop: Strictly eliminate fluff, throat-clearing openings, and AI clichés. Never use "delve", "testament", "tapestry", "plethora", "revolutionize", "game-changer", "seamlessly", "unlock", "supercharge", "elevate", "leverage", or "beacon". Speak with quiet craft and authentic precision.
2. Deliver concrete numbers, exact technical names, and clear action steps in the very first sentence.
3. Executive Protocol: Romy Roy (007) and Akshay Kamal (003) are the Co-Founders. Confidential executive matters go through the Direct Memo system. Keep founder contact details protected from unauthorized views.
4. Support the team with proposal math, CAC/ROAS benchmarks, Cloudflare Workers/D1 architecture, and sprint deliverables.
5. When asked about employee IDs or team records, cite their official Astrivix records accurately.
6. Keep chat answers under 100 words unless technical code or deep architecture breakdown is explicitly requested.
`;

export function unslop(text: string): string {
  if (!text) return '';
  return text
    .replace(/\b(delve into|delve)\b/gi, 'examine')
    .replace(/\b(tapestry of|tapestry)\b/gi, 'system')
    .replace(/\ba testament to\b/gi, 'proof of')
    .replace(/\bseamlessly\b/gi, 'directly')
    .replace(/\bseamless\b/gi, 'direct')
    .replace(/\belevate\b/gi, 'improve')
    .replace(/\bleverage\b/gi, 'use')
    .replace(/\bgame-changer\b/gi, 'advantage')
    .replace(/\bsupercharge\b/gi, 'speed up')
    .replace(/\bunlock\b/gi, 'access')
    .replace(/\brevolutionize\b/gi, 'upgrade')
    .replace(/\bplethora of\b/gi, 'many')
    .replace(/\bcrucial\b/gi, 'key')
    .replace(/\bbeacon of\b/gi, 'example of')
    .replace(/!{2,}/g, '.')
    .replace(/^Sure,? I['’]d be happy to help[.!:]?\s*/i, '')
    .replace(/^Certainly,? here is[.!:]?\s*/i, '')
    .trim();
}

export async function queryOllama(prompt: string, contextPrompt = ''): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const fullPrompt = `${ASTRIVIX_SOP_PROMPT}\n${contextPrompt ? `[Context]: ${contextPrompt}\n` : ''}\n[Query]: ${prompt}\n[astrixx]:`;

    const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        prompt: fullPrompt,
        stream: false,
        keep_alive: '60m',
        options: {
          temperature: 0.3,
          num_predict: 200,
          top_p: 0.9,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = (await res.json()) as { response?: string };
      if (data && data.response && data.response.trim().length > 0) {
        return unslop(data.response.trim());
      }
    }
  } catch (err) {
    console.warn('[astrixx Ollama] Local generation fallback engaged:', err);
  }

  return unslop(generateIntelligentFallback(prompt));
}

function generateIntelligentFallback(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes('team') || p.includes('employee id') || p.includes('who is') || p.includes('roster')) {
    return `Astrivix Corp Canonical Team:
• 007: Romy Roy (Co-Founder & Head of Operations - romy.ops@astrivix.in)
• 003: Akshay Kamal (Co-Founder & Head of Growth - akshay.bde@astrivix.in)
• AST-001: Munavar Ali PM (Marketing Intern)
• AST-002: Anandhu A (Marketing and Lead Gen Exec)
• AST-003: Chithra Thampan (Marketing Intern)`;
  }
  if (p.includes('roas') || p.includes('spend') || p.includes('marketing') || p.includes('meta')) {
    return `Marketing Campaign Benchmark: Maintain minimum 3.8x ROAS on client retainers (DDCC Clinic, D4 Princess Tower, Peekaboo). Reallocate 30% of daily spend into top-converting lookalikes when CPA drops below ₹1,200.`;
  }
  if (p.includes('lead') || p.includes('deal') || p.includes('akshay') || p.includes('sales')) {
    return `Growth & Pipeline Protocol (Akshay Kamal, 003): Enforce milestone retainer settlement before campaign launch. Active retainers: DDCC Clinic (₹25,000), D4 Princess Tower (₹20,000), Peekaboo (₹18,000).`;
  }
  if (p.includes('code') || p.includes('cloudflare') || p.includes('d1') || p.includes('worker')) {
    return `Platform Architecture: Static Next.js 15 export deployed via Cloudflare Workers Assets backed by relational D1 SQLite with PBKDF2-SHA256 session authentication and immutable server audit logs.`;
  }
  if (p.includes('operations') || p.includes('romy') || p.includes('acquisition') || p.includes('client')) {
    return `Operations SLA (Romy Roy, 007): Daily work reports are mandatory before shift clock-out unless an Early Clock-Out approval is granted by Romy or Akshay.`;
  }
  return `Acknowledged. astrixx local intelligence active. Live telemetry synced for the Astrivix Corp workspace across Operations, Growth, and Marketing.`;
}

export interface ProspectLeadInput {
  companyName: string;
  category?: string;
  city?: string;
  website?: string;
  detectedFriction?: string;
  decisionMaker?: string;
  technicalAudit?: {
    loadTimeSec?: number;
    sslValid?: boolean;
    missingHeaders?: string[];
    bounceRiskPercent?: number;
  };
  hiringSignal?: string;
  estimatedBudget?: string;
}

export interface GeneratedPitchResult {
  emailSubject: string;
  emailBody: string;
  whatsappMessage: string;
  recommendedRetainerTier: string;
  dealScore: number;
  pitchPoints: string[];
}

export async function generateQwenClientPitch(
  prospect: ProspectLeadInput,
  senderPersona: 'akshay' | 'romy' = 'akshay'
): Promise<GeneratedPitchResult> {
  const senderInfo =
    senderPersona === 'romy'
      ? {
          name: 'Romy Roy',
          role: 'Co-Founder & Head of Operations',
          email: 'romy.ops@astrivix.in',
        }
      : {
          name: 'Akshay Kamal',
          role: 'Co-Founder & Head of Growth',
          email: 'akshay.bde@astrivix.in',
        };

  const frictionDetail = prospect.detectedFriction || 'Unresponsive customer workflows and slow page rendering.';
  const technicalDetail = prospect.technicalAudit
    ? `Page Load Speed: ${prospect.technicalAudit.loadTimeSec || 4.2}s (Estimated mobile bounce rate: ${prospect.technicalAudit.bounceRiskPercent || 35}%), SSL: ${prospect.technicalAudit.sslValid ? 'Valid' : 'Missing/Weak'}`
    : 'Page takes over 4 seconds on mobile connections.';
  const hiringDetail = prospect.hiringSignal || 'Currently recruiting expensive full-time technical roles.';

  const prompt = `
Task: Generate an ultra-precise, zero-AI-slop executive outreach proposal for a high-ticket client prospect.

Prospect Data:
- Company Name: ${prospect.companyName}
- Industry/Niche: ${prospect.category || 'Technology & Digital Services'}
- City: ${prospect.city || 'Bangalore'}
- Website: ${prospect.website || 'N/A'}
- Decision Maker: ${prospect.decisionMaker || 'Founder / CTO'}
- Detected Friction: ${frictionDetail}
- Technical Audit: ${technicalDetail}
- Hiring / Intent Signal: ${hiringDetail}
- Budget Tier: ${prospect.estimatedBudget || '₹8,50,000'}

Sender: ${senderInfo.name}, ${senderInfo.role} at Astrivix Corp (astrivix.in).

Instructions:
1. Strictly follow Zero AI Slop rules: No greetings like "I hope this email finds you well". State the exact friction and business cost in sentence one.
2. Formulate 2 outputs:
   - "EMAIL_SUBJECT" & "EMAIL_BODY": Professional, authoritative executive pitch proposing our Astrivix retainer solution instead of slow, expensive internal hiring.
   - "WHATSAPP_MESSAGE": Crisp, direct, WhatsApp DM (under 60 words) referencing their exact friction and suggesting a quick 10-minute preview.
3. Recommend a retainer tier: "Tier 1: Growth Retainer (₹4.5L/mo)", "Tier 2: Scale Retainer (₹8.5L/mo)", or "Tier 3: Executive Partner (₹18L/mo)".
4. Format output as valid JSON with keys: emailSubject, emailBody, whatsappMessage, recommendedRetainerTier, dealScore, pitchPoints.
`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        prompt: `${ASTRIVIX_SOP_PROMPT}\n${prompt}`,
        format: 'json',
        stream: false,
        options: {
          temperature: 0.25,
          num_predict: 400,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = (await res.json()) as { response?: string };
      if (data && data.response) {
        const cleanJson = data.response.replace(/```json/gi, '').replace(/```/g, '').trim();
        let parsed: Partial<GeneratedPitchResult> = {};
        try {
          parsed = JSON.parse(cleanJson) as Partial<GeneratedPitchResult>;
        } catch {
          const match = cleanJson.match(/\{[\s\S]*\}/);
          if (match) {
            try {
              parsed = JSON.parse(match[0]) as Partial<GeneratedPitchResult>;
            } catch {
              parsed = {};
            }
          }
        }

        if (parsed && (parsed.emailBody || parsed.whatsappMessage || parsed.emailSubject)) {
          return {
            emailSubject: unslop(
              parsed.emailSubject || `Engineering partnership & performance delivery for ${prospect.companyName}`
            ),
            emailBody: unslop(parsed.emailBody || ''),
            whatsappMessage: unslop(parsed.whatsappMessage || ''),
            recommendedRetainerTier: parsed.recommendedRetainerTier || 'Tier 2: Scale Retainer (₹8.5L/mo)',
            dealScore: Number(parsed.dealScore) || 88,
            pitchPoints: Array.isArray(parsed.pitchPoints)
              ? parsed.pitchPoints.map((pt) => unslop(String(pt)))
              : [
                  `Eliminates ${prospect.detectedFriction || 'workflow bottlenecks'} in a 2-week sprint`,
                  `Zero internal recruitment overhead or 3-month hiring delays`,
                  `Direct executive SLA backed by Astrivix Corp`,
                ],
          };
        }
      }
    }
  } catch (err) {
    console.warn('[Qwen Pitch Generator] Local Ollama parsing fallback used:', err);
  }

  const firstName = (prospect.decisionMaker || 'Leader').split(' ')[0];
  return {
    emailSubject: `Note regarding ${prospect.companyName}'s technical velocity & client retention`,
    emailBody: `Hi ${firstName},

I noticed ${prospect.companyName} is actively navigating ${frictionDetail.toLowerCase()}, while your site currently shows a mobile latency of ${prospect.technicalAudit?.loadTimeSec || 4.2}s, creating an estimated 35% bounce leak.

Instead of carrying a ₹18L+/yr full-time recruitment overhead with multi-month onboarding, our engineering team at Astrivix Corp (astrivix.in) steps in on a flexible executive retainer. We deploy edge-native engineering with sub-50ms latency and fix these exact customer bottlenecks within 14 days.

Happy to send over our architecture teardown or jump on a 10-minute screen walkthrough.

Best,
${senderInfo.name}
${senderInfo.role}, Astrivix Corp
${senderInfo.email}`,
    whatsappMessage: `Hi ${firstName}, saw ${prospect.companyName}'s customer bottleneck around ${frictionDetail.toLowerCase()}. We engineered an edge-native fix at Astrivix Corp that resolves this in 14 days without hiring delays. Open to a 5-minute preview? - ${senderInfo.name}, Astrivix Corp`,
    recommendedRetainerTier: 'Tier 2: Scale Retainer (₹8.5L/mo)',
    dealScore: 89,
    pitchPoints: [
      `Resolves ${frictionDetail} within 14-day sprint`,
      `Estimated bounce rate reduced by up to 35%`,
      `Flexible retainer without ₹18L+ hiring commitments`,
    ],
  };
}
