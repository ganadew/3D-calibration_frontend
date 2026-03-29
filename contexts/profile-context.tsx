"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface ProfileData {
  id: number
  src: string
  alt: string
}

interface ProfileContextType {
  selectedProfile: ProfileData
  setSelectedProfile: (profile: ProfileData) => void
  nickname: string
  setNickname: (name: string) => void
}

const profileOptions = [
  { id: 1, src: "/images/profile-tennis.png", alt: "테니스" },
  { id: 2, src: "/images/profile-chef.png", alt: "요리사" },
  { id: 3, src: "/images/profile-bear.png", alt: "곰인형" },
]

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [selectedProfile, setSelectedProfile] = useState<ProfileData>(profileOptions[0])
  const [nickname, setNickname] = useState("")

  return (
    <ProfileContext.Provider value={{ selectedProfile, setSelectedProfile, nickname, setNickname }}>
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
