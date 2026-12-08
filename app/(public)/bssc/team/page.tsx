"use client";

import { useState } from "react";
import { Users, Crown, Sparkles, Building2, Globe, Layers } from "lucide-react";
import DotField from "@/components/ui/dot-field";

type Member = {
  name: string;
  role: string;
  imageUrl?: string;
  imagePosition?: string;
  imageScale?: number;
};

type SubDivision = {
  name: string;
  members: Member[];
};

type Division = {
  name: string;
  shortName: string;
  accent: string;
  description: string;
  icon: React.ElementType;
  manager: Member;
  additionalLeads?: Member[];
  subDivisions: SubDivision[];
};

const executiveCommittee: Member[] = [
  {
    name: "Yonggara Halim Senata",
    role: "Chairman of BSSC 16th Presidency",
    imageUrl: "/team/EXCOM/Yonggara Halim Senata.jpeg",
    imagePosition: "center 100%",
    imageScale: 1.1,
  },
  {
    name: "Stephanie Alexandria Murtopo",
    role: "Vice Chairman of Finance and Event Management",
    imageUrl: "/team/EXCOM/Stephanie Alexandria Murtopo.jpeg",
    imagePosition: "center 100%",
    imageScale: 1.1,
  },
  {
    name: "Silfiya Amanda Putri",
    role: "Vice Chairman of Legal and Operation",
    imageUrl: "/team/EXCOM/Silfiya Amanda Putri.jpeg",
    imagePosition: "center 100%",
    imageScale: 1.1,
  },
];

