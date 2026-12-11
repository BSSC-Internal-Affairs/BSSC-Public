import { api } from '@/lib/utils'
import { shared } from '@/lib/shared-fetch'
import { ChangeMemberRoleInput, Member, OrgDivision, RegisterMemberInput } from '@/model/member'

// One query on the API: members joined with role, division and subdivision names.
export function listMembers(): Promise<Member[]> {
  return shared('members', async () => (await api.get('/api/itdm/get-all-users')).data ?? [])
}

export function listDivisions(): Promise<OrgDivision[]> {
  return shared('divisions', async () => (await api.get('/api/org/divisions')).data ?? [])
}

// The API generates the first password and emails it; the response is the new member.
export async function registerMember(input: RegisterMemberInput): Promise<Member> {
  const res = await api.post('/api/itdm/create-user', input)
  return res.data
}

// Excom fills in the data the member cannot: birthDate "" clears it.
export async function updateMemberProfile(userId: string, input: { birthDate: string; phone: string }): Promise<Member> {
  const res = await api.put(`/api/itdm/users/${userId}/profile`, input)
  return res.data
}

export async function setMemberActive(userId: string, active: boolean): Promise<void> {
  await api.post(`/api/itdm/${active ? 'enable' : 'disable'}-user`, { user_id: userId })
}

export async function changeMemberRole(userId: string, input: ChangeMemberRoleInput): Promise<Member> {
  const res = await api.put(`/api/itdm/users/${userId}/role`, input)
  return res.data
}
