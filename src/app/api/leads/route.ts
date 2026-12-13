export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import { INITIAL_CLIENT_HUNTER_LEADS } from '@/lib/constants';
import { ClientHunterLead } from '@/types';

let leadsStore: ClientHunterLead[] = [...INITIAL_CLIENT_HUNTER_LEADS];

export async function GET() {
  return NextResponse.json({
    success: true,
    leads: leadsStore,
    stats: {
      total: leadsStore.length,
      passedVeto: leadsStore.filter((l) => l.seat12SkepticVerdict === 'Passed Veto').length,
      disqualified: leadsStore.filter((l) => l.seat12SkepticVerdict === 'Flagged: Tire-Kicker').length,
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { companyName, signalSource, detectedFriction, decisionMaker, estimatedBudget } = body;

    // Execute Seat 12 Skeptic Audit (Ruthlessly kill unqualified leads)
    const isZeroBudget = !estimatedBudget || estimatedBudget.includes('₹0') || estimatedBudget.toLowerCase().includes('zero') || estimatedBudget.toLowerCase().includes('free');
    const isVagueScope = detectedFriction && detectedFriction.toLowerCase().includes('quick website for exposure');

    const skepticVerdict: 'Passed Veto' | 'Flagged: Tire-Kicker' = (isZeroBudget || isVagueScope)
      ? 'Flagged: Tire-Kicker'
      : 'Passed Veto';

    const newLead: ClientHunterLead = {
      id: `lead-${Date.now()}`,
      companyName: companyName || 'Target Organization',
      signalSource: signalSource || 'Job Board Decoder',
      detectedFriction: detectedFriction || 'Unfilled engineering vacancy costing client delay in delivery.',
      decisionMaker: decisionMaker || 'Technical Co-founder',
      estimatedBudget: estimatedBudget || '₹6,50,000',
      seat12SkepticVerdict: skepticVerdict,
      outboundCircle: 'Circle 3: Cold (Gumroad-style)',
      outboundStatus: skepticVerdict === 'Passed Veto' ? 'Drafted' : 'Drafted',
      lastActivity: skepticVerdict === 'Passed Veto' ? 'Skeptic approved - pitch generated' : 'Killed by Seat 12 Skeptic',
    };

    leadsStore = [newLead, ...leadsStore];

    return NextResponse.json({
      success: true,
      lead: newLead,
      auditLog: `Seat 12 Skeptic verdict: ${skepticVerdict}`,
    });
  } catch (error) {
    console.error('Error in /api/leads:', error);
    return NextResponse.json({ error: 'Failed to process lead' }, { status: 500 });
  }
}
