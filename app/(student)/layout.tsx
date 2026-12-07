import { requireStudent } from "@/lib/auth/roles";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { CurrentScreenProvider } from "@/lib/chat/CurrentScreenContext";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import { StudentHeader } from "@/components/layout/StudentHeader";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { profile, student } = await requireStudent();

  return (
    <LocaleProvider>
      <div className="flex min-h-screen flex-col">
        <StudentHeader
          displayName={profile.display_name}
          gradeLevel={student?.grade_level ?? "?"}
          schoolTrack={student?.school_track ?? "realschule"}
        />
        <CurrentScreenProvider>
          <main className="flex-1 px-6 py-8">{children}</main>
          <ChatWidget />
        </CurrentScreenProvider>
      </div>
    </LocaleProvider>
  );
}
