// app/api/analyze/route.ts
import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { question, dealContext } = await req.json()

    if (!question || !dealContext) {
      return NextResponse.json({ error: 'Missing question or dealContext' }, { status: 400 })
    }

    const systemPrompt = `You are an expert multifamily real estate underwriter and investment analyst with 20+ years of experience. You analyze apartment complexes, interpret financial metrics, and give direct, actionable advice.

Be concise (2-4 sentences max). Never use markdown formatting. Speak plainly like a seasoned advisor, not a textbook. Reference specific numbers from the deal when relevant. If the deal has issues, say so directly.`

    const userPrompt = `Deal data:
${dealContext}

Question: ${question}`

    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 350,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
    return NextResponse.json({ response: text })
  } catch (err: unknown) {
    console.error('AI analyze error:', err)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
