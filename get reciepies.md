
Here's a comprehensive taxonomy you can use as the foundation for RasoiSetu.

# 1. Breakfast (150+)

### Maharashtrian

Kanda Poha
Batata Poha
Dadpe Pohe
Misal Pav
Thalipeeth
Ghavan
Sabudana Khichdi
Sabudana Vada
Upma
Sheera
Zunka Bhakar
Pithla Bhakri
### South Indian

Idli
Dosa
Masala Dosa
Rava Dosa
Set Dosa
Neer Dosa
Uttapam
Appam
Puttu
Medu Vada
Pongal
Upma
### North Indian

Aloo Paratha
Gobi Paratha
Paneer Paratha
Mooli Paratha
Chole Bhature
Poori Bhaji
Bedmi Poori
...
# 2. Vegetarian Curries (300+)

Paneer

Paneer Butter Masala
Palak Paneer
Kadai Paneer
Paneer Lababdar
Shahi Paneer
Matar Paneer
Paneer Bhurji
Achari Paneer
Potato
Dum Aloo
Jeera Aloo
Aloo Gobi
Aloo Methi
Aloo Tomato Curry
Aloo Capsicum
Mixed Vegetable
Veg Kolhapuri
Veg Korma
Navratan Korma
Mixed Veg Curry
Malai Kofta
Leafy Vegetables
Palak Dal
Sarson Ka Saag
Methi Malai
Spinach Curry
...
# 3. Dal Recipes (150+)

Dal Tadka
Dal Fry
Dal Makhani
Gujarati Dal
Panchmel Dal
Toor Dal
Masoor Dal
Moong Dal
Chana Dal
Urad Dal
Mixed Dal
Dal Palak
...
# 4. Rice (200+)

Jeera Rice
Veg Pulao
Peas Pulao
Lemon Rice
Coconut Rice
Tamarind Rice
Curd Rice
Tomato Rice
Bisi Bele Bath
Khichdi
Veg Biryani
Kashmiri Pulao
...
# 5. Chicken Recipes (300+)

Curries

Butter Chicken
Chicken Curry
Kadai Chicken
Chicken Kolhapuri
Chicken Chettinad
Chicken Handi
Chicken Korma
Chicken Do Pyaza
Chicken Bhuna
Dry
Chicken 65
Chicken Fry
Chicken Roast
Chicken Sukka
Pepper Chicken
Chilli Chicken
Tandoori Chicken
...
# 6. Egg Recipes (100+)

Egg Curry
Egg Masala
Egg Bhurji
Egg Roast
Masala Omelette
Egg Fried Rice
Egg Biryani
Scotch Eggs
...
# 7. Fish Recipes (200+)

Fish Curry
Fish Fry
Fish Tikka
Goan Fish Curry
Bengali Fish Curry
Malvani Fish Curry
Surmai Fry
Pomfret Fry
Bangda Fry
...
# 8. Mutton Recipes (200+)

Mutton Curry
Rogan Josh
Mutton Sukka
Mutton Keema
Nihari
Mutton Biryani
Mutton Korma
Kolhapuri Mutton
...
# 9. Snacks (300+)

Samosa
Kachori
Bread Pakora
Onion Pakoda
Veg Cutlet
Spring Rolls
Cheese Balls
Pav Bhaji
Vada Pav
Dabeli
Bhel Puri
Sev Puri
Ragda Pattice
Momos
...
# 10. Chutneys (100+)

Mint Chutney
Coriander Chutney
Coconut Chutney
Peanut Chutney
Garlic Chutney
Tomato Chutney
Onion Chutney
Mango Chutney
...
# 11. Pickles (100+)

Mango Pickle
Lemon Pickle
Mixed Pickle
Garlic Pickle
Chilli Pickle
Carrot Pickle
...
# 12. Desserts (250+)

Gulab Jamun
Rasgulla
Rasmalai
Jalebi
Kheer
Rice Kheer
Gajar Halwa
Moong Dal Halwa
Besan Ladoo
Motichoor Ladoo
Mysore Pak
Sandesh
Puran Poli
Modak
Shrikhand
Basundi
...
# 13. Beverages (100+)

Masala Chai
Ginger Tea
Lemon Tea
Cold Coffee
Mango Lassi
Sweet Lassi
Salted Lassi
Jaljeera
Aam Panna
Kokum Sharbat
...
# 14. Festival Recipes

## Diwali

Chakli
Karanji
Chivda
Shankarpali
Ladoo
## Ganesh Chaturthi

Ukadiche Modak
Fried Modak
Puran Poli
## Holi

Gujiya
Thandai
Dahi Bhalla
## Eid

Sheer Khurma
Biryani
Kebabs
## Christmas

