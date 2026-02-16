import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import UserCard from "@/components/pages/user/UserCard";
import UserNavigation from "@/components/pages/user/UserNavigation";
import MobileUserCard from "@/components/pages/user/MobileUserCard";

interface UserLayoutProps {
  children: React.ReactNode;
}

export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <div className="min-h-screen bg-white md:px-10 pt-0 md:pt-14 pb-14">
      <div className="max-w-7xl mx-auto">
        {/* Settings Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-3">
            <div className="block lg:hidden w-full">
              <MobileUserCard />
            </div>
            <div className="hidden lg:block">
              <Card className="overflow-hidden p-0">
                <CardContent className="p-0">
                  {/* User Info Card */}
                  <UserCard />

                  <Separator />

                  {/* Navigation */}
                  <UserNavigation />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9 px-4 md:px-0">
            <div className="w-full">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
