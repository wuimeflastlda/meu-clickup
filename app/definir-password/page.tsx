'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { useRouter } from 'next/navigation'

export default function DefinirPassword() {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [session, setSession] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    // O Supabase injeta a sessão automaticamente quando o utilizador chega do link
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) alert('Erro: ' + error.message)
    else {
      alert('Password definida com sucesso! A entrar...')
      router.push('/') // Redireciona para a app principal
    }
    setLoading(false)
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center">
          <p className="text-gray-600">A validar o teu convite...</p>
          <p className="text-sm text-gray-400 mt-2">Se demorar, verifica se o link expirou (1 hora).</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">Bem-vindo!</h1>
        <p className="text-center text-gray-500 mb-6">Define a tua password para começares a usar o app.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nova Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white py-2.5 rounded-lg font-medium hover:bg-purple-700 transition">
            {loading ? 'A guardar...' : 'Definir Password e Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}