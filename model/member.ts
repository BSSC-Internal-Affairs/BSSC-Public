// Shapes of the member-management endpoints (/api/itdm/*, /api/org/divisions).

export type Member = {
  userid: string
  fullname: string
  email: string
  role: string
  division: string
  subdivision: string
  isActive: boolean
  roleId: number
  divisionId: number | null
  subdivisionId: number | null
  // Additional roles on top of the main one (roleId / role). Stored as a bitmask on the server.
  extraRoleIds: number[]
  extraRoles: string[]
  // YYYY-MM-DD, "" until Excom fills it in.
  birthDate: string
  phone: string
}

export type OrgSubdivision = { id: number; name: string }
export type OrgDivision = { id: number; name: string; subdivisions: OrgSubdivision[] }

// Division and subdivision are sent by name; "" means none. The API fills in pinned roles itself.
export type RegisterMemberInput = {
  fullname: string
  email: string
  roleId: number
  division: string
  subdivision: string
  extraRoleIds?: number[]
}

// extraRoleIds omitted keeps the current extra roles; [] removes them all.
export type ChangeMemberRoleInput = {
  roleId: number
  division: string
  subdivision: string
  extraRoleIds?: number[]
}
