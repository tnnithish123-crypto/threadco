import Layout from "../components/layout/Layout";

const TERMS = [
  { num: 1, title: "General", text: "By using this website, you confirm that you are at least 18 years old or using it under parental supervision." },
  { num: 2, title: "Products", text: "We strive to display accurate product information, including images and prices. However, slight variations may occur." },
  { num: 3, title: "Pricing", text: "All prices are listed in INR and are subject to change without notice." },
  { num: 4, title: "Orders", text: "We reserve the right to cancel or refuse any order at our discretion." },
  { num: 5, title: "Payments", text: "All payments are securely processed through Razorpay. We do not store your payment details." },
  { num: 6, title: "Shipping", text: "Delivery timelines may vary based on location. We are not responsible for delays caused by third-party logistics." },
  { num: 7, title: "Returns & Refunds", text: "Products can be returned within 7 days of delivery if unused and in original condition. Refunds will be processed within 5–10 business days." },
  { num: 8, title: "User Account", text: "You are responsible for maintaining the confidentiality of your account details." },
  { num: 9, title: "Prohibited Activities", text: "You must not misuse the website for fraudulent activities or illegal purposes." },
  { num: 10, title: "Intellectual Property", text: "All content on this website (images, logos, text) is the property of the company." },
  { num: 11, title: "Limitation of Liability", text: "We are not liable for any indirect or consequential damages arising from the use of our website." },
  { num: 12, title: "Changes to Terms", text: "We may update these terms at any time without prior notice." },
  { num: 13, title: "Contact", text: "For any questions, contact us at: support@yourstore.com" },
];

export default function TermsPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <p className="text-xs tracking-widest uppercase text-brand-accent font-mono mb-3">Legal</p>
          <h1 className="font-display text-4xl font-medium text-brand">Terms & Conditions</h1>
          <p className="text-stone-400 text-sm mt-3">Last updated: April 2025</p>
        </div>

        <div className="card p-8">
          <p className="text-stone-600 text-sm leading-relaxed mb-8">
            Welcome to ThreadCo. By accessing or using our website, you agree to the following terms. Please read them carefully before making a purchase.
          </p>

          <div className="space-y-6">
            {TERMS.map((term) => (
              <div key={term.num} className="flex gap-5 pb-6 border-b border-stone-50 last:border-0">
                <div className="w-8 h-8 rounded-full bg-cream-100 flex items-center justify-center shrink-0 font-mono text-xs font-medium text-brand-muted mt-0.5">
                  {term.num}
                </div>
                <div>
                  <h3 className="font-semibold text-brand text-sm mb-1.5">{term.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{term.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