const divisions: Division[] = [
  {
    name: "Self-Development Division",
    shortName: "Self-Development",
    accent: "#F4B344",
    description:
      "Empowers boarders to discover potential, develop creative talents, foster sportsmanship, and grow social awareness.",
    icon: Sparkles,
    manager: {
      name: "Natasha Casey Gunawan",
      role: "Manager",
      imageUrl: "/team/EXCOM/Natasha Casey Gunawan.jpeg",
      imagePosition: "center 0%",
      imageScale: 1.1,
    },
    additionalLeads: [
      {
        name: "Catherine",
        role: "Senior Staff",
        imageUrl: "/team/EXCOM/Catherine.jpeg",
        imagePosition: "center 100%",
        imageScale: 1.2,
      },
    ],
    subDivisions: [
      {
        name: "Art Sub-division",
        members: [
          {
            name: "Abell Via Margaretha Rajagukguk Haro",
            role: "Member",
            imageUrl: "/team/Self Dev/Abell - Self Dev.JPG",
            imagePosition: "center 10%",
          },
          {
            name: "Beatrice Hanna Gunawan",
            role: "Member",
            imageUrl: "/team/Self Dev/Beatrice - Self Dev.JPG",
            imagePosition: "center 30%",
          },
          {
            name: "Jesselyn Helena Wijaya",
            role: "Member",
            imageUrl: "/team/Self Dev/Jesselyn - Self Dev.JPG",
            imagePosition: "center 30%",
          },
          {
            name: "Verleen Velisia",
            role: "Member",
            imageUrl: "/team/Self Dev/Verleen - Self Dev.JPG",
            imagePosition: "50% 10%",
          },
        ],
      },
      {
        name: "Culture Sub-division",
        members: [
          {
            name: "Syifaa Asilla Andy Faisal",
            role: "Member",
            imageUrl: "/team/Self Dev/Syifaa - Self Dev.png",
            imagePosition: "center 20%",
          },
          {
            name: "Grissella Evelyn Yu",
            role: "Member",
            imageUrl: "/team/Self Dev/Grisella - Self Dev.JPG",
            imagePosition: "center 10%",
          },
          {
            name: "Sylvi Evangeline",
            role: "Member",
            imageUrl: "/team/Self Dev/Sylvi - Self Dev.JPG",
            imagePosition: "center 10%",
          },
          {
            name: "Dyka Adlero Clifzier Holy Covenant",
            role: "Member",
            imageUrl: "/team/Self Dev/Adlero - Self Dev.jpg",
            imagePosition: "center 50%",
          },
        ],
      },
      {
        name: "Social Sub-division",
        members: [
          {
            name: "Alya Zahri Putri",
            role: "Member",
            imageUrl: "/team/Self Dev/Alya - Self Dev.png",
            imagePosition: "center 0%",
          },
          {
            name: "Krisan Kartono",
            role: "Member",
            imageUrl: "/team/Self Dev/Krisan - Self Dev.jpeg",
            imagePosition: "center 30%",
            imageScale: 1.4,
          },
          {
            name: "Elxinvy Caitlyn Gunawan",
            role: "Member",
            imageUrl: "/team/Self Dev/Elxinvy - Self Dev.jpg",
            imagePosition: "center 5%",
          },
          {
            name: "Azzam Mutashim Billah",
            role: "Member",
            imageUrl: "/team/Self Dev/Azzam - Self Dev.JPG",
            imagePosition: "center 5%",
            imageScale: 1.2,
          },
        ],
      },
      {
        name: "Sports Sub-division",
        members: [
          {
            name: "Angwen Cahyono",
            role: "Member",
            imageUrl: "/team/Self Dev/Angwen - Self Dev.JPG",
            imagePosition: "center 20%",
          },
          {
            name: "Kevin Kristofer Kuswadi",
            role: "Member",
            imageUrl: "/team/Self Dev/Kevin - Self Dev.JPG",
            imagePosition: "center 10%",
          },
          {
            name: "Lucius Wilson Wibowo",
            role: "Member",
            imageUrl: "/team/Self Dev/Wilson - Self Dev.png",
            imagePosition: "center 10%",
          },
          {
            name: "Jason Timothy Lie",
            role: "Member",
            imageUrl: "/team/Self Dev/Jason - Self Dev.JPG",
            imagePosition: "center 20%",
          },
        ],
      },
    ],
  },
  {
    name: "Internal Affairs Division",
    shortName: "Internal Affairs",
    accent: "#63A4D9",
    description:
      "Strengthens internal solidarity, manages talent growth, and powers modern digital infrastructure and data management.",
    icon: Building2,
    manager: {
      name: "Evorius Valens Taruna",
      role: "Manager",
      imageUrl: "/team/EXCOM/Evorius Valens Taruna.jpeg",
      imagePosition: "center 80%",
      imageScale: 1.1,
    },
    additionalLeads: [
      {
        name: "Almaas Nadia Putri Jaya",
        role: "Senior Staff",
        imageUrl: "/team/EXCOM/Almaas Nadia Putri Jaya.jpeg",
        imagePosition: "center 80%",
        imageScale: 1.1,
      },
    ],
    subDivisions: [
      {
        name: "Human Resource Development Sub-division",
        members: [
          {
            name: "Cecilia",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Cecilia - Internal Affairs.JPG",
            imagePosition: "center 30%",
          },
          {
            name: "Dzihni Hadzika Mayadih",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Dzihni - Internal Affairs.png",
            imagePosition: "center 25%",
          },
          {
            name: "Maria Vania Datu Sadina",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Sadina - Internal Affairs.jpeg",
            imagePosition: "center 20%",
          },
          {
            name: "Evelyn Destania",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Evelyn - Internal Affairs.JPG",
            imagePosition: "center 5%",
          },
          {
            name: "Irena Nur Diani",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Irena - Internal Affairs.JPG",
            imagePosition: "center 20%",
          },
        ],
      },
      {
        name: "IT & Data Management Sub-division",
        members: [
          {
            name: "Muhammad Shafwan Kasifillah",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Shafwan - Internal Affairs.JPG",
            imagePosition: "center 0%",
          },
          {
            name: "I Wayan Artur Bayu Aji",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Artur - Internal Affairs.JPG",
            imagePosition: "center 30%",
          },
          {
            name: "Nathaniel Clement Suryanto",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Nathaniel - Internal Affairs.png",
            imagePosition: "center 5%",
          },
          {
            name: "Gede Yogi Dharmawan",
            role: "Member",
            imageUrl: "/team/Internal Affairs/Yogi - Internal Affairs.JPG",
            imagePosition: "center 5%",
          },
        ],
      },
    ],
  },
  {
    name: "External Affairs Division",
    shortName: "External Affairs",
    accent: "#ADD24B",
    description:
      "Builds strategic partnerships, amplifies organizational presence, and crafts engaging multimedia and public branding.",
    icon: Globe,
    manager: {
      name: "Christabel Suwarly",
      role: "Manager",
      imageUrl: "/team/EXCOM/Christabel Suwarly.jpeg",
      imagePosition: "center 100%",
      imageScale: 1.1,
    },
    subDivisions: [
      {
        name: "Creative Social Media Sub-division",
        members: [
          {
            name: "Adam Latif Gunawan",
            role: "Member",
            imageUrl: "/team/External Affairs/Adam - External Affairs.JPG",
            imagePosition: "center 60%",
          },
          {
            name: "Alika Keysia",
            role: "Member",
            imageUrl: "/team/External Affairs/Alika - External Affairs.jpg",
            imagePosition: "center 25%",
          },
          {
            name: "Gracia Grasela",
            role: "Member",
            imageUrl: "/team/External Affairs/Gracia - External Affairs.JPG",
            imagePosition: "center 25%",
          },
          {
            name: "Marsya Gowijaya",
            role: "Member",
            imageUrl: "/team/External Affairs/Marsya - External Affairs.JPG",
            imagePosition: "center 35%",
          },
        ],
      },
      {
        name: "Public Relations Sub-division",
        members: [
          {
            name: "Helen",
            role: "Member",
            imageUrl: "/team/External Affairs/Helen - External Affairs.JPG",
            imagePosition: "center 10%",
          },
          {
            name: "Kalyn Albinka Adimihardja",
            role: "Member",
            imageUrl: "/team/External Affairs/Kalyn - External Affairs.JPG",
            imagePosition: "center 30%",
          },
          {
            name: "Syafadillah Anggraini",
            role: "Member",
            imageUrl: "/team/External Affairs/Syafadilla - External Affairs.JPG",
            imagePosition: "center 25%",
          },
          {
            name: "Kevin Richard Aung",
            role: "Member",
            imageUrl: "/team/External Affairs/Kevin - External Affairs.png",
            imagePosition: "center 80%",
          },
          {
            name: "Michael Yang Wibowo",
            role: "Member",
            imageUrl: "/team/External Affairs/Michael - External Affairs.JPG",
            imagePosition: "center 25%",
          },
        ],
      },
    ],
  },
];

