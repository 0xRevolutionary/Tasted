import { Link } from 'react-router-dom';
import { paths } from '@/app/router/paths';
import { LegalPage, LegalSection, legalTextLinkClass } from '@/pages/legal/LegalPage';

export const PrivacyPolicyPage = () => (
  <LegalPage title="Privacy Policy" updated="December 1, 2026">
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
      <h3 className="font-semibold text-[#1a1a1a]">Health and nutrition information</h3>
      <p>
        If you use the optional Health feature, we store sensitive information with your account.
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Your health profile includes your birth date, sex, height, activity level, and time zone.
        </li>
        <li>
          Weight goals include your starting weight, target weight, and goal date. We also store
          your dated weigh-ins and any notes you add to them.
        </li>
        <li>
          We store the daily nutrition targets we calculate for calories, protein, carbohydrates,
          and fat.
        </li>
        <li>
          Food diary entries record what you ate, the date and meal, and any notes you add. Each
          entry includes calories and grams of protein, carbohydrates, and fat.
        </li>
      </ul>
    </LegalSection>

    <LegalSection title="How we use information">
      <p>
        We use this information to operate and improve Tasted, show your content and restaurant
        listings, help you connect with others, keep the community safe, respond to support
        requests, and send important service messages. We do not sell your personal information.
      </p>
      <p>
        We use your health profile, weight, and goal to calculate your daily nutrition targets. Your
        food diary lets you compare what you ate with those targets. We keep your entries so you can
        revisit past meals, see weekly averages, and track your weight toward your goal.
      </p>
    </LegalSection>

    <LegalSection title="What is public">
      <p>
        Your public profile and the content you post may be visible to other users. Messages are
        private between participants, but you should not share anything you want to keep
        confidential.
      </p>
      <p>
        Your health records are private to your account in the app. You can view them when signed
        in. Other users, including followers and restaurants, cannot see them on your public
        profile. Anyone with your personal API key can read your health records, update your health
        profile and goals, recalculate your targets, or delete all your health data.
      </p>
    </LegalSection>

    <LegalSection title="When we share information">
      <p>
        We share personal information, including health records, only when a service provider needs
        it to help us run Tasted, when required by law, or when necessary to protect users and the
        service. We do not share your personal information with advertisers.
      </p>
    </LegalSection>

    <LegalSection title="Data retention and deletion">
      <p>
        You can delete individual food diary entries from your Health dashboard and weigh-ins from
        the Progress page. To permanently delete your health profile, weight goals, weigh-ins,
        nutrition targets, and food diary together, open{' '}
        <Link to={paths.healthSettings} className={legalTextLinkClass}>
          Health settings
        </Link>
        , select <strong>Delete health data</strong>, and confirm. You can keep using your Tasted
        account.
      </p>
      <p>
        Unless you delete it sooner, we keep your information while your account is active and for a
        reasonable period afterward. You can ask us to delete your account by contacting us. When
        you do, we delete or anonymize your information unless we need to keep it for legal or
        safety reasons.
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
