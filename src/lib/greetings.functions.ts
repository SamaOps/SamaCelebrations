import { createServerFn } from '@tanstack/react-start'

export interface DraftGreetingInput {
  name: string
  team?: string
  wishNote?: string
  variant?: number
}

export interface DraftGreetingResult {
  greeting: string
  source: 'lovable-ai' | 'template'
}

function buildFallbackGreeting(input: DraftGreetingInput): string {
  const firstName = input.name.trim().split(/\s+/)[0] || input.name
  const teamLine = input.team?.trim()
    ? `Your energy and dedication on the ${input.team.trim()} team make Sama Digital Foundation brighter every day.`
    : `Your energy and kindness make Sama Digital Foundation brighter every day.`
  const treatLine = input.wishNote?.trim()
    ? ` Hope your day includes plenty of ${input.wishNote.trim()}!`
    : ` Wishing you a joyful year ahead filled with good health, laughter, and cake!`

  const templates = [
    `Happy Birthday, ${firstName}! 🎉 ${teamLine}${treatLine}`,
    `Warmest birthday wishes, ${firstName}! 🎂 Thank you for everything you bring to Sama Digital Foundation. ${teamLine}${treatLine}`,
    `Cheers to you on your birthday, ${firstName}! ✨ ${teamLine} May this new chapter bring big wins and sweet moments.${treatLine}`,
  ]

  return templates[(input.variant ?? 0) % templates.length]
}

export const draftBirthdayGreeting = createServerFn({ method: 'POST' })
  .validator((data: DraftGreetingInput) => {
    if (!data || typeof data.name !== 'string' || !data.name.trim()) {
      throw new Error('A teammate name is required to draft a greeting.')
    }
    return data
  })
  .handler(async ({ data }): Promise<DraftGreetingResult> => {
    const apiKey = process.env.LOVABLE_API_KEY

    if (!apiKey) {
      return {
        greeting: buildFallbackGreeting(data),
        source: 'template',
      }
    }

    const teamContext = data.team?.trim()
      ? `from the ${data.team.trim()} team`
      : 'on our team'
    const treatContext = data.wishNote?.trim()
      ? `Their favourite treat is ${data.wishNote.trim()}.`
      : ''

    const response = await fetch(
      'https://ai.gateway.lovable.dev/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            {
              role: 'system',
              content:
                'You write short, warm, genuine office birthday messages (2-3 sentences max) for teammates at Sama Digital Foundation. Keep it upbeat, personal, and ready to paste into Slack or a card.',
            },
            {
              role: 'user',
              content: `Write a warm birthday greeting for ${data.name.trim()} (${teamContext}). ${treatContext} Variation #${(data.variant ?? 0) + 1}.`,
            },
          ],
          temperature: 0.85,
          max_tokens: 140,
        }),
      },
    )

    if (!response.ok) {
      throw new Error(`AI gateway returned ${response.status}`)
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }

    const content = json.choices?.[0]?.message?.content?.trim()
    if (!content) {
      return {
        greeting: buildFallbackGreeting(data),
        source: 'template',
      }
    }

    return {
      greeting: content,
      source: 'lovable-ai',
    }
  })
