export const metadata = { title: 'Terms of Service · ResearchPlatform' };

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Terms of Service</h1>
      <p className="text-xs text-gray-400 mb-8">Last updated: May 2026</p>

      <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
          This is placeholder text. Before launch, replace it with terms
          reviewed by a qualified lawyer — especially given user accounts and
          any token-related features.
        </div>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">1. Acceptance of Terms</h2>
          <p>
            By creating an account or using ResearchPlatform, you agree to these
            Terms of Service. If you do not agree, please do not use the platform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">2. Your Account</h2>
          <p>
            You are responsible for keeping your login credentials secure and for
            all activity under your account. You must provide accurate information
            and are responsible for the content you submit.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">3. Content & Submissions</h2>
          <p>
            You retain ownership of papers, manuscripts, comments, and other
            content you submit. By submitting, you grant ResearchPlatform a
            license to host and display that content on the platform. You confirm
            that you have the right to share anything you upload.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">4. Acceptable Use</h2>
          <p>
            You agree not to misuse the platform — including posting unlawful
            content, infringing intellectual property, attempting to disrupt the
            service, or misrepresenting research or authorship.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">5. Points & Rewards</h2>
          <p>
            Reputation and points reflect community engagement and carry no
            guaranteed monetary value. Any token-related features are subject to
            separate terms and applicable regulations.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">6. Disclaimer</h2>
          <p>
            The platform is provided "as is" without warranties of any kind.
            Research content is contributed by users and is not verified or
            endorsed by ResearchPlatform.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">7. Changes to These Terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the
            platform after changes means you accept the revised terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1.5">8. Contact</h2>
          <p>
            Questions about these terms can be directed to the platform
            administrators.
          </p>
        </section>
      </div>
    </div>
  );
}
