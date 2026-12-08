import { Calendar, Home, LucideProps, Mail, MessageSquareMore, Users } from "lucide-react";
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
  Pr = "PR",
  Csm = "CSM",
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

export type AppRoute = {
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
  label: string;
  path: (ctx: {
    role: Role;
    division: Division;
    subdivision?: Subdivision;
  }) => string;
  allowedRoles?: Role[];
  allowedDivisions?: Division[];
  allowedSubdivisions?: Subdivision[];
  public?: boolean;
};

export const routes: AppRoute[] = [
  {
    icon: Home,
    label: "Dashboard",
    path: ({ role }) => `/dashboard/${role}`,
    public: true,
  },
  {
    icon: Calendar,
    label: "Events",
    path: () => "/event",
    public: true,
  },
  {
    icon: Mail,
    label: "Tickets",
    path: () => "/ticket",
    public: true,
  },
  {
    icon: MessageSquareMore,
    label: "Feedback",
    path: () => "/feedback",
    public: true,
  },
  {
    icon: Users,
    label: "Members",
    path: () => "/moderation",
    allowedSubdivisions: [Subdivision.Itdm],
    allowedDivisions: [Division.Internal],
  },
];