export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import { generateQwenClientPitch, ProspectLeadInput } from '@/lib/ollama';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prospect, senderPersona } = body;

    if (!prospect || !prospect.companyName) {
      return NextResponse.json(
        { error: 'Missing required prospect company details.' },
        { status: 400 }
      );
    }

    const pitchResult = await generateQwenClientPitch(
      prospect as ProspectLeadInput,
      senderPersona || 'akshay'
    );

    return NextResponse.json({
      success: true,
      pitch: pitchResult,
      engine: 'Qwen 2.5 Coder 7B (Local Ollama $0.00)',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in /api/hunter/generate-pitch:', error);
    return NextResponse.json(
      { error: 'Failed to generate pitch via local Qwen engine.' },
      { status: 500 }
    );
  }
}
