export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-950 py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Terms of Service</h1>
        <p className="text-gray-400 text-sm mb-10">Last updated: June 2026</p>

        <div className="space-y-8 text-gray-300 text-sm leading-relaxed">

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">1. Acceptance of Terms</h2>
            <p>By accessing or using RasoiSetu, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">2. Use of the Platform</h2>
            <p>You may use RasoiSetu for personal, non-commercial purposes. You agree not to misuse the platform, attempt to access restricted areas, or engage in any activity that disrupts service for other users.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">3. Accounts</h2>
            <p>You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information and notify us immediately of any unauthorised access to your account.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">4. Content</h2>
            <p>All recipes and content on RasoiSetu are owned by or licensed to us. You may not reproduce, distribute, or commercially exploit any content without prior written permission.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">5. Disclaimer</h2>
            <p>Recipes and nutritional information are provided for informational purposes only. RasoiSetu is not responsible for any adverse outcomes from following recipes, including allergic reactions or dietary issues. Always consult a professional for medical or dietary advice.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">6. Modifications</h2>
            <p>We may update these terms at any time. Continued use of the platform after changes constitutes acceptance of the revised terms.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">7. Contact</h2>
            <p>For questions about these terms, contact us at <a href="mailto:legal@rasoisetu.com" className="text-saffron-400 hover:text-saffron-300">legal@rasoisetu.com</a>.</p>
          </div>

        </div>
      </div>
    </div>
  )
}
