import {
  ShieldAlert,
  Landmark,
  CreditCard,
  ShoppingBag,
  Mail,
  MessageSquareWarning,
  QrCode,
  Link2,
  Globe,
  KeyRound,
  Smartphone,
  ShieldCheck,
  Flag,
} from 'lucide-react';

const ATTACK_TYPES = [
  {
    icon: Landmark,
    title: 'Fake Banking Websites',
    desc: 'Fraudulent pages mimicking bank portals to steal net-banking credentials, PINs, and OTPs.',
  },
  {
    icon: CreditCard,
    title: 'Fake Payment Pages',
    desc: 'Counterfeit UPI, card checkout, or wallet verification forms designed to capture payment details.',
  },
  {
    icon: ShoppingBag,
    title: 'Fake Shopping Websites',
    desc: 'Too-good-to-be-true discount storefronts that collect card data or payments without delivering goods.',
  },
  {
    icon: Mail,
    title: 'Email Phishing',
    desc: 'Deceptive emails creating false urgency ("account suspended") to push victims onto malicious links.',
  },
  {
    icon: MessageSquareWarning,
    title: 'SMS Phishing (Smishing)',
    desc: 'Text messages with shortened URLs claiming missed deliveries, KYC updates, or prize winnings.',
  },
  {
    icon: QrCode,
    title: 'QR-Code Phishing (Quishing)',
    desc: 'Malicious QR codes in emails or posters that silently redirect smartphones to credential-harvesting pages.',
  },
  {
    icon: Link2,
    title: 'URL Spoofing',
    desc: 'Using misleading subdomains like paypal.login.attacker.com where the real owner is attacker.com.',
  },
  {
    icon: Globe,
    title: 'Homograph Attacks (IDN)',
    desc: 'Replacing Latin letters with visually identical Unicode characters (encoded as xn-- Punycode domains).',
  },
];

const DEFENSES = [
  {
    icon: KeyRound,
    title: 'Password Safety',
    points: [
      'Use a unique, strong password (12+ characters) for every account.',
      'Use a reputable password manager—it will refuse to auto-fill on lookalike phishing domains.',
      'Never reuse your banking or primary email password elsewhere.',
    ],
  },
  {
    icon: Smartphone,
    title: 'Two-Factor Authentication (2FA)',
    points: [
      'Enable 2FA on email, banking, cloud, and social accounts.',
      'Prefer authenticator apps or hardware security keys (FIDO2/WebAuthn) over SMS OTPs.',
      'Never share 2FA codes or approve unexpected login prompts.',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Safe Browsing Guidelines',
    points: [
      'Inspect the root domain carefully before entering credentials—HTTPS padlock only means encrypted, not trustworthy.',
      'Navigate to sensitive portals via saved bookmarks instead of email or SMS links.',
      'Keep your browser and operating system updated against known exploits.',
    ],
  },
  {
    icon: Flag,
    title: 'How to Report Suspicious Links',
    points: [
      'Do not click or submit data; take a screenshot or copy the URL safely.',
      'Report phishing emails to your email provider and internal IT security desk.',
      'Submit confirmed phishing URLs to national cybercrime portals (e.g., cybercrime.gov.in or CISA/APWG).',
    ],
  },
];

export default function Awareness() {
  return (
    <div className="space-y-8">
      {/* Intro Banner */}
      <div className="pg-card p-6 sm:p-8 bg-gradient-to-br from-white to-[#EFF6FF]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#14213D]">
              Cybersecurity &amp; Phishing Awareness
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#64748B] max-w-3xl leading-relaxed">
              <strong>What is phishing?</strong> Phishing is a social-engineering attack where
              adversaries impersonate trusted organizations through deceptive links, emails,
              messages, or QR codes to trick victims into revealing passwords, financial
              information, or sensitive data.
            </p>
          </div>
        </div>
      </div>

      {/* Common Attack Methods */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#14213D]">Common Phishing Attack Methods</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ATTACK_TYPES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="pg-card-hover p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#14213D]">{title}</h3>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Protection & Safe Browsing */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#14213D]">
          How to Protect Yourself Online
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {DEFENSES.map(({ icon: Icon, title, points }) => (
            <div key={title} className="pg-card p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#14213D]">{title}</h3>
              </div>
              <ul className="space-y-2 text-sm text-[#475569] list-disc list-inside">
                {points.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
