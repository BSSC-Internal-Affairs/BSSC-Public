// Add User

import { api } from "@/lib/utils";
import { UserProfile, UserRegister } from "@/model/user";

export async function registerUser(newUser: UserRegister): Promise<UserProfile> {
  // Simulate API call to register user
  console.log('Registering user with data:', newUser);
  const response = await api.post('/accounts', newUser)
  console.log(response.data)
  return response.data
}

export async function getAllUsers(): Promise<UserProfile[]> {
  // Simulate API call to get all users
  console.log('Fetching all users');
  const response = await api.get('/user/all')
  console.log(response.data)
  return response.data
}

// Soft Delete User
// Edit User Profile