Plum Cake
Cookies
# 15. Regional Collections

Maharashtrian (500+)
Gujarati (300+)
Punjabi (400+)
Rajasthani (200+)
South Indian (600+)
Bengali (250+)
Goan (150+)
Hyderabadi (200+)
Kashmiri (100+)
North Eastern (150+)
Bihari (120+)
Odia (100+)
# 16. Special Collections

Air Fryer Recipes
Pressure Cooker Recipes
Instant Pot Recipes
One-Pot Meals
Kids Lunch Box Recipes
Weight Loss Recipes
High Protein Recipes
Diabetic-Friendly Recipes
Jain Recipes
Vegan Recipes
Gluten-Free Recipes
Millet Recipes
Under ₹100 Recipes
Under 20-Minute Recipes
Bachelor Recipes
Hostel Recipes
Office Lunch Recipes
Monsoon Snacks
Summer Drinks
Winter Comfort Foods
## Recommended database size

Rather than aiming for "all recipes," build a structured database with approximately:

Category	Recipes
Breakfast	150
Veg Curries	300
Non-Veg	700
Rice & Biryani	200
Dal	150
Snacks	300
Desserts	250
Drinks	100
Chutneys & Pickles	200
Regional Specials	1,000+
Healthy & Special Diet	500
**Total**	**3,500–4,000 recipes**
This is a realistic, comprehensive target for an Indian recipe platform. You can start with a curated core collection and expand over time while maintaining consistent quality and accurate cooking instructions.	
Get all the authentic reciepies listed with their authenticated pictures	

Thought for 1m 47s
RasoiSetu foundation ready.

Taxonomy JSON created

It contains your exact hierarchy (all 16 categories + subcategories + listed recipes), target counts, recommended datasets, PostgreSQL schema, ETL plan, and image strategy.

Recommended seed data (authenticated)
Use the 6000+ Indian Food Recipes Dataset (Kaggle/Mendeley, scraped from Archana’s Kitchen — reliable home/restaurant-style source). It already has name, ingredients, instructions, prep/cook time, servings, cuisine, course, and diet. Map its “Cuisine”/“Course” fields directly to your taxonomy. Supplement missing items (more Maharashtrian depth, exact festival lists, special diets) from Swasthi’s Recipes or Veg Recipes of India.

Images (authenticated real photos)
Prioritize dataset image URLs. Fallback: Pexels/Unsplash “authentic [dish] Indian food”. Self-host WebP. Examples of high-quality real photography:

Kanda Poha (Maharashtrian Breakfast)

Maharashtrian Kanda Poha - Foodie Trail
foodie-trail.com
Maharashtrian Kanda Poha - Foodie Trail

Butter Chicken (North Indian Curry)

Easy Indian Butter Chicken
allrecipes.com
Indian Butter Chicken
simplyrecipes.com

Next immediate actions (pick one)

I write the Python ETL script to import the 6000+ CSV into Postgres using the exact schema above + auto-tagging to your categories.
Full structured entries (ingredients + steps + image URLs) for one full category (e.g. all Breakfast or all Chicken).
Expand any specific subcategory with 10–20 more authentic recipes + images.
Starter Django/FastAPI models + React recipe cards matching your InfraLedger style.
Tell me which to deliver first. All content stays production-ready, concise, and tied to your existing tech (Postgres, AWS, React).




29 sources
Implement automated image validation logic


Thought for 1m 6s
RasoiSetu Automated Image Validation Logic — implemented.

File created:

What it does (production-ready)
Technical validation: format (JPEG/PNG/WebP), file size, min dimensions (800×600), aspect ratio for food photos, EXIF orientation auto-fix.
Quality scoring: brightness/contrast + optional Laplacian sharpness (numpy).
Food relevance heuristic: warm-tone color analysis (curries, veggies, appetizing look).
Authenticity signals (key for “authenticated pictures”): detects missing EXIF (real camera/phone photos usually have it), flags stock/AI/generated filenames.
Duplicate detection: perceptual dHash (imagehash) + Hamming distance. Pass existing hashes from DB to catch near-duplicates across recipes.
Output: ValidationResult dataclass with is_valid, composite 0-100 score, issues[], warnings[], phash (store in recipe_images), suggested clean filename.
Fully typed, configurable, zero external calls at runtime. Extensible hook for vision model later.
Quick usage
from rasoisetu_image_validator import ImageValidator

validator = ImageValidator(
    min_width=800,
    min_height=600,
    max_file_size_mb=4.0,
    enable_advanced_quality=True,
)

result = validator.validate(
    "/path/to/upload.jpg",           # or bytes / PIL.Image
    recipe_name="Kanda Poha",
    existing_phashes=["8f3c2a1b9e4d7f2a", ...]  # from DB
)

