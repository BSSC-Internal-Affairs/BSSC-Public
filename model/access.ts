export type PermissionInfo = {
  key: string
  domain: string
  description: string
}

export type AccessRole = {
  roleId: number
  name: string
  position: number
  isSystem: boolean
  isDefault: boolean
  version: number
  permissions: string[]
}

export type CreateRoleInput = {
  name: string
  position: number
  permissions: string[]
}

export type UpdateRoleInput = {
  name: string
  permissions: string[]
  version: number
}

export type RolePosition = {
  roleId: number
  position: number
}
