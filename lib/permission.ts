import { Calendar, Home, LucideProps, Mail, MessageSquareMore, ShieldCheck, Users } from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";

export enum Role {
  Advisor = "Advisor",
  Excom = "Excom",
  Manager = "Manager",
  Senior = "Senior Staff",
  Staff = "Staff"
}

export enum Division {
  Internal = "Internal Affairs",
  External = "External Affairs",
  Selfdev = "Self Development",
  Other = "",
}

export enum Subdivision {
  Partnership = "Partnership",
  Creative = "Creative",
  Hr = "HR",
  Itdm = "ITDM",
  Sports = "Sports",
  Culture = "Culture",
  Art = "Art",
  Social = "Social",
  Other = "",
}

export const Roles:string[] = Object.values(Role);
export const Divisions:string[] = Object.values(Division);
export const Subdivisions:string[] = Object.values(Subdivision);

export const Permission = {
  UserView: "user.view",
  UserManage: "user.manage",
  RoleView: "role.view",
  RoleManage: "role.manage",
  RoleAssign: "role.assign",
  EventView: "event.view",
  EventManage: "event.manage",
  TicketCreate: "ticket.create",
  TicketReview: "ticket.review",
} as const;

export type PermissionKey = (typeof Permission)[keyof typeof Permission];

export function hasPermission(user: { permissions: string[] }, key: PermissionKey): boolean {
  return user.permissions.includes(key);
}

export type AppRoute = {
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
  label: string;
  path: (ctx: {
    role: Role;
    division: Division;
    subdivision?: Subdivision;
  }) => string;
  requires?: PermissionKey;
};

export const routes: AppRoute[] = [
  {
    icon: Home,
    label: "Dashboard",
    path: ({ role }) => `/dashboard/${role}`,
  },
  {
    icon: Calendar,
    label: "Events",
    path: () => "/dashboard/event",
  },
  {
    icon: Mail,
    label: "Tickets",
    path: () => "/dashboard/ticket",
  },
  {
    icon: MessageSquareMore,
    label: "Feedback",
    path: () => "/dashboard/feedback",
  },
  {
    icon: Users,
    label: "Members",
    path: () => "/dashboard/moderation",
    requires: Permission.UserView,
  },
  {
    icon: ShieldCheck,
    label: "Roles",
    path: () => "/dashboard/roles",
    requires: Permission.RoleView,
  },
];
