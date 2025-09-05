"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState, useRef } from "react"
import type { User, Session } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase-client"

interface UserData {
  id: string
  email: string
  first_name: string
  last_name: string
  phone: string
  role: string
  is_active: boolean
  email_verified: boolean
  setup_completed: boolean
  restaurant_id: string | null
  created_at: string
  updated_at: string
  restaurants?: {
    id: string
    name: string
    subscription_plan: string
    subscription_status: string
    subscription_expires_at: string | null
  }
}

interface AuthContextType {
  user: User | null
  userData: UserData | null
  restaurant: UserData['restaurants'] | null
  session: Session | null
  loading: boolean
  ready: boolean // ✅ new helper
  signIn: (email: string, password: string) => Promise<{ error?: string; userData?: UserData }>
  signUp: (email: string, password: string, userData: any) => Promise<{ error?: string }>
  signOut: () => Promise<void>
  refreshUserData: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const mountedRef = useRef(true)
  const currentUserIdRef = useRef<string | null>(null)

  const fetchUserData = async (userId: string): Promise<UserData | null> => {
    try {
      console.log("Fetching user data for:", userId)

      const { data, error } = await supabase
        .from("users")
        .select(`
          *,
          restaurants (
            id,
            name,
            subscription_plan,
            subscription_status,
            subscription_expires_at
          )
        `)
        .eq("id", userId)
        .single()

      if (error) {
        console.error("Error fetching user data:", error)
        return null
      }

      console.log("User data fetched successfully:", data)
      return data as UserData
    } catch (error) {
      console.error("Exception fetching user data:", error)
      return null
    }
  }

  const refreshUserData = async () => {
    if (!user?.id) return

    const data = await fetchUserData(user.id)
    if (mountedRef.current && data) {
      setUserData(data)
    }
  }

  useEffect(() => {
    let mounted = true
    let authListener: any = null
    let initializationPromise: Promise<void> | null = null

    const initializeAuth = async () => {
      // Prevent multiple simultaneous initializations
      if (initializationPromise) {
        return initializationPromise
      }

      initializationPromise = (async () => {
        try {
          console.log("Initializing auth...")

          // Get initial session
          const { data: { session: currentSession }, error } = await supabase.auth.getSession()
          
          if (error) {
            console.error("Error getting current session:", error)
          }

          // Only update state if component is still mounted
          if (!mounted) return

          if (currentSession?.user) {
            console.log("Found current session for user:", currentSession.user.id)
            currentUserIdRef.current = currentSession.user.id
            setUser(currentSession.user)
            setSession(currentSession)

            try {
              const userData = await fetchUserData(currentSession.user.id)
              if (mounted && userData) {
                setUserData(userData)
              }
            } catch (err) {
              console.error("Error fetching user data:", err)
            }
          } else {
            console.log("No current session found")
            currentUserIdRef.current = null
            setUser(null)
            setSession(null)
            setUserData(null)
          }
          
          if (mounted) {
            setLoading(false)
          }

          // Set up auth state listener for future changes
          if (mounted) {
            console.log("Setting up auth state listener...")
            authListener = supabase.auth.onAuthStateChange(async (event, session) => {
              console.log("Auth state changed:", event, session?.user?.id)

              if (!mounted) {
                console.log("Component unmounted, ignoring auth state change")
                return
              }

              if (event === "SIGNED_IN" && session?.user) {
                // Prevent redundant state updates if user is already signed in with same ID
                if (currentUserIdRef.current === session.user.id) {
                  console.log("User already signed in with same ID, skipping redundant update")
                  return
                }
                
                console.log("User signed in, updating state...")
                currentUserIdRef.current = session.user.id
                setUser(session.user)
                setSession(session)
                setLoading(true)

                try {
                  const userData = await fetchUserData(session.user.id)
                  if (mounted && userData) {
                    console.log("User data fetched, updating userData state")
                    setUserData(userData)
                  } else {
                    console.log("Failed to fetch user data or component unmounted")
                  }
                } catch (err) {
                  console.error("Error fetching user data on sign in:", err)
                }
                
                if (mounted) {
                  console.log("Setting loading to false")
                  setLoading(false)
                }
              } else if (event === "SIGNED_OUT") {
                console.log("User signed out")
                currentUserIdRef.current = null
                setUser(null)
                setSession(null)
                setUserData(null)
                setLoading(false)
              } else if (event === "TOKEN_REFRESHED" && session?.user) {
                // Only update if user ID is different or this is a new session
                if (user?.id === session.user.id) {
                  console.log("Token refreshed but same user, skipping state update")
                  return
                }
                console.log("Token refreshed, updating session")
                setUser(session.user)
                setSession(session)
              } else {
                console.log("Unhandled auth event:", event)
              }
            })
            
            if (authListener?.data?.subscription) {
              console.log("Auth listener set up successfully")
            } else {
              console.error("Failed to set up auth listener")
            }
          }

        } catch (error) {
          console.error("Error initializing auth:", error)
          if (mounted) {
            setLoading(false)
          }
        }
      })()

      return initializationPromise
    }

    initializeAuth()

    return () => {
      mounted = false
      mountedRef.current = false
      initializationPromise = null
      if (authListener?.data?.subscription) {
        try {
          authListener.data.subscription.unsubscribe()
        } catch (error) {
          console.error("Error unsubscribing from auth listener:", error)
        }
      }
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      console.log("Attempting sign in for:", email)

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error("Sign in error:", error)
        return { error: error.message }
      }

      console.log("Sign in successful, session:", data?.session?.user?.id)
      
      // Immediately check and update session after successful sign-in
      if (data?.session?.user) {
        console.log("Sign in successful, letting auth listener handle state updates...")
        
        // Don't manually update auth state here - let the auth listener handle it
        // The onAuthStateChange listener will receive SIGNED_IN event and update everything
        
        // But we still fetch userData for immediate return to login component
        try {
          const userData = await fetchUserData(data.session.user.id)
          if (userData) {
            console.log("Fetched user data for immediate return:", userData)
            return { userData }
          } else {
            console.error("Failed to fetch user data after sign-in")
            return { error: "Failed to load user data" }
          }
        } catch (err) {
          console.error("Error fetching user data after sign-in:", err)
          return { error: "Failed to load user data" }
        }
      }
      
      return {}
    } catch (error: any) {
      console.error("Sign in exception:", error)
      return { error: error.message || "An unexpected error occurred" }
    }
  }

  const signUp = async (email: string, password: string, additionalData: any) => {
    try {
      console.log("Attempting sign up for:", email)

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: additionalData,
        },
      })

      if (error) {
        console.error("Sign up error:", error)
        return { error: error.message }
      }

      console.log("Sign up successful")
      return {}
    } catch (error: any) {
      console.error("Sign up exception:", error)
      return { error: error.message || "An unexpected error occurred" }
    }
  }

  const signOut = async () => {
    try {
      console.log("Signing out...")
      await supabase.auth.signOut()

      if (mountedRef.current) {
        currentUserIdRef.current = null
        setUser(null)
        setSession(null)
        setUserData(null)
      }

      // Redirect to login page
      router.push("/login")
    } catch (error) {
      console.error("Sign out error:", error)
    }
  }

  const value = {
    user,
    userData,
    restaurant: userData?.restaurants || null,
    session,
    loading,
    ready: !!user && !!userData && !loading, // ✅ new helper
    signIn,
    signUp,
    signOut,
    refreshUserData,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
