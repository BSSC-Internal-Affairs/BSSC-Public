export type PermissionInfo = {
  key: string
  domain: string
  description: string
}

export type RoleScope = 'organization' | 'division' | 'subdivision'

export type AccessRole = {
  roleId: number
  name: string
  position: number
  isSystem: boolean
  isDefault: boolean
  version: number
  permissions: string[]
  scope?: RoleScope
  divisionId?: number | null
  subdivisionId?: number | null
  memberCount?: number
}

export type CreateRoleInput = {
  name: string
  position: number
  permissions: string[]
  scope?: RoleScope
  divisionId?: number | null
  subdivisionId?: number | null
}

// permissions is omitted when unchanged; scope and pins are sent together, only when they changed.
export type UpdateRoleInput = {
  name: string
  permissions?: string[]
  version: number
  scope?: RoleScope
  divisionId?: number | null
  subdivisionId?: number | null
}

export type RolePosition = {
  roleId: number
  position: number
}
