// Client-side service that calls the server's /api/gemini/* endpoints.
// Keeps exported function signatures identical so UI behavior stays unchanged.

export const getPoliticalInsight = async (
  locationName: string,
  type: 'STATE' | 'AC'
): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/insight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locationName, type }),
    });

    const data = (await response.json()) as { text?: string; error?: string };
    if (!response.ok) {
      return data.error || 'Unable to load AI insight at the moment.';
    }

    return data.text || 'Unable to load AI insight at the moment.';
  } catch (error) {
    return error instanceof Error
      ? `Unable to reach AI insight service: ${error.message}`
      : 'Unable to reach AI insight service.';
  }
};

export const generateCampaignAI = async (
  toolType: 'SLOGAN' | 'IVR_SCRIPT' | 'SURVEY_QUESTIONS' | 'STRATEGY',
  params: Record<string, string>
): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/campaign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolType, params }),
    });

    const data = (await response.json()) as { text?: string; error?: string };
    if (!response.ok) {
      return data.error || 'AI generation failed. Please try again.';
    }

    return data.text || 'AI generation failed. Please try again.';
  } catch (error) {
    return error instanceof Error
      ? `Network error: ${error.message}`
      : 'Network error. Please try again later.';
  }
};