export const companies = `greenhouse/stripe Stripe
greenhouse/airbnb Airbnb
greenhouse/databricks Databricks
greenhouse/figma Figma
greenhouse/cloudflare Cloudflare
greenhouse/datadog Datadog
greenhouse/mongodb MongoDB
greenhouse/okta Okta
greenhouse/twilio Twilio
greenhouse/reddit Reddit
greenhouse/pinterest Pinterest
greenhouse/dropbox Dropbox
greenhouse/lyft Lyft
greenhouse/instacart Instacart
greenhouse/doordashusa DoorDash
greenhouse/coinbase Coinbase
greenhouse/robinhood Robinhood
greenhouse/affirm Affirm
greenhouse/sofi SoFi
greenhouse/brex Brex
greenhouse/chime Chime
greenhouse/toast Toast
greenhouse/gusto Gusto
greenhouse/samsara Samsara
greenhouse/verkada Verkada
greenhouse/flexport Flexport
greenhouse/andurilindustries Anduril
greenhouse/spacex SpaceX
greenhouse/rocketlab Rocket Lab
greenhouse/relativity Relativity Space
greenhouse/waymo Waymo
greenhouse/zoox Zoox
greenhouse/nuro Nuro
greenhouse/lucidmotors Lucid Motors
greenhouse/peloton Peloton
greenhouse/warbyparker Warby Parker
greenhouse/allbirds Allbirds
greenhouse/glossier Glossier
greenhouse/everlane Everlane
greenhouse/sweetgreen Sweetgreen
greenhouse/oura Oura
greenhouse/hims Hims & Hers
greenhouse/oscar Oscar Health
greenhouse/cityblockhealth Cityblock Health
greenhouse/tempus Tempus
greenhouse/natera Natera
greenhouse/ginkgobioworks Ginkgo Bioworks
greenhouse/recursionpharmaceuticals Recursion
greenhouse/headway Headway
greenhouse/springhealth66 Spring Health
greenhouse/onemedical One Medical
greenhouse/carbonhealth Carbon Health
greenhouse/duolingo Duolingo
greenhouse/coursera Coursera
greenhouse/udemy Udemy
greenhouse/khanacademy Khan Academy
greenhouse/roku Roku
greenhouse/vimeo Vimeo
greenhouse/buzzfeed BuzzFeed
greenhouse/voxmedia Vox Media
greenhouse/axios Axios
greenhouse/theathletic The Athletic
greenhouse/epicgames Epic Games
greenhouse/riotgames Riot Games
greenhouse/roblox Roblox
greenhouse/discord Discord
greenhouse/twitch Twitch
greenhouse/asana Asana
greenhouse/gitlab GitLab
greenhouse/elastic Elastic
greenhouse/hubspotjobs HubSpot
greenhouse/klaviyo Klaviyo
greenhouse/braze Braze
greenhouse/squarespace Squarespace
greenhouse/wayfair Wayfair
greenhouse/faire Faire
greenhouse/stockx StockX
greenhouse/opendoor Opendoor
greenhouse/compass Compass
greenhouse/industriousoffice Industrious
greenhouse/sonder Sonder
greenhouse/tripactions Navan
greenhouse/formlabs Formlabs
greenhouse/desktopmetal Desktop Metal
greenhouse/vast Vast
greenhouse/commonwealthfusionsystems Commonwealth Fusion Systems
greenhouse/formenergy Form Energy
greenhouse/redwoodmaterials Redwood Materials
greenhouse/sunrun Sunrun
greenhouse/arcadiacareers Arcadia
greenhouse/scaleai Scale AI
greenhouse/anthropic Anthropic
greenhouse/xai xAI
greenhouse/gleanwork Glean
greenhouse/dataiku Dataiku
greenhouse/fivetran Fivetran
greenhouse/grammarly Grammarly
greenhouse/calendly Calendly
greenhouse/webflow Webflow
greenhouse/intercom Intercom
greenhouse/ziprecruiter ZipRecruiter
greenhouse/oportun Oportun
greenhouse/lendingclub LendingClub
greenhouse/marqeta Marqeta
greenhouse/betterment Betterment
greenhouse/wealthfront Wealthfront
greenhouse/carta Carta
greenhouse/doximity Doximity
greenhouse/zocdoc Zocdoc
greenhouse/thumbtack Thumbtack
greenhouse/taskrabbit Taskrabbit
greenhouse/nextdoor Nextdoor
greenhouse/yotpo Yotpo
greenhouse/attentive Attentive
greenhouse/bark Bark
greenhouse/chewy Chewy
greenhouse/hellofresh HelloFresh
greenhouse/impossiblefoods Impossible Foods
greenhouse/daily Daily Harvest
greenhouse/veho Veho
greenhouse/shipbob ShipBob
greenhouse/locusrobotics Locus Robotics
greenhouse/bombas Bombas
greenhouse/equipmentshare EquipmentShare
greenhouse/skims SKIMS
greenhouse/thrivemarket Thrive Market
ashby/openai OpenAI
ashby/ramp Ramp
ashby/notion Notion
ashby/linear Linear
ashby/vanta Vanta
ashby/deel Deel
ashby/plaid Plaid
ashby/cohere Cohere
ashby/perplexity Perplexity
ashby/elevenlabs ElevenLabs
ashby/harvey Harvey
ashby/sierra Sierra
ashby/cursor Cursor
ashby/replit Replit
ashby/supabase Supabase
ashby/snowflake Snowflake
ashby/confluent Confluent
ashby/zapier Zapier
ashby/lemonade Lemonade
ashby/whatnot Whatnot
ashby/benchling Benchling
ashby/eightsleep Eight Sleep
ashby/quora Quora
ashby/docker Docker
ashby/1password 1Password
ashby/sentry Sentry
ashby/posthog PostHog
ashby/mercury Mercury
ashby/modern-treasury Modern Treasury
ashby/abridge Abridge
ashby/ambiencehealthcare Ambience Healthcare
ashby/openevidence OpenEvidence
ashby/function-health Function Health
ashby/skydio Skydio
ashby/saronic Saronic
ashby/crusoe Crusoe
ashby/lambda Lambda
ashby/baseten Baseten
ashby/decagon Decagon
ashby/clay Clay
ashby/attio Attio
ashby/airwallex Airwallex
ashby/kraken.com Kraken
ashby/alchemy Alchemy
ashby/rula Rula
ashby/maven-clinic Maven Clinic
ashby/duck-duck-go DuckDuckGo
ashby/buildkite Buildkite
ashby/multiverse Multiverse
ashby/trainline Trainline
lever/spotify Spotify
lever/palantir Palantir
lever/veeva Veeva
lever/zoox Zoox
lever/mistral Mistral AI
lever/shieldai Shield AI
lever/whoop WHOOP
lever/ro Ro
lever/octoenergy Octopus Energy
lever/neon Neon
lever/farfetch Farfetch
lever/matchgroup Match Group
lever/binance Binance
lever/crypto Crypto.com
lever/gopuff Gopuff
lever/aircall Aircall
lever/pipedrive Pipedrive
lever/contentsquare Contentsquare
lever/qonto Qonto
lever/swile Swile
lever/jobandtalent Job&Talent
lever/kinsta Kinsta
lever/outreach Outreach
lever/highspot Highspot
lever/zuora Zuora
lever/welocalize Welocalize
lever/blablacar BlaBlaCar
lever/brilliant Brilliant Earth
lever/levelai Level AI
lever/plus Plus
lever/fieldwire Fieldwire
lever/nium Nium
lever/ledger Ledger
lever/trendyol Trendyol`.split('\n').map(l => { const [board, ...name] = l.split(' '); return { board, name: name.join(' ') } })
