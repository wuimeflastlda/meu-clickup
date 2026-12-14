import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function POST(req: Request) {
  try {
    const { email, workspaceId } = await req.json()
    
    if (!email || !workspaceId) {
      return NextResponse.json({ error: 'E-mail e workspaceId são obrigatórios' }, { status: 400 })
    }

    // 1. Convidar o utilizador por e-mail
    const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/definir-password`,
    })

    if (error) throw error

    // 2. Adicionar automaticamente à tabela workspace_members
    if (data.user) {
      const { error: memberError } = await supabaseAdmin
        .from('workspace_members')
        .insert([{
          workspace_id: workspaceId,
          user_id: data.user.id,
          role: 'MEMBER'
        }])

      if (memberError) {
        console.error('Erro ao adicionar membro:', memberError)
        // Não falha o convite, mas avisa
        return NextResponse.json({ 
          success: true, 
          user: data.user,
          warning: 'Convite enviado, mas houve erro ao associar ao workspace: ' + memberError.message
        })
      }
    }

    return NextResponse.json({ success: true, user: data.user })
  } catch (error: any) {
    console.error('Erro no convite:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}