import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import { Role } from '@prisma/client'

export interface AuthUser {
  id: string
  email: string
  name?: string | null
  role: Role
}

const SESSION_COOKIE_NAME = 'session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 días

function getSessionSecret(): string {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim()

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET o NEXTAUTH_SECRET debe estar configurado en producción.')
    }
    return 'dev-only-insecure-session-secret'
  }
  return secret
}

function signPayload(payload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url')
}

/**
 * Crea un token de sesión firmado con HMAC-SHA256: `<userId>.<expUnix>.<signature>`.
 */
export function createSessionToken(userId: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS
  const payload = `${userId}.${exp}`
  const signature = signPayload(payload)
  return `${payload}.${signature}`
}

/**
 * Verifica firma HMAC-SHA256 y expiración del token de sesión.
 * Rechaza cookies sin firmar o manipuladas.
 */
export function verifySessionToken(token: string): string | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [userId, expStr, providedSig] = parts
  if (!userId || !expStr || !providedSig) return null

  const exp = Number(expStr)
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null
  }

  const payload = `${userId}.${expStr}`
  const expectedSig = signPayload(payload)

  try {
    const a = Buffer.from(expectedSig, 'utf8')
    const b = Buffer.from(providedSig, 'utf8')
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null
    }
    return userId
  } catch {
    return null
  }
}

export function setSessionCookie(response: NextResponse, userId: string): void {
  const signedToken = createSessionToken(userId)
  response.cookies.set(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export async function getUserFromSession(_request?: NextRequest): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies()
    const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value

    if (!rawSession) {
      return null
    }

    const userId = verifySessionToken(rawSession)
    if (!userId) {
      return null
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    })

    return user as AuthUser | null
  } catch (error) {
    console.error('Error getting user from session:', error)
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function createUser(email: string, password: string, name?: string) {
  const hashedPassword = await hashPassword(password)

  // Verifica si el email está en la lista de autorizados
  const authorizedEmail = await prisma.authorizedEmail.findUnique({
    where: { email },
  })

  // El email 1brianone1@gmail.com siempre será admin
  const isAdmin = email === '1brianone1@gmail.com'

  const role = isAdmin ? Role.ADMIN : ((authorizedEmail?.role as Role) || Role.USER)

  return prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  })
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export async function verifyUser(email: string, password: string): Promise<AuthUser | null> {
  const user = await getUserByEmail(email)

  if (!user) {
    return null
  }

  const isValid = await verifyPassword(password, user.password)

  if (!isValid) {
    return null
  }

  return {
    id: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  }
}
