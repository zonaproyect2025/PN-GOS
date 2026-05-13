import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // --- CORRECCIÓN: Ignorar Server Actions ---
  // Las Server Actions envían peticiones POST internas. El middleware no debe interferir con la lógica de redirección aquí.
  const isAction = request.headers.get('x-nextjs-action');
  if (isAction) {
    return NextResponse.next();
  }
  // ------------------------------------------

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Definir rutas públicas
  const publicPaths = ['/login', '/auth/callback'];
  const isPublic = publicPaths.some(path => request.nextUrl.pathname.startsWith(path));
  const isSelectLocalPage = request.nextUrl.pathname === '/select-local';

  // 1. Si no hay usuario y no es ruta pública -> Login
  if (!user && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // 2. Validación de Local
  const selectedLocal = request.cookies.get('current_local_id');
  
  if (user && !selectedLocal && !isSelectLocalPage) {
    // Si hay usuario, pero no tiene local seleccionado, forzar selección
    const url = request.nextUrl.clone()
    url.pathname = '/select-local'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}