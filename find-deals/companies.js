export const companies = `ashby/1password 1Password
greenhouse/a24 A24
ashby/abridge Abridge
greenhouse/affirm Affirm
greenhouse/agilityrobotics Agility Robotics
greenhouse/airbnb Airbnb
ashby/airwallex Airwallex
ashby/alchemy Alchemy
lever/aledade Aledade
greenhouse/aloyoga Alo Yoga
ashby/ambiencehealthcare Ambience Healthcare
greenhouse/andurilindustries Anduril
greenhouse/anthropic Anthropic
greenhouse/apptronik Apptronik
greenhouse/archer56 Archer Aviation
greenhouse/asana Asana
greenhouse/astranis Astranis
greenhouse/attentive Attentive
ashby/attio Attio
greenhouse/axios Axios
ashby/base-power Base Power
ashby/baseten Baseten
ashby/benchling Benchling
greenhouse/betterment Betterment
lever/blablacar BlaBlaCar
greenhouse/bombas Bombas
greenhouse/braze Braze
greenhouse/brex Brex
greenhouse/buzzfeed BuzzFeed
greenhouse/calendly Calendly
greenhouse/carta Carta
greenhouse/chargepoint ChargePoint
greenhouse/checkr Checkr
greenhouse/chime Chime
lever/ciandt CI&T
greenhouse/cloudflare Cloudflare
greenhouse/cloverhealth Clover Health
ashby/cohere Cohere
greenhouse/coinbase Coinbase
ashby/commure Commure
lever/contentsquare Contentsquare
ashby/crusoe Crusoe
lever/crypto Crypto.com
lever/cscgeneration-2 CSC Generation
greenhouse/databricks Databricks
greenhouse/datadog Datadog
greenhouse/dataiku Dataiku
ashby/decagon Decagon
ashby/deliveroo Deliveroo
greenhouse/discord Discord
ashby/docker Docker
greenhouse/doordashusa DoorDash
greenhouse/doximity Doximity
greenhouse/dropbox Dropbox
ashby/duck-duck-go DuckDuckGo
lever/dnb Dun & Bradstreet
greenhouse/duolingo Duolingo
ashby/eightsleep Eight Sleep
greenhouse/elastic Elastic
ashby/elevenlabs ElevenLabs
lever/entrata Entrata
greenhouse/epicgames Epic Games
greenhouse/ethoslife Ethos Life
greenhouse/everlane Everlane
lever/everlywell Everlywell
lever/extremenetworks Extreme Networks
greenhouse/faire Faire
lever/farfetch Farfetch
greenhouse/figma Figma
greenhouse/figureai Figure AI
greenhouse/intercom Fin
greenhouse/fivetran Fivetran
greenhouse/flexport Flexport
greenhouse/formlabs Formlabs
ashby/function-health Function Health
greenhouse/ginkgobioworks Ginkgo Bioworks
greenhouse/gitlab GitLab
greenhouse/gleanwork Glean
greenhouse/glossier Glossier
lever/gopuff Gopuff
greenhouse/gusto Gusto
greenhouse/gymshark Gymshark
ashby/hadrian-automation Hadrian
greenhouse/harrys Harry's
ashby/harvey Harvey
ashby/headway Headway
greenhouse/hellofresh HelloFresh
lever/hermeus Hermeus
ashby/hims-and-hers Hims & Hers
lever/houzz Houzz
greenhouse/hubspotjobs HubSpot
greenhouse/instacart Instacart
lever/jobandtalent Job&Talent
greenhouse/justworks Justworks
greenhouse/kairospower Kairos Power
greenhouse/khanacademy Khan Academy
lever/kinsta Kinsta
greenhouse/klaviyo Klaviyo
greenhouse/koboldmetals KoBold Metals
lever/kpmgnz KPMG New Zealand
ashby/kraken.com Kraken
ashby/lambda Lambda
greenhouse/lattice Lattice
ashby/lemonade Lemonade
ashby/linear Linear
greenhouse/locusrobotics Locus Robotics
ashby/lovable Lovable
greenhouse/lucidmotors Lucid Motors
greenhouse/lyft Lyft
lever/lyrahealth Lyra Health
lever/matchgroup Match Group
ashby/maven-clinic Maven Clinic
greenhouse/misfitsmarket Misfits Market
greenhouse/mongodb MongoDB
greenhouse/gomotive Motive
greenhouse/mozilla Mozilla
ashby/multiverse Multiverse
greenhouse/natera Natera
greenhouse/tripactions Navan
greenhouse/newrelic New Relic
greenhouse/nextdoor Nextdoor
lever/nium Nium
ashby/notion Notion
greenhouse/nuro Nuro
lever/octoenergy Octopus Energy
greenhouse/okta Okta
greenhouse/omadahealth Omada Health
greenhouse/onemedical One Medical
ashby/openai OpenAI
greenhouse/oportun Oportun
greenhouse/oscar Oscar Health
greenhouse/oura Oura
lever/outreach Outreach
greenhouse/pagerduty PagerDuty
lever/palantir Palantir
ashby/patreon Patreon
greenhouse/peloton Peloton
ashby/perplexity Perplexity
greenhouse/pinterest Pinterest
ashby/plaid Plaid
lever/pointclickcare PointClickCare
ashby/posthog PostHog
greenhouse/project44 project44
greenhouse/propublica ProPublica
ashby/qonto Qonto
ashby/quora Quora
ashby/radiant Radiant
ashby/ramp Ramp
greenhouse/recursionpharmaceuticals Recursion
greenhouse/reddit Reddit
greenhouse/redwoodmaterials Redwood Materials
greenhouse/relativity Relativity Space
ashby/replit Replit
lever/restaurant365 Restaurant365
greenhouse/riotgames Riot Games
lever/ro Ro
greenhouse/robinhood Robinhood
greenhouse/roblox Roblox
greenhouse/rocketlab Rocket Lab
greenhouse/roku Roku
lever/rover Rover
greenhouse/ruggable Ruggable
ashby/rula Rula
greenhouse/samsara Samsara
ashby/saronic Saronic
greenhouse/scaleai Scale AI
greenhouse/seatgeek SeatGeek
ashby/sentry Sentry
ashby/sierra Sierra
ashby/skydio Skydio
ashby/snowflake Snowflake
greenhouse/sofi SoFi
greenhouse/spacex SpaceX
greenhouse/squarespace Squarespace
greenhouse/stockx StockX
greenhouse/stripe Stripe
ashby/substack Substack
ashby/suno Suno
ashby/supabase Supabase
greenhouse/sweetgreen Sweetgreen
lever/swile Swile
ashby/synthesia Synthesia
greenhouse/talkspace Talkspace
greenhouse/taskrabbit Taskrabbit
ashby/tennr Tennr
greenhouse/thrivemarket Thrive Market
greenhouse/toast Toast
lever/tri Toyota Research Institute
ashby/trainline Trainline
lever/trendyol Trendyol
greenhouse/tripadvisor Tripadvisor
greenhouse/twilio Twilio
greenhouse/twitch Twitch
ashby/vanta Vanta
greenhouse/vardaspace Varda Space
greenhouse/vast Vast
lever/veeva Veeva
greenhouse/verkada Verkada
greenhouse/voxmedia Vox Media
greenhouse/waymo Waymo
ashby/wayve Wayve
ashby/whoop WHOOP
greenhouse/yotpo Yotpo
ashby/zip Zip
greenhouse/flyzipline Zipline
greenhouse/ziprecruiter ZipRecruiter
greenhouse/zocdoc Zocdoc
lever/zoox Zoox`.split('\n').map(l => { const [board, ...name] = l.split(' '); return { board, name: name.join(' ') } })
