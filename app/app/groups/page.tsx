import { getCurrentSession } from "@/lib/auth";
import { CreateGroupForm } from "@/components/create-group-form";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export default async function GroupsPage() {
  const user = await getCurrentSession();
  const groups = user
    ? await prisma.socialGroup.findMany({
        where: {
          OR: [
            { college: user.college },
            { ownerId: user.id },
            { memberships: { some: { userId: user.id } } }
          ]
        },
        include: {
          memberships: true
        }
      })
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-4">
        <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
          <h1 className="font-display text-4xl text-white">Groups</h1>
          <p className="mt-2 text-sm text-white/65">Study circles, social rooms, and interest-led campus crews.</p>
        </div>
        <div className="space-y-4">
          {groups.map((group) => (
            <div key={group.id} className="glass-panel rounded-[2rem] border border-white/10 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl text-white">{group.name}</h2>
                  <p className="mt-2 text-sm text-white/60">{group.description}</p>
                </div>
                <Badge>{group.memberships.length} members</Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <aside className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h2 className="font-display text-3xl text-white">Create a circle</h2>
        <CreateGroupForm />
      </aside>
    </div>
  );
}
