import Chairman from "@/components/public/home/chairman";
import Division from "@/components/public/home/division";
import HeroSection from "@/components/public/home/herosection";
import Introduction from "@/components/public/home/introduction";
import Partner from "@/components/public/home/partner";
import Spirit from "@/components/public/home/spirit";
import Vission from "@/components/public/home/vission";

export default function HomePage() {
    return (
        <main className="bg-white">
            {/* Hero Section */}
            <HeroSection />
            {/* Introduction */}
            <Introduction />
            {/* Spirit */}
            <Spirit />
            {/* Vission & Mission */}
            <Vission />
            {/* Chairman */}
            <Chairman />
            {/* Division */}
            <Division />
            {/* Partner */}
            <Partner />
        </main>
    );
}