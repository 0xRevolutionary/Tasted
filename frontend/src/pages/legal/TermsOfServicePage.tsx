import { LegalPage, LegalSection, legalTextLinkClass } from '@/pages/legal/LegalPage';

export const TermsOfServicePage = () => (
  <LegalPage title="Terms of Service" updated="November 17, 2026">
    <p>
      These terms are an agreement between you and Tasted. By creating an account or using the
      service, you agree to them. If you do not agree, please do not use Tasted.
    </p>

    <LegalSection title="Who can use Tasted">
      <p>
        You must be old enough to use Tasted under the laws of your country, and at least 13 years
        old. If you use Tasted for a business, you confirm that you have authority to accept these
        terms for that business.
      </p>
    </LegalSection>

    <LegalSection title="Your account">
      <p>
        Provide accurate information and keep your login details secure. You are responsible for
        activity on your account. Let us know if you believe your account has been compromised. We
        may suspend or close accounts that break these terms.
      </p>
    </LegalSection>

    <LegalSection title="Your content">
      <p>
        You keep ownership of the content you post. You give Tasted permission to host, store,
        display, and share that content so we can operate the service. Only post content you have
        the right to share.
      </p>
      <p>
        Do not post content that is illegal, hateful, harassing, misleading, or infringes someone
        else's rights. We may remove content or limit its visibility when needed.
      </p>
    </LegalSection>

    <LegalSection title="Reviews and restaurant information">
      <p>
        Reviews and ratings are opinions, not statements of fact. Restaurant information may come
        from businesses or other sources and can change. Always check details directly with the
        restaurant, especially for hours, prices, and availability.
      </p>
    </LegalSection>

    <LegalSection title="Acceptable use">
      <p>Do not:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>break the law or encourage others to do so;</li>
        <li>impersonate someone or misrepresent your connection to a business;</li>
        <li>spam, scrape, or attempt to access the service in unauthorized ways;</li>
        <li>post fake reviews or manipulate ratings; or</li>
        <li>interfere with other users or the operation of Tasted.</li>
      </ul>
    </LegalSection>

    <LegalSection title="Business accounts">
      <p>
        Food business accounts are responsible for the accuracy of the information they publish and
        for responding to users honestly. We may remove listings that are misleading or inactive.
      </p>
    </LegalSection>

    <LegalSection title="Third-party services">
      <p>
        Tasted may link to third-party sites and services. We do not control them and are not
        responsible for their content, policies, or practices.
      </p>
    </LegalSection>

    <LegalSection title="Ending your use">
      <p>
        You can stop using Tasted at any time. To delete your account, contact us. We may suspend or
        end access if you break these terms, if required by law, or if we discontinue the service.
      </p>
    </LegalSection>

    <LegalSection title="Disclaimers">
      <p>
        Tasted is provided &quot;as is&quot; and &quot;as available.&quot; To the extent permitted
        by law, we do not make warranties about the service, its availability, or the accuracy of
        user content and restaurant information.
      </p>
    </LegalSection>

    <LegalSection title="Limitation of liability">
      <p>
        To the extent permitted by law, Tasted is not liable for indirect, incidental, or
        consequential damages arising from your use of the service. Nothing in these terms limits
        rights you have under applicable law.
      </p>
    </LegalSection>

    <LegalSection title="Changes to these terms">
      <p>
        We may update these terms. We will post the new version here and update the date above.
        Continued use after a change means you accept the updated terms.
      </p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        Questions about these terms? Email{' '}
        <a href="mailto:legal@tasted.app" className={legalTextLinkClass}>
          legal@tasted.app
        </a>
        .
      </p>
    </LegalSection>
  </LegalPage>
);
