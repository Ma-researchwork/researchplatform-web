'use client';

import { useEffect, useState } from 'react';
import { listPlans, getMyPlan, type PlanTier, type UserPlan } from '@/lib/api';

/**
 * The AI Models + Pricing section for the right sidebar.
 *
 * Payment is STUBBED — "Choose plan" opens a notice rather than a real
 * WeChat Pay / Alipay flow. Wire up real payment once the merchant
 * account is approved (see PaymentModal below).
 */
export function AIPlansPanel() {
  const [plans, setPlans] = useState<PlanTier[]>([]);
  const [myPlan, setMyPlan] = useState<UserPlan | null>(null);
  const [selected, setSelected] = useState<PlanTier | null>(null);

  useEffect(() => {
    listPlans().then(d => setPlans(d.results)).catch(() => {});
    getMyPlan().then(setMyPlan).catch(() => {});  // null if not logged in
  }, []);

  if (plans.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-4 text-white">
        <div className="flex items-center gap-2 mb-1">
          <SparkIcon />
          <h3 className="font-semibold text-sm">AI Paper Reports</h3>
        </div>
        <p className="text-xs text-violet-100 leading-relaxed">
          Generate structured AI analysis of any paper — summary, methods,
          strengths, and limitations.
        </p>
      </div>

      {/* Current plan / usage */}
      {myPlan && (
        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 text-xs">
          <span className="text-gray-500">Your plan: </span>
          <span className="font-semibold text-gray-900">{myPlan.tier.name}</span>
          <span className="text-gray-400">
            {' · '}
            {myPlan.tier.monthly_reports === 0
              ? 'Unlimited reports'
              : `${myPlan.reports_remaining} of ${myPlan.tier.monthly_reports} reports left`}
          </span>
        </div>
      )}

      {/* Plan cards */}
      <div className="p-3 space-y-2">
        {plans.map(plan => {
          const isCurrent = myPlan?.tier.code === plan.code;
          return (
            <div
              key={plan.id}
              className={`rounded-lg border p-3 transition-all ${
                plan.highlighted
                  ? 'border-violet-300 bg-violet-50/50'
                  : 'border-gray-200'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-gray-900">{plan.name}</span>
                  {plan.highlighted && (
                    <span className="text-2xs px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 font-medium">
                      Popular
                    </span>
                  )}
                </div>
                <div className="text-right">
                  {plan.price_cents === 0 ? (
                    <span className="text-sm font-bold text-gray-900">Free</span>
                  ) : (
                    <span className="text-sm font-bold text-gray-900">
                      ¥{plan.price_yuan}
                      <span className="text-xs font-normal text-gray-400">/mo</span>
                    </span>
                  )}
                </div>
              </div>

              <p className="text-2xs text-gray-500 mt-0.5">{plan.description}</p>

              {/* Model badge */}
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 text-2xs text-gray-600">
                <SparkIconSmall />
                {plan.ai_model_label}
              </div>

              {/* Features */}
              <ul className="mt-2 space-y-1">
                {plan.feature_list.slice(0, 4).map((f, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-2xs text-gray-500">
                    <CheckIcon />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                disabled={isCurrent}
                onClick={() => setSelected(plan)}
                className={`w-full mt-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  isCurrent
                    ? 'bg-gray-100 text-gray-400 cursor-default'
                    : plan.highlighted
                    ? 'bg-violet-600 text-white hover:bg-violet-700'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {isCurrent
                  ? 'Current plan'
                  : plan.price_cents === 0
                  ? 'Switch to Free'
                  : 'Choose plan'}
              </button>
            </div>
          );
        })}
      </div>

      {selected && (
        <PaymentModal plan={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

/* ---- Payment modal — STUBBED ------------------------------------------- */
function PaymentModal({ plan, onClose }: { plan: PlanTier; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full p-6"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          Upgrade to {plan.name}
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {plan.price_cents === 0
            ? 'The Free plan is available to everyone.'
            : `¥${plan.price_yuan} per month`}
        </p>

        {/* Payment method options — stubbed */}
        <div className="space-y-2 mb-4">
          <button
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-400 transition-colors"
            onClick={() => alert('WeChat Pay integration is being set up. Coming soon.')}
          >
            <span className="w-8 h-8 rounded bg-green-500 flex items-center justify-center text-white text-xs font-bold">
              微
            </span>
            <span className="text-sm font-medium text-gray-700">WeChat Pay</span>
            <span className="ml-auto text-2xs text-gray-400">Coming soon</span>
          </button>
          <button
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-400 transition-colors"
            onClick={() => alert('Alipay integration is being set up. Coming soon.')}
          >
            <span className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
              支
            </span>
            <span className="text-sm font-medium text-gray-700">Alipay</span>
            <span className="ml-auto text-2xs text-gray-400">Coming soon</span>
          </button>
        </div>

        <div className="text-2xs text-gray-400 bg-gray-50 rounded-lg p-2.5 mb-4">
          Payment processing is being configured with our merchant account.
          The plan tiers and AI features are fully functional — billing
          activates soon.
        </div>

        <button
          onClick={onClose}
          className="w-full py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* ---- Icons ------------------------------------------------------------- */
function SparkIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
      <path d="M8 0l1.6 4.8L14.4 6.4 9.6 8 8 12.8 6.4 8 1.6 6.4 6.4 4.8 8 0z" />
    </svg>
  );
}
function SparkIconSmall() {
  return (
    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16">
      <path d="M8 0l1.6 4.8L14.4 6.4 9.6 8 8 12.8 6.4 8 1.6 6.4 6.4 4.8 8 0z" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg className="w-3 h-3 mt-0.5 shrink-0 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}
