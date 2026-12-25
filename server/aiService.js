const { GoogleGenAI } = require('@google/genai');

const ALLOWED_MODES = ['deep', 'market', 'quick', 'visual'];
const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_INPUT_CHARS = 20000;
const MAX_QUESTION_CHARS = 4000;
const MAX_HISTORY_TURNS = 20;
const MAX_IMAGE_BASE64_CHARS = 12 * 1024 * 1024; // ~9MB raw image

const DEFAULT_MODEL = 'gemini-helium';

let cachedAiClient = null;
let cachedApiKey = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets (or your Render environment variables) to enable live AI analysis.'
    );
    err.statusCode = 503;
    err.code = 'AI_NOT_CONFIGURED';
    throw err;
  }

  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }

  return cachedAiClient;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function validateAnalyzeRequest(body) {
  if (!body || typeof body !== 'object') {
    const err = new Error('Invalid request payload.');
    err.statusCode = 400;
    throw err;
  }

  const mode = typeof body.mode === 'string' ? body.mode.trim().toLowerCase() : 'quick';
  if (!ALLOWED_MODES.includes(mode)) {
    const err = new Error(`Unsupported analysis mode "${mode}". Allowed: ${ALLOWED_MODES.join(', ')}.`);
    err.statusCode = 400;
    throw err;
  }

  const inputText = typeof body.inputText === 'string' ? body.inputText.trim() : '';
  if (!inputText && mode !== 'visual') {
    const err = new Error('Please provide a description of your startup idea.');
    err.statusCode = 400;
    throw err;
  }

  if (inputText.length > MAX_INPUT_CHARS) {
    const err = new Error(`Input is too long (maximum ${MAX_INPUT_CHARS} characters).`);
    err.statusCode = 400;
    throw err;
  }

  let normalizedImage = null;
  if (body.image != null) {
    const img = body.image;
    if (typeof img !== 'object' || typeof img.b64 !== 'string' || typeof img.mimeType !== 'string') {
      const err = new Error('Invalid image attachment format.');
      err.statusCode = 400;
      throw err;
    }

    const mimeType = img.mimeType.trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
      const err = new Error(`Unsupported image type "${mimeType}". Use PNG, JPEG, WebP, or GIF.`);
      err.statusCode = 400;
      throw err;
    }

    const cleanB64 = img.b64.replace(/^data:[^;]+;base64,/, '').trim();
    if (!cleanB64 || cleanB64.length > MAX_IMAGE_BASE64_CHARS) {
      const err = new Error('Attached image is empty or exceeds the maximum allowed size (~9MB).');
      err.statusCode = 400;
      throw err;
    }

    if (!/^[A-Za-z0-9+/=\s]+$/.test(cleanB64)) {
      const err = new Error('Attached image contains invalid base64 data.');
      err.statusCode = 400;
      throw err;
    }

    normalizedImage = { b64: cleanB64.replace(/\s+/g, ''), mimeType };
  }

  if (mode === 'visual' && !normalizedImage && !inputText) {
    const err = new Error('Visual Spark requires an uploaded image or detailed description.');
    err.statusCode = 400;
    throw err;
  }

  return { mode, inputText, image: normalizedImage };
}

