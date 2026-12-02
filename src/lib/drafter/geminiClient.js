// lib/drafter/geminiClient.js
import { GoogleAuth } from 'google-auth-library';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

class GeminiClientManager {
  constructor() {
    this.lastCallTime = null;
    this.stats = {
      total: 0,
      paidCalls: 0,
      freeCalls: 0,
      errors: 0,
      lastError: null,
      totalTokens: 0,
      estimatedCostUSD: 0,
      configured: {
        vertexAI: false,
        geminiApiKey: false
      }
    };

    this.initializeClients();
  }

  initializeClients() {
    // 1. Check for free Google AI Studio API key (no GCP billing/credits required)
    if (process.env.GEMINI_API_KEY) {
      try {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.stats.configured.geminiApiKey = true;
        console.log('✅ Gemini AI Studio configured (FREE tier via GEMINI_API_KEY)');
      } catch (error) {
        console.error('❌ Gemini AI Studio init failed:', error.message);
      }
    }

    // 2. Check for Vertex AI (only if project ID & credentials file exist)
    const credentialsPath = path.join(process.cwd(), 'google-cloud-credentials.json');
    if (process.env.GOOGLE_CLOUD_PROJECT && fs.existsSync(credentialsPath)) {
      try {
        this.auth = new GoogleAuth({
          keyFilename: credentialsPath,
          scopes: ['https://www.googleapis.com/auth/cloud-platform']
        });

        this.projectId = process.env.GOOGLE_CLOUD_PROJECT;
        this.location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
        this.stats.configured.vertexAI = true;

        console.log('✅ Vertex AI configured (Google Cloud)');
      } catch (error) {
        console.warn('⚠️ Vertex AI init skipped:', error.message);
      }
    }

    if (!this.stats.configured.geminiApiKey && !this.stats.configured.vertexAI) {
      throw new Error(
        '❌ No AI provider configured. Add GEMINI_API_KEY (free from https://aistudio.google.com/apikey) to .env.local'
      );
    }
  }

