'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { Divisions, Roles, Subdivisions } from '@/lib/permission'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { UserProfile } from '@/model/user'

interface EditUserFormProps {
  selectedUser: UserProfile
  onEditUser: (user: UserProfile) => void
}

export function EditUserForm({ selectedUser, onEditUser }: EditUserFormProps) {
  const [formData, setFormData] = useState<UserProfile>(
    {
      userid: selectedUser.userid,
      fullname: selectedUser.fullname,
      role: selectedUser.role,
      division: selectedUser.division,
      subdivision: selectedUser.subdivision,
      email: selectedUser.email,
      title: selectedUser.title,
      isActive: selectedUser.isActive,
    }
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    
    if (!formData.fullname.trim() || !formData.email.trim()) {
      return
    }

    setIsSubmitting(true)
    
    // Kasih delay bentar biar kerasa prosesnya
    setTimeout(() => {
      onEditUser({
        userid: formData.userid,
        fullname: formData.fullname,
        email: formData.email || '',
        role: formData.role,
        division: formData.division || '',
        subdivision: formData.subdivision || '', 
        title: formData.title,
        isActive: formData.isActive,
      })
      
      setIsSubmitting(false)
    }, 300)
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 sticky top-8">
      <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <UserPlus className="w-5 h-5 text-primary" />
        Edit User
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label htmlFor="fullname" className="block text-sm font-medium text-foreground mb-2">
            Full Name
          </Label>
          <Input
            type="text"
            id="fullname"
            name="fullname"
            value={formData.fullname}
            onChange={handleChange}
            placeholder="e.g. John Doe"
            className="w-full px-3 py-2 rounded-md bg-background border border-border text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        <div>
          <Label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
            Email Address
          </Label>
          <Input
            type="text"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. john.doe@example.com"
            className="w-full px-3 py-2 rounded-md bg-background border border-border text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        <div>
          <Label htmlFor="role" className="block text-sm font-medium text-foreground mb-2">
            Role
          </Label>
          <Combobox items={Roles}>
            <ComboboxInput placeholder='Select Your Role' className="h-10 w-full py-2 rounded-md bg-background border border-border text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"/>
            <ComboboxContent>
              <ComboboxEmpty>No roles available</ComboboxEmpty>
              <ComboboxList>
                {Roles.map((role) => (
                  <ComboboxItem
                    key={role} 
                    value={role} 
                    onSelect={() => setFormData((prev) => ({ ...prev, role }))}>
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div>
          <Label htmlFor="division" className="block text-sm font-medium text-foreground mb-2">
            Division
          </Label>
          <Combobox items={Divisions}>
            <ComboboxInput
              placeholder='Select Your Division'
              className="h-10 w-full py-2 rounded-md bg-background border border-border text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              disabled={formData.role === 'Excom' || formData.role === 'Advisor'}
            />
            <ComboboxContent>
              <ComboboxEmpty>No divisions available</ComboboxEmpty>
              <ComboboxList>
                {Divisions.map((division) => (
                  <ComboboxItem
                    key={division} 
                    value={division} 
                    onSelect={() => setFormData((prev) => ({ ...prev, division }))}>
                    {division.charAt(0).toUpperCase() + division.slice(1)}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>


        <div>
          <Label htmlFor="subdivision" className="block text-sm font-medium text-foreground mb-2">
            Subdivision
          </Label>
          <Combobox items={Subdivisions}>
            <ComboboxInput
              placeholder='Select Your Subdivision'
              className="h-10 w-full py-2 rounded-md bg-background border border-border text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              disabled={formData.role === 'Excom' || formData.role === 'Advisor' || formData.role === 'Manager'}
              />
            <ComboboxContent>
              <ComboboxEmpty>No subdivisions available</ComboboxEmpty>
              <ComboboxList>
                {Subdivisions.map((subdivision) => (
                  <ComboboxItem
                    key={subdivision} 
                    value={subdivision} 
                    onSelect={() => setFormData((prev) => ({ ...prev, subdivision }))}>
                    {subdivision.charAt(0).toUpperCase() + subdivision.slice(1)}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="p-3 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-md">
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            ✓ New users are automatically set to active
          </p>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-md py-2 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Adding...' : 'Add User'}
        </Button>
      </form>

      <div className="mt-6 p-4 bg-foreground/5 rounded-md border border-border">
        <p className="text-xs text-foreground/60 leading-relaxed">
          <span className="font-medium text-foreground">Tip:</span> Users added here can be activated or deactivated using the buttons on their cards.
        </p>
      </div>
    </div>
  )
}
