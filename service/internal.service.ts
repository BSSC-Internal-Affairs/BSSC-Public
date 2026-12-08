import { api } from "@/lib/utils";
import { UserProfile, UserRegister } from "@/model/user";

export async function createUser (newUser: UserRegister): Promise<UserProfile> {
  const response = await api.post('/api/itdm/create-user', newUser)
  return response.data
}

export async function getAllUsers (): Promise<UserProfile[]> {
  const response = await api.get('/api/itdm/get-all-users')
  return response.data
}