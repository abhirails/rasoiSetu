import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AdminGuard } from '@/components/admin/AdminGuard'
import HomePage from '@/pages/Home'

const RecipesPage      = lazy(() => import('@/pages/Recipes'))
const RecipeDetailPage = lazy(() => import('@/pages/RecipeDetail'))
const SearchPage       = lazy(() => import('@/pages/Search'))
const CategoryPage     = lazy(() => import('@/pages/Category'))
const RegionalPage     = lazy(() => import('@/pages/Regional'))
const BlogPage         = lazy(() => import('@/pages/Blog'))
const AboutPage        = lazy(() => import('@/pages/About'))
const ContactPage      = lazy(() => import('@/pages/Contact'))
const NotFoundPage     = lazy(() => import('@/pages/NotFound'))

// User pages
const ProfilePage      = lazy(() => import('@/pages/Profile'))
const SavedRecipesPage = lazy(() => import('@/pages/SavedRecipes'))
const MealPlannerPage  = lazy(() => import('@/pages/MealPlanner'))
const PrivacyPage      = lazy(() => import('@/pages/Privacy'))
const TermsPage        = lazy(() => import('@/pages/Terms'))

// Auth pages
const AuthLayout     = lazy(() => import('@/pages/auth/AuthLayout'))
const SignIn         = lazy(() => import('@/pages/auth/SignIn'))
const SignUp         = lazy(() => import('@/pages/auth/SignUp'))
const VerifyEmail    = lazy(() => import('@/pages/auth/VerifyEmail'))
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'))
const ResetPassword  = lazy(() => import('@/pages/auth/ResetPassword'))
const Callback       = lazy(() => import('@/pages/auth/Callback'))

// Admin pages
const AdminLayout  = lazy(() => import('@/pages/admin/AdminLayout'))
const Dashboard    = lazy(() => import('@/pages/admin/Dashboard'))
const RecipeList   = lazy(() => import('@/pages/admin/RecipeList'))
const RecipeEditor = lazy(() => import('@/pages/admin/RecipeEditor'))
const SeedPage     = lazy(() => import('@/pages/admin/SeedPage'))
const BulkImport   = lazy(() => import('@/pages/admin/BulkImport'))

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-400">Loading...</p>
      </div>
    </div>
  )
}

function FullPageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-950">
      <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function PublicLayoutWrapper() {
  return (
    <Layout>
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </Layout>
  )
}

const PF = <PageFallback />

const router = createBrowserRouter([
  {
    element: <PublicLayoutWrapper />,
    children: [
      { path: '/',                 element: <HomePage /> },
      { path: '/recipes',          element: <Suspense fallback={PF}><RecipesPage /></Suspense> },
      { path: '/recipes/:slug',    element: <Suspense fallback={PF}><RecipeDetailPage /></Suspense> },
      { path: '/search',           element: <Suspense fallback={PF}><SearchPage /></Suspense> },

      // Named category routes (must be before /:category wildcard)
      { path: '/vegetarian',       element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/non-vegetarian',   element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/breakfast',        element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/lunch',            element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/dinner',           element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/snacks',           element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/street-food',      element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/desserts',         element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/drinks',           element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/healthy',          element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/quick-recipes',    element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/festival-recipes', element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/kids-recipes',     element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/seasonal-recipes', element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '/regional',         element: <Suspense fallback={PF}><RegionalPage /></Suspense> },
      { path: '/regional/:slug',   element: <Suspense fallback={PF}><CategoryPage /></Suspense> },

      // Static / info pages
      { path: '/blog',             element: <Suspense fallback={PF}><BlogPage /></Suspense> },
      { path: '/about',            element: <Suspense fallback={PF}><AboutPage /></Suspense> },
      { path: '/contact',          element: <Suspense fallback={PF}><ContactPage /></Suspense> },
      { path: '/privacy',          element: <Suspense fallback={PF}><PrivacyPage /></Suspense> },
      { path: '/terms',            element: <Suspense fallback={PF}><TermsPage /></Suspense> },

      // User account pages (explicit routes BEFORE /:category)
      { path: '/profile',          element: <Suspense fallback={PF}><ProfilePage /></Suspense> },
      { path: '/saved-recipes',    element: <Suspense fallback={PF}><SavedRecipesPage /></Suspense> },
      { path: '/meal-planner',     element: <Suspense fallback={PF}><MealPlannerPage /></Suspense> },

      // Catch-all category (must be last before *)
      { path: '/:category',        element: <Suspense fallback={PF}><CategoryPage /></Suspense> },
      { path: '*',                 element: <Suspense fallback={PF}><NotFoundPage /></Suspense> },
    ],
  },

  {
    path: '/auth',
    element: <Suspense fallback={<FullPageSpinner />}><AuthLayout /></Suspense>,
    children: [
      { path: 'sign-in',         element: <Suspense fallback={null}><SignIn /></Suspense> },
      { path: 'sign-up',         element: <Suspense fallback={null}><SignUp /></Suspense> },
      { path: 'verify-email',    element: <Suspense fallback={null}><VerifyEmail /></Suspense> },
      { path: 'forgot-password', element: <Suspense fallback={null}><ForgotPassword /></Suspense> },
      { path: 'reset-password',  element: <Suspense fallback={null}><ResetPassword /></Suspense> },
    ],
  },

  {
    path: '/auth/callback',
    element: <Suspense fallback={<FullPageSpinner />}><Callback /></Suspense>,
  },

  {
    path: '/admin',
    element: (
      <AdminGuard>
        <Suspense fallback={<FullPageSpinner />}>
          <AdminLayout />
        </Suspense>
      </AdminGuard>
    ),
    children: [
      { index: true,              element: <Suspense fallback={null}><Dashboard /></Suspense> },
      { path: 'recipes',          element: <Suspense fallback={null}><RecipeList /></Suspense> },
      { path: 'recipes/new',      element: <Suspense fallback={null}><RecipeEditor /></Suspense> },
      { path: 'recipes/:id/edit', element: <Suspense fallback={null}><RecipeEditor /></Suspense> },
      { path: 'recipes/import',   element: <Suspense fallback={null}><BulkImport /></Suspense> },
      { path: 'seed',             element: <Suspense fallback={null}><SeedPage /></Suspense> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
