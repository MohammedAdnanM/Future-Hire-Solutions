import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

const AUTH_SESSION_KEY = 'fhs_admin_session'
const AUTH_CREDS_KEY = 'fhs_admin_credentials'
const AUTH_PREFS_KEY = 'fhs_admin_security_prefs'

// Only uploaded photos (data URLs) are persisted. An empty value means
// "use the bundled default avatar", which avoids storing a hashed build path.
function normalizeAvatarUrl(value) {
  return typeof value === 'string' && value.startsWith('data:image/') ? value : ''
}

const DEFAULT_ADMIN = {
  email: 'admin@futurehiresolution.com',
  password: 'Admin@123',
  name: 'Vikram Sethi',
  role: 'Director of Academics',
  avatarInitials: 'VS',
  avatarUrl: '',
}

export function AuthProvider({ children }) {
  const [adminCreds, setAdminCreds] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_CREDS_KEY)
      if (!saved) return DEFAULT_ADMIN
      const parsed = JSON.parse(saved)
      return {
        ...DEFAULT_ADMIN,
        ...parsed,
        avatarUrl: normalizeAvatarUrl(parsed.avatarUrl),
      }
    } catch {
      return DEFAULT_ADMIN
    }
  })

  const [securityPrefs, setSecurityPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_PREFS_KEY)
      return saved
        ? JSON.parse(saved)
        : { sessionTimeoutEnabled: true, timeoutMinutes: 30, twoFactorPrompt: false }
    } catch {
      return { sessionTimeoutEnabled: true, timeoutMinutes: 30, twoFactorPrompt: false }
    }
  })

  const [user, setUser] = useState(() => {
    try {
      const local = localStorage.getItem(AUTH_SESSION_KEY)
      if (local) {
        const parsed = JSON.parse(local)
        return { ...parsed, avatarUrl: normalizeAvatarUrl(parsed.avatarUrl) }
      }
      const sess = sessionStorage.getItem(AUTH_SESSION_KEY)
      if (sess) {
        const parsed = JSON.parse(sess)
        return { ...parsed, avatarUrl: normalizeAvatarUrl(parsed.avatarUrl) }
      }
      return null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_CREDS_KEY, JSON.stringify(adminCreds))
    } catch {
      // ignore
    }
  }, [adminCreds])

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_PREFS_KEY, JSON.stringify(securityPrefs))
    } catch {
      // ignore
    }
  }, [securityPrefs])

  const login = async ({ email, password, rememberMe = true }) => {
    await new Promise((resolve) => setTimeout(resolve, 650))

    const normalizedEmail = email.trim().toLowerCase()
    if (
      normalizedEmail !== adminCreds.email.toLowerCase() ||
      password !== adminCreds.password
    ) {
      throw new Error('Invalid email or password. Use the demo credentials pill to evaluate.')
    }

    const sessionPayload = {
      email: adminCreds.email,
      name: adminCreds.name,
      role: adminCreds.role,
      avatarInitials: adminCreds.avatarInitials,
      avatarUrl: adminCreds.avatarUrl || '',
      loginAt: new Date().toISOString(),
    }

    setUser(sessionPayload)
    try {
      if (rememberMe) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionPayload))
        sessionStorage.removeItem(AUTH_SESSION_KEY)
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionPayload))
        localStorage.removeItem(AUTH_SESSION_KEY)
      }
    } catch {
      // ignore
    }
    return sessionPayload
  }

  const logout = () => {
    setUser(null)
    try {
      localStorage.removeItem(AUTH_SESSION_KEY)
      sessionStorage.removeItem(AUTH_SESSION_KEY)
    } catch {
      // ignore
    }
  }

  const updateProfile = ({ name, role, avatarUrl }) => {
    const nextName = name ?? adminCreds.name
    const nextRole = role ?? adminCreds.role
    const initials =
      nextName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('') || 'FH'

    const updates = {
      name: nextName,
      role: nextRole,
      avatarInitials: initials,
    }
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl

    setAdminCreds((prev) => ({ ...prev, ...updates }))

    if (!user) return
    const nextUser = { ...user, ...updates }
    setUser(nextUser)
    try {
      if (localStorage.getItem(AUTH_SESSION_KEY)) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextUser))
      } else if (sessionStorage.getItem(AUTH_SESSION_KEY)) {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextUser))
      }
    } catch {
      // ignore
    }
  }

  const changePassword = ({ currentPassword, newPassword }) => {
    if (currentPassword !== adminCreds.password) {
      throw new Error('Current password is incorrect.')
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.')
    }
    setAdminCreds((prev) => ({ ...prev, password: newPassword }))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        adminEmail: adminCreds.email,
        securityPrefs,
        setSecurityPrefs,
        login,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
