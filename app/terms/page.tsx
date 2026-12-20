import { pageMeta } from "@/lib/page-meta";
import type { Metadata } from "next";
import { LegalPage, H2, UL } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { PLANS, planLines } from "@/lib/plans";
import { TRIAL_DAYS, LIMITS } from "@/lib/plan-limits";
import { RESELLER_NOTICE } from "@/lib/legal";

export const metadata: Metadata = pageMeta("Terms & Conditions | MenCra", `The terms for using ${BRAND.name}: your account, acceptable use of WhatsApp and email, plans and prices, payment through Paddle, cancellation and refunds.`, "/terms");

export default function TermsPage() {
  return (
    <LegalPage
      faq="terms"
      title="Terms & Conditions"
      intro={`These terms are the agreement between you and ${BRAND.name} for your use of ${BRAND.domain} and the ${BRAND.name} service. ${BRAND.legalName ? `${BRAND.name} is operated by ${BRAND.legalName}. ` : ""}By creating an account or using the service you agree to them. If you use ${BRAND.name} for a company, you confirm you may accept these terms for it.`}
    >
      <section>
        <H2>1. The service</H2>
        <p>
          {BRAND.name} gives you an AI marketing team: it researches keywords, writes articles in your voice, publishes them to a site you connect, checks your website, finds potential customers and messages them on WhatsApp and email. Some features are labelled &ldquo;coming soon&rdquo; and are not part of the service until they are released.
        </p>
      </section>

      <section>
        <H2>2. Your account</H2>
        <UL items={[
          "You must give accurate information and keep your password secret. You are responsible for what happens under your account.",
          "You must be at least 18 years old.",
          "Tell us at once if you think someone else has used your account.",
        ]} />
      </section>

      <section>
        <H2>3. You stay in control of what is published</H2>
        <p>
          The team prepares content and replies with AI. AI can make mistakes, so by default nothing goes out to the public until you approve it. If you turn on auto-publish, or let the assistant reply to messages on its own, you accept responsibility for what it publishes or sends on your behalf.
          Please read what you approve. We do not promise that content will rank, bring traffic or produce sales.
        </p>
      </section>

      <section>
        <H2>4. Acceptable use</H2>
        <p>You agree not to use {BRAND.name} to:</p>
        <UL items={[
          "break the law or the rights of others, or publish content that is unlawful, deceptive, hateful or infringing;",
          "send spam or unwanted messages, or contact people who have asked you to stop. You are responsible for having a lawful basis to contact anyone, and for following the rules of WhatsApp, of your email provider and of the countries you send to;",
          "pretend to be someone you are not, or invent reviews, testimonials or statistics;",
          "attempt to break, overload or reverse-engineer the service, or to access another customer's data.",
        ]} />
        <p className="mt-3">We may suspend an account that breaks these rules.</p>
      </section>

      <section>
        <H2>5. Your content and ours</H2>
        <p>
          You keep ownership of your website content, your business information and the articles and messages the team produces for you. You give us permission to process them as needed to run the service for you. {BRAND.name}&apos;s software, brand and design remain ours.
        </p>
      </section>

      <section>
        <H2>6. Plans and payment</H2>
        <p>
          A new account gets a free trial of {TRIAL_DAYS} days with the features of {PLANS.starter.name}, finding up to {LIMITS.trial.leads} new leads a day. After that the paid plans are {PLANS.starter.name} at ${PLANS.starter.price} a month and {PLANS.growth.name} at ${PLANS.growth.price} a month (prices in US dollars; taxes may apply). Each plan has these daily limits:
        </p>
        {(["starter", "growth"] as const).map((id) => (
          <div key={id} className="mt-3">
            <p className="font-semibold text-[#0a0a0a]">{PLANS[id].name}</p>
            <UL items={planLines(id)} />
          </div>
        ))}
        <p className="mt-3">
          A daily limit is a maximum, not a promise of that many results. Plans are monthly subscriptions that renew until you cancel. You can cancel at any time from your Account page. See our <a className="text-[#5242d8] underline" href="/refund">Refund Policy</a> for refunds.
        </p>
        <p className="mt-3">{RESELLER_NOTICE} Paddle&apos;s <a className="text-[#5242d8] underline" href="https://www.paddle.com/legal/checkout-buyer-terms" rel="noopener noreferrer" target="_blank">buyer terms</a> apply to the purchase itself.
        </p>
      </section>

      <section>
        <H2>7. Third-party services</H2>
        <p>
          {BRAND.name} works with services you choose to connect, such as WordPress, Google (including Gmail and Calendar) and WhatsApp. Those services have their own terms, which you must follow, and we are not responsible for their availability or changes.
        </p>
      </section>

      <section>
        <H2>8. Availability</H2>
        <p>We work to keep the service running but cannot promise it will always be available or error-free. We may change or improve features over time.</p>
      </section>

      <section>
        <H2>9. Limits of our responsibility</H2>
        <p>
          The service is provided &ldquo;as is&rdquo;. To the extent the law allows, {BRAND.name} is not liable for indirect or consequential losses, lost profits or lost data, or for anything published or sent after your approval. Our total liability for any claim is limited to the amount you paid us in the three months before it. Nothing here limits liability that cannot be limited by law.
        </p>
      </section>

      <section>
        <H2>10. Ending the agreement</H2>
        <p>
          You can stop using {BRAND.name} and delete your account at any time. We may suspend or end your access if you break these terms or if we must by law. When an account ends we delete your data as described in the <a className="text-[#5242d8] underline" href="/privacy">Privacy Policy</a>.
        </p>
      </section>

      <section>
        <H2>11. Changes to these terms</H2>
        <p>If we change these terms in a way that matters, we will tell you before the change takes effect. If you keep using the service after that, you accept the new terms.</p>
      </section>

      <section>
        <H2>12. Contact</H2>
        <p>Write to <a className="text-[#5242d8] underline" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a> for anything about these terms.</p>
      </section>
    </LegalPage>
  );
}