function validateAdvisorRequest(body) {
  if (!body || typeof body !== 'object') {
    const err = new Error('Invalid request payload.');
    err.statusCode = 400;
    throw err;
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) {
    const err = new Error('Please enter a question for the AI Business Advisor.');
    err.statusCode = 400;
    throw err;
  }

  if (question.length > MAX_QUESTION_CHARS) {
    const err = new Error(`Question is too long (maximum ${MAX_QUESTION_CHARS} characters).`);
    err.statusCode = 400;
    throw err;
  }

  const rawCtx = body.businessContext && typeof body.businessContext === 'object' ? body.businessContext : {};
  const businessContext = {
    name: typeof rawCtx.name === 'string' ? rawCtx.name.slice(0, 120) : 'Your Startup',
    idea: typeof rawCtx.idea === 'string' ? rawCtx.idea.slice(0, 2000) : '',
    industry: typeof rawCtx.industry === 'string' ? rawCtx.industry.slice(0, 120) : 'Technology & Services',
    stage: typeof rawCtx.stage === 'string' ? rawCtx.stage.slice(0, 80) : 'Early Validation',
    targetMarket: typeof rawCtx.targetMarket === 'string' ? rawCtx.targetMarket.slice(0, 400) : '',
    score: typeof rawCtx.score === 'number' && Number.isFinite(rawCtx.score) ? rawCtx.score : null,
    summary: typeof rawCtx.summary === 'string' ? rawCtx.summary.slice(0, 1500) : '',
    memorySummary: typeof rawCtx.memorySummary === 'string' ? rawCtx.memorySummary.slice(0, 1500) : '',
    openTasksSummary: typeof rawCtx.openTasksSummary === 'string' ? rawCtx.openTasksSummary.slice(0, 1000) : '',
  };

  const rawHistory = Array.isArray(body.chatHistory) ? body.chatHistory : [];
  const chatHistory = rawHistory
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 3000),
    }));

  return { question, businessContext, chatHistory };
}

