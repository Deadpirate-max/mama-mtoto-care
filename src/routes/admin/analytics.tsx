import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useRequireRole } from "@/lib/auth";
import { API_BASE, getToken } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Users, Building2, ShieldAlert, HeartPulse } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

export const Route = createFileRoute("/admin/analytics")({
  component: MohAnalyticsPage,
});

const COLORS = ["#6D28D9", "#8B5CF6", "#C4B5FD", "#DDD6FE", "#F3E8FF"];

function MohAnalyticsPage() {
  useRequireRole(["super_admin"]);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch(`${API_BASE}/chv/analytics`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        const json = await res.json();
        if (json.success) setData(json.data);
        else toast.error("Failed to load analytics");
      } catch {
        toast.error("Network error");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <AppShell title="MoH Analytics">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  if (!data || !data.stats) {
    return (
      <AppShell title="MoH Analytics">
        <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
          <p>Failed to load analytics data.</p>
          <p className="text-sm">Please ensure the backend is running and you have admin access.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="MoH National Analytics" subtitle="Anonymized Public Health Data">
      <div className="mx-auto max-w-6xl space-y-6 pb-20">
        {/* Top Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Users className="h-5 w-5 text-primary" />}
            label="Total Mothers"
            value={data.stats.total_mothers}
          />
          <StatCard
            icon={<Building2 className="h-5 w-5 text-blue-500" />}
            label="Active Facilities"
            value={data.stats.total_facilities}
          />
          <StatCard
            icon={<HeartPulse className="h-5 w-5 text-green-500" />}
            label="Active Nurses"
            value={data.stats.active_nurses}
          />
          <StatCard
            icon={<ShieldAlert className="h-5 w-5 text-red-500" />}
            label="Critical Alerts"
            value={data.stats.critical_alerts}
            highlight
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* County Distribution */}
          <div className="card-surface p-6">
            <h3 className="mb-4 text-lg font-bold">Mothers by County</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.counties}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.counties.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk Distribution */}
          <div className="card-surface p-6">
            <h3 className="mb-4 text-lg font-bold">Risk Distribution</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.riskDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#6D28D9" radius={[4, 4, 0, 0]} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Facilities */}
        <div className="card-surface p-6">
          <h3 className="mb-4 text-lg font-bold">Top 10 Facilities (Visits This Month)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="p-3 font-semibold">Facility Code</th>
                  <th className="p-3 font-semibold text-right">Total ANC Visits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.topFacilities.map((f: any, i: number) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="p-3 font-medium">{f.facility}</td>
                    <td className="p-3 text-right font-bold text-primary">{f.total_visits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`card-surface flex items-center gap-4 p-5 ${highlight ? "border-red-200 bg-red-50" : ""}`}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${highlight ? "bg-red-100" : "bg-primary/10"}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className={`text-2xl font-black ${highlight ? "text-red-600" : "text-foreground"}`}>
          {value}
        </p>
      </div>
    </div>
  );
}
