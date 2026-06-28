import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RawRecipePayload {
  recipe_id: string
}

serve(async (req) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  // Create admin client
  const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  })

  let jobId: string | null = null
  let recipeId: string | null = null

  try {
    // 1. JWT Admin Authorization check
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    })

    const { data: { user }, error: userError } = await userClient.auth.getUser()
    if (userError || !user) {
      return new Response(JSON.stringify({ error: `Unauthorized: ${userError?.message || 'Invalid token'}` }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (profileError || !profile || !profile.is_admin) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin authorization required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 2. Parse payload
    const { recipe_id } = await req.json() as RawRecipePayload
    if (!recipe_id) {
      return new Response(JSON.stringify({ error: 'Missing recipe_id parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
    recipeId = recipe_id

    // Fetch recipe data with joins
    const { data: recipe, error: fetchErr } = await adminClient
      .from('recipes')
      .select(`
        *,
        ingredients:recipe_ingredients(*),
        steps:recipe_steps(*),
        tips:recipe_tips(*),
        faqs:recipe_faqs(*)
      `)
      .eq('id', recipe_id)
      .single()

    if (fetchErr || !recipe) {
      return new Response(JSON.stringify({ error: `Recipe not found: ${fetchErr?.message || ''}` }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 3. Create job log with status 'running'
    const { data: job, error: jobErr } = await adminClient
      .from('recipe_ai_review_jobs')
      .insert({
        recipe_id,
        status: 'running',
        review_type: 'full_review',
        model_name: Deno.env.get('NVIDIA_NIM_MODEL') || 'meta/llama-3.1-70b-instruct',
        started_at: new Date().toISOString(),
        created_by: user.id
      })
      .select('id')
      .single()

    if (jobErr || !job) {
      throw new Error(`Failed to initialize review job: ${jobErr?.message}`)
    }
    jobId = job.id

    // 4. Ingestion Wrapper for AI provider
    const aiProvider = Deno.env.get('AI_PROVIDER') || 'nvidia_nim'
    const apiKey = Deno.env.get('NVIDIA_NIM_API_KEY') || ''

    if (aiProvider === 'nvidia_nim' && !apiKey) {
      // Hard fail in production if nim is selected but key is missing
      throw new Error('NVIDIA_NIM_API_KEY is missing in production configuration.')
    }

    let reviewResult: any = null

    if (aiProvider === 'mock' || !apiKey) {
      // Mock Review Generator
      console.log('Using Mock MasterChef review...')
      reviewResult = generateMockReview(recipe)
    } else {
      // NVIDIA NIM Call
      const baseUrl = Deno.env.get('NVIDIA_NIM_BASE_URL') || 'https://integrate.api.nvidia.com/v1'
      const modelName = Deno.env.get('NVIDIA_NIM_MODEL') || 'meta/llama-3.1-70b-instruct'

      const systemPrompt = `You are "AI MasterChef", an expert Indian culinary quality checker and auditor.
Review the recipe, ingredients, and steps for technical accuracy, realistic quantities, step completeness, correct timings, correct diet types, and spelling.
Provide your audit report as a strict JSON object with NO markdown formatting, NO backticks, and NO trailing text.

Expected JSON schema:
{
  "overall_score": number, // 0-100
  "execution_score": number, // 0-100
  "ingredient_score": number, // 0-100
  "seo_score": number, // 0-100
  "cultural_score": number, // 0-100
  "shopping_score": number, // 0-100
  "cook_with_me_score": number, // 0-100
  "findings": string[], // things that look correct
  "warnings": string[], // quality warnings or mistakes identified
  "proposed_updates": {
    "short_description": string, // improved summary
    "long_description": string, // enriched description
    "meta_title": string, // SEO optimized title
    "meta_description": string, // SEO description
    "tips": string[], // expert Chef tips to add
    "faqs": [
      { "question": string, "answer": string }
    ]
  }
}`

      const userPrompt = `Audit this recipe:
Title: ${recipe.title}
Cuisine: ${recipe.cuisine}
Diet Type: ${recipe.diet_type}
Description: ${recipe.description}
Ingredients:
${recipe.ingredients?.map((i: any) => `- ${i.quantity || ''} ${i.unit || ''} ${i.ingredient_name} (${i.notes || ''})`).join('\n')}

Steps:
${recipe.steps?.map((s: any) => `Step ${s.step_number}. ${s.title ? s.title + ': ' : ''}${s.description}`).join('\n')}`

      // Call API with a single retry on JSON parse failure
      let parsed = false
      let attempts = 0
      let errorText = ''

      while (!parsed && attempts < 2) {
        attempts++
        try {
          const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: modelName,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
              ],
              temperature: 0.1,
              max_tokens: 3000
            })
          })

          if (!response.ok) {
            errorText = `NVIDIA NIM returned status ${response.status}: ${await response.text()}`
            continue
          }

          const resJson = await response.json()
          const content = String(resJson.choices?.[0]?.message?.content || '').trim()
          
          // Parse JSON strictly, cleaning potential markdown code blocks
          const cleanedContent = content.replace(/^```json\s*/i, '').replace(/```$/, '').trim()
          reviewResult = JSON.parse(cleanedContent)
          
          // Verify basic schema shape
          if (
            typeof reviewResult.overall_score === 'number' &&
            Array.isArray(reviewResult.findings) &&
            Array.isArray(reviewResult.warnings) &&
            reviewResult.proposed_updates
          ) {
            parsed = true
          } else {
            errorText = 'AI response JSON missing required schema fields.'
          }
        } catch (e) {
          errorText = `JSON parsing failed: ${e.message}`
        }
      }

      if (!parsed) {
        throw new Error(`AI review compilation failed after ${attempts} attempts: ${errorText}`)
      }
    }

    // 5. Store report in DB using service_role key
    const { data: report, error: reportErr } = await adminClient
      .from('recipe_ai_review_reports')
      .insert({
        job_id: jobId,
        recipe_id,
        overall_score: reviewResult.overall_score,
        execution_score: reviewResult.execution_score || 80,
        ingredient_score: reviewResult.ingredient_score || 80,
        seo_score: reviewResult.seo_score || 80,
        cultural_score: reviewResult.cultural_score || 80,
        shopping_score: reviewResult.shopping_score || 80,
        cook_with_me_score: reviewResult.cook_with_me_score || 80,
        findings: reviewResult.findings,
        warnings: reviewResult.warnings,
        proposed_updates: reviewResult.proposed_updates,
        source_summary: [
          {
            source_domain: 'local_intelligence',
            evidence_type: 'culinary_knowledge',
            confidence_score: 0.9
          }
        ]
      })
      .select()
      .single()

    if (reportErr) {
      throw new Error(`Failed to save AI report: ${reportErr.message}`)
    }

    // Update job status to completed
    await adminClient
      .from('recipe_ai_review_jobs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', jobId)

    return new Response(JSON.stringify({ success: true, jobId, report }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (err: any) {
    console.error('AI Review Job Fatal Error:', err)
    
    // Log failure on job if initialized
    if (jobId) {
      await adminClient
        .from('recipe_ai_review_jobs')
        .update({
          status: 'failed',
          completed_at: new Date().toISOString(),
          error_message: err.message
        })
        .eq('id', jobId)
    }

    return new Response(JSON.stringify({ error: err.message || 'Error executing AI review' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

// Helper generating high-quality MasterChef review fallbacks for development
function generateMockReview(recipe: any) {
  const warnings: string[] = []
  const findings: string[] = ['Ingredient quantities are in proportion.']

  // Look for specific improvements
  const steps = recipe.steps || []
  const ingredients = recipe.ingredients || []

  // Check soaking
  const titleLower = String(recipe.title).toLowerCase()
  if (titleLower.includes('sabudana')) {
    const hasSoak = steps.some((s: any) => String(s.description).toLowerCase().includes('soak'))
    if (!hasSoak) {
      warnings.push('Sabudana (sago) requires 4-6 hours soaking. No soaking instructions were found in your steps.')
    } else {
      findings.push('Soaking steps are correctly detailed.')
    }

    const hasSaltType = ingredients.some((i: any) => String(i.ingredient_name).toLowerCase().includes('sendha'))
    if (!hasSaltType) {
      warnings.push('Fasting recipes normally use Rock Salt (Sendha Namak). Regular table salt is listed.')
    }
  }

  // Check timing
  if (recipe.prep_time_minutes < 10) {
    warnings.push('Preparation time seems low for Indian stir-fries.')
  }

  return {
    overall_score: warnings.length === 0 ? 95 : 82,
    execution_score: warnings.length > 0 ? 78 : 92,
    ingredient_score: 85,
    seo_score: 80,
    cultural_score: 90,
    shopping_score: 85,
    cook_with_me_score: 88,
    findings,
    warnings: warnings.length > 0 ? warnings : ['No major issues detected. Recipe looks solid.'],
    proposed_updates: {
      short_description: `Delicious home-style ${recipe.title} recipe perfect for meals.`,
      long_description: `Learn how to make authentic ${recipe.title} with step-by-step cooking steps, tips on textures, spices, and regional variations.`,
      meta_title: `Easy ${recipe.title} Recipe - Cook with Me | RasoiSetu`,
      meta_description: `Authentic ${recipe.title} recipe. Easy-to-follow guided instructions with cues, chef secrets, and timing recommendations.`,
      tips: [
        'Ensure all core ingredients are dry before cooking.',
        'Use medium heat to keep spices fragrant and preserve color.'
      ],
      faqs: [
        {
          question: `Can I make ${recipe.title} ahead of time?`,
          answer: `Yes, you can prep the ingredients beforehand, but it tastes best when served fresh and warm.`
        }
      ]
    }
  }
}
