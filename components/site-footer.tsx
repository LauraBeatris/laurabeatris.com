import { EmailMe } from "@/components/email-me";
import { Signature } from "@/components/signature";
import { socials } from "@/content/laura";
import { COMPANY_LEGAL_NAME, COMPANY_URL } from "@/lib/company";

export function SiteFooter({
  showSignature = true,
  showCompany = false,
}: {
  showSignature?: boolean;
  /** A last, quiet line with the company behind the apps. */
  showCompany?: boolean;
}) {
  return (
    <footer>
      {showSignature && <Signature className="mb-6 w-[7.5rem]" />}
      <div
        data-composer-anchor
        className="relative flex flex-col gap-4 border-t border-border py-8 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="font-mono text-sm text-muted">
          © {new Date().getFullYear()} Laura Beatris
        </p>
        <nav aria-label="Contact and social links">
          <ul className="flex items-center gap-5">
            {socials.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-my-2.5 inline-block py-2.5 text-sm text-muted transition-colors hover:text-foreground active:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <EmailMe />
            </li>
          </ul>
        </nav>
      </div>
      {showCompany && (
        <p className="-mt-4 pb-8 text-sm text-muted">
          <a
            href={COMPANY_URL}
            className="-my-2.5 inline-block py-2.5 transition-colors hover:text-foreground active:text-foreground"
          >
            {COMPANY_LEGAL_NAME}
          </a>
        </p>
      )}
    </footer>
  );
}