const navSections = [
  {
    id: "executive",
    label: "Executive Committee",
    shortLabel: "EXCOM",
    subtitle: "Core Presidency",
    color: "#7F5EA9",
    icon: Crown,
    count: executiveCommittee.length,
  },
  ...divisions.map((division) => ({
    id: division.name,
    label: division.shortName,
    shortLabel: division.shortName,
    subtitle: `${division.subDivisions.length} Sub-divisions`,
    color: division.accent,
    icon: division.icon,
    count:
      1 +
      (division.additionalLeads?.length ?? 0) +
      division.subDivisions.reduce((s, sub) => s + sub.members.length, 0),
  })),
];

const totalSubDivisions = divisions.reduce((sum, d) => sum + d.subDivisions.length, 0);
const totalMembers =
  executiveCommittee.length +
  divisions.reduce(
    (sum, d) =>
      sum +
      1 +
      (d.additionalLeads?.length ?? 0) +
      d.subDivisions.reduce((s, sub) => s + sub.members.length, 0),
    0
  );

const TEAM_STATS = [
  {
    label: "Executive Board",
    value: `${executiveCommittee.length}`,
    subtext: "Core Presidency",
    icon: Crown,
    color: "#7F5EA9",
  },
  {
    label: "Core Divisions",
    value: `${divisions.length}`,
    subtext: "Organizational Pillars",
    icon: Building2,
    color: "#F4B344",
  },
  {
    label: "Sub-Divisions",
    value: `${totalSubDivisions}`,
    subtext: "Specialized Teams",
    icon: Layers,
    color: "#63A4D9",
  },
  {
    label: "Active Members",
    value: `${totalMembers}`,
    subtext: "16th Presidency",
    icon: Users,
    color: "#ADD24B",
  },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getThumbUrl(imageUrl: string): string {
  return encodeURI(
    imageUrl.replace(/^\/team\//, "/team-thumb/").replace(/\.[^.]+$/, ".webp")
  );
}

function MemberCard({
  member,
  accent,
  featured = false,
  priority = false,
}: {
  member: Member;
  accent: string;
  featured?: boolean;
  priority?: boolean;
}) {
  return (
    <div
      className={`group relative bg-white rounded-2xl border border-slate-200/80 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl shadow-xs overflow-hidden flex flex-col items-center text-center ${
        featured ? "p-6" : "p-4 sm:p-5"
      }`}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-6 right-6 h-1 rounded-b-full opacity-70 transition-all duration-300 group-hover:h-1.5 group-hover:opacity-100"
        style={{ backgroundColor: accent }}
      />

      {/* Portrait */}
      <div
        className={`relative mt-1 aspect-square w-full overflow-hidden rounded-full bg-slate-100 shadow-sm ring-2 ring-slate-100 transition-all duration-300 group-hover:shadow-md ${
          featured ? "max-w-[168px]" : "max-w-[132px]"
        }`}
        style={{
          boxShadow: `0 6px 20px -6px ${accent}33`,
        }}
      >
        {member.imageUrl ? (
          <img
            src={getThumbUrl(member.imageUrl)}
            alt={member.name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover"
            style={{
              objectPosition: member.imagePosition ?? "center",
              transform: member.imageScale ? `scale(${member.imageScale})` : undefined,
            }}
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-lg font-bold"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            {getInitials(member.name)}
          </div>
        )}
      </div>

      {/* Name */}
      <div className="mt-4 flex min-h-[2.5rem] items-center justify-center px-1">
        <p className="line-clamp-2 text-sm font-bold leading-snug text-[#0F172A]">
          {member.name}
        </p>
      </div>

      {/* Accent divider */}
      <div
        className="my-2 h-0.5 w-10 rounded-full opacity-40 transition-all duration-300 group-hover:w-16 group-hover:opacity-90"
        style={{ backgroundColor: accent }}
      />

      {/* Role */}
      <div className="flex min-h-[2rem] items-center justify-center px-1">
        {member.role !== "Member" ? (
          <span
            className="inline-block rounded-full px-3 py-1 text-[11px] font-bold leading-tight"
            style={{ backgroundColor: `${accent}18`, color: "#1E293B" }}
          >
            {member.role}
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-slate-400">
            Activist
          </span>
        )}
      </div>
    </div>
  );
}

function MemberGrid({
  members,
  accent,
  featured = false,
  priority = false,
  gridClassName = "grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4",
}: {
  members: Member[];
  accent: string;
  featured?: boolean;
  priority?: boolean;
  gridClassName?: string;
}) {
  return (
    <div className={`grid ${gridClassName}`}>
      {members.map((member) => (
        <MemberCard
          key={member.name}
          member={member}
          accent={accent}
          featured={featured}
          priority={priority}
        />
      ))}
    </div>
  );
}

export default function TeamPage() {
  const [activeSection, setActiveSection] = useState("executive");

  return (
    <main className="bg-white">
      {/* HERO SECTION matching Home, Contact, and Achievement */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/40 to-white py-14 sm:py-20 lg:py-24">
        <DotField
          className="z-0"
          dotSize={2.4}
          gap={28}
          hoverRadius={130}
          repelStrength={22}
          maxScale={2.5}
          glow={true}
          baseColor="rgba(203, 213, 225, 0.45)"
          accentColors={["#63A4D9", "#7F5EA9", "#F4B344", "#ADD24B"]}
          ambientWave={true}
        />

        {/* Ambient Radial Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Corner Decorative Dot Matrices */}
        <div className="absolute top-8 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-blue" />
          ))}
        </div>
        <div className="absolute bottom-8 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-purple" />
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center mb-4">
            <span className="text-[0.78rem] font-bold tracking-[0.4em] text-bssc-blue uppercase">
              16TH PRESIDENCY STRUCTURE
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-tight">
            Meet Our{" "}
            <span className="text-bssc-blue">
              Team
            </span>
          </h1>

          {/* BSSC 4-Color Stripe */}
          <div className="flex h-1.5 w-full max-w-[280px] sm:max-w-[340px] rounded-full overflow-hidden shadow-xs my-5">
            <div className="w-1/4 bg-bssc-yellow" />
            <div className="w-1/4 bg-bssc-blue" />
            <div className="w-1/4 bg-bssc-green" />
            <div className="w-1/4 bg-bssc-purple" />
          </div>

          {/* Handwritten Tagline */}
          <div className="relative inline-block mb-3">
            <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-700 italic select-none">
              The people behind BSSC — Together Yes We Can!
            </p>
          </div>

          {/* Subtitle Description */}
          <p className="max-w-xl text-slate-500 text-sm sm:text-base lg:text-lg leading-relaxed">
            Get to know the dedicated leaders and activists across our Executive Committee and divisions who drive impact for the BINUS Square community.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 space-y-12 py-10 pb-24">
        {/* STATS STRIP */}
        <section>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {TEAM_STATS.map((stat) => {
              const IconComponent = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border border-slate-200/80 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-xs flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shadow-xs"
                      style={{
                        backgroundColor: `${stat.color}18`,
                        color: stat.color,
                      }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mb-1">
                      {stat.value}
                    </div>
                    <div className="text-xs font-bold text-slate-700">
                      {stat.label}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {stat.subtext}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* MOBILE & TABLET PILL NAVIGATION */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 text-xs">
          {navSections.map((section) => {
            const isSelected = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                style={isSelected ? { backgroundColor: section.color } : undefined}
              >
                {section.shortLabel}
              </button>
            );
          })}
        </div>

        {/* MAIN CONTENT: SIDEBAR + ACTIVE TEAM SECTION */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Division Navigation — fixed width, pure CSS, zero layout shift */}
          <aside className="hidden lg:block sticky top-24 w-68 shrink-0">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-xs">
              <div className="flex items-center px-3 pb-3 mb-2 border-b border-slate-100">
                <span className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                  DIVISIONS
                </span>
              </div>

              <nav aria-label="Team divisions" className="space-y-1.5">
                {navSections.map((section) => {
                  const isActive = activeSection === section.id;
                  const IconComponent = section.icon;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveSection(section.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`relative w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? "bg-slate-50 shadow-xs"
                          : "hover:bg-slate-50/80"
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: `${section.color}14`,
                            }
                          : undefined
                      }
                    >
                      {/* Left Active Indicator */}
                      <span
                        className={`h-7 w-1 rounded-full shrink-0 transition-opacity duration-150 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                        style={{ backgroundColor: section.color }}
                      />

                      {/* Icon */}
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150"
                        style={{
                          backgroundColor: isActive
                            ? section.color
                            : `${section.color}1A`,
                          color: isActive ? "#FFFFFF" : section.color,
                        }}
                      >
                        <IconComponent className="w-4 h-4" strokeWidth={2.2} />
                      </div>

                      {/* Full Clear Label */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm leading-tight truncate ${
                            isActive
                              ? "font-bold text-[#0F172A]"
                              : "font-semibold text-slate-600"
                          }`}
                        >
                          {section.label}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {section.subtitle}
                        </p>
                      </div>

                      {/* Member Count Pill */}
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isActive
                            ? "bg-white text-[#0F172A] shadow-2xs"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {section.count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* All sections stay mounted (toggled via CSS hidden) so switching divisions never reloads or re-decodes photos */}
          <div className="flex-1 w-full">
            <section
              className={activeSection === "executive" ? "space-y-8" : "hidden"}
              aria-hidden={activeSection !== "executive"}
            >
              {/* Featured Executive Banner */}
              <div className="relative overflow-hidden bg-gradient-to-r from-bssc-purple via-[#6b4c93] to-bssc-purple rounded-3xl p-7 sm:p-8 text-white shadow-xl">
                <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20" />
                <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/95 rounded-2xl shadow-lg flex items-center justify-center shrink-0 border border-white/40">
                    <Crown className="w-9 h-9 text-bssc-purple" strokeWidth={2.2} />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <span className="inline-block bg-white/15 text-white text-[10px] uppercase font-bold tracking-[0.25em] px-3 py-1 rounded-full mb-2">
                      CORE LEADERSHIP
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2 text-white">
                      Executive Committee
                    </h2>
                    <p className="text-white/90 text-xs sm:text-sm leading-relaxed max-w-2xl">
                      Guiding the strategic vision, governance, financial stewardship, and operational excellence of BINUS Square Student Committee 16th Presidency.
                    </p>
                  </div>
                </div>
              </div>

              {/* Executive Grid */}
              <MemberGrid
                members={executiveCommittee}
                accent="#7F5EA9"
                featured={true}
                priority={true}
                gridClassName="grid-cols-1 gap-6 sm:grid-cols-3"
              />
            </section>

            {divisions.map((division) => {
              const isSelected = activeSection === division.name;
              const DivisionIcon = division.icon;
              return (
                <section
                  key={division.name}
                  className={isSelected ? "space-y-10" : "hidden"}
                  aria-hidden={!isSelected}
                >
                  {/* Division Hero Card */}
                  <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
                    <div
                      className="absolute top-0 left-8 right-8 h-1.5 rounded-b-full"
                      style={{ backgroundColor: division.accent }}
                    />
                    <div
                      className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-25"
                      style={{ backgroundColor: division.accent }}
                    />

                    <div className="relative z-10 flex flex-col sm:flex-row items-start gap-5">
                      <div
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-white shadow-md flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: division.accent,
                          boxShadow: `0 10px 24px -6px ${division.accent}66`,
                        }}
                      >
                        <DivisionIcon className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.2} />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span
                            className="text-[11px] font-black tracking-[0.2em] uppercase px-3 py-1 rounded-full"
                            style={{
                              backgroundColor: `${division.accent}1F`,
                              color: "#1E293B",
                            }}
                          >
                            DIVISION
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {division.subDivisions.length} Sub-Divisions
                          </span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mb-2">
                          {division.name}
                        </h2>
                        <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
                          {division.description}
                        </p>

                        {/* Sub-division pills */}
                        <div className="flex flex-wrap gap-2 mt-4">
                          {division.subDivisions.map((sub) => (
                            <span
                              key={sub.name}
                              className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/70"
                            >
                              {sub.name.replace(" Sub-division", "")}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Division Leadership */}
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-7 rounded-full"
                        style={{ backgroundColor: division.accent }}
                      />
                      <h3 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
                        Division Leadership
                      </h3>
                    </div>

                    <MemberGrid
                      members={[
                        division.manager,
                        ...(division.additionalLeads ?? []),
                      ]}
                      accent={division.accent}
                      featured={true}
                      gridClassName="grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3"
                    />
                  </div>

                  {/* Sub-Divisions */}
                  {division.subDivisions.map((subDivision) => (
                    <div key={subDivision.name} className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-1.5 h-6 rounded-full"
                            style={{ backgroundColor: division.accent }}
                          />
                          <h3 className="text-lg sm:text-xl font-black text-[#0F172A] tracking-tight">
                            {subDivision.name}
                          </h3>
                        </div>
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full shrink-0">
                          {subDivision.members.length} Members
                        </span>
                      </div>

                      <MemberGrid
                        members={subDivision.members}
                        accent={division.accent}
                      />
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
