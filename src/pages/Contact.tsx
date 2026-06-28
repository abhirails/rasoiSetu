import { SEO } from '@/components/ui/SEO'
import { Button } from '@/components/ui/Button'

export default function ContactPage() {
  return (
    <>
      <SEO title="Contact Us" description="Get in touch with the RasoiSetu team." />
      <div className="max-w-xl mx-auto px-4 py-16">
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-4">Contact Us</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Have a question, recipe suggestion, or partnership inquiry? We'd love to hear from you.
        </p>
        <form className="space-y-4" onSubmit={e => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-400"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-400"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
            <textarea
              rows={5}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-400 resize-none"
              placeholder="Tell us how we can help…"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full">Send Message</Button>
        </form>
      </div>
    </>
  )
}
