import { Can } from "@/components/protected/can";
import RoleManager from "@/components/protected/exclusive/internal/itdm/roles/role-manager";
import Header from "@/components/ui/header";
import { Permission } from "@/lib/permission";

export default function RolesPage() {
    return (
      <div className="overflow-y-auto lg:h-screen">
        <Header title="Roles" description="Atur role, urutan, dan permission tiap role." />
        <Can
          permission={Permission.RoleView}
          fallback={<p className="px-8 py-6 text-sm text-foreground/60">Kamu tidak punya akses ke halaman ini.</p>}
        >
          <RoleManager />
        </Can>
      </div>
    )
}
