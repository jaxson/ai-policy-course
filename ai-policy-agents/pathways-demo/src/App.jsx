import { useState, useRef, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════
// PATHWAYS — AI-Assisted Indigenous Involvement Assessment
// for Defence Procurement (Government of Canada)
// ═══════════════════════════════════════════════════════════════════════

// ─── RIGHTS TAXONOMY ───
// Each right is tagged by category so the engine can cross-reference across treaties
// without treating Indigenous obligations as a monolith
const RIGHTS_CATEGORIES = {
  harvesting: { label: "Harvesting", color: "#10B981", icon: "🌿", description: "Hunting, fishing, trapping, and gathering rights" },
  land_title: { label: "Land Title", color: "#3B82F6", icon: "🗺", description: "Land ownership, territorial boundaries, and surface/subsurface rights" },
  self_governance: { label: "Self-Governance", color: "#8B5CF6", icon: "⚖", description: "Law-making authority, jurisdiction, and governance institutions" },
  economic_participation: { label: "Economic Participation", color: "#F59E0B", icon: "◈", description: "Contracting preferences, employment targets, revenue sharing, and IBAs" },
  co_management: { label: "Co-Management", color: "#06B6D4", icon: "⟐", description: "Joint environmental, wildlife, land, and resource management bodies" },
  environmental_protection: { label: "Environmental Protection", color: "#22C55E", icon: "◉", description: "Environmental and social impact regimes, heritage protection" },
  marine_rights: { label: "Marine Rights", color: "#0EA5E9", icon: "≋", description: "Ocean harvesting, offshore zone rights, and marine co-management" }
};

// ─── MODERN TREATIES DATABASE ───
const MODERN_TREATIES = {
  "james-bay": {
    name: "James Bay and Northern Quebec Agreement (1975)",
    region: "Northern Quebec", group: "Inuit / Cree",
    distinction: "inuit",
    parties: ["Cree Nation", "Inuit of Nunavik", "Government of Canada", "Government of Quebec"],
    rights: [
      { category: "harvesting", text: "Hunting/fishing/trapping rights (Cat I, II, III lands)", article: "s. 24" },
      { category: "environmental_protection", text: "Environmental & social protection regime", article: "s. 22-23" },
      { category: "economic_participation", text: "Income security program for hunters/trappers", article: "s. 30" },
      { category: "self_governance", text: "Self-governance provisions (Cree-Naskapi Act)", article: "s. 9-10" },
      { category: "land_title", text: "Category I lands — exclusive Indigenous use", article: "s. 5" },
      { category: "co_management", text: "Co-management of environment via COMEV/COFEX", article: "s. 22" }
    ],
    landCategories: { I: "Exclusive Indigenous use", II: "Shared use with priority rights", III: "Crown land with harvesting rights" },
    consultationLevel: "deep",
    defenseRelevance: "Northern radar installations, SAR operations, Arctic sovereignty patrols",
    procurementImplications: "Any construction or service contract in Cat I/II lands requires direct community engagement and preferential contracting."
  },
  "nunavut": {
    name: "Nunavut Land Claims Agreement (1993)",
    region: "Nunavut Territory", group: "Inuit",
    distinction: "inuit",
    parties: ["Inuit of Nunavut (NTI)", "Government of Canada"],
    rights: [
      { category: "land_title", text: "Title to ~350,000 km² incl. subsurface on ~36,000 km²", article: "Art. 19" },
      { category: "co_management", text: "Wildlife management co-governance via NWMB", article: "Art. 5" },
      { category: "economic_participation", text: "Impact and Benefit Agreement (IBA) requirements", article: "Art. 26" },
      { category: "economic_participation", text: "Inuit Firm contracting preferences and employment targets", article: "Art. 24" },
      { category: "harvesting", text: "Inuit harvesting rights across Nunavut Settlement Area", article: "Art. 5" },
      { category: "environmental_protection", text: "Environmental screening and review (NIRB)", article: "Art. 12" },
      { category: "marine_rights", text: "Marine harvesting and wildlife rights in adjacent waters", article: "Art. 15" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "CFS Alert, NORAD Forward Operating Locations, Northwest Passage sovereignty, NOSH hub sites",
    procurementImplications: "Art. 24 requires Inuit Firm contracting preferences and IBA negotiation for major projects. NTI must be consulted on any significant infrastructure."
  },
  "inuvialuit": {
    name: "Inuvialuit Final Agreement (1984)",
    region: "Western Arctic (Inuvialuit Settlement Region)", group: "Inuit (Inuvialuit)",
    distinction: "inuit",
    parties: ["Inuvialuit Regional Corporation (IRC)", "Government of Canada"],
    rights: [
      { category: "harvesting", text: "Wildlife harvesting rights across ISR", article: "s. 14" },
      { category: "land_title", text: "Land ownership — 7(1)(a) and 7(1)(b) private lands", article: "s. 7" },
      { category: "co_management", text: "Participation in land/water/environmental management bodies", article: "s. 11" },
      { category: "economic_participation", text: "Economic measures and contracting preferences", article: "s. 16" },
      { category: "environmental_protection", text: "Environmental impact screening and review", article: "s. 11" },
      { category: "marine_rights", text: "Beaufort Sea harvesting and offshore rights", article: "s. 14" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "DEW Line successor sites, Beaufort Sea patrols, Tuktoyaktuk port access, NOSH hub candidates",
    procurementImplications: "IFA economic measures require preferential Inuvialuit business participation in federal contracts within ISR."
  },
  "nisga-a": {
    name: "Nisga'a Final Agreement (2000)",
    region: "Nass Valley, British Columbia", group: "Nisga'a Nation",
    distinction: "first_nations",
    parties: ["Nisga'a Nation", "Government of Canada", "Government of British Columbia"],
    rights: [
      { category: "self_governance", text: "Self-government with law-making authority", article: "Ch. 11" },
      { category: "land_title", text: "~2,000 km² Nisga'a Lands (fee simple title)", article: "Ch. 3" },
      { category: "harvesting", text: "Forest and fisheries resource rights", article: "Ch. 8-9" },
      { category: "self_governance", text: "Own court system and citizenship laws", article: "Ch. 11-12" },
      { category: "co_management", text: "Joint fisheries and wildlife management committees", article: "Ch. 8-9" },
      { category: "environmental_protection", text: "Environmental assessment provisions for Nisga'a Lands", article: "Ch. 10" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Pacific naval operations, coastal surveillance, CF-18 training corridors",
    procurementImplications: "Nisga'a self-government laws may apply to contracts on Nisga'a Lands. Lisims Government approval required."
  },
  "tlicho": {
    name: "Tłı̨chǫ Agreement (2003)",
    region: "North Slave Region, NWT", group: "Tłı̨chǫ First Nation",
    distinction: "first_nations",
    parties: ["Tłı̨chǫ First Nation", "Government of Canada", "GNWT"],
    rights: [
      { category: "land_title", text: "39,000 km² Tłı̨chǫ lands incl. subsurface rights", article: "Ch. 18" },
      { category: "self_governance", text: "Self-government with community governance authority", article: "Ch. 7" },
      { category: "economic_participation", text: "Resource royalty sharing from Tłı̨chǫ lands", article: "Ch. 23" },
      { category: "co_management", text: "Co-management of wildlife and lands (WRRB)", article: "Ch. 12-14" },
      { category: "harvesting", text: "Harvesting rights within Wek'èezhìi management area", article: "Ch. 12" },
      { category: "environmental_protection", text: "Environmental assessment via Mackenzie Valley process", article: "Ch. 21" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Yellowknife military presence, northern training areas, mineral security",
    procurementImplications: "Contracts on Tłı̨chǫ lands must respect self-government authority and may require Tłı̨chǫ business participation."
  },
  "labrador-inuit": {
    name: "Labrador Inuit Land Claims Agreement (2005)",
    region: "Nunatsiavut, Labrador", group: "Labrador Inuit",
    distinction: "inuit",
    parties: ["Labrador Inuit (Nunatsiavut Government)", "Government of Canada", "Government of NL"],
    rights: [
      { category: "land_title", text: "Labrador Inuit Lands (~15,800 km²)", article: "Part 4" },
      { category: "self_governance", text: "Self-government (Nunatsiavut Government)", article: "Part 17" },
      { category: "co_management", text: "Co-management of resources via joint bodies", article: "Part 11-12" },
      { category: "marine_rights", text: "Ocean rights and marine co-management in adjacent zone", article: "Part 6" },
      { category: "harvesting", text: "Labrador Inuit harvesting rights in LIL and Zone", article: "Part 13" },
      { category: "economic_participation", text: "Inuit benefit requirements for major projects", article: "Part 7" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "5 Wing Goose Bay, NATO training, low-level flight training areas",
    procurementImplications: "Nunatsiavut Government has self-governing authority. Military procurement in LIL requires Inuit benefit agreements."
  },
  "nunavik-inuit": {
    name: "Nunavik Inuit Land Claims Agreement (2006)",
    region: "Nunavik marine areas", group: "Nunavik Inuit",
    distinction: "inuit",
    parties: ["Makivik Corporation", "Government of Canada"],
    rights: [
      { category: "marine_rights", text: "Marine harvesting rights in offshore zones", article: "Part 5" },
      { category: "co_management", text: "Wildlife co-management in Nunavik Marine Region", article: "Part 5" },
      { category: "economic_participation", text: "Economic development participation rights", article: "Part 8" },
      { category: "harvesting", text: "Harvesting rights in marine and island areas", article: "Part 5" },
      { category: "environmental_protection", text: "Environmental screening for marine projects", article: "Part 7" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "Arctic maritime sovereignty, naval patrols in Hudson Strait & Ungava Bay",
    procurementImplications: "Offshore military operations or maritime infrastructure must account for Nunavik marine harvesting rights."
  },

  // ─── REMAINING 20 MODERN TREATIES ───

  "gwich-in": {
    name: "Gwich'in Comprehensive Land Claim Agreement (1992)",
    region: "Mackenzie Delta / Beaufort Sea, NWT", group: "Gwich'in",
    distinction: "first_nations",
    parties: ["Gwich'in Tribal Council", "Government of Canada", "GNWT"],
    rights: [
      { category: "land_title", text: "~22,422 km² including 6,065 km² with subsurface rights", article: "Ch. 18" },
      { category: "harvesting", text: "Harvesting rights throughout Gwich'in Settlement Area", article: "Ch. 12" },
      { category: "co_management", text: "Co-management via Gwich'in Renewable Resources Board", article: "Ch. 12" },
      { category: "economic_participation", text: "Resource royalty sharing and economic measures", article: "Ch. 10" },
      { category: "environmental_protection", text: "Environmental screening via Mackenzie Valley process", article: "Ch. 11" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "Beaufort Sea coastal surveillance, Mackenzie Delta logistics, northern training areas",
    procurementImplications: "Federal contracts in GSA require engagement with Gwich'in Tribal Council. Resource royalty sharing applies to extraction-related procurement."
  },
  "sahtu": {
    name: "Sahtu Dene and Metis Comprehensive Land Claim Agreement (1993)",
    region: "Sahtu Settlement Area, central NWT", group: "Sahtu Dene and Métis",
    distinction: "metis",
    parties: ["Sahtu Secretariat Inc.", "Government of Canada", "GNWT"],
    rights: [
      { category: "land_title", text: "~41,437 km² including 1,813 km² with subsurface rights", article: "Ch. 19" },
      { category: "harvesting", text: "Harvesting rights throughout Sahtu Settlement Area", article: "Ch. 13" },
      { category: "co_management", text: "Sahtu Renewable Resources Board for wildlife co-management", article: "Ch. 13" },
      { category: "economic_participation", text: "Resource royalty sharing from Sahtu lands", article: "Ch. 10" },
      { category: "environmental_protection", text: "Environmental assessment via Mackenzie Valley Review Board", article: "Ch. 11" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Northern logistics routes, mineral security (Norman Wells), SAR coverage",
    procurementImplications: "Sahtu Secretariat must be consulted on contracts affecting Sahtu lands. First modern treaty with Métis component — distinctions-based approach required."
  },
  "yukon-umbrella": {
    name: "Umbrella Final Agreement — Council of Yukon First Nations (1993)",
    region: "Yukon Territory", group: "Yukon First Nations (11 nations)",
    distinction: "first_nations",
    parties: ["Council of Yukon First Nations", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "Settlement land allocations per individual First Nation agreements", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government agreements for each Yukon First Nation", article: "Ch. 24" },
      { category: "harvesting", text: "Harvesting rights including fish and wildlife across traditional territories", article: "Ch. 16" },
      { category: "co_management", text: "Fish and Wildlife Management Board, Renewable Resources Councils", article: "Ch. 16" },
      { category: "economic_participation", text: "Economic development measures and training provisions", article: "Ch. 22" },
      { category: "environmental_protection", text: "Environmental and socio-economic assessment under YESAA", article: "Ch. 12" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "NORAD operations, CF forward staging, Alaska Highway corridor, northern sovereignty",
    procurementImplications: "Individual Yukon FN final agreements may apply. Self-government laws create distinct legal frameworks per nation. Must identify specific FN affected, not just 'Yukon.'"
  },
  "champagne-aishihik": {
    name: "Champagne and Aishihik First Nations Final Agreement (1993)",
    region: "Southwest Yukon — Haines Junction area", group: "Champagne and Aishihik First Nations",
    distinction: "first_nations",
    parties: ["Champagne and Aishihik First Nations", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~2,440 km² Settlement Land in southwest Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government with law-making authority under CAFN constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights across CAFN traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Alsek Renewable Resources Council for wildlife management", article: "Ch. 16" },
      { category: "environmental_protection", text: "Heritage sites and special management areas protection", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Alaska Highway corridor, Haines Junction logistics, northern training routes",
    procurementImplications: "CAFN self-government laws apply on Settlement Land. Contracts require engagement with CAFN governance structures."
  },
  "nacho-nyak-dun": {
    name: "First Nation of Nacho Nyak Dun Final Agreement (1993)",
    region: "Central Yukon — Mayo area", group: "Nacho Nyak Dun",
    distinction: "first_nations",
    parties: ["First Nation of Nacho Nyak Dun", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~5,026 km² Settlement Land in central Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government authority under NND constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights throughout NND traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Mayo Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Special management areas and heritage site protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Northern logistics corridors, mineral security (Keno Hill region)",
    procurementImplications: "NND self-government applies on Settlement Land. Federal contracts must engage NND governance."
  },
  "vuntut-gwitchin": {
    name: "Vuntut Gwitchin First Nation Final Agreement (1993)",
    region: "North Yukon — Old Crow area", group: "Vuntut Gwitchin",
    distinction: "first_nations",
    parties: ["Vuntut Gwitchin First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~7,744 km² Settlement Land in North Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under Vuntut Gwitchin constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights including Porcupine caribou herd management", article: "Ch. 16" },
      { category: "co_management", text: "North Yukon Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Vuntut National Park co-management, heritage protections", article: "Ch. 10" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "Arctic sovereignty (closest community to Beaufort coast in Yukon), northern surveillance",
    procurementImplications: "Remote location means significant logistics procurement for any federal project. VGFN self-government authority applies."
  },
  "teslin-tlingit": {
    name: "Teslin Tlingit Council Final Agreement (1993)",
    region: "South-central Yukon — Teslin area", group: "Teslin Tlingit",
    distinction: "first_nations",
    parties: ["Teslin Tlingit Council", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~2,401 km² Settlement Land around Teslin", article: "Ch. 5" },
      { category: "self_governance", text: "Clan-based self-government under TTC constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in TTC traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Teslin Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Heritage sites and special management protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Alaska Highway corridor, southern Yukon logistics",
    procurementImplications: "TTC self-government with unique clan-based governance structure. Contracts on Settlement Land require TTC engagement."
  },
  "little-salmon-carmacks": {
    name: "Little Salmon/Carmacks First Nation Final Agreement (1997)",
    region: "Central Yukon — Carmacks area", group: "Little Salmon/Carmacks",
    distinction: "first_nations",
    parties: ["Little Salmon/Carmacks First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~2,582 km² Settlement Land in central Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under LSCFN constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in LSCFN traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Carmacks Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Special management areas and heritage protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Klondike Highway corridor, central Yukon logistics",
    procurementImplications: "LSCFN self-government authority applies on Settlement Land. Standard Yukon UFA consultation protocols."
  },
  "selkirk": {
    name: "Selkirk First Nation Final Agreement (1997)",
    region: "Central Yukon — Pelly Crossing area", group: "Selkirk First Nation",
    distinction: "first_nations",
    parties: ["Selkirk First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~4,745 km² Settlement Land in central Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under Selkirk First Nation constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in SFN traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Selkirk Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Fort Selkirk heritage site management", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Central Yukon corridors, Pelly River logistics",
    procurementImplications: "SFN self-government applies. Fort Selkirk is a nationally significant heritage site — contracts in area require cultural impact assessment."
  },
  "tr-ondek-hwech-in": {
    name: "Tr'ondëk Hwëch'in Final Agreement (1998)",
    region: "West-central Yukon — Dawson City area", group: "Tr'ondëk Hwëch'in",
    distinction: "first_nations",
    parties: ["Tr'ondëk Hwëch'in", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~2,597 km² Settlement Land around Dawson City", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under Tr'ondëk Hwëch'in constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in TH traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Dawson Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Tr'ondëk-Klondike heritage site protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Top of the World Highway (Alaska border), northern surveillance routes",
    procurementImplications: "TH self-government authority on Settlement Land. Klondike heritage sites require cultural assessment for any construction contracts."
  },
  "ta-an-kwach-an": {
    name: "Ta'an Kwäch'än Council Final Agreement (2002)",
    region: "Southern Yukon — Whitehorse area", group: "Ta'an Kwäch'än",
    distinction: "first_nations",
    parties: ["Ta'an Kwäch'än Council", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~782 km² Settlement Land near Whitehorse and Lake Laberge", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under TKC constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in TKC traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Laberge Renewable Resources Council (shared)", article: "Ch. 16" },
      { category: "environmental_protection", text: "Lake Laberge area environmental protections", article: "Ch. 12" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Whitehorse military infrastructure, Erik Nielsen Whitehorse International Airport",
    procurementImplications: "Proximity to Whitehorse means many DND contracts may intersect TKC Settlement Land. Self-government authority applies."
  },
  "kluane": {
    name: "Kluane First Nation Final Agreement (2003)",
    region: "Southwest Yukon — Burwash Landing / Kluane area", group: "Kluane First Nation",
    distinction: "first_nations",
    parties: ["Kluane First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~1,011 km² Settlement Land in Kluane region", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under KFN constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights including Kluane National Park area", article: "Ch. 16" },
      { category: "co_management", text: "Kluane National Park co-management arrangements", article: "Ch. 10" },
      { category: "environmental_protection", text: "Kluane World Heritage Site environmental protections", article: "Ch. 12" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Alaska Highway western corridor, proximity to Alaska border",
    procurementImplications: "KFN self-government applies. Kluane World Heritage Site designation adds environmental assessment requirements to any construction."
  },
  "kwanlin-dun": {
    name: "Kwanlin Dün First Nation Final Agreement (2005)",
    region: "Southern Yukon — Whitehorse area", group: "Kwanlin Dün",
    distinction: "first_nations",
    parties: ["Kwanlin Dün First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~1,045 km² Settlement Land in and around Whitehorse", article: "Ch. 5" },
      { category: "self_governance", text: "Self-government under KDFN constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in KDFN traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Laberge Renewable Resources Council (shared with TKC)", article: "Ch. 16" },
      { category: "economic_participation", text: "Economic development and training provisions", article: "Ch. 22" },
      { category: "environmental_protection", text: "Whitehorse area heritage and environmental protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Whitehorse military facilities, RCAF staging, Erik Nielsen Airport operations",
    procurementImplications: "KDFN Settlement Land overlaps Whitehorse — high likelihood of intersection with DND contracts. Self-government authority creates distinct legal requirements."
  },
  "carcross-tagish": {
    name: "Carcross/Tagish First Nation Final Agreement (2005)",
    region: "Southern Yukon — Carcross / Tagish area", group: "Carcross/Tagish",
    distinction: "first_nations",
    parties: ["Carcross/Tagish First Nation", "Government of Canada", "Government of Yukon"],
    rights: [
      { category: "land_title", text: "~1,569 km² Settlement Land in southern Yukon", article: "Ch. 5" },
      { category: "self_governance", text: "Clan-based self-government under C/TFN constitution", article: "SGA" },
      { category: "harvesting", text: "Harvesting rights in C/TFN traditional territory", article: "Ch. 16" },
      { category: "co_management", text: "Carcross/Tagish Renewable Resources Council", article: "Ch. 16" },
      { category: "environmental_protection", text: "Southern Lakes and heritage site protections", article: "Ch. 13" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "South Klondike Highway, Skagway port access corridor",
    procurementImplications: "C/TFN self-government with clan-based governance. Contracts require engagement with C/TFN council structures."
  },
  "tsawwassen": {
    name: "Tsawwassen First Nation Final Agreement (2009)",
    region: "Metro Vancouver — Tsawwassen / Delta, BC", group: "Tsawwassen First Nation",
    distinction: "first_nations",
    parties: ["Tsawwassen First Nation", "Government of Canada", "Government of British Columbia"],
    rights: [
      { category: "land_title", text: "~724 ha Tsawwassen Lands (fee simple) in Metro Vancouver", article: "Ch. 4" },
      { category: "self_governance", text: "Self-government with law-making authority on Tsawwassen Lands", article: "Ch. 16" },
      { category: "harvesting", text: "Fishing rights including Fraser River salmon allocations", article: "Ch. 9" },
      { category: "marine_rights", text: "Foreshore and marine harvesting rights in Boundary Bay area", article: "Ch. 9" },
      { category: "economic_participation", text: "Capital transfer payments and resource revenue sharing", article: "Ch. 19" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Proximity to CFB Esquimalt supply chains, Roberts Bank port, Pacific maritime logistics",
    procurementImplications: "Urban treaty — contracts in Metro Vancouver area may intersect Tsawwassen Lands. Self-government laws apply."
  },
  "maa-nulth": {
    name: "Maa-nulth First Nations Final Agreement (2011)",
    region: "West coast Vancouver Island, BC", group: "Maa-nulth First Nations (5 nations)",
    distinction: "first_nations",
    parties: ["Huu-ay-aht, Ka:'yu:'k't'h'/Chek'tles7et'h', Toquaht, Uchucklesaht, Yucluth/Ucluelet", "Government of Canada", "Government of British Columbia"],
    rights: [
      { category: "land_title", text: "Treaty Settlement Lands on west coast Vancouver Island per nation", article: "Ch. 4" },
      { category: "self_governance", text: "Self-government for each of 5 Maa-nulth nations", article: "Ch. 13" },
      { category: "harvesting", text: "Fishing rights including marine species allocations", article: "Ch. 10" },
      { category: "marine_rights", text: "Marine harvesting areas on Pacific coast", article: "Ch. 10" },
      { category: "co_management", text: "Joint fisheries management with DFO", article: "Ch. 10" },
      { category: "environmental_protection", text: "Migratory birds and environmental management provisions", article: "Ch. 11" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Pacific naval patrol routes, west coast maritime surveillance, MARPAC operations",
    procurementImplications: "Five separate nations with individual self-government — must identify specific Maa-nulth nation affected. Marine contracts require fisheries impact assessment."
  },
  "tla-amin": {
    name: "Tla'amin Final Agreement (2016)",
    region: "Sunshine Coast, BC — Powell River area", group: "Tla'amin Nation",
    distinction: "first_nations",
    parties: ["Tla'amin Nation", "Government of Canada", "Government of British Columbia"],
    rights: [
      { category: "land_title", text: "~8,323 ha Tla'amin Lands on Sunshine Coast", article: "Ch. 4" },
      { category: "self_governance", text: "Self-government under Tla'amin constitution", article: "Ch. 15" },
      { category: "harvesting", text: "Harvesting rights including marine species in Desolation Sound area", article: "Ch. 10" },
      { category: "marine_rights", text: "Marine harvesting in Malaspina Strait and Desolation Sound", article: "Ch. 10" },
      { category: "economic_participation", text: "Capital transfers and resource revenue provisions", article: "Ch. 17" },
      { category: "environmental_protection", text: "Environmental assessment and heritage site management", article: "Ch. 12" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "BC coastal patrol routes, Strait of Georgia maritime operations",
    procurementImplications: "Tla'amin self-government applies on Tla'amin Lands. Marine contracts in Desolation Sound area require Tla'amin engagement."
  },
  "eeyou-marine": {
    name: "Eeyou Marine Region Land Claims Agreement (2010)",
    region: "Eastern James Bay and southern Hudson Bay marine areas", group: "Crees of Eeyou Istchee",
    distinction: "first_nations",
    parties: ["Grand Council of the Crees (Eeyou Istchee)", "Government of Canada"],
    rights: [
      { category: "marine_rights", text: "Marine harvesting rights in eastern James Bay and southern Hudson Bay", article: "Ch. 13" },
      { category: "co_management", text: "Eeyou Marine Region Wildlife Board for marine co-management", article: "Ch. 13" },
      { category: "environmental_protection", text: "Eeyou Marine Region Planning Commission and impact review", article: "Ch. 18-19" },
      { category: "harvesting", text: "Harvesting rights for marine species in EMR", article: "Ch. 13" },
      { category: "land_title", text: "Cree ownership of offshore islands in James Bay", article: "Ch. 7" }
    ],
    consultationLevel: "deep",
    defenseRelevance: "James Bay and Hudson Bay maritime sovereignty, Arctic shipping routes, coastal surveillance",
    procurementImplications: "Maritime defence contracts in James Bay / southern Hudson Bay must account for Cree marine rights. EMRWB co-management applies to any marine activity."
  },
  "cree-naskapi": {
    name: "Northeastern Quebec Agreement (1978) / Cree-Naskapi Act",
    region: "Northeastern Quebec — Schefferville area", group: "Naskapi Nation of Kawawachikamach",
    distinction: "first_nations",
    parties: ["Naskapi Nation", "Government of Canada", "Government of Quebec"],
    rights: [
      { category: "land_title", text: "Category IA-N lands (Naskapi exclusive use)", article: "s. 7" },
      { category: "self_governance", text: "Local government authority under Cree-Naskapi Act", article: "CNA" },
      { category: "harvesting", text: "Hunting, fishing, trapping rights in Naskapi territory", article: "s. 14" },
      { category: "environmental_protection", text: "Environmental and social protection regime (NEQA)", article: "s. 22" },
      { category: "economic_participation", text: "Economic development and compensation provisions", article: "s. 25" }
    ],
    consultationLevel: "moderate",
    defenseRelevance: "Labrador-Quebec corridor, Schefferville area logistics, low-level flight training zones",
    procurementImplications: "Naskapi governance under Cree-Naskapi Act. Category IA-N lands require Naskapi engagement for any federal contract."
  },
  "whitecap-dakota": {
    name: "Whitecap Dakota First Nation Self-Government Agreement (2024)",
    region: "Saskatchewan — south of Saskatoon", group: "Whitecap Dakota",
    distinction: "first_nations",
    parties: ["Whitecap Dakota First Nation", "Government of Canada"],
    rights: [
      { category: "self_governance", text: "Self-government authority under Whitecap Dakota constitution", article: "SGA" },
      { category: "land_title", text: "Whitecap Dakota lands (reserve and fee simple additions)", article: "Ch. 4" },
      { category: "economic_participation", text: "Economic development provisions and fiscal arrangements", article: "Ch. 7" }
    ],
    consultationLevel: "low",
    defenseRelevance: "Proximity to 15 Wing Moose Jaw, CFB Dundurn training area, prairie logistics",
    procurementImplications: "Canada's newest self-government agreement. Contracts on Whitecap lands require engagement with Whitecap governance. Prairie region — less common for DND northern procurement but relevant for training base contracts."
  }
};

// Helper: get flat keyRights array from structured rights (backwards compat)
const getRightsText = (treaty) => treaty.rights.map(r => r.text);

// ─── INUIT NUNANGAT REGIONS ───
const INUIT_NUNANGAT = [
  { name: "Inuvialuit Settlement Region", org: "Inuvialuit Regional Corporation (IRC)", territory: "Western Arctic / NWT" },
  { name: "Nunavut", org: "Nunavut Tunngavik Inc. (NTI)", territory: "Nunavut" },
  { name: "Nunavik", org: "Makivik Corporation", territory: "Northern Quebec" },
  { name: "Nunatsiavut", org: "Nunatsiavut Government", territory: "Northern Labrador" }
];

// ─── UNDA / BILL C-15 PILLARS ───
const UNDA_PILLARS = [
  { id: "fpic", name: "Free, Prior and Informed Consent (FPIC)", description: "Requires meaningful consent — not merely consultation — before decisions affecting Indigenous rights, lands, or resources.", billRef: "UNDA s. 3, 4(a); UNDRIP Art. 19, 32", procurementTrigger: "Any contract affecting Indigenous lands, resources, or traditional activities." },
  { id: "self-determination", name: "Right to Self-Determination", description: "Indigenous peoples have the right to autonomy over internal affairs and to maintain distinct institutions.", billRef: "UNDA s. 3; UNDRIP Art. 3-4", procurementTrigger: "Contracts in self-governing territories or affecting Indigenous governance." },
  { id: "lands-territories", name: "Lands, Territories and Resources", description: "Right to own, use, develop, and control traditional lands. Includes redress for dispossession without FPIC.", billRef: "UNDA s. 4(b); UNDRIP Art. 26-28", procurementTrigger: "Construction, land use, resource extraction, or environmental modification." },
  { id: "treaty-rights", name: "Treaty Rights and Implementation", description: "Treaties must be honoured in spirit and intent. Canada must ensure federal laws align with UNDRIP.", billRef: "UNDA s. 4-5; UNDRIP Art. 37; Constitution Act s. 35", procurementTrigger: "All procurement in modern treaty areas. Art. 24 contracting preferences." },
  { id: "economic-social", name: "Economic & Social Rights", description: "Right to improvement of economic and social conditions including employment, training, and housing.", billRef: "UNDRIP Art. 21-22", procurementTrigger: "Employment and subcontracting requirements. Indigenous business participation." },
  { id: "cultural-heritage", name: "Cultural Heritage Protection", description: "Protection of cultural sites, practices, languages, and intellectual property.", billRef: "UNDA s. 4; UNDRIP Art. 11-13, 31", procurementTrigger: "Contracts near heritage sites, archaeological areas, or sacred lands." }
];

// ─── SECTION 35 CONSULTATION SPECTRUM ───
const CONSULTATION_SPECTRUM = {
  low: { label: "Notice", description: "Written notification to affected nations. Opportunity to provide input.", color: "#3B82F6" },
  moderate: { label: "Standard Consultation", description: "Formal consultation process. Information sharing, accommodation of concerns. Written response required.", color: "#D97706" },
  deep: { label: "Deep Consultation & Consent", description: "Full FPIC process. Active partnership in decision-making. IBA/MOU negotiation expected.", color: "#DC2626" }
};

// ─── VENDOR CRITERIA ───
const VENDOR_CRITERIA = {
  ibd: { name: "IBD Registration", desc: "Registered in Indigenous Business Directory (ISC)", weight: 20 },
  ownership: { name: "Indigenous Ownership", desc: "≥51% Indigenous ownership / control", weight: 25 },
  partnership: { name: "Substantive Partnership", desc: "Equity JV, board role, or governance with Indigenous org", weight: 20 },
  employment: { name: "Indigenous Employment", desc: "Indigenous hiring beyond minimum requirements", weight: 15 },
  capacity: { name: "Capacity Building", desc: "Training, skills transfer, long-term community benefit", weight: 10 },
  track_record: { name: "Past Performance", desc: "History of successful Indigenous partnership delivery", weight: 10 }
};

// ─── NOSH PROGRAM ───
const NOSH_INFO = {
  budget: "$2.67 billion", timeline: "10–20 years",
  purpose: "Build Arctic logistics infrastructure in partnership with northern and Indigenous communities",
  hubs: ["Inuvialuit Settlement Region", "Nunavut central/eastern", "Nunavik", "Nunatsiavut/Labrador"],
  requirements: ["Co-development with Inuit land claims organizations", "Inuit employment and contracting targets per NLCA Art. 24", "ITK-endorsed consultation framework", "Distinctions-based engagement (Inuit-specific)", "Impact and Benefit Agreements for each hub site"]
};

// ─── PRESETS ───
const PRESETS = [
  { name: "NOSH Arctic Hub", data: { projectName: "Northern Operational Support Hub — Eastern Arctic", region: "Nunavut — Iqaluit / Nanisivik area", sector: "Logistics / Construction", contractValue: "450000000", description: "Construction of Arctic logistics hub including deep-water port upgrades, fuel storage, vehicle maintenance facility, and year-round accommodation. Part of NOSH program. 15-year operational contract with 5-year construction phase.", affectedTerritory: "Nunavut Land Claims Area — Qikiqtaaluk Region", vendorName: "Northern Infrastructure Corp", vendorIBD: false, vendorOwnership: false, vendorPartnership: true, vendorEmployment: true, vendorCapacity: true, vendorTrackRecord: false, distinction: "inuit" }},
  { name: "Pacific Naval Refit", data: { projectName: "CFB Esquimalt — Frigate Modernization Support", region: "British Columbia — Nass River coastal corridor", sector: "Shipbuilding / Maintenance", contractValue: "280000000", description: "Ship repair and modernization services for Pacific fleet. Includes expanded dry-dock facility, munitions handling, and classified communications upgrade. Coastal construction may limit fishing access.", affectedTerritory: "Nisga'a Lands / Nass Area", vendorName: "Pacific Marine Industries Ltd", vendorIBD: false, vendorOwnership: false, vendorPartnership: false, vendorEmployment: false, vendorCapacity: false, vendorTrackRecord: false, distinction: "first_nations" }},
  { name: "Goose Bay Training", data: { projectName: "5 Wing Goose Bay — Training Area Services", region: "Labrador — Nunatsiavut territory", sector: "Facilities Management", contractValue: "75000000", description: "Facilities management and range maintenance for NATO low-level flight training area. Includes emergency landing strip maintenance, environmental monitoring, and caribou herd impact mitigation.", affectedTerritory: "Labrador Inuit Land Claims Area", vendorName: "Labrador Services Inc.", vendorIBD: true, vendorOwnership: true, vendorPartnership: true, vendorEmployment: true, vendorCapacity: true, vendorTrackRecord: true, distinction: "inuit" }},
  { name: "Low-Risk Ottawa IT", data: { projectName: "NDHQ — IT Infrastructure Refresh", region: "Ottawa, Ontario", sector: "Information Technology", contractValue: "12000000", description: "Replacement of server infrastructure and network switches at National Defence Headquarters. No land disturbance, no construction, standard IT procurement.", affectedTerritory: "Algonquin Anishinaabe unceded territory (no modern treaty)", vendorName: "TechServ Canada Inc.", vendorIBD: false, vendorOwnership: false, vendorPartnership: false, vendorEmployment: false, vendorCapacity: false, vendorTrackRecord: false, distinction: "first_nations" }}
];

// ═══════════════════════════════════════════════════════════════════════
// ANALYSIS ENGINE
// ═══════════════════════════════════════════════════════════════════════

function runAssessment(input) {
  const ts = new Date().toISOString();
  const textLower = `${input.projectName} ${input.description} ${input.region} ${input.sector} ${input.affectedTerritory}`.toLowerCase();
  const contractVal = parseInt(input.contractValue) || 0;

  // ── PILLAR 1: CONSULTATION OBLIGATIONS ──
  const p1 = { treatyHits: [], section35: null, undaFlags: [], consultationLevel: "low", recommendations: [], rightsAtRisk: {} };

  Object.entries(MODERN_TREATIES).forEach(([key, treaty]) => {
    const searchTerms = `${treaty.region} ${treaty.defenseRelevance} ${treaty.group}`.toLowerCase();
    const words = searchTerms.split(/[\s,/()]+/).filter(w => w.length > 3);
    const matches = words.filter(w => textLower.includes(w));
    if (matches.length >= 2 || (matches.length >= 1 && textLower.includes(key.replace("-", " ")))) {
      p1.treatyHits.push({ key, treaty, matchStrength: matches.length, matchedTerms: [...new Set(matches)] });
      if (treaty.consultationLevel === "deep") p1.consultationLevel = "deep";
      else if (treaty.consultationLevel === "moderate" && p1.consultationLevel !== "deep") p1.consultationLevel = "moderate";

      // ── Structured rights-at-risk analysis by category ──
      treaty.rights.forEach(right => {
        if (!p1.rightsAtRisk[right.category]) p1.rightsAtRisk[right.category] = [];
        p1.rightsAtRisk[right.category].push({
          text: right.text,
          article: right.article,
          treaty: treaty.name,
          treatyKey: key,
          distinction: treaty.distinction
        });
      });
    }
  });

  const onTreatyLand = p1.treatyHits.length > 0;
  const hasConstruction = ["construction", "build", "install", "expand", "upgrade", "port", "hub", "facility", "infrastructure", "dock", "strip"].some(t => textLower.includes(t));
  const hasEnvImpact = ["environmental", "caribou", "wildlife", "harvesting", "fishing", "hunting", "marine", "coastal", "noise"].some(t => textLower.includes(t));
  const hasRestriction = ["restrict", "limit", "exclusion", "classified", "munitions", "security perimeter", "no-go", "prohibit", "close"].some(t => textLower.includes(t));

  if (onTreatyLand && hasConstruction) { p1.section35 = "deep"; p1.consultationLevel = "deep"; }
  else if (onTreatyLand || hasEnvImpact) { p1.section35 = "moderate"; if (p1.consultationLevel === "low") p1.consultationLevel = "moderate"; }
  else if (textLower.includes("unceded") || textLower.includes("traditional territory")) { p1.section35 = "moderate"; p1.consultationLevel = "moderate"; }
  else p1.section35 = "low";

  if (["construction","installation","expansion","facility","upgrade","deployment","base","radar","port","hub","infrastructure"].some(t=>textLower.includes(t)) && onTreatyLand)
    p1.undaFlags.push({ pillar: UNDA_PILLARS[0], severity: "HIGH", reason: "Infrastructure on treaty lands triggers FPIC under UNDA/UNDRIP." });
  if (["land","territory","surface","subsurface","waters","marine","coastal","offshore"].some(t=>textLower.includes(t)) && onTreatyLand)
    p1.undaFlags.push({ pillar: UNDA_PILLARS[2], severity: "HIGH", reason: "Project affects Indigenous lands/territories/resources within treaty area." });
  if (["heritage","archaeological","sacred","burial","cultural","historic","traditional"].some(t=>textLower.includes(t)))
    p1.undaFlags.push({ pillar: UNDA_PILLARS[5], severity: "MEDIUM", reason: "Potential cultural heritage or traditional practice impact." });
  if (onTreatyLand)
    p1.undaFlags.push({ pillar: UNDA_PILLARS[3], severity: "HIGH", reason: "Active modern treaty obligations — treaty implementation review mandatory." });

  if (p1.consultationLevel === "deep") {
    p1.recommendations.push("Initiate formal FPIC process with affected treaty organizations before contract award.");
    p1.recommendations.push("Negotiate Impact and Benefit Agreement (IBA) as a condition of contract.");
  } else if (p1.consultationLevel === "moderate") {
    p1.recommendations.push("Conduct standard Section 35 consultation with identified rights-holders.");
    p1.recommendations.push("Document all engagement and accommodation measures for audit trail.");
  }
  if (onTreatyLand) {
    p1.recommendations.push("Request MTME file review for all identified treaty obligations.");
    if (p1.treatyHits.some(h => h.treaty.distinction === "inuit"))
      p1.recommendations.push("Apply Inuit-specific (distinctions-based) consultation framework per ITK protocols.");
  }
  if (textLower.includes("nosh") || textLower.includes("northern operational support"))
    p1.recommendations.push("NOSH program requires co-development with Inuit land claims organizations per program mandate.");

  // ── PILLAR 2: VENDOR INDIGENOUS PARTNERSHIPS ──
  const p2 = { score: 0, breakdown: [], rating: "", flags: [], recommendations: [] };
  const vendorMap = { ibd: input.vendorIBD, ownership: input.vendorOwnership, partnership: input.vendorPartnership, employment: input.vendorEmployment, capacity: input.vendorCapacity, track_record: input.vendorTrackRecord };

  Object.entries(VENDOR_CRITERIA).forEach(([key, c]) => {
    const met = vendorMap[key] || false;
    const earned = met ? c.weight : 0;
    p2.score += earned;
    p2.breakdown.push({ ...c, key, met, earned });
  });

  p2.rating = p2.score >= 80 ? "STRONG" : p2.score >= 50 ? "ADEQUATE" : p2.score >= 25 ? "WEAK" : "INSUFFICIENT";

  if (!input.vendorIBD && contractVal >= 5000000)
    p2.flags.push({ severity: "HIGH", text: "Vendor NOT in Indigenous Business Directory (IBD). For contracts ≥$5M, IBD registration strongly recommended." });
  if (!input.vendorOwnership && !input.vendorPartnership)
    p2.flags.push({ severity: "HIGH", text: "No Indigenous ownership or substantive partnership. Tokenistic risk." });
  if (p2.rating === "INSUFFICIENT" || p2.rating === "WEAK")
    p2.flags.push({ severity: "MEDIUM", text: `Vendor rating ${p2.rating} — may not contribute to 5% Indigenous procurement target.` });

  if (p2.rating === "INSUFFICIENT") {
    p2.recommendations.push("Require vendor to develop Indigenous Partnership Plan as contract condition.");
    p2.recommendations.push("Consider Indigenous-owned firms or JVs from IBD for this procurement.");
  }
  if (!input.vendorIBD) p2.recommendations.push("Require IBD registration or verification of Indigenous business affiliation.");
  if (!input.vendorPartnership && onTreatyLand) p2.recommendations.push("For treaty land contracts, require substantive Indigenous partnership (equity JV, governance role, or MOU with treaty org).");
  if (input.vendorPartnership && !input.vendorCapacity) p2.recommendations.push("Partnership exists but lacks capacity building. Add training/skills transfer to contract.");

  // ── PILLAR 3: INDIGENOUS ECONOMIC BENEFIT ──
  const p3 = { procurementTarget: contractVal * 0.05, projectedBenefit: {}, flags: [], recommendations: [], capacityType: "" };

  let empPct = input.vendorEmployment ? 15 : 3;
  let subPct = input.vendorPartnership ? 12 : (input.vendorIBD ? 8 : 2);
  let revPct = input.vendorOwnership ? 25 : (input.vendorPartnership ? 10 : 0);
  if (onTreatyLand && p1.treatyHits.some(h => h.treaty.distinction === "inuit")) { empPct = Math.max(empPct, 10); subPct = Math.max(subPct, 10); }

  p3.projectedBenefit = {
    employment: { pct: empPct, value: Math.round(contractVal * empPct / 100) },
    subcontracting: { pct: subPct, value: Math.round(contractVal * subPct / 100) },
    revenueSharing: { pct: revPct, value: Math.round(contractVal * revPct / 100) },
    total: { pct: empPct + subPct + revPct, value: Math.round(contractVal * (empPct + subPct + revPct) / 100) }
  };

  p3.capacityType = p3.projectedBenefit.total.pct >= 20 ? "LONG-TERM" : p3.projectedBenefit.total.pct >= 8 ? "MODERATE" : "ONE-TIME";

  if (p3.projectedBenefit.total.pct < 5) p3.flags.push({ severity: "HIGH", text: "Projected benefit below mandatory 5% Indigenous procurement target." });
  if (p3.capacityType === "ONE-TIME") p3.flags.push({ severity: "MEDIUM", text: "Benefit is primarily one-time — does not build long-term capacity." });
  if (onTreatyLand && revPct === 0) p3.flags.push({ severity: "HIGH", text: "No revenue-sharing on treaty lands. Grand Bargain risk." });

  if (p3.projectedBenefit.total.pct < 5) p3.recommendations.push("Restructure contract to meet minimum 5% Indigenous procurement target.");
  if (p3.capacityType !== "LONG-TERM") p3.recommendations.push("Add long-term capacity: training, skills transfer, equipment ownership transitions.");
  if (onTreatyLand && revPct === 0) p3.recommendations.push("Negotiate revenue-sharing or equity participation with treaty organization.");
  p3.recommendations.push(`Identify IBD-registered businesses in ${input.region} for subcontracting.`);

  // ── GRAND BARGAIN ──
  const gb = { intact: true, risks: [], workarounds: [] };
  if (hasRestriction && onTreatyLand) {
    gb.intact = false;
    gb.risks.push("Defence security requirements may extinguish treaty-protected harvesting or land-use rights.");
    gb.workarounds.push("Co-Development MOU: Negotiate dual-use arrangement preserving Indigenous access (escorted corridors, seasonal scheduling, joint-use facilities).");
  }
  if (p2.rating === "INSUFFICIENT" && onTreatyLand) {
    gb.intact = false;
    gb.risks.push("Contract on treaty lands with no Indigenous business participation undermines treaty economic exchange.");
    gb.workarounds.push("Require mandatory Indigenous JV or set-aside subcontracting minimum (e.g., 30%) as contract condition.");
  }
  if (contractVal > 100000000 && !input.vendorPartnership && onTreatyLand) {
    gb.intact = false;
    gb.risks.push(`High-value contract ($${(contractVal/1e6).toFixed(0)}M) on treaty lands without Indigenous partnership — significant economic displacement risk.`);
    gb.workarounds.push("Negotiate IBA with treaty organization. Consider equity participation or long-term revenue sharing.");
  }

  const highFlags = [...p1.undaFlags.filter(f=>f.severity==="HIGH"), ...p2.flags.filter(f=>f.severity==="HIGH"), ...p3.flags.filter(f=>f.severity==="HIGH")];
  let risk = "LOW";
  if (!gb.intact || highFlags.length >= 3) risk = "HIGH";
  else if (highFlags.length >= 1 || onTreatyLand) risk = "MEDIUM";

  return { timestamp: ts, projectName: input.projectName, region: input.region, sector: input.sector, contractValue: contractVal, distinction: input.distinction, overallRisk: risk, pillar1: p1, pillar2: p2, pillar3: p3, grandBargain: gb, auditId: `PATH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}` };
}

// ═══════════════════════════════════════════════════════════════════════
// CHAT AGENT
// ═══════════════════════════════════════════════════════════════════════

function agentReply(msg) {
  const m = msg.toLowerCase();
  if (m.match(/^(hi|hello|hey|good morning|bonjour)/))
    return `Welcome. I am **Pathways** — the AI-Assisted Indigenous Involvement Assessment agent for Canadian Defence Procurement.\n\nI help DND and PSPC procurement officers conduct rigorous, consistent, and auditable assessments of Indigenous involvement before a contract is awarded.\n\nI assess across **three dimensions:**\n◆ **Consultation Obligations** — Treaty rights, Section 35, UNDRIP/FPIC\n◆ **Vendor Indigenous Partnerships** — IBD status, ownership, partnership quality\n◆ **Indigenous Economic Benefit** — 5% target, capacity building, revenue sharing\n\nYou may:\n• Submit a contract via the **Assessment** tab\n• Query a specific Modern Treaty or the NOSH program\n• Ask about the 5% procurement target, UNDA pillars, or the Grand Bargain\n\nHow may I assist you?`;
  if (m.includes("nosh") || m.includes("northern operational support"))
    return `**Northern Operational Support Hubs (NOSH) Program**\n\n**Budget:** ${NOSH_INFO.budget}\n**Timeline:** ${NOSH_INFO.timeline}\n**Purpose:** ${NOSH_INFO.purpose}\n\n**Planned Hub Regions:**\n${NOSH_INFO.hubs.map(h=>`◆ ${h}`).join("\n")}\n\n**Indigenous Involvement Requirements:**\n${NOSH_INFO.requirements.map(r=>`◆ ${r}`).join("\n")}\n\nEvery NOSH hub contract must be assessed against Inuit land claims obligations and the ITK consultation framework. Use the Assessment tab to evaluate a specific NOSH contract.`;
  if (m.includes("5%") || m.includes("five percent") || m.includes("procurement target"))
    return `**Mandatory 5% Indigenous Procurement Target**\n\nAs of 2024–25, DND and all 96 federal departments must direct minimum **5% of total contract value** to Indigenous businesses. Publicly reported annually.\n\n**How Pathways Assesses This:**\n◆ Calculates minimum Indigenous contract value (5% threshold)\n◆ Projects actual benefit from vendor profile (employment, subcontracting, revenue sharing)\n◆ Flags contracts below target\n◆ Identifies IBD-registered businesses in the region\n\n**Key:** Meeting 5% through tokenistic subcontracts is insufficient where modern treaty obligations exist. Treaty areas require *substantive* economic benefit.\n\nRun an assessment to see how a specific contract measures up.`;
  if (m.includes("distinctions") || m.includes("first nations") || m.includes("inuit") || m.includes("métis") || m.includes("metis"))
    return `**Distinctions-Based Approach**\n\nPathways applies separate treatment for First Nations, Inuit, and Métis — reflecting Canada's legal commitments.\n\n**Inuit (Inuit Nunangat):**\n◆ Four Inuit land claims with specific contracting preferences\n◆ ITK protocols for consultation\n◆ Art. 24 (NLCA) employment/contracting targets\n◆ NOSH program requires Inuit-specific co-development\n\n**First Nations:**\n◆ Self-governance agreements create distinct legal frameworks\n◆ Section 35 duty to consult territory-wide\n◆ Treaty-specific economic participation\n\n**Métis:**\n◆ Section 35 rights confirmed (Powley decision)\n◆ Emerging self-government frameworks\n◆ Métis-specific business registries`;
  if (m.includes("unda") || m.includes("bill c-15") || m.includes("undrip") || m.includes("pillar"))
    return `**UNDA Action Plan (Bill C-15) — Compliance Pillars**\n\n${UNDA_PILLARS.map((p,i)=>`**${i+1}. ${p.name}**\n${p.description}\n*Procurement trigger:* ${p.procurementTrigger}\n*Ref: ${p.billRef}*`).join("\n\n")}`;
  if (m.includes("grand bargain"))
    return `**The "Grand Bargain" Principle**\n\nModern Treaties represent a constitutional-level exchange:\n\n**The Crown receives:** Legal certainty, resource development frameworks, defined obligations.\n**The Indigenous partner receives:** Protected land rights, co-management, economic guarantees, contracting preferences, self-governance.\n\nThe Bargain is maintained when neither party's core interests are extinguished. A procurement that awards a major contract on treaty lands with no Indigenous partnership, or creates exclusion zones blocking harvesting rights, **breaks the Bargain.**\n\nPathways checks Grand Bargain integrity on every assessment and suggests **Co-Development workarounds** when gaps are found.`;
  if (m.includes("section 35") || m.includes("duty to consult"))
    return `**Section 35 — Duty to Consult**\n\nThe Crown's duty arises under Section 35 of the Constitution Act, 1982 when government action may affect Aboriginal or treaty rights.\n\n**Consultation Spectrum (Haida Nation framework):**\n\n**Low — Notice:** Written notification, opportunity for input.\n**Moderate — Standard:** Formal process, accommodation of concerns.\n**Deep — Full Consent:** Active partnership, IBA negotiation, potential veto.\n\nPathways determines the level based on treaty area, construction scope, environmental impact, and contract value.`;
  if (m.includes("audit trail") || m.includes("documentation"))
    return `**Audit Trail**\n\nEvery assessment generates a defensible record:\n◆ Unique Audit ID for tracking\n◆ Timestamp\n◆ Treaty verification results\n◆ Consultation level with legal basis\n◆ Vendor partnership score with breakdown\n◆ Economic benefit projection vs 5% target\n◆ Grand Bargain check results\n◆ All flags and recommendations\n\nDesigned for Treasury Board review, ATIP requests, and judicial review.`;

  const treatyMatch = Object.entries(MODERN_TREATIES).find(([key, t]) =>
    m.includes(key.replace("-"," ")) || t.name.toLowerCase().split(/[\s,()]+/).some(w => w.length > 4 && m.includes(w))
  );
  if (treatyMatch) {
    const [,t] = treatyMatch;
    const rightsByCategory = t.rights.reduce((acc, r) => { const cat = RIGHTS_CATEGORIES[r.category]; (acc[r.category] = acc[r.category] || { label: cat?.label || r.category, items: [] }).items.push(r); return acc; }, {});
    return `**${t.name}**\n\n**Region:** ${t.region}\n**Group:** ${t.group} (${t.distinction==="inuit"?"Inuit":"First Nations"})\n**Consultation Level:** ${CONSULTATION_SPECTRUM[t.consultationLevel].label}\n\n**Rights by Category:**\n${Object.entries(rightsByCategory).map(([, cat]) => `*${cat.label}:*\n${cat.items.map(r => `◆ ${r.text} (${r.article})`).join("\n")}`).join("\n\n")}\n\n**DND Relevance:** ${t.defenseRelevance}\n**Procurement Implications:** ${t.procurementImplications}`;
  }
  if (m.includes("help") || m.includes("capabilities"))
    return `**Pathways Capabilities**\n\n**1. Indigenous Involvement Assessment** — Three-pillar analysis via the Assessment tab\n**2. Treaty Database** — All indexed CLCAs with procurement implications\n**3. Consultation Guidance** — Section 35, UNDA/FPIC requirements\n**4. Vendor Assessment** — IBD, ownership, partnership scoring\n**5. NOSH Program Support** — Arctic hub procurement assessment\n**6. Grand Bargain Check** — Treaty integrity verification\n**7. 5% Target Tracking** — Economic benefit projections\n**8. Distinctions-Based Analysis** — First Nations / Inuit / Métis`;
  return `To provide accurate assessment, you may:\n◆ **Submit a contract** via the Assessment tab\n◆ **Ask about a treaty** (e.g., "Nunavut Agreement")\n◆ **Query** NOSH, 5% target, UNDA, duty to consult, or the Grand Bargain`;
}

// ═══════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════

const fmt = (n) => n >= 1e9 ? `$${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `$${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(0)}K` : `$${n}`;

const RiskBadge = ({ level, small }) => {
  const c = { HIGH: "#EF4444", MEDIUM: "#F59E0B", LOW: "#10B981" };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding: small?"2px 8px":"4px 14px", borderRadius:4, background:`${c[level]}15`, color:c[level], fontWeight:700, fontSize:small?9:11, letterSpacing:"0.08em", fontFamily:"var(--mono)", border:`1px solid ${c[level]}30` }}>
      <span style={{ width:small?5:6, height:small?5:6, borderRadius:"50%", background:c[level], boxShadow:level==="HIGH"?`0 0 6px ${c[level]}60`:"none" }} />
      {level}
    </span>
  );
};

const ScoreBar = ({ score, max, label, color }) => (
  <div style={{ marginBottom:5 }}>
    <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, marginBottom:2 }}>
      <span style={{ color:"#94A3B8" }}>{label}</span>
      <span style={{ color, fontFamily:"var(--mono)", fontWeight:700 }}>{score}/{max}</span>
    </div>
    <div style={{ height:5, background:"#1E293B", borderRadius:3, overflow:"hidden" }}>
      <div style={{ height:"100%", width:`${(score/max)*100}%`, background:color, borderRadius:3, transition:"width .6s" }} />
    </div>
  </div>
);

const Hdr = ({ icon, title, sub }) => (
  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, paddingBottom:8, borderBottom:"1px solid var(--border)" }}>
    <span style={{ fontSize:14 }}>{icon}</span>
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:"var(--bright)", letterSpacing:"0.04em" }}>{title}</div>
      {sub && <div style={{ fontSize:9, color:"var(--text2)", fontFamily:"var(--mono)" }}>{sub}</div>}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════

export default function PathwaysAgent() {
  const [tab, setTab] = useState("chat");
  const [messages, setMessages] = useState([{ role:"agent", text:"Pathways initialized — Indigenous Involvement Assessment for Defence Procurement.\n\nI assess contracts across three pillars: **Consultation Obligations**, **Vendor Indigenous Partnerships**, and **Indigenous Economic Benefit**.\n\nType **help** for capabilities, or use the **Assessment** tab.\n\n*Student prototype. Its treaty entries have not been checked by treaty organizations or Indigenous legal scholars.*" }]);
  const [input, setInput] = useState("");
  const [form, setForm] = useState({ projectName:"", region:"", sector:"", contractValue:"", description:"", affectedTerritory:"", vendorName:"", vendorIBD:false, vendorOwnership:false, vendorPartnership:false, vendorEmployment:false, vendorCapacity:false, vendorTrackRecord:false, distinction:"inuit" });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const chatEnd = useRef(null);

  useEffect(() => { const box = chatEnd.current?.parentElement; if (box) box.scrollTop = box.scrollHeight; }, [messages]);

  const send = useCallback(() => {
    if (!input.trim()) return;
    const t = input.trim(); setInput("");
    setMessages(p => [...p, { role:"user", text:t }]);
    setTimeout(() => setMessages(p => [...p, { role:"agent", text:agentReply(t) }]), 300);
  }, [input]);

  const analyze = useCallback(() => {
    if (!form.projectName || !form.region) return;
    setBusy(true); setResult(null); setStep(0);
    [1,2,3,4,5].forEach((s,i) => setTimeout(() => setStep(s), (i+1)*550));
    setTimeout(() => { setResult(runAssessment(form)); setBusy(false); setTab("results"); }, 3300);
  }, [form]);

  const uf = (k,v) => setForm(f => ({...f,[k]:v}));
  const steps = ["Mapping territory against modern treaty boundaries…","Checking Section 35 duty-to-consult obligations…","Analysing vendor against IBD and partnership criteria…","Projecting Indigenous economic benefit against 5% target…","Running Grand Bargain integrity check…"];
  const tabs = [{ id:"chat", label:"Console" }, { id:"assess", label:"Assessment" }, { id:"results", label:"Results", off:!result }, { id:"treaties", label:"Treaties" }];

  return (
    <div style={{ fontFamily:"var(--sans)", background:"var(--bg)", color:"var(--text)", height:"100%", display:"flex", flexDirection:"column" }}>
      <style>{`
        :root{--bg:#060A13;--sf:#0C1221;--sf2:#111B2E;--border:#1A2540;--accent:#B91C1C;--accent2:#991B1B;--text:#CBD5E1;--text2:#8FA0B8;--text3:#94A3B8;--bright:#F1F5F9;--mono:ui-monospace,Menlo,Consolas,monospace;--sans:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}} @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        *{scrollbar-width:thin;scrollbar-color:#1A2540 #060A13;box-sizing:border-box} input:focus,textarea:focus,select:focus{border-color:var(--accent)!important;outline:none}
        details>summary::-webkit-details-marker{display:none}
        .ck{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--sf);border:1px solid var(--border);border-radius:5px;cursor:pointer;transition:border-color .15s}
        .ck:hover,.ck:focus-visible{border-color:var(--accent);outline:none} .cb{width:16px;height:16px;border-radius:3px;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .15s} .cb.on{background:var(--accent);border-color:var(--accent)}
      `}</style>

      {/* HEADER */}
      <header style={{ background:"linear-gradient(135deg,#0C1221,#15102A)", borderBottom:"1px solid var(--border)", padding:"12px 18px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:34, height:34, borderRadius:7, background:"linear-gradient(135deg,var(--accent),#7F1D1D)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, border:"1px solid #B91C1C40" }}>⚖</div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:7 }}>
              <span style={{ fontSize:16, fontWeight:800, color:"var(--bright)", letterSpacing:"-0.02em" }}>Pathways</span>
              <span style={{ fontSize:8, fontFamily:"var(--mono)", color:"var(--text2)", background:"var(--sf2)", padding:"1px 6px", borderRadius:3, border:"1px solid var(--border)" }}>PROTOTYPE</span>
            </div>
            <div style={{ fontSize:9, color:"var(--text2)", fontFamily:"var(--mono)", letterSpacing:"0.03em" }}>INDIGENOUS INVOLVEMENT ASSESSMENT · STUDENT PROTOTYPE</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:5 }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#10B981", boxShadow:"0 0 6px #10B98180", animation:"pulse 2s infinite" }} />
            <span style={{ fontSize:9, color:"#10B981", fontFamily:"var(--mono)" }}>ACTIVE</span>
          </div>
        </div>
      </header>

      {/* TABS */}
      <nav style={{ display:"flex", background:"var(--sf)", borderBottom:"1px solid var(--border)", padding:"0 18px", flexShrink:0 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => !t.off && setTab(t.id)} disabled={t.off} style={{
            padding:"10px 16px", background:"none", border:"none", borderBottom:tab===t.id?"2px solid var(--accent)":"2px solid transparent",
            color:t.off?"#1A2540":tab===t.id?"var(--bright)":"var(--text2)", cursor:t.off?"not-allowed":"pointer",
            fontSize:10, fontWeight:600, fontFamily:"var(--sans)", letterSpacing:"0.03em", transition:"all .15s"
          }}>{t.label}</button>
        ))}
      </nav>

      <div key={tab} style={{ flex:1, overflow:"auto" }}>

        {/* CHAT */}
        {tab === "chat" && (
          <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
            <div style={{ flex:1, overflow:"auto", padding:"14px 18px" }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ marginBottom:12, display:"flex", justifyContent:msg.role==="user"?"flex-end":"flex-start", animation:"fadeIn .25s" }}>
                  <div style={{ maxWidth:"82%", padding:"11px 14px", borderRadius:msg.role==="user"?"11px 11px 3px 11px":"11px 11px 11px 3px", background:msg.role==="user"?"linear-gradient(135deg,#1A2744,#152040)":"var(--sf2)", border:`1px solid ${msg.role==="user"?"#2563EB20":"var(--border)"}`, fontSize:12, lineHeight:1.6, whiteSpace:"pre-wrap" }}>
                    {msg.role === "agent" && <div style={{ fontSize:8, color:"var(--accent)", fontFamily:"var(--mono)", marginBottom:6, fontWeight:500, letterSpacing:"0.06em" }}>PATHWAYS</div>}
                    {msg.text.split("\n").map((line, j) => {
                      if (line.startsWith("**") && line.endsWith("**")) return <div key={j} style={{ fontWeight:700, color:"var(--bright)", marginTop:j>0?7:0, marginBottom:2, fontSize:12 }}>{line.replace(/\*\*/g,"")}</div>;
                      if (line.startsWith("◆") || line.startsWith("•")) return <div key={j} style={{ paddingLeft:8, color:"var(--text3)", marginBottom:1, fontSize:11 }}>{marked(line)}</div>;
                      if (line.startsWith("*") && line.endsWith("*")) return <div key={j} style={{ fontStyle:"italic", color:"var(--text2)", fontSize:10 }}>{line.replace(/\*/g,"")}</div>;
                      return <div key={j} style={{ color:msg.role==="user"?"var(--text)":"var(--text3)" }}>{(msg.role==="user"?line:marked(line))||"\u00A0"}</div>;
                    })}
                  </div>
                </div>
              ))}
              <div ref={chatEnd} />
            </div>
            <div style={{ padding:"10px 18px", borderTop:"1px solid var(--border)", background:"var(--sf)", display:"flex", gap:7 }}>
              <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask about treaties, NOSH, 5% target, duty to consult…"
                style={{ flex:1, padding:"9px 12px", background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:6, color:"var(--text)", fontSize:11, fontFamily:"var(--sans)" }} />
              <button onClick={send} style={{ padding:"9px 18px", background:"linear-gradient(135deg,var(--accent),var(--accent2))", border:"1px solid #B91C1C40", borderRadius:6, color:"#FFF", fontSize:10, fontWeight:700, cursor:"pointer" }}>SEND</button>
            </div>
          </div>
        )}

        {/* ASSESSMENT */}
        {tab === "assess" && (
          <div style={{ padding:18, maxWidth:840 }}>
            <h2 style={{ margin:"0 0 3px", fontSize:14, fontWeight:700, color:"var(--bright)" }}>Indigenous Involvement Assessment</h2>
            <p style={{ margin:"0 0 14px", fontSize:10, color:"var(--text2)" }}>Enter contract parameters. Pathways assesses consultation obligations, vendor partnerships, and economic benefit.</p>

            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:9, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:5, letterSpacing:"0.06em" }}>LOAD SCENARIO</div>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                {PRESETS.map(p => <button key={p.name} onClick={()=>{setForm(p.data);setResult(null);}} style={{ padding:"4px 10px", background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:4, color:"var(--text3)", fontSize:9, cursor:"pointer", transition:"all .15s" }} onMouseEnter={e=>{e.target.style.borderColor="var(--accent)";e.target.style.color="var(--bright)";}} onMouseLeave={e=>{e.target.style.borderColor="var(--border)";e.target.style.color="var(--text3)";}}>{p.name}</button>)}
              </div>
            </div>

            {/* Contract */}
            <div style={{ background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, padding:14, marginBottom:12 }}>
              <Hdr icon="◆" title="CONTRACT DETAILS" sub="PILLAR 1 — CONSULTATION OBLIGATIONS" />
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                {[{ k:"projectName", l:"CONTRACT DESIGNATION", p:"e.g., NWS Modernization", f:true },{ k:"region", l:"GEOGRAPHIC REGION", p:"e.g., Nunavut — Cambridge Bay" },{ k:"sector", l:"SECTOR", p:"e.g., Construction, IT" },{ k:"contractValue", l:"CONTRACT VALUE ($)", p:"e.g., 450000000", t:"number" },{ k:"affectedTerritory", l:"AFFECTED INDIGENOUS TERRITORY", p:"e.g., Nunavut Land Claims Area", f:true }].map(x => (
                  <div key={x.k} style={{ gridColumn:x.f?"1/-1":undefined }}>
                    <label style={{ display:"block", fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:3, letterSpacing:"0.06em" }}>{x.l}</label>
                    <input value={form[x.k]} onChange={e=>uf(x.k,e.target.value)} placeholder={x.p} type={x.t||"text"} style={{ width:"100%", padding:"7px 10px", background:"var(--bg)", border:"1px solid var(--border)", borderRadius:4, color:"var(--text)", fontSize:11, fontFamily:"var(--sans)" }} />
                  </div>
                ))}
                <div>
                  <label style={{ display:"block", fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:3, letterSpacing:"0.06em" }}>DISTINCTION</label>
                  <select value={form.distinction} onChange={e=>uf("distinction",e.target.value)} style={{ padding:"7px 10px", background:"var(--bg)", border:"1px solid var(--border)", borderRadius:4, color:"var(--text)", fontSize:11, width:180 }}>
                    <option value="inuit">Inuit</option><option value="first_nations">First Nations</option><option value="metis">Métis</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop:10 }}>
                <label style={{ display:"block", fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:3, letterSpacing:"0.06em" }}>PROJECT DESCRIPTION & SCOPE</label>
                <textarea value={form.description} onChange={e=>uf("description",e.target.value)} rows={3} placeholder="Construction scope, restrictions, environmental impacts, duration…" style={{ width:"100%", padding:"7px 10px", background:"var(--bg)", border:"1px solid var(--border)", borderRadius:4, color:"var(--text)", fontSize:11, fontFamily:"var(--sans)", resize:"vertical", lineHeight:1.5 }} />
              </div>
            </div>

            {/* Vendor */}
            <div style={{ background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, padding:14, marginBottom:12 }}>
              <Hdr icon="◆" title="VENDOR PROFILE" sub="PILLAR 2 — INDIGENOUS PARTNERSHIPS" />
              <div style={{ marginBottom:10 }}>
                <label style={{ display:"block", fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:3 }}>VENDOR NAME</label>
                <input value={form.vendorName} onChange={e=>uf("vendorName",e.target.value)} placeholder="e.g., Northern Infrastructure Corp" style={{ width:"100%", padding:"7px 10px", background:"var(--bg)", border:"1px solid var(--border)", borderRadius:4, color:"var(--text)", fontSize:11, maxWidth:360 }} />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                {Object.entries(VENDOR_CRITERIA).map(([key,c]) => {
                  const fk = {ibd:"vendorIBD",ownership:"vendorOwnership",partnership:"vendorPartnership",employment:"vendorEmployment",capacity:"vendorCapacity",track_record:"vendorTrackRecord"}[key];
                  return (
                    <div key={key} className="ck" role="checkbox" tabIndex={0} aria-checked={form[fk]} aria-label={c.name} onClick={()=>uf(fk,!form[fk])} onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();uf(fk,!form[fk]);}}}>
                      <div className={`cb ${form[fk]?"on":""}`}>{form[fk]&&<span style={{color:"#FFF",fontSize:9,lineHeight:1}}>✓</span>}</div>
                      <div style={{ flex:1 }}><div style={{fontSize:10,fontWeight:600,color:"var(--bright)"}}>{c.name}</div><div style={{fontSize:9,color:"var(--text2)"}}>{c.desc}</div></div>
                      <div style={{fontSize:8,color:"var(--text2)",fontFamily:"var(--mono)"}}>{c.weight}pt</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={analyze} disabled={busy||!form.projectName||!form.region} style={{ padding:"11px 24px", background:busy?"#374151":"linear-gradient(135deg,var(--accent),var(--accent2))", border:"1px solid #B91C1C40", borderRadius:6, color:"#FFF", fontSize:11, fontWeight:700, cursor:busy?"wait":"pointer", letterSpacing:"0.04em" }}>
              {busy ? "ANALYSING…" : "RUN INDIGENOUS INVOLVEMENT ASSESSMENT"}
            </button>

            {busy && <div style={{ marginTop:14, padding:12, background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7 }}>
              {steps.map((s,i) => <div key={i} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5, opacity:step>i?1:.2, transition:"opacity .3s" }}>
                <span style={{ width:14, height:14, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, background:step>i?"#10B981":"var(--border)", color:"#FFF", flexShrink:0 }}>{step>i?"✓":(i+1)}</span>
                <span style={{ fontSize:10, fontFamily:"var(--mono)", color:step>i?"#10B981":"var(--text2)" }}>{s}</span>
              </div>)}
            </div>}
          </div>
        )}

        {/* RESULTS */}
        {tab === "results" && result && (
          <div style={{ padding:18, maxWidth:900 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16, paddingBottom:12, borderBottom:"1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", letterSpacing:"0.1em", marginBottom:3 }}>INDIGENOUS INVOLVEMENT ASSESSMENT · {result.auditId}</div>
                <h2 style={{ margin:0, fontSize:15, fontWeight:800, color:"var(--bright)" }}>{result.projectName}</h2>
                <div style={{ fontSize:10, color:"var(--text2)", marginTop:2 }}>{result.region} · {result.sector} · {fmt(result.contractValue)} · {result.distinction==="inuit"?"Inuit":result.distinction==="first_nations"?"First Nations":"Métis"}</div>
              </div>
              <RiskBadge level={result.overallRisk} />
            </div>

            {/* P1 */}
            <section style={{ marginBottom:18, background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, padding:14 }}>
              <Hdr icon="①" title="CONSULTATION OBLIGATIONS" sub={`${result.pillar1.treatyHits.length} treaty(ies) · Section 35: ${CONSULTATION_SPECTRUM[result.pillar1.section35]?.label}`} />
              <div style={{ display:"flex", gap:0, marginBottom:12 }}>
                {Object.entries(CONSULTATION_SPECTRUM).map(([k,sp]) => (
                  <div key={k} style={{ flex:1, padding:"8px 10px", background:result.pillar1.consultationLevel===k?`${sp.color}15`:"var(--bg)", border:`1px solid ${result.pillar1.consultationLevel===k?sp.color:"var(--border)"}`, borderRadius:k==="low"?"5px 0 0 5px":k==="deep"?"0 5px 5px 0":"0" }}>
                    <div style={{ fontSize:10, fontWeight:700, color:result.pillar1.consultationLevel===k?sp.color:"var(--text2)" }}>{sp.label}</div>
                    <div style={{ fontSize:9, color:"var(--text2)", marginTop:1, lineHeight:1.3 }}>{sp.description.substring(0,70)}…</div>
                  </div>
                ))}
              </div>
              {result.pillar1.treatyHits.map((h,i) => (
                <div key={i} style={{ background:"var(--bg)", border:"1px solid var(--border)", borderLeft:"3px solid var(--accent)", borderRadius:5, padding:10, marginBottom:6 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:3 }}>
                    <div style={{ fontWeight:700, color:"var(--bright)", fontSize:12 }}>{h.treaty.name}</div>
                    <span style={{ fontSize:8, padding:"1px 6px", background:h.treaty.distinction==="inuit"?"#3B82F612":"#F59E0B12", color:h.treaty.distinction==="inuit"?"#3B82F6":"#F59E0B", borderRadius:3, fontFamily:"var(--mono)", border:`1px solid ${h.treaty.distinction==="inuit"?"#3B82F625":"#F59E0B25"}` }}>{h.treaty.distinction==="inuit"?"INUIT":"FIRST NATIONS"}</span>
                  </div>
                  <div style={{ fontSize:10, color:"var(--text2)", marginBottom:6 }}>Procurement: {h.treaty.procurementImplications}</div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
                    {h.treaty.rights.map((r,j) => {
                      const cat = RIGHTS_CATEGORIES[r.category];
                      return <span key={j} style={{ fontSize:8, padding:"2px 6px", background:`${cat.color}12`, color:cat.color, borderRadius:3, fontFamily:"var(--mono)", border:`1px solid ${cat.color}25` }}>{cat.label}: {r.article}</span>;
                    })}
                  </div>
                </div>
              ))}
              {result.pillar1.treatyHits.length===0 && <div style={{ fontSize:11, color:"var(--text2)", fontStyle:"italic" }}>No modern treaty obligations in this region.</div>}

              {/* Rights at Risk by Category */}
              {Object.keys(result.pillar1.rightsAtRisk).length > 0 && (
                <div style={{ marginTop:12 }}>
                  <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"var(--text2)", marginBottom:6, letterSpacing:"0.06em" }}>RIGHTS AT RISK BY CATEGORY</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                    {Object.entries(result.pillar1.rightsAtRisk).map(([catKey, rights]) => {
                      const cat = RIGHTS_CATEGORIES[catKey];
                      if (!cat) return null;
                      const uniqueTreaties = [...new Set(rights.map(r => r.treatyKey))];
                      return (
                        <div key={catKey} style={{ background:"var(--bg)", border:`1px solid ${cat.color}25`, borderLeft:`3px solid ${cat.color}`, borderRadius:5, padding:8 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:4 }}>
                            <span style={{ fontSize:11 }}>{cat.icon}</span>
                            <span style={{ fontSize:10, fontWeight:700, color:cat.color }}>{cat.label}</span>
                            <span style={{ fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginLeft:"auto" }}>{rights.length} right(s) · {uniqueTreaties.length} treaty(ies)</span>
                          </div>
                          {rights.map((r,j) => (
                            <div key={j} style={{ fontSize:9, color:"var(--text3)", lineHeight:1.4, marginBottom:2, paddingLeft:2 }}>
                              ◆ {r.text} <span style={{ color:"var(--text2)", fontFamily:"var(--mono)" }}>({r.article})</span>
                              {uniqueTreaties.length > 1 && <span style={{ color:"var(--text2)", fontFamily:"var(--mono)", fontSize:8 }}> — {r.treaty.split("(")[0].trim()}</span>}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {result.pillar1.undaFlags.length > 0 && <div style={{ marginTop:10 }}>
                <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"var(--text2)", marginBottom:4, letterSpacing:"0.06em" }}>UNDA / BILL C-15 FLAGS</div>
                {result.pillar1.undaFlags.map((f,i) => <div key={i} style={{ display:"flex", gap:7, alignItems:"flex-start", marginBottom:4, fontSize:11 }}><RiskBadge level={f.severity} small /><div><strong style={{color:"var(--bright)"}}>{f.pillar.name}:</strong> <span style={{color:"var(--text3)"}}>{f.reason}</span></div></div>)}
              </div>}
              {result.pillar1.recommendations.length > 0 && <div style={{ marginTop:10, padding:8, background:"#10B98110", border:"1px solid #10B98125", borderRadius:5 }}>
                <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"#10B981", marginBottom:3, letterSpacing:"0.06em" }}>RECOMMENDATIONS</div>
                {result.pillar1.recommendations.map((r,i) => <div key={i} style={{ fontSize:10, color:"var(--text3)", marginBottom:2, lineHeight:1.4 }}>◆ {r}</div>)}
              </div>}
            </section>

            {/* P2 */}
            <section style={{ marginBottom:18, background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, padding:14 }}>
              <Hdr icon="②" title="VENDOR INDIGENOUS PARTNERSHIPS" sub={`${form.vendorName||"Unknown"} · ${result.pillar2.score}/100 · ${result.pillar2.rating}`} />
              <div style={{ display:"flex", gap:14, marginBottom:12 }}>
                <div style={{ flex:1 }}>{result.pillar2.breakdown.map((b,i) => <ScoreBar key={i} score={b.earned} max={b.weight} label={b.name} color={b.met?"#10B981":"#EF444470"} />)}</div>
                <div style={{ width:100, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:10, background:"var(--bg)", borderRadius:7, border:"1px solid var(--border)" }}>
                  <div style={{ fontSize:28, fontWeight:800, color:result.pillar2.score>=50?"#10B981":result.pillar2.score>=25?"#F59E0B":"#EF4444" }}>{result.pillar2.score}</div>
                  <div style={{ fontSize:9, color:"var(--text2)", fontFamily:"var(--mono)" }}>/100</div>
                  <div style={{ fontSize:10, fontWeight:700, color:result.pillar2.score>=50?"#10B981":result.pillar2.score>=25?"#F59E0B":"#EF4444", marginTop:2 }}>{result.pillar2.rating}</div>
                </div>
              </div>
              {result.pillar2.flags.map((f,i) => <div key={i} style={{ display:"flex", gap:7, alignItems:"flex-start", marginBottom:4, fontSize:11 }}><RiskBadge level={f.severity} small /><span style={{color:"var(--text3)"}}>{f.text}</span></div>)}
              {result.pillar2.recommendations.length > 0 && <div style={{ marginTop:8, padding:8, background:"#10B98110", border:"1px solid #10B98125", borderRadius:5 }}>
                <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"#10B981", marginBottom:3 }}>RECOMMENDATIONS</div>
                {result.pillar2.recommendations.map((r,i) => <div key={i} style={{ fontSize:10, color:"var(--text3)", marginBottom:2, lineHeight:1.4 }}>◆ {r}</div>)}
              </div>}
            </section>

            {/* P3 */}
            <section style={{ marginBottom:18, background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, padding:14 }}>
              <Hdr icon="③" title="INDIGENOUS ECONOMIC BENEFIT" sub={`5% Target: ${fmt(result.pillar3.procurementTarget)} · Projected: ${fmt(result.pillar3.projectedBenefit.total.value)} (${result.pillar3.projectedBenefit.total.pct}%) · ${result.pillar3.capacityType}`} />
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:6, marginBottom:12 }}>
                {[{ l:"Employment", ...result.pillar3.projectedBenefit.employment },{ l:"Subcontracting", ...result.pillar3.projectedBenefit.subcontracting },{ l:"Revenue Sharing", ...result.pillar3.projectedBenefit.revenueSharing },{ l:"TOTAL", ...result.pillar3.projectedBenefit.total, hl:true }].map((x,i) => (
                  <div key={i} style={{ padding:8, background:x.hl?"#10B98110":"var(--bg)", border:`1px solid ${x.hl?"#10B98125":"var(--border)"}`, borderRadius:5, textAlign:"center" }}>
                    <div style={{ fontSize:8, color:"var(--text2)", fontFamily:"var(--mono)", marginBottom:3 }}>{x.l}</div>
                    <div style={{ fontSize:15, fontWeight:800, color:x.hl?"#10B981":"var(--bright)" }}>{x.pct}%</div>
                    <div style={{ fontSize:9, color:"var(--text2)" }}>{fmt(x.value)}</div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                <span style={{ fontSize:10, color:"var(--text2)", whiteSpace:"nowrap" }}>5% Target:</span>
                <div style={{ flex:1, height:6, background:"var(--bg)", borderRadius:3, overflow:"hidden", position:"relative" }}>
                  <div style={{ position:"absolute", left:"5%", top:0, bottom:0, width:2, background:"#F59E0B", zIndex:2 }} />
                  <div style={{ height:"100%", width:`${Math.min(result.pillar3.projectedBenefit.total.pct,100)}%`, background:result.pillar3.projectedBenefit.total.pct>=5?"#10B981":"#EF4444", borderRadius:3 }} />
                </div>
                <span style={{ fontSize:10, fontFamily:"var(--mono)", color:result.pillar3.projectedBenefit.total.pct>=5?"#10B981":"#EF4444", fontWeight:700, whiteSpace:"nowrap" }}>{result.pillar3.projectedBenefit.total.pct>=5?"MEETS":"BELOW"} TARGET</span>
              </div>
              {result.pillar3.flags.map((f,i) => <div key={i} style={{ display:"flex", gap:7, alignItems:"flex-start", marginBottom:4, fontSize:11 }}><RiskBadge level={f.severity} small /><span style={{color:"var(--text3)"}}>{f.text}</span></div>)}
              {result.pillar3.recommendations.length > 0 && <div style={{ marginTop:8, padding:8, background:"#10B98110", border:"1px solid #10B98125", borderRadius:5 }}>
                <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"#10B981", marginBottom:3 }}>RECOMMENDATIONS</div>
                {result.pillar3.recommendations.map((r,i) => <div key={i} style={{ fontSize:10, color:"var(--text3)", marginBottom:2, lineHeight:1.4 }}>◆ {r}</div>)}
              </div>}
            </section>

            {/* GRAND BARGAIN */}
            <section style={{ marginBottom:18, background:result.grandBargain.intact?"var(--sf2)":"#EF444410", border:`1px solid ${result.grandBargain.intact?"var(--border)":"#EF444425"}`, borderRadius:7, padding:14 }}>
              <Hdr icon={result.grandBargain.intact?"✓":"⚠"} title="GRAND BARGAIN INTEGRITY" sub={result.grandBargain.intact?"INTACT":"AT RISK — "+result.grandBargain.risks.length+" issue(s)"} />
              {!result.grandBargain.intact && <>
                {result.grandBargain.risks.map((r,i) => <div key={i} style={{ padding:8, background:"var(--bg)", border:"1px solid #EF444425", borderRadius:5, marginBottom:6, fontSize:11, color:"var(--text)", lineHeight:1.5 }}><span style={{color:"#EF4444",fontWeight:700}}>RISK:</span> {r}</div>)}
                <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"#10B981", marginBottom:4, marginTop:8, letterSpacing:"0.06em" }}>CO-DEVELOPMENT WORKAROUNDS</div>
                {result.grandBargain.workarounds.map((w,i) => <div key={i} style={{ padding:8, background:"#10B98108", border:"1px solid #10B98118", borderRadius:5, marginBottom:4, fontSize:11, color:"var(--text3)", lineHeight:1.5 }}>◆ {w}</div>)}
              </>}
              {result.grandBargain.intact && <div style={{ fontSize:11, color:"#10B981" }}>Contract does not appear to extinguish treaty-protected rights. Standard assessment may proceed.</div>}
            </section>

            <div style={{ padding:10, background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:6, display:"flex", justifyContent:"space-between", fontSize:9, fontFamily:"var(--mono)", color:"var(--text2)" }}>
              <span>AUDIT: {result.auditId}</span><span>{result.timestamp}</span><span>PATHWAYS v1.0</span>
            </div>
          </div>
        )}

        {/* TREATIES */}
        {tab === "treaties" && (
          <div style={{ padding:18, maxWidth:900 }}>
            <h2 style={{ margin:"0 0 3px", fontSize:14, fontWeight:700, color:"var(--bright)" }}>Modern Treaty Database</h2>
            <p style={{ margin:"0 0 10px", fontSize:10, color:"var(--text2)" }}>{Object.keys(MODERN_TREATIES).length} CLCAs indexed with procurement implications.</p>
            <div style={{ display:"flex", gap:5, marginBottom:12, flexWrap:"wrap" }}>
              {INUIT_NUNANGAT.map(r => <div key={r.name} style={{ padding:"5px 8px", background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:4, fontSize:9 }}><div style={{color:"var(--bright)",fontWeight:600}}>{r.name}</div><div style={{color:"var(--text2)",fontSize:8}}>{r.org}</div></div>)}
            </div>
            {Object.entries(MODERN_TREATIES).map(([key,t]) => (
              <details key={key} style={{ background:"var(--sf2)", border:"1px solid var(--border)", borderRadius:7, marginBottom:6 }}>
                <summary style={{ padding:"10px 14px", cursor:"pointer", fontSize:12, fontWeight:600, color:"var(--bright)", listStyle:"none", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span>{t.name}</span>
                  <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                    <span style={{ fontSize:9, padding:"1px 6px", background:t.distinction==="inuit"?"#3B82F612":"#F59E0B12", color:t.distinction==="inuit"?"#3B82F6":"#F59E0B", borderRadius:3, fontFamily:"var(--mono)", border:`1px solid ${t.distinction==="inuit"?"#3B82F625":"#F59E0B25"}` }}>{t.distinction==="inuit"?"INUIT":"FIRST NATIONS"}</span>
                    <span style={{ fontSize:9, color:"var(--text2)", fontFamily:"var(--mono)" }}>{t.region}</span>
                  </div>
                </summary>
                <div style={{ padding:"0 14px 12px", borderTop:"1px solid var(--border)" }}>
                  <div style={{ paddingTop:8, fontSize:11, color:"var(--text3)", lineHeight:1.6 }}>
                    <div style={{ marginBottom:4 }}><strong style={{color:"var(--bright)"}}>Parties:</strong> {t.parties.join(", ")}</div>
                    <div style={{ marginBottom:4 }}><strong style={{color:"var(--bright)"}}>Consultation:</strong> <span style={{color:CONSULTATION_SPECTRUM[t.consultationLevel]?.color}}>{CONSULTATION_SPECTRUM[t.consultationLevel]?.label}</span></div>
                    <div style={{ marginBottom:6 }}>
                      <strong style={{color:"var(--bright)"}}>Rights by Category:</strong>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:4, marginTop:4 }}>
                        {Object.entries(
                          t.rights.reduce((acc, r) => { (acc[r.category] = acc[r.category] || []).push(r); return acc; }, {})
                        ).map(([catKey, rights]) => {
                          const cat = RIGHTS_CATEGORIES[catKey];
                          return cat ? (
                            <div key={catKey} style={{ padding:"5px 7px", background:"var(--bg)", borderRadius:4, borderLeft:`2px solid ${cat.color}` }}>
                              <div style={{ fontSize:9, fontWeight:700, color:cat.color, marginBottom:2 }}>{cat.icon} {cat.label}</div>
                              {rights.map((r,j) => <div key={j} style={{ fontSize:9, color:"var(--text3)", lineHeight:1.3 }}>◆ {r.text} <span style={{ color:"var(--text2)", fontFamily:"var(--mono)", fontSize:8 }}>({r.article})</span></div>)}
                            </div>
                          ) : null;
                        })}
                      </div>
                    </div>
                    <div style={{ marginBottom:4 }}><strong style={{color:"#F59E0B"}}>DND:</strong> {t.defenseRelevance}</div>
                    <div style={{ padding:8, background:"var(--bg)", border:"1px solid var(--border)", borderRadius:5, marginTop:6 }}>
                      <div style={{ fontSize:8, fontFamily:"var(--mono)", color:"var(--accent)", marginBottom:2, letterSpacing:"0.06em" }}>PROCUREMENT IMPLICATIONS</div>
                      <div style={{ fontSize:11, color:"var(--text)" }}>{t.procurementImplications}</div>
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}
      </div>

      <footer style={{ padding:"7px 18px", borderTop:"1px solid var(--border)", background:"var(--sf)", display:"flex", justifyContent:"space-between", flexShrink:0, fontSize:8, fontFamily:"var(--mono)", color:"var(--text2)" }}>
        <span>PATHWAYS v1.0 · STUDENT PROTOTYPE</span>
        <span>NOT A GOVERNMENT OF CANADA TOOL</span>
      </footer>
    </div>
  );
}

// Draws **bold** and *italic* inside a line of a reply.
function marked(line) {
  if (!line) return "";
  return line.split(/(\*\*.+?\*\*|\*.+?\*)/).map((part, i) =>
    i % 2 === 0 ? part
      : part.startsWith("**") ? <strong key={i} style={{ color:"var(--bright)" }}>{part.slice(2, -2)}</strong>
      : <em key={i}>{part.slice(1, -1)}</em>);
}

// Exported for the tests.
export { runAssessment, agentReply, PRESETS, MODERN_TREATIES };
