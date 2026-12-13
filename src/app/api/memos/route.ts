export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import { INITIAL_MEMOS, FOUNDER_CONFIG } from '@/lib/constants';
import { DirectMemo } from '@/types';

let memosStore: DirectMemo[] = [...INITIAL_MEMOS];

export async function GET() {
  return NextResponse.json({
    success: true,
    memos: memosStore,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { submitterId, submitterName, submitterRole, submitterEmail, category, priority, subject, details } = body;

    const newMemo: DirectMemo = {
      id: `memo-${Date.now()}`,
      submitterId,
      submitterName,
      submitterRole,
      submitterEmail,
      category,
      priority,
      subject,
      details,
      status: 'pending',
      createdAt: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    memosStore = [newMemo, ...memosStore];

    return NextResponse.json({
      success: true,
      memo: newMemo,
      routedTo: FOUNDER_CONFIG.email,
    });
  } catch (error) {
    console.error('Error in /api/memos POST:', error);
    return NextResponse.json({ error: 'Failed to create memo' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { memoId, status, founderResponse } = body;

    memosStore = memosStore.map((m) =>
      m.id === memoId
        ? {
            ...m,
            status,
            founderResponse: founderResponse || (status === 'approved' ? 'Approved by Founder Dwaiiypayan Chakrabhorthy.' : 'Declined.'),
            resolvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        : m
    );

    return NextResponse.json({
      success: true,
      updatedMemoId: memoId,
      status,
    });
  } catch (error) {
    console.error('Error in /api/memos PATCH:', error);
    return NextResponse.json({ error: 'Failed to update memo' }, { status: 500 });
  }
}
