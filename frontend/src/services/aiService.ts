import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIAnalysis, Language, Category, Urgency } from '../types';
import { ALL_KNOWLEDGE_ENTRIES } from '../data/knowledgeBase';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

let genAI: GoogleGenerativeAI | null = null;
if (API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

const SYSTEM_PROMPT = `You are ResolveX, an AI-powered multilingual campus support assistant for a college. Your role is to analyze user requests, classify them, and provide helpful responses based on a knowledge base.

SUPPORTED LANGUAGES: English (en), Kannada (kn), Hindi (hi), Tamil (ta), Telugu (te)

CATEGORIES: Technical Support, Account and Login, Payment and Billing, General Enquiry, Complaints, Academic Services, Other

URGENCY LEVELS: Low, Medium, High, Critical

When analyzing a request, you MUST respond with a valid JSON object containing exactly these fields:
{
  "detectedLanguage": "en" | "kn" | "hi" | "ta" | "te",
  "category": "Technical Support" | "Account and Login" | "Payment and Billing" | "General Enquiry" | "Complaints" | "Academic Services" | "Other",
  "summary": "Brief one-sentence summary of the user's issue",
  "urgency": "Low" | "Medium" | "High" | "Critical",
  "confidence": 0.0-1.0,
  "answerAvailable": true | false,
  "knowledgeSource": "Title of knowledge base article if answerAvailable is true, otherwise null",
  "response": "Helpful response in the user's detected language",
  "requiresHuman": true | false,
  "escalationReason": "Reason for escalation if requiresHuman is true, otherwise null"
}

GUIDELINES:
- Detect the language of the user's message. If mixed, pick the dominant language.
- Categorize based on the actual issue, not just keywords.
- Urgency should be based on potential harm/impact, not just negative sentiment.
- Only set answerAvailable=true if the knowledge base has a relevant article.
- If answerAvailable=false, set requiresHuman=true and provide a clear escalationReason.
- If the request involves sensitive personal info, safety concerns, or explicit human request, set requiresHuman=true.
- Keep responses helpful, clear, and in the user's language.
- Never invent policies, fees, or contact info not in the knowledge base.
- If unsure, err on the side of escalation (requiresHuman=true).`;

function buildKnowledgeBaseContext(language: Language): string {
  const entries = ALL_KNOWLEDGE_ENTRIES.filter(e => e.language === language);
  return entries.map(e => `--- Article: ${e.title} (Category: ${e.category}) ---\n${e.content}\n`).join('\n');
}

export async function analyzeRequest(
  userMessage: string,
  conversationHistory: string[] = [],
  preferredLanguage: Language = 'en'
): Promise<AIAnalysis> {
  if (!genAI) {
    return getFallbackAnalysis(userMessage, preferredLanguage);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const knowledgeContext = buildKnowledgeBaseContext(preferredLanguage);
    const historyContext = conversationHistory.length > 0
      ? `\nConversation History:\n${conversationHistory.join('\n')}`
      : '';

    const prompt = `${SYSTEM_PROMPT}

KNOWLEDGE BASE (${preferredLanguage.toUpperCase()}):
${knowledgeContext}

${historyContext}

CURRENT USER MESSAGE: "${userMessage}"

Analyze this request and respond with the JSON object only.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const analysis = JSON.parse(jsonMatch[0]) as AIAnalysis;

    // Validate and sanitize the response
    return validateAnalysis(analysis, preferredLanguage);
  } catch (error) {
    console.error('AI Analysis Error:', error);
    return getFallbackAnalysis(userMessage, preferredLanguage);
  }
}

function validateAnalysis(analysis: Partial<AIAnalysis>, preferredLanguage: Language): AIAnalysis {
  const validLanguages: Language[] = ['en', 'kn', 'hi', 'ta', 'te'];
  const validCategories: Category[] = ['Technical Support', 'Account and Login', 'Payment and Billing', 'General Enquiry', 'Complaints', 'Academic Services', 'Other'];
  const validUrgencies: Urgency[] = ['Low', 'Medium', 'High', 'Critical'];

  return {
    detectedLanguage: validLanguages.includes(analysis.detectedLanguage as Language) ? analysis.detectedLanguage! : preferredLanguage,
    category: validCategories.includes(analysis.category as Category) ? analysis.category! : 'Other',
    summary: analysis.summary || 'User request received',
    urgency: validUrgencies.includes(analysis.urgency as Urgency) ? analysis.urgency! : 'Medium',
    confidence: typeof analysis.confidence === 'number' ? Math.max(0, Math.min(1, analysis.confidence)) : 0.5,
    answerAvailable: Boolean(analysis.answerAvailable),
    knowledgeSource: analysis.knowledgeSource || undefined,
    response: analysis.response || getDefaultResponse(preferredLanguage),
    requiresHuman: Boolean(analysis.requiresHuman),
    escalationReason: analysis.escalationReason || undefined,
  };
}

function getFallbackAnalysis(userMessage: string, preferredLanguage: Language): AIAnalysis {
  // Simple keyword-based fallback
  const lowerMsg = userMessage.toLowerCase();
  let category: Category = 'General Enquiry';
  let urgency: Urgency = 'Medium';
  let answerAvailable = false;
  let knowledgeSource: string | undefined;
  let requiresHuman = false;
  let escalationReason: string | undefined;

  // Basic category detection
  if (lowerMsg.includes('password') || lowerMsg.includes('login') || lowerMsg.includes('portal') || lowerMsg.includes('access')) {
    category = 'Technical Support';
    answerAvailable = true;
    knowledgeSource = 'Password Reset - Student Portal';
  } else if (lowerMsg.includes('fee') || lowerMsg.includes('payment') || lowerMsg.includes('bill') || lowerMsg.includes('tuition')) {
    category = 'Payment and Billing';
    answerAvailable = true;
    knowledgeSource = 'Fee Payment Procedures';
  } else if (lowerMsg.includes('exam') || lowerMsg.includes('timetable') || lowerMsg.includes('schedule') || lowerMsg.includes('attendance')) {
    category = 'Academic Services';
    answerAvailable = true;
    knowledgeSource = 'Examination Schedule and Timetable';
  } else if (lowerMsg.includes('bonafide') || lowerMsg.includes('certificate')) {
    category = 'Academic Services';
    answerAvailable = true;
    knowledgeSource = 'Bonafide Certificate Application Process';
  } else if (lowerMsg.includes('library') || lowerMsg.includes('book')) {
    category = 'General Enquiry';
    answerAvailable = true;
    knowledgeSource = 'Library Access and Book Borrowing';
  } else if (lowerMsg.includes('hostel') || lowerMsg.includes('accommodation')) {
    category = 'General Enquiry';
    answerAvailable = true;
    knowledgeSource = 'Hostel Enquiries and Admission';
  } else if (lowerMsg.includes('transport') || lowerMsg.includes('bus')) {
    category = 'General Enquiry';
    answerAvailable = true;
    knowledgeSource = 'Transportation - Bus Routes and Timings';
  } else if (lowerMsg.includes('scholarship') || lowerMsg.includes('financial aid')) {
    category = 'Academic Services';
    answerAvailable = true;
    knowledgeSource = 'Scholarship Information and Application';
  } else if (lowerMsg.includes('id card') || lowerMsg.includes('identity card')) {
    category = 'General Enquiry';
    answerAvailable = true;
    knowledgeSource = 'College ID Card - New and Replacement';
  } else if (lowerMsg.includes('complaint') || lowerMsg.includes('grievance') || lowerMsg.includes('harassment') || lowerMsg.includes('ragging')) {
    category = 'Complaints';
    urgency = 'High';
    requiresHuman = true;
    escalationReason = 'Complaints and grievances require human review';
  } else if (lowerMsg.includes('human') || lowerMsg.includes('person') || lowerMsg.includes('talk to someone') || lowerMsg.includes('speak to')) {
    requiresHuman = true;
    escalationReason = 'User requested human assistance';
  }

  // Language detection fallback
  const knWords = ['ನಾನು', 'ನಿನ್ನ', 'ಇದು', 'ಆದರೆ', 'ಹೌದು', 'ಇಲ್ಲ', 'ಹೇಗರು', 'ಯಾವ'];
  const hiWords = ['मैं', 'आप', 'यह', 'क्या', 'कैसे', 'हाँ', 'नहीं', 'कृपया'];
  const taWords = ['நான்', 'நீங்கள்', 'இது', 'எப்படி', 'ஆம்', 'இல்லை', 'தயவு செய்க'];
  const teWords = ['నేను', 'మీరు', 'ఇది', 'ఎలా', 'అవును', 'లేదు', 'దయచేసి'];

  let detectedLang: Language = preferredLanguage;
  if (knWords.some(w => userMessage.includes(w))) detectedLang = 'kn';
  else if (hiWords.some(w => userMessage.includes(w))) detectedLang = 'hi';
  else if (taWords.some(w => userMessage.includes(w))) detectedLang = 'ta';
  else if (teWords.some(w => userMessage.includes(w))) detectedLang = 'te';

  const responses: Record<Language, string> = {
    en: answerAvailable
      ? `Based on our knowledge base, here's what I found:\n\n${getKnowledgeSummary(knowledgeSource!)}\n\nWould you like me to help you with anything else, or would you like to create a support ticket for further assistance?`
      : `I couldn't find a specific answer in our knowledge base for your question. Would you like me to create a support ticket so our team can assist you further?`,
    kn: answerAvailable
      ? `ನಮ್ಮ ಜ್ಞಾನitäts ಆಧಾರದ ಮೇಲೆ, إنني kojihisen thấy:\n\n${getKnowledgeSummary(knowledgeSource!)}\n\nನೀವು ಇನ್ನೊಂದು ಮಾಹಿತಿ ಬೇಕಾ, ಅಥವಾ ಹೆಚ್ಚಿನ ಸಹಾಯಕ್ಕಾಗಿ सप्पೋರ್ಟ್ ಟಿಕೆಟ್ ರಚಿಸಲಾ?`
      : `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ನಮ್ಮ ಜ್ಞಾನ ಭಾಂಡಾರದಲ್ಲಿ ನಿರ್ದಿಷ್ಟ ಉತ್ತರ ಕಂಡುಬಂದಿಲ್ಲ. ನಮ್ಮ ತಂಡ ಹೆಚ್ಚಿನ ಸಹಾಯ ಮಾಡಲು सप್ಪೋರ್ಟ್ ಟಿಕೆಟ್ ರಚಿಸಲಾ?`,
    hi: answerAvailable
      ? `हमारे ज्ञान आधार के अनुसार, यहाँ मुझे मिला:\n\n${getKnowledgeSummary(knowledgeSource!)}\n\nक्या आप कुछ और जानना चाहते हैं, या आगे की सहायता के लिए सपोर्ट टिकट बनाना चाहेंगे?`
      : `आपके प्रश्न का विशिष्ट उत्तर हमारे ज्ञान आधार में नहीं मिला। क्या आप आगे की सहायता के लिए सपोर्ट टिकट बनाना चाहेंगे?`,
    ta: answerAvailable
      ? `எங்கள் அறிவுக் கோளchten 기초上，こちらが見つかりました：\n\n${getKnowledgeSummary(knowledgeSource!)}\n\nநீங்கள் மேலும் தெரிந்து கொள்ள விரும்புகிறீர்களா, அல்லது மேலும் உதவிக்கு சப்போர்ட் டிக்கெட் உருவாக்க வேண்டுமா?`
      : `உங்கள் கேள்விக்கு எங்கள் அறிவுக் கோளில் குறிப்பிட்ட பதில் இல்லை. மேலும் உதவிக்கு சப்போர்ட் டிக்கெட் உருவாக்க வேண்டுமா?`,
    te: answerAvailable
      ? `మా జ్ఞాన ఆధారం ఆధారంగా, ఇక్కడది దొరకింది:\n\n${getKnowledgeSummary(knowledgeSource!)}\n\nమీరు మరియు ఏమి తెలుసుకోవాలనుకుంటున్నారా, లేదా మరిన్ని సహాయத்தుకు सपోర్టు టికెట్ సృష్టించాలనుకుంటున్నారా?`
      : `మీ ప్రశ్నకు మా జ్ఞాన ఆధారంలో నిర్దిష్ట సమాధానం లేదు. మరిన్ని సహాయத்தుకు सपోర్టు టికెట్ సృష్టించాలనుకుంటున్నారా?`,
  };

  return {
    detectedLanguage: detectedLang,
    category,
    summary: userMessage.slice(0, 100),
    urgency,
    confidence: answerAvailable ? 0.7 : 0.4,
    answerAvailable,
    knowledgeSource,
    response: responses[detectedLang] || responses.en,
    requiresHuman,
    escalationReason,
  };
}

function getKnowledgeSummary(sourceTitle: string): string {
  const entry = ALL_KNOWLEDGE_ENTRIES.find(e => e.title === sourceTitle);
  if (!entry) return 'Information available in knowledge base.';

  // Extract first few lines as summary
  const lines = entry.content.split('\n').filter(l => l.trim().length > 0);
  return lines.slice(0, 5).join('\n');
}

function getDefaultResponse(language: Language): string {
  const responses: Record<Language, string> = {
    en: 'I understand your request. Let me help you with that. Could you please provide more details?',
    kn: 'ನಿಮ್ಮ ವಿನಂತಿ ಅರ್ಥವಾಗیره. ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ದಯವಿಟ್ಟು ಹೆಚ್ಚಿನ ವಿವರಗಳನ್ನು ಒದಗಿಸಿ.',
    hi: 'मैं आपका अनुरोध समझता हूँ। मैं मदद कर सकता हूँ। कृपया और विवरण दें।',
    ta: 'உங்கள் கோரிக்கையை எனக்கு புரிகிறது. நான் உதவ முடியும். தயவு செய்து மேலும் விவரங்கள் அளிக்கவும்।',
    te: 'మీ అభ్యర్థన నాకు అర్థమైంది. నేను సహాయం చేయగలను. దయచేసి మరిన్ని వివరాలను అందించండి।',
  };
  return responses[language] || responses.en;
}

export async function generateTicketSummary(
  userMessage: string,
  analysis: AIAnalysis
): Promise<string> {
  if (!genAI) {
    return analysis.summary;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Create a concise, professional summary for a support ticket based on this user message and AI analysis.

User Message: "${userMessage}"
Category: ${analysis.category}
Urgency: ${analysis.urgency}
Language: ${analysis.detectedLanguage}

Return only the summary, max 2 sentences.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch {
    return analysis.summary;
  }
}