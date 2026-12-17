import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  try {
    const { to, subject, html } = await req.json()

    if (!to || !subject || !html) {
      return NextResponse.json({ error: 'Campos obrigatórios: to, subject, html' }, { status: 400 })
    }

    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev', // Em produção, use o seu domínio verificado
      to: [to],
      subject,
      html,
    })

    if (error) {
      console.error('Erro Resend:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data?.id })
  } catch (error: any) {
    console.error('Erro no envio:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}