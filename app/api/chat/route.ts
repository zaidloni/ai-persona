

import { type NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

import { HITESH_DATA } from '@/lib/hitesh'
import { PIYUSH_DATA } from '@/lib/piyush'

// Map personaId → system prompt data from lib
const PERSONA_PROMPTS: Record<string, string> = {
  piyush_garg: PIYUSH_DATA, // using your detailed Piyush data
  hiteshchoudhary: HITESH_DATA, // using your detailed Hitesh data
}

export async function POST(request: NextRequest) {
  try {
    const {
      message,
      personaId,
      conversationHistory = [],
    } = await request.json()

    if (!message || !personaId) {
      return NextResponse.json(
        { error: 'Message and persona ID are required' },
        { status: 400 }
      )
    }

    // Get persona details
    const systemPrompt = PERSONA_PROMPTS[personaId]
    if (!systemPrompt) {
      return NextResponse.json({ error: 'Invalid persona ID' }, { status: 400 })
    }

    const apiKey = process.env.GROQ_API_KEY

    // Dev mode with no API key
    if (!apiKey || apiKey === 'your-groq-api-key-here') {
      const mockResponse = generateMockResponse(message, personaId)
      return NextResponse.json({ response: mockResponse })
    }

    try {
      const groq = new Groq({ apiKey })

      // Build chat history
      const messages = [
        {
          role: 'system',
          content: JSON.stringify(systemPrompt), // keep it a string, not JSON.stringify
        },
        ...conversationHistory.map((msg: any) => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text,
        })),
        {
          role: 'user',
          content: message,
        },
      ]

      // Make Groq API call
      const completion = await groq.chat.completions.create({
        messages,
        model: 'openai/gpt-oss-20b',
        temperature: 0.7,
        max_tokens: 1000,
      })

      const response =
        completion.choices[0]?.message?.content ||
        'Sorry, I could not generate a response.'

      return NextResponse.json({ response })
    } catch (error) {
      console.error('Groq API error:', error)
      const mockResponse = generateMockResponse(message, personaId)
      return NextResponse.json({ response: mockResponse })
    }
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function generateMockResponse(message: string, personaId: string): string {
  const responses = {
    piyush_garg: [
      'Dekho bhai, yeh toh bahut interesting question hai! 🤓 Main samjhata hun step by step.',
      'Arre bhai, yeh concept toh bilkul clear hai! Docker ki tarah simple hai yeh 🔥',
      'Patila wale log dhyaan se suno - yeh important hai career ke liye! 😎💻',
      'Bhai, great question! System design mein yeh concept bahut useful hai 🧠❤️',
      'Dekho bhai, practical example se samjhate hain - theory se kya faayda! 🤓🔥',
      'Arre yaar, yeh toh basic concept hai! Chai peeke explain karta hun 😎',
      'Bhai, industry mein yeh pattern bahut use hota hai. Main batata hun kaise! 🔥💻',
    ],
    hiteshchoudhary: [
      "That's an excellent question! Let me break this down systematically for you.",
      "This is a fundamental concept that every developer should understand. Here's how it works...",
      'Great question! In my experience building production applications, this approach works best.',
      'This reminds me of a real-world scenario I encountered. Let me share the solution.',
      'Perfect timing for this question! This is exactly what we cover in our advanced courses.',
      'Excellent point! This is where many developers get confused. Let me clarify...',
      "This is industry-standard practice. Here's the step-by-step implementation...",
    ],
  }

  const personaResponses =
    responses[personaId as keyof typeof responses] || responses.hiteshchoudhary
  return personaResponses[Math.floor(Math.random() * personaResponses.length)]
}