// ============================================================
// JSON SCHEMAS (lowercase JSON Schema types for Interactions API)
// ============================================================
const DEEP_DIVE_SCHEMA = {
  type: 'object',
  properties: {
    executiveSummary: { type: 'string' },
    businessOpportunityScore: {
      type: 'object',
      properties: {
        overallScore: { type: 'integer' },
        marketPotential: { type: 'integer' },
        competitionScore: { type: 'integer' },
        feasibility: { type: 'integer' },
        revenuePotential: { type: 'integer' },
        growthPotential: { type: 'integer' },
        justification: { type: 'string' },
      },
      required: ['overallScore', 'marketPotential', 'competitionScore', 'feasibility', 'revenuePotential', 'growthPotential', 'justification'],
    },
    targetAudienceDetails: {
      type: 'object',
      properties: {
        idealCustomer: { type: 'string' },
        customerPainPoints: { type: 'array', items: { type: 'string' } },
        customerNeeds: { type: 'array', items: { type: 'string' } },
        buyingBehavior: { type: 'string' },
      },
      required: ['idealCustomer', 'customerPainPoints', 'customerNeeds', 'buyingBehavior'],
    },
    uniqueValueProposition: { type: 'string' },
    businessModelOverview: { type: 'string' },
    revenueStreamsOverview: { type: 'array', items: { type: 'string' } },
    pricingStrategyOverview: { type: 'string' },
    goToMarketStrategy: { type: 'string' },
    marketingStrategy: { type: 'string' },
    customerAcquisitionStrategy: { type: 'string' },
    growthStrategy: { type: 'string' },
    risksAndChallenges: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          risk: { type: 'string' },
          impact: { type: 'string', enum: ['Low', 'Medium', 'High'] },
          mitigation: { type: 'string' },
        },
        required: ['risk', 'impact', 'mitigation'],
      },
    },
    actionPlan: {
      type: 'object',
      properties: {
        day30: { type: 'array', items: { type: 'string' } },
        day60: { type: 'array', items: { type: 'string' } },
        day90: { type: 'array', items: { type: 'string' } },
      },
      required: ['day30', 'day60', 'day90'],
    },
    keyRecommendations: { type: 'array', items: { type: 'string' } },
    nextSteps: { type: 'array', items: { type: 'string' } },
    ideaValidation: {
      type: 'object',
      properties: {
        score: { type: 'integer' },
        justification: { type: 'string' },
        suggestions: { type: 'array', items: { type: 'string' } },
      },
      required: ['score', 'justification', 'suggestions'],
    },
    marketAnalysis: {
      type: 'object',
      properties: {
        targetAudience: { type: 'string' },
        uniqueSellingProposition: { type: 'string' },
        swot: {
          type: 'object',
          properties: {
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            opportunities: { type: 'array', items: { type: 'string' } },
            threats: { type: 'array', items: { type: 'string' } },
          },
          required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
        },
        competitors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              analysis: { type: 'string' },
              positioning: { type: 'string' },
            },
            required: ['name', 'analysis', 'positioning'],
          },
        },
      },
      required: ['targetAudience', 'uniqueSellingProposition', 'swot', 'competitors'],
    },
    financialProjections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          year: { type: 'integer' },
          revenue: { type: 'string' },
          costs: { type: 'string' },
          assumptions: { type: 'string' },
        },
        required: ['year', 'revenue', 'costs', 'assumptions'],
      },
    },
    brandIdentity: {
      type: 'object',
      properties: {
        companyNameSuggestions: { type: 'array', items: { type: 'string' } },
        sloganSuggestions: { type: 'array', items: { type: 'string' } },
        logoConcept: { type: 'string' },
        colorPalette: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              hex: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['name', 'hex', 'description'],
          },
        },
        typography: {
          type: 'object',
          properties: {
            primaryFont: { type: 'string' },
            secondaryFont: { type: 'string' },
            justification: { type: 'string' },
          },
          required: ['primaryFont', 'secondaryFont', 'justification'],
        },
        brandVoice: {
          type: 'object',
          properties: {
            tone: { type: 'string' },
            style: { type: 'string' },
            keyMessaging: { type: 'array', items: { type: 'string' } },
          },
          required: ['tone', 'style', 'keyMessaging'],
        },
      },
      required: ['companyNameSuggestions', 'sloganSuggestions', 'logoConcept', 'colorPalette', 'typography', 'brandVoice'],
    },
    customerPersonas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          demographics: { type: 'string' },
          goals: { type: 'array', items: { type: 'string' } },
          painPoints: { type: 'array', items: { type: 'string' } },
          preferredChannels: { type: 'array', items: { type: 'string' } },
        },
        required: ['name', 'demographics', 'goals', 'painPoints'],
      },
    },
    customerJourneyMap: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          stageName: { type: 'string' },
          description: { type: 'string' },
          touchpoints: { type: 'array', items: { type: 'string' } },
          strategies: { type: 'array', items: { type: 'string' } },
        },
        required: ['stageName', 'description', 'touchpoints', 'strategies'],
      },
    },
    growthHackingTips: { type: 'array', items: { type: 'string' } },
    pricingModels: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          pros: { type: 'array', items: { type: 'string' } },
          cons: { type: 'array', items: { type: 'string' } },
          targetCustomer: { type: 'string' },
          keyFeatures: { type: 'array', items: { type: 'string' } },
        },
        required: ['name', 'description', 'pros', 'cons', 'targetCustomer', 'keyFeatures'],
      },
    },
    monetizationPlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          revenueStreams: { type: 'array', items: { type: 'string' } },
          justification: { type: 'string' },
        },
        required: ['name', 'description', 'revenueStreams', 'justification'],
      },
    },
    pitchDeck: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'array', items: { type: 'string' } },
          speakerNotes: { type: 'string' },
        },
        required: ['title', 'content', 'speakerNotes'],
      },
    },
    legalInsights: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
        },
        required: ['title', 'content'],
      },
    },
  },
  required: [
    'executiveSummary',
    'businessOpportunityScore',
    'ideaValidation',
    'marketAnalysis',
    'financialProjections',
    'brandIdentity',
    'customerPersonas',
    'customerJourneyMap',
    'growthHackingTips',
    'pricingModels',
    'monetizationPlan',
    'pitchDeck',
    'legalInsights',
    'actionPlan',
    'risksAndChallenges',
  ],
};

const QUICK_BRAINSTORM_SCHEMA = {
  type: 'object',
  properties: {
    ideaValidation: {
      type: 'object',
      properties: {
        score: { type: 'integer' },
        justification: { type: 'string' },
      },
      required: ['score', 'justification'],
    },
    branding: {
      type: 'object',
      properties: {
        companyNameSuggestions: { type: 'array', items: { type: 'string' } },
        sloganSuggestions: { type: 'array', items: { type: 'string' } },
      },
      required: ['companyNameSuggestions', 'sloganSuggestions'],
    },
    keyStrategies: { type: 'array', items: { type: 'string' } },
  },
  required: ['ideaValidation', 'branding', 'keyStrategies'],
};

