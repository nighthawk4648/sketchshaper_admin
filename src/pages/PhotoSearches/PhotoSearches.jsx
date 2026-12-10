import { useState } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { useGetPhotoSearchesQuery, useGetPhotoSearchStatsQuery } from "@/store/api/app/PhotoSearches/photoSearchesApiSlice";
import { useAuthedBlobUrl } from "@/utils/contact";
import { outcomeLabel, outcomeSummary, kindBadge } from "@/utils/photoSearchLabels";
import { formatDate } from "../Members/memberBadges";

// Idle pill text colour per guess kind ("have" keeps the normal style)
const KIND_TEXT = {
  missing: "text-amber-600 dark:text-amber-400",
  off: "text-slate-400 dark:text-slate-500",
};

const Thumb = ({ id }) => {
  const { blobUrl } = useAuthedBlobUrl(`photo-searches/${id}/thumb`);
  return (
    <div className="w-20 h-20 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden">
      {blobUrl && <img src={blobUrl} alt="" className="w-full h-full object-contain" />}
    </div>
  );
};

const PhotoSearches = () => {
  const [page, setPage] = useState(1);
  const [guess, setGuess] = useState("");
  const [limit, setLimit] = useState(20);
  const { data, isLoading, isError, error, isFetching } = useGetPhotoSearchesQuery({ page, limit, guess });
  const { data: statsData } = useGetPhotoSearchStatsQuery();

  const rows = data?.data?.result || [];
  const totalPages = data?.data?.pagination?.totalPages || 1;
  const total = data?.data?.pagination?.total || 0;
  const guesses = statsData?.data?.guesses || [];

  const pick = (g) => {
    setGuess(g);
    setPage(1);
  };

  return (
    <Card noborder className="shadow-lg">
      <div className="flex items-center gap-3 pb-6 border-b border-slate-100 dark:border-slate-700/60">
        <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
          <Icon icon="heroicons-outline:photograph" className="text-2xl" />
        </div>
        <div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white">Photo searches</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            What visitors searched for with a photo. Kept for 30 days.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mt-4 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
        {[{ guess: "", label: "All" }, ...guesses.map((g) => ({ ...g, label: `${g.guess} ${g.count}` }))].map((g) => (
          <button
            key={g.guess}
            type="button"
            onClick={() => pick(g.guess)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              guess === g.guess
                ? "bg-white dark:bg-slate-700 text-primary-500 shadow-sm"
                : `${KIND_TEXT[g.guess_kind] || "text-slate-600 dark:text-slate-400"} hover:text-slate-900 dark:hover:text-white`
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      {statsData && (
        <p className="text-xs text-slate-500 mt-2">{outcomeSummary(statsData.data.outcomes)}</p>
      )}

      {isLoading && <p className="py-16 text-center text-sm text-slate-500">Loading photo searches...</p>}

      {isError && (
        <div className="p-6 text-center bg-red-500/10 rounded-xl my-6 border border-red-500/20">
          <p className="font-semibold text-red-600">Failed to load photo searches</p>
          <p className="text-xs text-slate-500 mt-1">{error?.data?.message || "Please check your connection or log in again."}</p>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto mt-4">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                  <th className="py-3 px-4">Photo</th>
                  <th className="py-3 px-4">When</th>
                  <th className="py-3 px-4">Search</th>
                  <th className="py-3 px-4">Guess</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">Best score</th>
                  <th className="py-3 px-4">First sub-category</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 dark:divide-slate-700/60 ${isFetching ? "opacity-60" : ""}`}>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4">
                      <Thumb id={r.id} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-500">{formatDate(r.created_at, true)}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-sm">{r.area ? "Box" : "Whole photo"}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{r.guess}</span>
                      {kindBadge(r.guess_kind) && (
                        <span
                          className={`ml-2 text-[10px] px-1.5 rounded ${
                            r.guess_kind === "missing"
                              ? "text-amber-600 bg-amber-50 dark:bg-amber-900/20"
                              : "text-slate-500 bg-slate-100 dark:bg-slate-700"
                          }`}
                        >
                          {kindBadge(r.guess_kind)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-sm">{outcomeLabel(r.outcome)}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-sm">{r.best_score == null ? "–" : r.best_score.toFixed(2)}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-sm">{r.first_sub_category || "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <p className="py-14 text-center text-sm text-slate-500">
                {guess ? "No photo searches for this guess." : "No photo searches yet."}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 mt-2 border-t border-slate-100 dark:border-slate-700/60">
            <div className="flex items-center gap-3">
              <select
                className="form-control py-2 w-max text-sm"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[20, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    Show {n}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500">
                Showing <b>{rows.length}</b> of <b>{total}</b> search(es)
              </p>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="btn btn-sm btn-outline-dark disabled:opacity-50 py-1 px-3 text-xs rounded-lg"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn btn-sm btn-outline-dark disabled:opacity-50 py-1 px-3 text-xs rounded-lg"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Card>
  );
};

export default PhotoSearches;