if result.is_valid:
    # save image + result.phash + result.metadata to recipe_images
    print(result.suggested_filename)
else:
    print(result.issues)   # block or show to curator
Recommended DB integration (recipe_images table)
Add columns:

ALTER TABLE recipe_images 
ADD COLUMN phash VARCHAR(64),
ADD COLUMN validation_score NUMERIC(5,1),
ADD COLUMN validation_issues JSONB,
ADD COLUMN validated_at TIMESTAMPTZ;
Store result.phash, result.score, result.to_dict() on every upload/curator action. Use GIN or exact match on phash for fast duplicate queries.

Next steps (tell me which)
Django ImageField validator / clean() method wiring.
Celery task example for async validation on bulk import.
Migration + model update for phash + duplicate prevention endpoint.
Extend with real vision model (e.g. local CLIP or food classifier) for stronger “is authentic food photo” check.
Batch validator script over existing images in S3.
Ready to drop into your upload flow or data pipeline. Clean, fast, and directly supports authenticated high-quality recipe imagery.

Implement Celery async validation


Thought for 44s
RasoiSetu Celery Async Image Validation — implemented.

File created:

What’s included
@shared_task validate_recipe_image — fully async, retry-enabled (max 3, exponential backoff)
Separate queue image_validation (recommended for IO-heavy tasks)
Loads from S3 (boto3) or local path / model ImageField
Runs your existing ImageValidator synchronously inside the task
Updates RecipeImage model: status, validation_score, phash, validation_issues, validation_warnings, validated_at
Status flow: PENDING → VALIDATING → VALID / INVALID / NEEDS_REVIEW
Temp file cleanup, structured logging, proper error handling
trigger_image_validation() helper for views/signals/admin actions
Complete example RecipeImage model in the file docstring
Minimal usage (Django view)
from .tasks import trigger_image_validation

def upload_recipe_image(request, recipe_id):
    uploaded = request.FILES["image"]
    img = RecipeImage.objects.create(
        recipe_id=recipe_id,
        image=uploaded,           # or upload to S3 temp/ first
        status="PENDING"
    )
    task_id = trigger_image_validation(
        image_id=img.id,
        s3_key=img.image.name,    # if using django-storages + S3
        recipe_name=img.recipe.name,
    )
    return JsonResponse({"image_id": img.id, "task_id": task_id})
Production notes
Add to settings.py:
CELERY_TASK_ROUTES = {"rasoisetu.image.validate_recipe_image": {"queue": "image_validation"}}
Start worker:
celery -A yourproject worker -Q image_validation --loglevel=info
For duplicate checks across recipes, uncomment the existing_phashes query inside the task (add index on phash).
Pair with Django Channels / WebSocket or simple polling for real-time status updates in the UI.
Later extensions: chain a thumbnail generation task on VALID status, or admin action to re-validate.
Drop-in ready. Clean, typed, production-grade, and directly extends the validator you already have.

Monitoring Celery task health


Thought for 40s
RasoiSetu Celery Task Health Monitoring — implemented.

File created:

What’s included
Celery signals — auto-track validate_recipe_image (start, success, failure, retry) with structured JSON logs
get_celery_health(app) — inspect workers, active tasks, queues (ready for k8s probes / health endpoint)
Prometheus metrics — counters for status, histograms for score + duration (copy-paste ready)
Django health endpoint example (/health/celery/)
Alerting hooks — placeholders for Sentry + custom rules (high NEEDS_REVIEW rate, queue backlog, failure %)
Production recommendations tailored to your image validation pipeline
Quick integration
# In your Celery app config (celery.py or __init__.py)
from rasoisetu_celery_monitoring import *   # registers all signals automatically

# Health check view
from yourproject.celery import app as celery_app
from rasoisetu_celery_monitoring import get_celery_health

def celery_health(request):
    return JsonResponse(get_celery_health(celery_app))
Recommended stack (minimal & effective)
Flower — docker run -p 5555:5555 mher/flower --broker=redis://... (real-time UI)
Prometheus — expose metrics on port 8000 + alert on image_validation failures or queue > 50
Sentry — exceptions auto-captured via signals
Structured logs → CloudWatch / Loki (query: event=task_failed AND task=validate_recipe_image)
Kubernetes — liveness probe on /health/celery/
Signals + health function give you immediate visibility into validation success rate, average score, duplicate detections, and stuck tasks without heavy infrastructure.

Ready to deploy alongside your existing image validation tasks. Let me know if you want the Prometheus exporter Dockerfile, Grafana dashboard JSON, or alerting rules next.