  async generateContent(prompt, options = {}) {
    if (!this.stats.configured.geminiApiKey && !this.stats.configured.vertexAI) {
      throw new Error('No AI provider configured. Set GEMINI_API_KEY in .env.local');
    }

    // OPTIMIZED RATE LIMITING for gemini-2.0-flash
    if (this.lastCallTime) {
      const timeSinceLastCall = Date.now() - this.lastCallTime;
      const minDelay = 1000;

      if (timeSinceLastCall < minDelay) {
        const waitTime = minDelay - timeSinceLastCall;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    this.lastCallTime = Date.now();

    this.stats.total++;
    const model = options.model || 'gemini-3.8-flash';

    // Prefer free Gemini API Key if configured, or fall back to it if Vertex AI fails
    if (this.stats.configured.geminiApiKey) {
      try {
        console.log(`🚀 Using Gemini AI Studio (FREE): ${model}`);
        const result = await this.callGeminiApiKey(prompt, model, options);
        this.stats.freeCalls++;
        return result;
      } catch (error) {
        console.error('❌ Gemini AI Studio error:', error.message);
        const isTransientOrModelError =
          error.message?.includes('503') ||
          error.message?.includes('404') ||
          error.message?.includes('UNAVAILABLE') ||
          error.message?.includes('NOT_FOUND');

        if (isTransientOrModelError && model !== 'gemini-flash-lite-latest') {
          try {
            console.log('🔄 Retrying with fallback model: gemini-flash-lite-latest');
            const fallbackResult = await this.callGeminiApiKey(prompt, 'gemini-flash-lite-latest', options);
            this.stats.freeCalls++;
            return fallbackResult;
          } catch (fallbackError) {
            console.error('❌ Fallback model error:', fallbackError.message);
          }
        }

        if (!this.stats.configured.vertexAI) {
          this.stats.errors++;
          this.stats.lastError = error.message;
          throw this.formatError(error, model);
        }
        console.log('🔄 Falling back to Vertex AI...');
      }
    }

    try {
      console.log(`🚀 Using Vertex AI: ${model}`);
      const result = await this.callVertexAI(prompt, model, options);
      this.stats.paidCalls++;
      this.updateCostEstimate(result.tokensUsed);
      return result;
    } catch (error) {
      console.error('❌ Vertex AI error:', error.message);
      this.stats.errors++;
      this.stats.lastError = error.message;
      throw this.formatError(error, model);
    }
  }

  formatError(error, model) {
    if (error.message?.includes('429') || error.message?.includes('quota')) {
      return new Error('Rate limit reached. Please wait a moment and try again.');
    } else if (error.message?.includes('403') || error.message?.includes('API_KEY_INVALID')) {
      return new Error('Authentication failed. Check your GEMINI_API_KEY or Google Cloud credentials.');
    } else if (error.message?.includes('404')) {
      return new Error(`Model ${model} not found or not enabled.`);
    }
    return error;
  }

  async callGeminiApiKey(prompt, modelName, options) {
    const model = this.genAI.getGenerativeModel({
      model: modelName,
      generationConfig: options.generationConfig || {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 8192,
      }
    });

    let contentInput = prompt;
    if (Array.isArray(prompt)) {
      contentInput = prompt.map(part => {
        if (typeof part === 'string') return part;
        if (part.inlineData) return { inlineData: part.inlineData };
        return part;
      });
    }

    const result = await model.generateContent(contentInput);
    const response = result.response;
    const text = response.text();
    const tokensUsed = response.usageMetadata?.totalTokenCount || 0;
    this.stats.totalTokens += tokensUsed;

    return {
      text,
      source: 'Google AI Studio (Free)',
      isPaid: false,
      tokensUsed,
      model: modelName
    };
  }

  async callVertexAI(prompt, model, options) {
    const client = await this.auth.getClient();
    const accessToken = await client.getAccessToken();

    const endpoint = `https://${this.location}-aiplatform.googleapis.com/v1/projects/${this.projectId}/locations/${this.location}/publishers/google/models/${model}:generateContent`;

    let contents;
    if (Array.isArray(prompt)) {
      // Handle multipart content (images, PDFs, etc.)
      contents = [{
        role: 'user',
        parts: prompt.map(part => {
          if (typeof part === 'string') {
            return { text: part };
          } else if (part.inlineData) {
            return { inline_data: part.inlineData };
          }
          return part;
        })
      }];
    } else {
      // Simple text prompt
      contents = [{
        role: 'user',
        parts: [{ text: prompt }]
      }];
    }

    const requestBody = {
      contents,
      generationConfig: options.generationConfig || {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 8192,
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.error?.message || response.statusText;
      throw new Error(`Vertex AI error (${response.status}): ${errorMsg}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0]) {
      throw new Error('No response from Vertex AI');
    }

    const text = data.candidates[0].content.parts[0].text;
    const tokensUsed = data.usageMetadata?.totalTokenCount || 0;
    this.stats.totalTokens += tokensUsed;

    return {
      text,
      source: 'Vertex AI (Google Cloud)',
      isPaid: true,
      tokensUsed,
      model
    };
  }

  updateCostEstimate(tokens) {
    // Gemini 2.0 Flash pricing (approximate)
    // Input: $0.075 per 1M tokens
    // Output: $0.30 per 1M tokens
    // Average: ~$0.15 per 1M tokens
    const costPerToken = 0.15 / 1000000;
    this.stats.estimatedCostUSD += tokens * costPerToken;
  }

  getStats() {
    const creditsUsed = this.stats.estimatedCostUSD;
    const creditsRemaining = 500 - creditsUsed;
    const estimatedDocumentsRemaining = Math.floor(creditsRemaining / 0.01); // ~$0.01 per doc

    return {
      ...this.stats,
      creditsUsed: creditsUsed.toFixed(4),
      creditsRemaining: creditsRemaining.toFixed(2),
      estimatedDocumentsRemaining,
      averageTokensPerCall: this.stats.total > 0 ? Math.round(this.stats.totalTokens / this.stats.total) : 0
    };
  }
}

let geminiClientInstance = null;

export function getGeminiClient() {
  if (!geminiClientInstance) {
    geminiClientInstance = new GeminiClientManager();
  }
  return geminiClientInstance;
}

export { GeminiClientManager };