"use client";
import React from "react";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { adminAuthFetch } from "@/lib/adminApi";

type Plan = {
  id: string;
  name: string;
  asset: "NWC" | "USDC" | "BTC";
  durationDays: number;
  apy: number;
  minAmount: number;
  isActive: boolean;
};

type Position = {
  id: string;
  userId: string;
  planId: string;
  asset: "NWC" | "USDC" | "BTC";
  amount: number;
  walletAddress: string;
  txHash: string;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "UNSTAKED";
  unlockAt: string;
};

export default function StakingManagementPage() {
  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [positions, setPositions] = React.useState<Position[]>([]);
  const [newPlan, setNewPlan] = React.useState({
    name: "",
    asset: "NWC" as Plan["asset"],
    durationDays: 90,
    apy: 12,
    minAmount: 100,
  });

  const load = React.useCallback(async () => {
    const [plansRes, posRes] = await Promise.all([
      adminAuthFetch("/admin/staking/plans"),
      adminAuthFetch("/admin/staking/positions"),
    ]);
    const plansData = await plansRes.json().catch(() => []);
    const posData = await posRes.json().catch(() => []);
    if (plansRes.ok) setPlans(Array.isArray(plansData) ? plansData : []);
    if (posRes.ok) setPositions(Array.isArray(posData) ? posData : []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const createPlan = async () => {
    await adminAuthFetch("/admin/staking/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPlan),
    });
    setNewPlan({ name: "", asset: "NWC", durationDays: 90, apy: 12, minAmount: 100 });
    load();
  };

  const patchPlan = async (id: string, patch: Partial<Plan>) => {
    await adminAuthFetch(`/admin/staking/plans/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
  };

  const removePlan = async (id: string) => {
    await adminAuthFetch(`/admin/staking/plans/${id}`, { method: "DELETE" });
    load();
  };

  const updateStatus = async (id: string, status: Position["status"]) => {
    await adminAuthFetch(`/admin/staking/positions/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Staking Management" />
      <ComponentCard title="Create staking plan" desc="Manage decentralized staking plans for NWC, USDC, BTC.">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Plan name</span>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" placeholder="Plan name" value={newPlan.name} onChange={(e) => setNewPlan((p) => ({ ...p, name: e.target.value }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Asset</span>
            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" value={newPlan.asset} onChange={(e) => setNewPlan((p) => ({ ...p, asset: e.target.value as Plan["asset"] }))}>
              <option value="NWC">NWC</option>
              <option value="USDC">USDC</option>
              <option value="BTC">BTC</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Duration (days)</span>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" type="number" value={newPlan.durationDays} onChange={(e) => setNewPlan((p) => ({ ...p, durationDays: Number(e.target.value) || 1 }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">APY (%)</span>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" type="number" value={newPlan.apy} onChange={(e) => setNewPlan((p) => ({ ...p, apy: Number(e.target.value) || 0 }))} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Minimum amount</span>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" type="number" value={newPlan.minAmount} onChange={(e) => setNewPlan((p) => ({ ...p, minAmount: Number(e.target.value) || 0 }))} />
          </label>
        </div>
        <button className="mt-3 rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-white" onClick={createPlan}>Create plan</button>
      </ComponentCard>
      <div className="mt-4" />
      <ComponentCard title="Plans" desc="Enable/disable or remove staking plans.">
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/60">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Name</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Asset</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Duration</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">APY</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Min amount</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} className="border-b border-gray-100 dark:border-gray-800/80">
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{p.name}</td>
                  <td className="px-4 py-3">{p.asset}</td>
                  <td className="px-4 py-3">{p.durationDays}d</td>
                  <td className="px-4 py-3">{p.apy}%</td>
                  <td className="px-4 py-3">{p.minAmount}</td>
                  <td className="px-4 py-3">{p.isActive ? "Active" : "Disabled"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => patchPlan(p.id, { isActive: !p.isActive })}>{p.isActive ? "Disable" : "Enable"}</button>
                      <button className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => removePlan(p.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ComponentCard>
      <div className="mt-4" />
      <ComponentCard title="User staking positions" desc="Review wallet address + tx hash and approve/reject.">
        <div className="space-y-2">
          {positions.map((x) => (
            <div key={x.id} className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <p className="text-sm font-medium text-gray-800 dark:text-white">{x.asset} · {x.amount}</p>
              <p className="text-xs text-gray-500">Wallet: {x.walletAddress}</p>
              <p className="text-xs text-gray-500 break-all">Tx: {x.txHash}</p>
              <p className="text-xs text-gray-500">Status: {x.status}</p>
              <div className="mt-2 flex gap-2">
                <button className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => updateStatus(x.id, "ACTIVE")}>Approve</button>
                <button className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => updateStatus(x.id, "REJECTED")}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      </ComponentCard>
    </div>
  );
}