const MARKET_PULSE_SCHEMA = {
  type: 'object',
  properties: {
    marketSummary: { type: 'string' },
    emergingTrends: { type: 'array', items: { type: 'string' } },
    competitors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          analysis: { type: 'string' },
          positioning: { type: 'string' },
        },
        required: ['name', 'analysis', 'positioning'],
      },
    },
    sources: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          uri: { type: 'string' },
        },
        required: ['title', 'uri'],
      },
    },
  },
  required: ['marketSummary', 'emergingTrends', 'competitors', 'sources'],
};

const VISUAL_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    analysis: { type: 'string' },
    suggestions: { type: 'array', items: { type: 'string' } },
  },
  required: ['analysis', 'suggestions'],
};

function mapUpstreamError(err) {
  if (err && err.statusCode) return err;
  const rawMessage = err?.message || 'AI generation failed.';
  const status = err?.status || err?.statusCode || 0;

  if (status === 401 || status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMessage)) {
    const mapped = new Error('The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.');
    mapped.statusCode = 502;
    mapped.code = 'AI_AUTH_ERROR';
    return mapped;
  }

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage)) {
    const mapped = new Error('AI service rate limit or quota reached. Please wait a moment and try again.');
    mapped.statusCode = 429;
    mapped.code = 'AI_RATE_LIMITED';
    return mapped;
  }

  const mapped = new Error(`AI generation failed: ${rawMessage}`);
  mapped.statusCode = 502;
  mapped.code = 'AI_UPSTREAM_ERROR';
  return mapped;
}

