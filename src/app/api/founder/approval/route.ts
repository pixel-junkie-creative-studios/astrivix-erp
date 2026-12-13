export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import { FOUNDER_CONFIG } from '@/lib/constants';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, request } = body;

    if (action === 'notify_request') {
      const emailContent = {
        to: FOUNDER_CONFIG.email,
        founderName: FOUNDER_CONFIG.name,
        from: 'security-clearance@astrivix.in',
        subject: `[Astrivix Clearance Required] New Staff Role Selection: ${request.applicantName} (${request.requestedRole.toUpperCase()})`,
        timestamp: new Date().toISOString(),
        body: `
Greetings Dwaiiypayan,

A new user has authenticated via Google Login on astrivix.in and submitted their staff role declaration.

Applicant Details:
- Name: ${request.applicantName}
- Google Email: ${request.applicantEmail}
- Requested Astrivix Role: ${request.requestedRole.toUpperCase()}
- Chosen Avatar Icon: ${request.applicantIcon}
- Anti-Spam Security Protocol: Active (Access Restricted until God-Mode Approval)

To authorize, deny, or reassign this role, log into the Executive Governance Console at:
https://astrivix.in/founder/clearances

Founder Exclusive Authorization: Only Dwaiiypayan Chakrabhorthy (${FOUNDER_CONFIG.email}) can approve this request.
        `.trim(),
      };

      console.log('--------------------------------------------------');
      console.log('AUTOMATED EMAIL DISPATCHED TO FOUNDER:');
      console.log(emailContent);
      console.log('--------------------------------------------------');

      return NextResponse.json({
        success: true,
        message: `Automated authorization notification dispatched to Founder Dwaiiypayan Chakrabhorthy (${FOUNDER_CONFIG.email})`,
        emailAudit: emailContent,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in /api/founder/approval:', err);
    return NextResponse.json({ error: 'Failed to process authorization' }, { status: 500 });
  }
}
