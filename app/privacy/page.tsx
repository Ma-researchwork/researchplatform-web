export const metadata = { title: 'Privacy Policy · ResearchPlatform' };

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Privacy Policy</h1>
      <p className="text-xs text-gray-400 mb-8">Last updated: May 2026</p>

      <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
          This is placeholder text. Before launch, replace it with a privacy
          policy reviewed by a qualified lawyer — privacy law (GDPR, CCPA, and
          others) varies by region and carries real obligations.
        </div>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">1. Information We Collect</h2>
          <p>
            We collect the information you provide when you create an account —
            such as your username, email, and any profile details you add — as
            well as the content you submit (papers, manuscripts, comments) and
            basic usage data needed to operate the platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">2. How We Use Your Information</h2>
          <p>
            Your information is used to provide and improve the platform: to
            display your profile and contributions, to enable peer review and
            editorial workflows, and to send service-related notifications such
            as manuscript submission alerts.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">3. Public Content</h2>
          <p>
            Papers, comments, reviews, and profile details you choose to share
            are visible to other users. Please do not post anything you wish to
            keep private.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">4. Third-Party Services</h2>
          <p>
            The platform may use third-party services — for example, AI
            providers for generating paper reports and email providers for
            notifications. Data shared with these services is limited to what is
            needed to provide the relevant feature.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">5. Data Retention</h2>
          <p>
            We keep your information for as long as your account is active or as
            needed to provide the platform. You may request deletion of your
            account and associated personal data.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">6. Your Rights</h2>
          <p>
            Depending on where you live, you may have rights to access, correct,
            or delete your personal data. Contact the platform administrators to
            make such a request.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">7. Changes to This Policy</h2>
          <p>
            We may update this policy from time to time. Material changes will be
            reflected by the "last updated" date above.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">8. Contact</h2>
          <p>
            Questions about this policy can be directed to the platform
            administrators.
          </p>
        </section>
      </div>
    </div>
  );
}