function parseJsonResponse(text, mode) {
  if (!text || typeof text !== 'string') {
    const err = new Error('Gemini returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  let parsed;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    const err = new Error(`Could not parse structured ${mode} strategy output from Gemini. Please retry.`);
    err.statusCode = 502;
    throw err;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    const err = new Error('Gemini returned an unexpected response structure.');
    err.statusCode = 502;
    throw err;
  }

  return parsed;
}

function normalizeResult(mode, parsed) {
  if (mode === 'deep') {
    if (!parsed.ideaValidation || !parsed.marketAnalysis || !Array.isArray(parsed.financialProjections)) {
      const err = new Error('Incomplete Deep Dive blueprint returned from Gemini. Please retry.');
      err.statusCode = 502;
      throw err;
    }
    return parsed;
  }

  if (mode === 'quick') {
    if (!parsed.ideaValidation || !parsed.branding || !Array.isArray(parsed.keyStrategies)) {
      const err = new Error('Incomplete Quick Brainstorm returned from Gemini. Please retry.');
      err.statusCode = 502;
      throw err;
    }
    return parsed;
  }

  if (mode === 'market') {
    if (!parsed.marketSummary || !Array.isArray(parsed.emergingTrends) || !Array.isArray(parsed.competitors)) {
      const err = new Error('Incomplete Market Pulse report returned from Gemini. Please retry.');
      err.statusCode = 502;
      throw err;
    }
    // Keep only safe http/https URLs in sources
    const safeSources = Array.isArray(parsed.sources)
      ? parsed.sources
          .filter((s) => s && typeof s.title === 'string' && typeof s.uri === 'string')
          .filter((s) => /^https?:\/\//i.test(s.uri.trim()))
          .map((s) => ({ title: s.title.trim(), uri: s.uri.trim() }))
      : [];
    return { ...parsed, sources: safeSources };
  }

  if (mode === 'visual') {
    if (typeof parsed.analysis !== 'string' || !Array.isArray(parsed.suggestions)) {
      const err = new Error('Incomplete Visual Spark analysis returned from Gemini. Please retry.');
      err.statusCode = 502;
      throw err;
    }
    return parsed;
  }

  return parsed;
}

async function runStrategyAnalysis({ mode, inputText, image }) {
  const ai = getGeminiClient();

  let systemInstruction = '';
  let schema = QUICK_BRAINSTORM_SCHEMA;
  let thinkingLevel = 'low';
  let userPrompt = '';

  if (mode === 'deep') {
    thinkingLevel = 'high';
    schema = DEEP_DIVE_SCHEMA;
    systemInstruction = [
      'You are StratIQ, an elite startup strategist and AI business co-founder.',
      'Produce a deeply tailored, realistic, investor-ready business blueprint grounded specifically in the founder\'s startup details.',
      'Never use generic boilerplate. Every score (0-100), competitor name, financial projection (years 1, 2, 3 with dollar ranges/strings like "$120K"), brand hex color (valid #RRGGBB), persona, pitch deck slide (8-10 slides), risk mitigation, and 30/60/90-day milestone must be concrete and actionable.',
      'Include at least 4 strengths, 3 weaknesses, 4 opportunities, and 3 threats in SWOT. Include 3-4 real or realistic category competitors with positioning. Return valid JSON matching the requested schema.',
    ].join(' ');
    userPrompt = `Generate a complete Deep Dive Business Strategy Blueprint for the following startup:\n\n${inputText}`;
  } else if (mode === 'market') {
    thinkingLevel = 'medium';
    schema = MARKET_PULSE_SCHEMA;
    systemInstruction = [
      'You are StratIQ, a venture market analyst.',
      'Deliver a concise, realistic Market Pulse overview tailored to the user\'s industry, target customer, and geography.',
      'Include 4-6 emerging market trends and 3-5 concrete competitors with analysis and positioning.',
      'For sources, ONLY include well-known, real canonical industry/research homepage URLs starting with https:// (never invent fake deep article URLs). Return valid JSON matching the schema.',
    ].join(' ');
    userPrompt = `Analyze the current market landscape for the following startup:\n\n${inputText}`;
  } else if (mode === 'visual') {
    thinkingLevel = 'medium';
    schema = VISUAL_ANALYSIS_SCHEMA;
    systemInstruction = [
      'You are StratIQ, a senior product designer, conversion strategist, and brand reviewer.',
      'Evaluate the provided product screenshot, wireframe, UI mockup, logo, or pitch slide together with the founder\'s context.',
      'Provide a thorough, honest critique covering visual hierarchy, value proposition clarity, UX friction, trust signals, and conversion readiness, followed by 5-8 concrete, prioritized improvement suggestions.',
      'Return valid JSON matching the schema.',
    ].join(' ');
    userPrompt = inputText
      ? `Analyze this visual asset in the context of the startup:\n\n${inputText}`
      : 'Analyze this startup visual asset and provide concrete UX, branding, and conversion recommendations.';
  } else {
    thinkingLevel = 'low';
    schema = QUICK_BRAINSTORM_SCHEMA;
    systemInstruction = [
      'You are StratIQ, a pragmatic AI startup co-founder.',
      'Rapidly evaluate the user\'s startup idea with an honest 0-100 viability score, a concise justification, 5 distinct brandable name ideas, 4 sharp slogans, and 5 high-leverage strategic actions tailored specifically to this idea.',
      'Return valid JSON matching the schema.',
    ].join(' ');
    userPrompt = `Perform a Quick Brainstorm validation for:\n\n${inputText}`;
  }

  const inputPayload = image
    ? [
        { type: 'image', mime_type: image.mimeType, data: image.b64 },
        { type: 'text', text: userPrompt },
      ]
    : userPrompt;

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      input: inputPayload,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: thinkingLevel,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    const parsed = parseJsonResponse(interaction.output_text, mode);
    return normalizeResult(mode, parsed);
  } catch (err) {
    throw mapUpstreamError(err);
  }
}

async function streamAdvisorReply({ question, businessContext, chatHistory, onDelta }) {
  const ai = getGeminiClient();

  const contextLines = [
    `Startup Name: ${businessContext.name}`,
    `Industry: ${businessContext.industry}`,
    `Stage: ${businessContext.stage}`,
  ];
  if (businessContext.targetMarket) contextLines.push(`Target Market: ${businessContext.targetMarket}`);
  if (businessContext.score != null) contextLines.push(`Opportunity Score: ${businessContext.score}/100`);
  if (businessContext.idea) contextLines.push(`Core Concept: ${businessContext.idea}`);
  if (businessContext.summary) contextLines.push(`Strategy Summary: ${businessContext.summary}`);
  if (businessContext.memorySummary) contextLines.push(`Business Memory: ${businessContext.memorySummary}`);
  if (businessContext.openTasksSummary) contextLines.push(`Active Launch Tasks: ${businessContext.openTasksSummary}`);

  const systemInstruction = [
    'You are StratIQ, an experienced startup co-founder and strategic advisor.',
    'Give direct, concrete, tailored advice grounded in the founder\'s exact business context below.',
    'Avoid generic fluff, structure answers clearly with short markdown headings or numbered steps when helpful, and end with one sharp, practical next step or clarifying question when appropriate.',
    '\n--- ACTIVE VENTURE CONTEXT ---',
    ...contextLines,
    '--- END CONTEXT ---',
  ].join('\n');

  const inputSteps = [];
  for (const turn of chatHistory || []) {
    if (turn.role === 'user') {
      inputSteps.push({
        type: 'user_input',
        content: [{ type: 'text', text: turn.content }],
      });
    } else if (turn.role === 'assistant') {
      inputSteps.push({
        type: 'model_output',
        content: [{ type: 'text', text: turn.content }],
      });
    }
  }
  inputSteps.push({
    type: 'user_input',
    content: [{ type: 'text', text: question }],
  });

  try {
    const stream = await ai.interactions.create({
      model: DEFAULT_MODEL,
      input: inputSteps,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'medium',
      },
      stream: true,
      store: false,
    });

    let fullText = '';
    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta && event.delta.type === 'text' && event.delta.text) {
        fullText += event.delta.text;
        if (typeof onDelta === 'function') {
          onDelta(event.delta.text);
        }
      }
    }

    if (!fullText.trim()) {
      const err = new Error('The AI Advisor returned an empty response. Please try again.');
      err.statusCode = 502;
      throw err;
    }

    return fullText;
  } catch (err) {
    throw mapUpstreamError(err);
  }
}

