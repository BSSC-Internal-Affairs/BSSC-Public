import ModerationContainer from "@/components/protected/exclusive/internal/itdm/moderation/moderation-container";
import Header from "@/components/ui/header";

export default function ModerationPage() {
    return (
      <div className="overflow-y-auto lg:h-screen">
        <Header title="Moderation" description="Manage and review user-generated content to ensure a safe and positive community environment." />
        <ModerationContainer />
      </div>
    )
}