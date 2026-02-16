import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCircle } from "lucide-react";

export default function MobileLoginUserButton() {
  const { data: session } = useSession();

  if (!session) {
    return (
      <Link href="/login">
        <Button
          variant="ghost_2"
          size="icon"
          className="text-sm flex justify-center gap-2"
        >
          <UserCircle className="size-6 stroke-[1.5px]" />
        </Button>
      </Link>
    );
  }

  return (
    <div>
      <Link href="/user/settings">
        <Button
          variant="ghost_2"
          size="icon"
          className="text-sm flex justify-center gap-2"
        >
          <Avatar className="size-8">
            <AvatarImage src={session?.user?.image || ""} />
            <AvatarFallback className="text-xs bg-gray-100">
              {session?.user?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </Link>
    </div>
  );
}
