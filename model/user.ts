// type UserProfile digunakan untuk menampilkan data user yang sudah terdaftar
// penggunakan tidak terbatas hanya pada ITDM tetapi juga setiap individu bisa melihat data mereka sendiri

import { Division, Role, Subdivision } from "../lib/permission"

// notes: penambahan atribut hanya untuk atribut yang relevan dengan identitas user
export type UserProfile = {
  userid: string
  fullname: string
  role: string
  division: string
  subdivision: string
  isActive: boolean
  title: string
  email: string
  roleId?: number
  // Additional roles besides the main one (role).
  extraRoles?: string[]
  // YYYY-MM-DD and phone, filled in by Excom; empty when not set yet.
  birthDate?: string
  phone?: string
}

export type SessionUser = UserProfile & {
  permissions: string[]
}

// type UserRegister digunakan untuk menampung data user yang akan didaftarkan ~ ITDM things
export type UserRegister = {
  fullname: string
  email: string
  role: Role
  division: Division
  subdivision: Subdivision
}

export type UserCredential = {
  email: string
  password: string
}