function generateLogoSvg({ companyName = 'StratIQ Venture', colorHex }) {
  const cleanName = String(companyName || 'S').trim();
  const rawInitial = (cleanName.charAt(0) || 'S').toUpperCase();
  const initial = escapeXml(rawInitial);
  const palettes = [
    { stop1: '#6366f1', stop2: '#a855f7' },
    { stop1: '#3b82f6', stop2: '#06b6d4' },
    { stop1: '#10b981', stop2: '#0ea5e9' },
    { stop1: '#f59e0b', stop2: '#ef4444' },
    { stop1: '#ec4899', stop2: '#8b5cf6' },
  ];
  const validHex = typeof colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(colorHex.trim()) ? colorHex.trim() : null;
  const fallback = palettes[rawInitial.charCodeAt(0) % palettes.length];
  const stop1 = validHex || fallback.stop1;
  const stop2 = fallback.stop2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${escapeXml(stop1)}"/>
        <stop offset="100%" stop-color="${escapeXml(stop2)}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" rx="48" fill="#0B0F19"/>
    <circle cx="200" cy="200" r="140" fill="url(#grad)" opacity="0.14"/>
    <circle cx="200" cy="200" r="115" stroke="url(#grad)" stroke-width="5" fill="none" opacity="0.85"/>
    <polygon points="200,95 295,250 105,250" fill="url(#grad)" opacity="0.18"/>
    <text x="200" y="245" font-family="Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="125" font-weight="800" fill="url(#grad)" text-anchor="middle">${initial}</text>
  </svg>`;

  return Buffer.from(svg, 'utf8').toString('base64');
}

module.exports = {
  DEFAULT_MODEL,
  validateAnalyzeRequest,
  validateAdvisorRequest,
  runStrategyAnalysis,
  streamAdvisorReply,
  generateLogoSvg,
};