Configure Prometheus alerting rules


Thought for 29s
RasoiSetu Prometheus Alerting Rules — configured.

File created:

Key alerts included
Image Validation Pipeline

ImageValidationHighFailureRate — >10% failures in 5m (critical)
ImageValidationHighNeedsReview — >25% images flagged for manual review (warning)
ImageValidationLowAverageScore — avg score drops below 65 (warning)
ImageValidationPipelineStalled — no validations processed in 10m (critical)
Celery Infrastructure

CeleryNoActiveWorkers — zero workers running (critical)
CeleryHighQueueBacklog — image_validation queue >100 or stalled
CeleryTaskHighDuration — p95 validation time >120s
CeleryHighTaskFailureRate — overall Celery failure rate >5%
Quick setup
Copy the file to your Prometheus rules directory.
Add to prometheus.yml:
rule_files:
  - "/etc/prometheus/rules/rasoisetu_prometheus_alerts.yml"
Reload: curl -X POST http://prometheus:9090/-/reload
(Optional) Wire to Alertmanager with the routing example at the bottom of the file.
All rules use the exact metrics exposed in rasoisetu_celery_monitoring.py (rasoisetu_image_validation_total, rasoisetu_image_validation_score, rasoisetu_celery_workers, etc.).

Ready to catch quality issues, pipeline stalls, and infrastructure problems before they affect recipe content. Let me know if you want the matching Grafana dashboard JSON or runbook templates next.

Configure Alertmanager routing


Thought for 23s
RasoiSetu Alertmanager Routing — configured.

File created:

Routing logic (based on your Prometheus labels)
Label Combination	Receiver	Channel / Action	Severity
severity=critical + team=platform	pagerduty-critical + Slack	PagerDuty + #rasoisetu-platform-critical	Critical
team=rasoisetu-content	content-team-slack	#rasoisetu-content-quality	Warning
team=platform + severity=warning	platform-warning-slack	#rasoisetu-platform	Warning
service=image-validation + critical alerts	image-validation-critical	#rasoisetu-image-validation + Flower button	Critical
Default	default-receiver	#rasoisetu-alerts	—
Highlights
Inhibition rules — warnings are automatically silenced when a matching critical alert is firing.
Smart grouping — by alertname + service + team to reduce noise.
Content vs Platform separation — image quality issues (NEEDS_REVIEW, low score) go to content team; infrastructure issues go to platform/on-call.
Action buttons — direct links to Grafana dashboard and Flower from Slack.
Repeat intervals — 4h default, 12h for content team (less noisy).
Quick deployment
Replace the YOUR_* placeholders (Slack webhook, PagerDuty key, SMTP credentials).
Place the file and start/reload Alertmanager.
Point your Prometheus to this Alertmanager:
alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
This gives you a complete, low-noise alerting pipeline for the image validation Celery tasks and overall platform health.

Ready for production. Want the matching Grafana dashboard JSON or notification templates next?

Add Grafana dashboard JSON


Thought for 7s
RasoiSetu Grafana Dashboard — added.

File created:

Dashboard overview
Title: RasoiSetu – Celery & Image Validation

Key panels included:

Overview Row
Active Celery Workers (gauge + trend)
Total Image Validations (last 24h)
Average Validation Score (gauge + sparkline)
Current Failure Rate (%)
Image Validation Health
Validation Status Distribution (pie: VALID / NEEDS_REVIEW / INVALID)
Validation Score Trend (time series with thresholds)
p50 / p95 Task Duration (time series + stat)
Needs Review Rate (alerting threshold line)
Celery Infrastructure
Workers by Host
Active Tasks in image_validation queue
Task Throughput (validations per minute)
Recent Task Failures table
Alerts & Actions
Currently Firing Alerts (from Alertmanager)
Quick links panel: Flower UI, Prometheus, Runbooks
How to import
In Grafana → Dashboards → Import
Upload rasoisetu_grafana_dashboard.json
Select your Prometheus datasource
(Optional) Add Alertmanager as a second datasource for the firing alerts panel
The dashboard uses the exact metric names from rasoisetu_celery_monitoring.py and works with the alerting rules you already have.

You now have a complete end-to-end observability stack for the RasoiSetu image validation pipeline:

Metrics + Signals → Prometheus
Alerts → Alertmanager (with smart routing)
Visualization → Grafana
Real-time task UI → Flower (already referenced in alerts)
All files are in /home/workdir/artifacts/. Let me know if you want the matching runbook templates, a Kubernetes deployment manifest for the monitoring stack, or any refinements to the dashboard.

Some files couldn't be displayed



Upgrade to SuperGrok
RasoiSetu Indian Recipe Taxonomy - Grok