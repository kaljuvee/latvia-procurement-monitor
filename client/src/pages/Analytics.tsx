import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Building2, FileText, Euro } from "lucide-react";
import { Link } from "wouter";

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#84cc16'];

export default function Analytics() {
  const { data: summary, isLoading: summaryLoading } = trpc.procurement.analytics.summary.useQuery();
  const { data: topOrgs, isLoading: orgsLoading } = trpc.procurement.analytics.topOrganizations.useQuery({ limit: 10 });
  const { data: cpvDist, isLoading: cpvLoading } = trpc.procurement.analytics.cpvDistribution.useQuery({ limit: 8 });
  const { data: timeline, isLoading: timelineLoading } = trpc.procurement.analytics.timeline.useQuery({ days: 30 });

  const isLoading = summaryLoading || orgsLoading || cpvLoading || timelineLoading;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80">
              {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
              <h1 className="text-xl font-semibold text-foreground">{APP_TITLE}</h1>
            </div>
          </Link>
          <nav className="flex gap-4">
            <Link href="/procurements" className="text-sm text-muted-foreground hover:text-foreground">
              Browse Procurements
            </Link>
            <Link href="/analytics" className="text-sm font-medium text-primary">
              Analytics
            </Link>
          </nav>
        </div>
      </header>

      <div className="container py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Procurement Analytics</h2>
          <p className="text-muted-foreground">
            Insights and trends from Latvian public procurement data
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Notices</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summary?.totalNotices.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Procurement opportunities</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                  <Euro className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{(summary?.totalValue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                  <p className="text-xs text-muted-foreground">Estimated procurement value</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Value</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{(summary?.averageValue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                  <p className="text-xs text-muted-foreground">Per procurement</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Organizations</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{topOrgs?.length ?? 0}+</div>
                  <p className="text-xs text-muted-foreground">Active contracting authorities</p>
                </CardContent>
              </Card>
            </div>

            {/* Timeline Chart */}
            {timeline && timeline.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Procurement Activity Timeline</CardTitle>
                  <CardDescription>Daily procurement notices over the last 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={timeline}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} name="Notices" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Top Organizations */}
            {topOrgs && topOrgs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top Contracting Authorities</CardTitle>
                  <CardDescription>Organizations with the most procurement activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={topOrgs} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={200}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#3b82f6" name="Number of Procurements" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* CPV Distribution */}
              {cpvDist && cpvDist.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>CPV Code Distribution</CardTitle>
                    <CardDescription>Most common procurement categories</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={cpvDist}
                          dataKey="count"
                          nameKey="cpv"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={(entry) => entry.cpv}
                        >
                          {cpvDist.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Notice Types */}
              {summary?.noticeTypes && summary.noticeTypes.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notice Types</CardTitle>
                    <CardDescription>Distribution by procurement notice type</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={summary.noticeTypes}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8b5cf6" name="Count" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
