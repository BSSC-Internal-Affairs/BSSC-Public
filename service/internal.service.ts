import { api } from "@/lib/utils";
import { UserProfile, UserRegister } from "@/model/user";

export async function createUser (newUser: UserRegister): Promise<UserProfile> {
  // Simulate API call to create user
  console.log('Creating user with data:', newUser);
  const response = await api.post('/api/general/register-user', newUser)
  console.log(response.data)
  return response.data
}

export async function getAllUsers (): Promise<UserProfile[]> {
  // Simulate API call to get all users
  const response = await api.get('/api/itdm/get-all-users')
  console.log(response.data)
  return response.data
}