/* ================================================================
   NYAAY AI / CourtMate — config.js
   API Configuration File
   ⚠ IMPORTANT: Add your OpenAI API key below
   Never commit this file to public GitHub repositories
   ================================================================ */

window.NYAAY_CONFIG = {
    // ─── OpenAI API ───────────────────────────────────────────────
    // Get your key from: https://platform.openai.com/api-keys
    // Replace the placeholder below with your actual key:
    OPENAI_API_KEY: 'sk-YOUR_OPENAI_API_KEY_HERE',

    // Model to use: 'gpt-4o' (best), 'gpt-4o-mini' (faster/cheaper), 'gpt-3.5-turbo' (cheapest)
    OPENAI_MODEL: 'gpt-4o-mini',

    // Max tokens per response (higher = longer responses, costs more)
    MAX_TOKENS: 800,

    // Temperature (0-1): 0 = focused/deterministic, 0.7 = creative
    TEMPERATURE: 0.7,
};
