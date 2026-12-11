import { Link } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import {
  SIZE_CHART,
  SIZE_FIT_NOTES,
  SIZE_HOW_TO_MEASURE,
} from "@/features/content/lib/size-chart";

/** Garment measurements modal — mirrors the published size-guide policy. */
export function SizeGuideDialog({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Size guide">
      <button
        type="button"
        aria-label="Close size guide"
        onClick={onClose}
        className="fade-in absolute inset-0 bg-black/60"
      />
      {/* Flex-centered (not transform-centered) so the sheet-in animation can't clobber positioning. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
        <div className="sheet-in pointer-events-auto max-h-full w-full max-w-2xl overflow-y-auto bg-chalk p-6 text-black sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-black/55">Fit &amp; measurements</p>
              <h2 className="display mt-3 text-2xl font-bold uppercase">Size guide</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 shrink-0 place-items-center border border-black/15 transition hover:border-black"
              aria-label="Close size guide"
            >
              <X size={16} />
            </button>
          </div>

          <p className="mt-4 text-[12.5px] leading-6 text-black/60">
            Measurements are taken flat, in centimetres. If you&rsquo;re between sizes, take the larger one for the
            intended relaxed fit.
          </p>

          <table className="mt-6 w-full border-collapse border border-black/15 text-left text-[12px]">
            <caption className="sr-only">Garment measurements in centimetres</caption>
            <thead>
              <tr className="bg-black text-chalk">
                {SIZE_CHART.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[.14em]"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SIZE_CHART.rows.map((row) => (
                <tr key={row[0]} className="border-t border-black/10">
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th
                        key={cell}
                        scope="row"
                        className="px-3 py-2.5 font-semibold uppercase tracking-[.08em]"
                      >
                        {cell}
                      </th>
                    ) : (
                      <td key={`${row[0]}-${index}`} className="px-3 py-2.5 text-black/70">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-[.18em]">How to measure</h3>
              <ul className="mt-2.5 space-y-1.5 text-[12px] leading-5 text-black/60">
                {SIZE_HOW_TO_MEASURE.slice(0, 3).map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-[.18em]">Fit notes</h3>
              <ul className="mt-2.5 space-y-1.5 text-[12px] leading-5 text-black/60">
                {SIZE_FIT_NOTES.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>

          <Link
            to="/policies/size-guide"
            onClick={onClose}
            className="mt-6 flex w-fit items-center gap-2 border-b border-black/25 pb-1 text-[10px] font-semibold uppercase tracking-[.16em] transition hover:border-black"
          >
            Full size guide <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
