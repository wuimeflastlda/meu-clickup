import { NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'

// Inicializa o cliente com a chave do ambiente
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export async function POST(req: Request) {
  try {
    const { text } = await req.json()
    if (!text) return NextResponse.json({ error: 'Texto não fornecido' }, { status: 400 })

    const prompt = `
      És um assistente de gestão de projetos. Extrai as tarefas do texto fornecido.
      Responde APENAS com um objeto JSON válido, sem markdown, no formato:
      { "tasks": [ { "title": "string", "priority": "URGENTE"|"ALTA"|"NORMAL"|"BAIXA", "due_date": "YYYY-MM-DD" ou null } ] }
      Se não houver data explícita, usa null. Se não houver tarefas, devolve {"tasks": []}.
      
      Texto: ${text}
    `

    // NOVO: Usar a Interactions API com o modelo atual
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      }
    })

    // A nova API retorna o texto em interaction.output_text
    const jsonText = interaction.output_text ?? ''
if (!jsonText) throw new Error('A IA não devolveu texto.')
    
    // O Gemini com response_format já devolve JSON limpo, mas fazemos um parse seguro
    const parsed = JSON.parse(jsonText)
    return NextResponse.json(parsed)

  } catch (error: any) {
    console.error('Erro na IA (Gemini):', error)
    return NextResponse.json({ error: error.message || 'Erro ao processar IA' }, { status: 500 })
  }
}