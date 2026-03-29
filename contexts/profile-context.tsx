"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface ProfileContextType {
  selectedProfile: { id: number; src: string; alt: string }
  setSelectedProfile: (profile: { id: number; src: string; alt: string }) => void
  userName: string
  setUserName: (name: string) => void
  userId: string
  setUserId: (id: string) => void
}

const profileOptions = [
  { id: 1, src: "/images/profile-tennis.png", alt: "테니스" },
  { id: 2, src: "/images/profile-chef.png", alt: "요리사" },
  { id: 3, src: "/images/profile-bear.png", alt: "곰인형" },
]

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [selectedProfile, setSelectedProfile] = useState(profileOptions[0])
  const [userName, setUserName] = useState("하은")
  const [userId, setUserId] = useState("focuse0213")

  return (
    <ProfileContext.Provider value={{ selectedProfile, setSelectedProfile, userName, setUserName, userId, setUserId }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider")
  }
  return context
}

export { profileOptions }
