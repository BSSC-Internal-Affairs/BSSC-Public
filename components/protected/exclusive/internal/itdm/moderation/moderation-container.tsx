'use client'

import { useEffect, useState } from 'react'
import { UserPlus, CheckCircle } from 'lucide-react'
import { UserCard } from './user-card'
import { AddUserForm } from './add-user-form'
import { UserProfile, UserRegister } from '@/model/user'
import { createUser, getAllUsers } from '@/service/internal.service'


export default function ModerationContainer() {
  const [users, setUsers] = useState<UserProfile[]>([])

  function handleAddUser(newUser: UserRegister) {
    // Request to backend and give response as UserProfile
    //registerAuth(newUser)
    createUser(newUser).then((newUser) => {
      setUsers((prevUsers) => [...prevUsers, newUser]);
    });
  }

  function handleToggleStatus(userId: string) {
    setUsers(
      users.map((user) =>
        user.userid === userId ? { ...user, isActive: !user.isActive } : user
      )
    )
  }

  function handleUpdateJobTitle(userId: string, newJobTitle: string) {
    setUsers(
      users.map((user) =>
        user.userid === userId ? { ...user, title: newJobTitle } : user
      )
    )
  }

  function activeCount() {
    return users.filter((u) => u.isActive).length
  }


  useEffect(() => {
    // Fetch users from backend and set them in state
    async function handleGetAllUsers() {
      const users = await getAllUsers()
      setUsers(users)
    }

    handleGetAllUsers()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-95/100 px-6 py-8 grid grid-cols-10 gap-8">
        <div className="grid col-span-7 grid-rows-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 row-span-1">
            <div className="bg-card border border-border rounded-lg p-6 ">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground/70 mb-2">
                    Total Users
                  </p>
                  <p className="text-4xl font-bold text-foreground">{users.length}</p>
                </div>
                <UserPlus className="w-10 h-10 text-primary/40" />
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground/70 mb-2">
                    Active Users
                  </p>
                  <p className="text-4xl font-bold text-foreground">{activeCount()}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-emerald-500/40" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 row-span-9">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Team Members
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {users.map((user) => (
                  <UserCard
                    key={user.userid}
                    user={user}
                    onToggleStatus={() => handleToggleStatus(user.userid)}
                    onUpdateJobTitle={(newJobTitle) => handleUpdateJobTitle(user.userid, newJobTitle)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="grid col-span-3">
          <AddUserForm onAddUser={handleAddUser} />
        </div>
      </main>
    </div>
  )
}
