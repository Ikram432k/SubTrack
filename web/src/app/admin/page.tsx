"use client";

import { useQuery } from "@tanstack/react-query";
import { getAdminSummary } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";
import StatCard from "@/components/StatCard";
import { read } from "fs";

export default function AdminPage(){
    const ready = useRequireAuth();
    const { data, isPending, error} = useQuery({
        queryKey: ["admin-summary"],
        queryFn: getAdminSummary,
        enabled: ready,
        retry: false,
    });

    if(!ready || isPending){
        return <p className="p-8">Loading...</p>;
    }

    if(error){
        return(
            <p role="alert" className="p-8 text-red-600">
                {(error as Error).message}
            </p>
        );
    }

    const maxRevenue = Math.max(...data.revenueByMonth.map((r)=>r.revenue),1);

    return (
    <main className="space-y-8 p-8">
        <h1 className="text-2xl">Admin summary</h1>

        <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total users" value={data.totalUsers} />
        <StatCard label="Total revenue" value={formatPrice(data.totalRevenue)} />
        <StatCard label="Paid invoices" value={data.paidInvoices} />
        </div>

        <section>
        <h2 className="mb-2 text-xl">Active subscriptions by plan</h2>
        {data.activeByPlan.length === 0 ? (
            <p>No active subscriptions.</p>
        ) : (
            <table className="w-full max-w-xl text-left">
            <thead>
                <tr>
                <th>Plan</th>
                <th>Billing</th>
                <th>Active</th>
                </tr>
            </thead>
            <tbody>
                {data.activeByPlan.map((row) => (
                <tr key={`${row.plan}-${row.billing_cycle}`} className="border-t">
                    <td>{row.plan}</td>
                    <td>{row.billing_cycle}</td>
                    <td>{row.active_subscriptions}</td>
                </tr>
                ))}
            </tbody>
            </table>
        )}
        </section>

        <section>
        <h2 className="mb-2 text-xl">Revenue by month</h2>
        {data.revenueByMonth.length === 0 ? (
            <p>No revenue yet.</p>
        ) : (
            <table className="w-full max-w-xl text-left">
            <thead>
                <tr>
                <th>Month</th>
                <th>Revenue</th>
                <th></th>
                </tr>
            </thead>
            <tbody>
                {data.revenueByMonth.map((row) => (
                <tr key={row.month} className="border-t">
                    <td>{row.month}</td>
                    <td>{formatPrice(row.revenue)}</td>
                    <td className="w-1/2">
                    <div
                        className="h-3 rounded bg-black"
                        style={{ width: `${(row.revenue / maxRevenue) * 100}%` }}
                    />
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        )}
        </section>
    </main>
    );
}