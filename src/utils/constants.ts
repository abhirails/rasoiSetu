export const SITE_NAME = 'RasoiSetu'
export const SITE_TAGLINE = 'Connecting Every Kitchen with Authentic Indian Recipes.'

export const CATEGORIES = [
  { label: 'Vegetarian',     slug: 'vegetarian',      emoji: '🥦', color: 'leaf' },
  { label: 'Non-Veg',        slug: 'non-vegetarian',  emoji: '🍗', color: 'spice' },
  { label: 'Breakfast',      slug: 'breakfast',        emoji: '🌅', color: 'turmeric' },
  { label: 'Lunch',          slug: 'lunch',            emoji: '🍛', color: 'saffron' },
  { label: 'Dinner',         slug: 'dinner',           emoji: '🌙', color: 'saffron' },
  { label: 'Snacks',         slug: 'snacks',           emoji: '🥨', color: 'turmeric' },
  { label: 'Street Food',    slug: 'street-food',      emoji: '🌮', color: 'spice' },
  { label: 'Desserts',       slug: 'desserts',         emoji: '🍮', color: 'saffron' },
  { label: 'Drinks',         slug: 'drinks',           emoji: '🥤', color: 'leaf' },
  { label: 'Healthy',        slug: 'healthy',          emoji: '💚', color: 'leaf' },
  { label: 'Quick (30 min)', slug: 'quick-recipes',   emoji: '⚡', color: 'turmeric' },
  { label: 'Festival',       slug: 'festival-recipes', emoji: '🪔', color: 'spice' },
] as const

export const REGIONAL_CUISINES = [
  { label: 'Punjabi',        slug: 'punjabi',      image: '/regions/punjabi.jpg' },
  { label: 'Gujarati',       slug: 'gujarati',     image: '/regions/gujarati.jpg' },
  { label: 'Maharashtrian',  slug: 'maharashtrian',image: '/regions/maharashtrian.jpg' },
  { label: 'South Indian',   slug: 'south-indian', image: '/regions/south-indian.jpg' },
  { label: 'Bengali',        slug: 'bengali',      image: '/regions/bengali.jpg' },
  { label: 'Rajasthani',     slug: 'rajasthani',   image: '/regions/rajasthani.jpg' },
  { label: 'Goan',           slug: 'goan',         image: '/regions/goan.jpg' },
  { label: 'Hyderabadi',     slug: 'hyderabadi',   image: '/regions/hyderabadi.jpg' },
  { label: 'Kashmiri',       slug: 'kashmiri',     image: '/regions/kashmiri.jpg' },
  { label: 'Kerala',         slug: 'kerala',       image: '/regions/kerala.jpg' },
] as const

export const NAV_LINKS = [
  {
    label: 'Recipes',
    href: '/recipes',
    children: [
      { label: 'Vegetarian',    href: '/vegetarian' },
      { label: 'Non-Vegetarian', href: '/non-vegetarian' },
      { label: 'Breakfast',     href: '/breakfast' },
      { label: 'Lunch',         href: '/lunch' },
      { label: 'Dinner',        href: '/dinner' },
      { label: 'Snacks',        href: '/snacks' },
      { label: 'Street Food',   href: '/street-food' },
      { label: 'Desserts',      href: '/desserts' },
      { label: 'Drinks',        href: '/drinks' },
    ],
  },
  {
    label: 'Collections',
    href: '/collections',
    children: [
      { label: 'Festival Recipes', href: '/festival-recipes' },
      { label: 'Healthy Recipes',  href: '/healthy' },
      { label: 'Quick (30 min)',    href: '/quick-recipes' },
      { label: 'Kids Recipes',      href: '/kids-recipes' },
      { label: 'Regional Cuisines', href: '/regional' },
      { label: 'Seasonal',          href: '/seasonal-recipes' },
    ],
  },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
] as const

export const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'easy',     label: 'Easy' },
  { value: 'medium',   label: 'Medium' },
  { value: 'hard',     label: 'Hard' },
  { value: 'expert',   label: 'Expert' },
]

export const DIET_TYPE_OPTIONS = [
  { value: 'vegetarian',     label: 'Vegetarian' },
  { value: 'non-vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan',          label: 'Vegan' },
  { value: 'eggetarian',     label: 'Eggetarian' },
]

export const RECIPES_PER_PAGE = 12
