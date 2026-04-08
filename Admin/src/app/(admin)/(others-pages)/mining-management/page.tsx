"use client";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { adminAuthFetch } from "@/lib/adminApi";
import React from "react";

type MiningRow = {
  userId: string;
  email: string;
  displayName: string;
  mining: {
    balance: number;
    tokenBalances?: { NWC: number; USDC: number; BTC: number };
    ldpBalance?: number;
    tapCount: number;
    ownedTier: number;
  };
};
type BoosterRow = {
  id: string;
  name: string;
  bonusPerTap: number;
  cost: number;
  durationHours: number;
  isActive: boolean;
};
type RankRow = {
  id: string;
  name: string;
  minMinedBalance: number;
  bonusPerTap: number;
  sortOrder: number;
  isActive: boolean;
};

export default function MiningManagementPage() {
  const [rows, setRows] = React.useState<MiningRow[]>([]);
  const [boosters, setBoosters] = React.useState<BoosterRow[]>([]);
  const [ranks, setRanks] = React.useState<RankRow[]>([]);
  const [newBooster, setNewBooster] = React.useState({
    name: "",
    bonusPerTap: 2,
    cost: 100,
    durationHours: 24,
  });
  const [newRank, setNewRank] = React.useState({
    name: "",
    minMinedBalance: 0,
    bonusPerTap: 0,
    sortOrder: 0,
  });
  const [editingBoosterId, setEditingBoosterId] = React.useState<string | null>(null);
  const [perTapConfig, setPerTapConfig] = React.useState({ NWC: 1, USDC: 0.0034, BTC: 0.0034 });
  const [editBoosterDraft, setEditBoosterDraft] = React.useState<{
    name: string;
    bonusPerTap: number;
    cost: number;
    durationHours: number;
  } | null>(null);

  const load = React.useCallback(async () => {
    const [res, boostersRes, ranksRes, configRes] = await Promise.all([
      adminAuthFetch("/admin/mining/users"),
      adminAuthFetch("/admin/mining/boosters"),
      adminAuthFetch("/admin/mining/ranks"),
      adminAuthFetch("/admin/mining/config"),
    ]);
    const data = await res.json().catch(() => []);
    const boosterData = await boostersRes.json().catch(() => []);
    const ranksData = await ranksRes.json().catch(() => []);
    const configData = await configRes.json().catch(() => ({}));
    if (res.ok) setRows(Array.isArray(data) ? data : []);
    if (boostersRes.ok) setBoosters(Array.isArray(boosterData) ? boosterData : []);
    if (ranksRes.ok) setRanks(Array.isArray(ranksData) ? ranksData : []);
    if (configRes.ok) {
      setPerTapConfig({
        NWC: Number(configData?.NWC ?? 1),
        USDC: Number(configData?.USDC ?? 0.0034),
        BTC: Number(configData?.BTC ?? 0.0034),
      });
    }
  }, []);

  const saveConfig = async () => {
    await adminAuthFetch("/admin/mining/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(perTapConfig),
    });
    load();
  };

  React.useEffect(() => {
    load();
  }, [load]);

  const save = async (r: MiningRow) => {
    await adminAuthFetch(`/admin/mining/users/${r.userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(r.mining),
    });
    load();
  };

  const createBooster = async () => {
    await adminAuthFetch("/admin/mining/boosters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBooster),
    });
    setNewBooster({ name: "", bonusPerTap: 2, cost: 100, durationHours: 24 });
    load();
  };

  const patchBooster = async (id: string, patch: Partial<BoosterRow>) => {
    await adminAuthFetch(`/admin/mining/boosters/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
  };

  const saveBoosterEdit = async () => {
    if (!editingBoosterId || !editBoosterDraft) return;
    await patchBooster(editingBoosterId, {
      name: editBoosterDraft.name.trim(),
      bonusPerTap: editBoosterDraft.bonusPerTap,
      cost: editBoosterDraft.cost,
      durationHours: editBoosterDraft.durationHours,
    });
    setEditingBoosterId(null);
    setEditBoosterDraft(null);
  };

  const deleteBooster = async (id: string, name: string) => {
    if (!window.confirm(`Delete booster “${name}”? Users lose it from purchases and any active timer is cleared.`)) return;
    const res = await adminAuthFetch(`/admin/mining/boosters/${id}`, { method: "DELETE" });
    if (!res.ok) {
      window.alert("Could not delete booster.");
      return;
    }
    if (editingBoosterId === id) {
      setEditingBoosterId(null);
      setEditBoosterDraft(null);
    }
    load();
  };

  const createRank = async () => {
    await adminAuthFetch("/admin/mining/ranks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRank),
    });
    setNewRank({ name: "", minMinedBalance: 0, bonusPerTap: 0, sortOrder: 0 });
    load();
  };

  const patchRank = async (id: string, patch: Partial<RankRow>) => {
    await adminAuthFetch(`/admin/mining/ranks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Mining Management" />
      <ComponentCard title="Per-tap token config" desc="Set mined amount per tap for NWC, USDC, BTC.">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(["NWC", "USDC", "BTC"] as const).map((k) => (
            <label key={k} className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{k} per tap</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                step="0.0001"
                value={perTapConfig[k]}
                onChange={(e) => setPerTapConfig((p) => ({ ...p, [k]: Number(e.target.value) || 0 }))}
              />
            </label>
          ))}
        </div>
        <button className="mt-3 rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-white" onClick={saveConfig}>
          Save token config
        </button>
      </ComponentCard>
      <div className="mt-4" />
      <ComponentCard title="Mining state per user" desc="Adjust balance / taps / booster tier.">
        <div className="space-y-4">
          {rows.map((r) => (
            <div
              key={r.userId}
              className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
            >
              <p className="font-medium text-gray-800 dark:text-white">{r.displayName}</p>
              <p className="text-xs text-gray-500">{r.email}</p>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">NWC balance</span>
                  <input
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                    type="number"
                    value={r.mining.balance}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((x) =>
                          x.userId === r.userId
                            ? {
                                ...x,
                                mining: {
                                  ...x.mining,
                                  balance: Number(e.target.value) || 0,
                                  tokenBalances: {
                                    NWC: Number(e.target.value) || 0,
                                    USDC: x.mining.tokenBalances?.USDC ?? 0,
                                    BTC: x.mining.tokenBalances?.BTC ?? 0,
                                  },
                                },
                              }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">USDC mined</span>
                  <input
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                    type="number"
                    step="0.0001"
                    value={r.mining.tokenBalances?.USDC ?? 0}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((x) =>
                          x.userId === r.userId
                            ? {
                                ...x,
                                mining: {
                                  ...x.mining,
                                  tokenBalances: { NWC: x.mining.balance, USDC: Number(e.target.value) || 0, BTC: x.mining.tokenBalances?.BTC ?? 0 },
                                },
                              }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">BTC mined</span>
                  <input
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                    type="number"
                    step="0.00000001"
                    value={r.mining.tokenBalances?.BTC ?? 0}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((x) =>
                          x.userId === r.userId
                            ? {
                                ...x,
                                mining: {
                                  ...x.mining,
                                  tokenBalances: { NWC: x.mining.balance, USDC: x.mining.tokenBalances?.USDC ?? 0, BTC: Number(e.target.value) || 0 },
                                },
                              }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Tap count</span>
                  <input
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                    type="number"
                    value={r.mining.tapCount}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((x) =>
                          x.userId === r.userId
                            ? { ...x, mining: { ...x.mining, tapCount: Number(e.target.value) || 0 } }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Owned tier</span>
                  <input
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                    type="number"
                    min={0}
                    max={5}
                    value={r.mining.ownedTier}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((x) =>
                          x.userId === r.userId
                            ? { ...x, mining: { ...x.mining, ownedTier: Number(e.target.value) || 0 } }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
              </div>
              <button
                className="mt-3 rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-white"
                onClick={() => save(r)}
              >
                Save mining state
              </button>
            </div>
          ))}
        </div>
      </ComponentCard>
      <div className="mt-4" />
      <ComponentCard
        title="Rank tiers (promotion by mined balance)"
        desc="Users automatically get the highest tier where total mined balance ≥ min threshold. Bonus per tap stacks with drill upgrades and timed boosters."
      >
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/40">
          <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-white">Create rank tier</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Tier name</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                placeholder="e.g. Gold, Platinum"
                value={newRank.name}
                onChange={(e) => setNewRank((p) => ({ ...p, name: e.target.value }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Min mined (LDP)</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newRank.minMinedBalance}
                onChange={(e) => setNewRank((p) => ({ ...p, minMinedBalance: Number(e.target.value) || 0 }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Bonus per tap</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newRank.bonusPerTap}
                onChange={(e) => setNewRank((p) => ({ ...p, bonusPerTap: Number(e.target.value) || 0 }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Sort order (tie-break)</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newRank.sortOrder}
                onChange={(e) => setNewRank((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
              />
            </label>
          </div>
        </div>
        <button
          className="mt-3 rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600"
          onClick={createRank}
        >
          Create rank tier
        </button>
        <div className="mt-4 space-y-2">
          {ranks
            .slice()
            .sort((a, b) => a.minMinedBalance - b.minMinedBalance || b.sortOrder - a.sortOrder)
            .map((r) => (
              <div key={r.id} className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                <p className="font-medium text-gray-800 dark:text-white">{r.name}</p>
                <p className="text-xs text-gray-500">
                  ≥ {r.minMinedBalance.toLocaleString()} LDP · +{r.bonusPerTap}/tap · order {r.sortOrder} ·{" "}
                  {r.isActive ? "Active" : "Disabled"}
                </p>
                <button
                  className="mt-2 rounded-lg bg-zinc-900 px-3 py-1 text-xs font-semibold text-white dark:bg-zinc-700"
                  onClick={() => patchRank(r.id, { isActive: !r.isActive })}
                >
                  {r.isActive ? "Disable" : "Enable"}
                </button>
              </div>
            ))}
        </div>
      </ComponentCard>
      <div className="mt-4" />
      <ComponentCard
        title="Booster Management"
        desc="Create timed boosters, then edit or delete from the list. Deleting removes the booster from all users’ purchased list and clears active timers."
      >
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/40">
          <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-white">Create new booster</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Booster name</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                placeholder="e.g. Mega Turbo"
                value={newBooster.name}
                onChange={(e) => setNewBooster((p) => ({ ...p, name: e.target.value }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Bonus per tap</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newBooster.bonusPerTap}
                onChange={(e) => setNewBooster((p) => ({ ...p, bonusPerTap: Number(e.target.value) || 1 }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Cost (LDP)</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newBooster.cost}
                onChange={(e) => setNewBooster((p) => ({ ...p, cost: Number(e.target.value) || 0 }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Duration (hours)</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                type="number"
                value={newBooster.durationHours}
                onChange={(e) => setNewBooster((p) => ({ ...p, durationHours: Number(e.target.value) || 1 }))}
              />
            </label>
          </div>
        </div>
        <button
          className="mt-3 rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600"
          onClick={createBooster}
        >
          Create booster
        </button>

        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold text-gray-800 dark:text-white">All boosters</p>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/60">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Name</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Bonus / tap</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Cost</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Duration (h)</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {boosters.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No boosters yet. Create one above.
                    </td>
                  </tr>
                ) : (
                  boosters.map((b) => {
                    const isEditing = editingBoosterId === b.id;
                    return (
                      <tr
                        key={b.id}
                        className="border-b border-gray-100 dark:border-gray-800/80"
                      >
                        <td className="px-4 py-3 align-top">
                          {isEditing && editBoosterDraft ? (
                            <input
                              className="w-full min-w-[140px] rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                              value={editBoosterDraft.name}
                              onChange={(e) =>
                                setEditBoosterDraft((d) => (d ? { ...d, name: e.target.value } : d))
                              }
                            />
                          ) : (
                            <span className="font-medium text-gray-800 dark:text-white">{b.name}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          {isEditing && editBoosterDraft ? (
                            <input
                              type="number"
                              className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                              value={editBoosterDraft.bonusPerTap}
                              onChange={(e) =>
                                setEditBoosterDraft((d) =>
                                  d ? { ...d, bonusPerTap: Number(e.target.value) || 1 } : d,
                                )
                              }
                            />
                          ) : (
                            <span className="tabular-nums">+{b.bonusPerTap}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          {isEditing && editBoosterDraft ? (
                            <input
                              type="number"
                              className="w-24 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                              value={editBoosterDraft.cost}
                              onChange={(e) =>
                                setEditBoosterDraft((d) =>
                                  d ? { ...d, cost: Number(e.target.value) || 0 } : d,
                                )
                              }
                            />
                          ) : (
                            <span className="tabular-nums">{b.cost}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          {isEditing && editBoosterDraft ? (
                            <input
                              type="number"
                              className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
                              value={editBoosterDraft.durationHours}
                              onChange={(e) =>
                                setEditBoosterDraft((d) =>
                                  d ? { ...d, durationHours: Number(e.target.value) || 1 } : d,
                                )
                              }
                            />
                          ) : (
                            <span className="tabular-nums">{b.durationHours}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span
                            className={
                              b.isActive
                                ? "inline-flex rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                                : "inline-flex rounded-full bg-gray-500/15 px-2 py-0.5 text-xs font-semibold text-gray-600 dark:text-gray-400"
                            }
                          >
                            {b.isActive ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="flex flex-wrap gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  className="rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-600"
                                  onClick={saveBoosterEdit}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg border border-gray-300 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                                  onClick={() => {
                                    setEditingBoosterId(null);
                                    setEditBoosterDraft(null);
                                  }}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="rounded-lg border border-gray-300 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                                  onClick={() => {
                                    setEditingBoosterId(b.id);
                                    setEditBoosterDraft({
                                      name: b.name,
                                      bonusPerTap: b.bonusPerTap,
                                      cost: b.cost,
                                      durationHours: b.durationHours,
                                    });
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-zinc-700"
                                  onClick={() => patchBooster(b.id, { isActive: !b.isActive })}
                                >
                                  {b.isActive ? "Disable" : "Enable"}
                                </button>
                                <button
                                  type="button"
                                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500"
                                  onClick={() => deleteBooster(b.id, b.name)}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </ComponentCard>
    </div>
  );
}
