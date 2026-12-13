import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Cliente ADMIN com service_role (apenas no servidor)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return NextResponse.json({ error: 'E-mail obrigatório' }, { status: 400 })

    // Envia o convite. O link do e-mail redireciona para /definir-password
    const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/definir-password`,
    })

    if (error) throw error
    return NextResponse.json({ success: true, user: data.user })
  } catch (error: any) {
    console.error('Erro no convite:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}