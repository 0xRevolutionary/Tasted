import { LegalPage, LegalSection, legalTextLinkClass } from '@/pages/legal/LegalPage';

export const PrivacyPolicyPage = () => (
  <LegalPage title="Privacy Policy" updated="November 17, 2026">
    <p>
      Tasted is a place to discover restaurants and share dining experiences. This policy explains
      what information we collect, how we use it, and the choices you have. By using Tasted, you
      agree to this policy.
    </p>

    <LegalSection title="Information we collect">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="font-semibold text-[#1a1a1a]">Account information:</strong> your
          username, email address, and password.
        </li>
        <li>
          <strong className="font-semibold text-[#1a1a1a]">Content you share:</strong> posts,
          photos, ratings, reviews, comments, and messages.
        </li>
        <li>
          <strong className="font-semibold text-[#1a1a1a]">Usage information:</strong> the pages you
          visit, features you use, device and browser details, and approximate location if you allow
          it.
        </li>
        <li>
          <strong className="font-semibold text-[#1a1a1a]">Business information:</strong> restaurant
          details provided by food business accounts.
        </li>
      </ul>
    </LegalSection>

    <LegalSection title="How we use information">
      <p>
        We use this information to operate and improve Tasted, show your content and restaurant
        listings, help you connect with others, keep the community safe, respond to support
        requests, and send important service messages. We do not sell your personal information.
      </p>
    </LegalSection>

    <LegalSection title="What is public">
      <p>
        Your profile and the content you post may be visible to other users. Messages are private
        between participants, but you should not share anything you want to keep confidential.
      </p>
    </LegalSection>

    <LegalSection title="When we share information">
      <p>
        We share information only with service providers who help us run Tasted, when required by
        law, or when necessary to protect users and the service. We do not share your personal
        information with advertisers.
      </p>
    </LegalSection>

    <LegalSection title="Data retention and deletion">
      <p>
        We keep your information while your account is active and for a reasonable period afterward.
        You can ask us to delete your account by contacting us. When you do, we delete or anonymize
        your information unless we need to keep it for legal or safety reasons.
      </p>
    </LegalSection>

    <LegalSection title="Your choices">
      <p>
        You can change your device permissions and contact us to request access to, correction of,
        or deletion of your personal information at any time.
      </p>
    </LegalSection>

    <LegalSection title="Security">
      <p>
        We use reasonable technical and organizational measures to protect your information. No
        service can guarantee complete security, so please use a strong, unique password.
      </p>
    </LegalSection>

    <LegalSection title="Children">
      <p>
        Tasted is not intended for children under 13. If you believe a child has created an account,
        contact us and we will remove it.
      </p>
    </LegalSection>

    <LegalSection title="Changes to this policy">
      <p>
        We may update this policy as Tasted changes. We will post the new version here and update
        the date above. If changes are significant, we will let you know in the app.
      </p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        Questions about this policy? Email{' '}
        <a href="mailto:privacy@tasted.app" className={legalTextLinkClass}>
          privacy@tasted.app
        </a>
        .
      </p>
    </LegalSection>
  </LegalPage>
);
