import { redirect } from "next/navigation";
import { AdminVerificationActions } from "@/components/admin-verification-actions";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export default async function AdminPage() {
  const user = await getCurrentSession();
  if (!user || user.role !== "ADMIN") {
    redirect("/app/discover");
  }

  const [pendingVerifications, reports, metrics] = await Promise.all([
    prisma.verificationDocument.findMany({
      where: { status: "PENDING" },
      include: { user: true },
      orderBy: { submittedAt: "asc" }
    }),
    prisma.abuseReport.findMany({
      include: { reporter: true, reportedUser: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.user.aggregate({
      _count: true
    })
  ]);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h1 className="font-display text-4xl text-white">Admin dashboard</h1>
        <p className="mt-2 text-sm text-white/65">Verification review, abuse monitoring, and top-line analytics.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Badge>{metrics._count} total users</Badge>
          <Badge>{pendingVerifications.length} pending verifications</Badge>
          <Badge>{reports.length} abuse reports</Badge>
        </div>
      </div>

      <section className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h2 className="font-display text-3xl text-white">Verification queue</h2>
        <div className="mt-5 space-y-4">
          {pendingVerifications.map((item) => (
            <div key={item.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <p className="font-medium text-white">{item.user.firstName} {item.user.lastName}</p>
              <p className="mt-1 text-sm text-white/60">{item.user.college} • {item.documentType}</p>
              <p className="mt-2 text-xs text-white/45">{item.documentFront}</p>
              <AdminVerificationActions verificationId={item.id} />
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h2 className="font-display text-3xl text-white">Abuse reports</h2>
        <div className="mt-5 space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <p className="font-medium text-white">
                {report.reporter.firstName} reported {report.reportedUser.firstName}
              </p>
              <p className="mt-1 text-sm text-white/60">{report.reason}</p>
              {report.details ? <p className="mt-2 text-sm text-white/50">{report.details}</p> : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
