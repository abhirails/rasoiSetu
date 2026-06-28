export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-950 py-16 px-4">
      <div className="max-w-3xl mx-auto prose prose-invert prose-sm">
        <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
        <p className="text-gray-400 text-sm mb-10">Last updated: June 2026</p>

        <section className="space-y-8 text-gray-300 text-sm leading-relaxed">

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">1. Information We Collect</h2>
            <p>We collect information you provide directly, such as your name and email address when you create an account. We also collect usage data such as pages visited, recipes viewed, and search queries to improve the platform.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">2. How We Use Your Information</h2>
            <p>We use your information to provide and improve RasoiSetu, personalise recipe recommendations, send important account notifications, and respond to your enquiries.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">3. Data Sharing</h2>
            <p>We do not sell your personal data. We may share anonymised, aggregated data with analytics partners. Your data is stored securely via Supabase and is not shared with third parties except as required by law.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">4. Cookies</h2>
            <p>We use cookies for authentication and to remember your preferences. You can disable cookies in your browser, but some features may not function correctly.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">5. Data Retention</h2>
            <p>We retain your account data for as long as your account is active. You may request deletion of your account and associated data at any time by contacting us.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">6. Your Rights</h2>
            <p>You have the right to access, update, or delete your personal information. To exercise these rights, contact us at <a href="mailto:privacy@rasoisetu.com" className="text-saffron-400 hover:text-saffron-300">privacy@rasoisetu.com</a>.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">7. Contact</h2>
            <p>For privacy-related questions, email us at <a href="mailto:privacy@rasoisetu.com" className="text-saffron-400 hover:text-saffron-300">privacy@rasoisetu.com</a>.</p>
          </div>

        </section>
      </div>
    </div>
  )
}
