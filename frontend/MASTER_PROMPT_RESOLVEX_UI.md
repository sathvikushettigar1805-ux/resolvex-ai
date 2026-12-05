# Master Prompt: ResolveX Campus Intelligence Platform UI

## Project Overview

**ResolveX** is a comprehensive, production-ready campus support platform built with React 18, TypeScript, Tailwind CSS, and Framer Motion. It provides a unified ecosystem for students and administrators featuring multilingual AI assistance, grievance management, anti-ragging reporting, and administrative analytics.

---

## Architecture & Tech Stack

### Core Technologies
- **Framework**: React 18 + TypeScript (strict mode)
- **Build Tool**: Vite 5+ with Oxlint
- **Styling**: Tailwind CSS 3.4+ with custom design system
- **Animations**: Framer Motion 11+
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **State**: React Context + localStorage persistence
- **Language Support**: English, Hindi, Kannada (3 languages only)

### Project Structure
```
src/
├── components/
│   ├── Layout.tsx          # Main layout with header, sidebar, mobile drawer
│   ├── Layout.types.ts     # Layout prop types
│   ├── UI.tsx              # Complete design system component library
│   ├── UI.types.ts         # UI component prop types
│   └── AuthProvider.tsx    # Auth context + protected routes
├── pages/
│   ├── LandingPage.tsx     # Marketing hero, features, language showcase, CTA
│   ├── LoginPage.tsx       # Dual-role auth (Student/Admin) with demo accounts
│   ├── UserDashboard.tsx   # AI Chat assistant with RAG, ticket creation
│   ├── UserTickets.tsx     # Student ticket tracking view
│   ├── GrievancePage.tsx   # Formal grievance submission form
│   ├── AntiRaggingPage.tsx # Emergency anti-ragging reporting
│   └── AdminDashboard.tsx  # 4-tab admin command center
├── services/
│   ├── aiService.ts        # Gemini AI integration with RAG simulation
│   └── storageService.ts   # localStorage CRUD for all entities
├── types/
│   └── index.ts            # All TypeScript interfaces & constants
├── data/
│   └── knowledgeBase.ts    # RAG knowledge entries (EN/HI/KN)
├── App.tsx                 # Route definitions with role-based protection
├── main.tsx                # Entry point
└── index.css               # Tailwind + custom utilities
```

---

## Design System Specification

### Color Palette (CSS Variables in `index.css`)

```css
:root {
  /* Primary - Professional Blue */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
  --color-primary-900: #1e3a8a;

  /* Semantic Colors */
  --color-success: #10b981;   /* Emerald */
  --color-warning: #f59e0b;   /* Amber */
  --color-danger: #ef4444;    /* Red */
  --color-info: #06b6d4;      /* Cyan */

  /* Neutral Slate Scale */
  --color-slate-50: #f8fafc;
  --color-slate-100: #f1f5f9;
  --color-slate-200: #e2e8f0;
  --color-slate-500: #64748b;
  --color-slate-700: #334155;
  --color-slate-900: #0f172a;
  --color-slate-950: #020617;

  /* Gradients */
  --gradient-primary: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  --gradient-mesh: linear-gradient(135deg, #1e3a8a 0%, #0f172a 50%, #1e3a8a 100%);
}
```

### Custom Tailwind Classes (in `index.css`)
```css
/* Glass morphism */
.glass { @apply bg-white/80 backdrop-blur-md border border-slate-200/60; }
.glass-dark { @apply bg-slate-900/80 backdrop-blur-md border border-slate-700/50; }

/* Gradient utilities */
.gradient-primary { background: var(--gradient-primary); }
.gradient-mesh { background: var(--gradient-mesh); }
.text-gradient { @apply bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500; }

/* Button variants */
.btn-primary { @apply bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:shadow-blue-500/35 transition-all active:scale-[0.98]; }
.btn-secondary { @apply bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98]; }
.btn-danger { @apply bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/25 hover:from-red-700 hover:to-red-800 transition-all; }
.btn-ghost { @apply text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium rounded-xl transition-colors; }
```

### Spacing & Typography Scale
- **Base unit**: 4px (Tailwind default)
- **Radius scale**: `rounded-xl` (12px) for cards, `rounded-2xl` (16px) for modals, `rounded-3xl` (24px) for hero
- **Font**: System UI stack (`font-sans`) with `tracking-tight` for headlines
- **Shadows**: Layered with colored variants (`shadow-blue-500/20`)

---

## Component Library (UI.tsx)

### Core Components Available
| Component | Variants | Key Props |
|-----------|----------|-----------|
| `Button` | primary, secondary, ghost, danger, outline | size: sm/md/lg, loading, icon, fullWidth |
| `Input` | - | label, error, icon, type, placeholder |
| `Textarea` | - | label, error, rows |
| `Select` | - | label, options[], value, onChange |
| `Card` | elevated, outlined, glass | - |
| `CardHeader` / `CardContent` | - | - |
| `Badge` | blue, green, amber, red, teal, purple, slate | - |
| `Avatar` | sm, md, lg, xl | name (auto-initials), src |
| `StatCard` | - | title, value, icon, change, trend |
| `Table` + subcomponents | - | - |
| `EmptyState` | - | icon, title, description, action |
| `LoadingSpinner` | sm, md, lg | - |

---

## Pages & Features Detail

### 1. LandingPage.tsx (`/`)
- **Hero**: Animated headline, dual CTA (Student/Admin), real-time stats
- **Features Grid**: 6 feature cards with hover animations
- **Language Showcase**: 3 languages (EN/HI/KN) with native scripts + live chat demo
- **Emergency Banner**: Anti-raging helpline with click-to-call
- **Quick Access Cards**: AI Assistant, Grievance, Anti-Ragging
- **Footer**: Navigation links, social icons

### 2. LoginPage.tsx (`/login`)
- **Dual Role Toggle**: Student (🎓) vs Admin (🛡️) with visual cards
- **Email Validation**: Domain enforcement for admin (@admin.college.edu.in, @college.edu.in)
- **Demo Accounts**: One-click fill for student@gmail.com / admin@admin.college.edu.in
- **Register/Sign In Toggle**: Smooth form switching
- **Password Visibility**: Show/hide toggle

### 3. UserDashboard.tsx (`/user`) - **AI Assistant Core**
- **Multilingual Chat**: Language selector (EN/HI/KN) in header
- **RAG-Powered Responses**: Simulated Gemini AI with knowledge base matching
- **Real-time Analysis Badges**: Urgency, Category, Language, Confidence, RAG grounded
- **Ticket Escalation**: One-click "Create Support Ticket" from AI response
- **Quick Questions**: Language-aware suggested prompts (EN/KN)
- **History Panel**: Slide-out sidebar with searchable conversation history
- **Mobile Responsive**: Collapsible sidebar, bottom sheet history

### 4. GrievancePage.tsx (`/grievance`)
- **Category Select**: Academic, Payment, Technical, Complaints, General, Other
- **Urgency Levels**: Low/Medium/High/Critical with color coding
- **Secure Submission**: Audit warning, timestamp logging
- **Success Flow**: Ticket ID generation, track/link to UserTickets

### 5. AntiRaggingPage.tsx (`/anti-ragging`)
- **Emergency Banner**: 24/7 Helpline 1800-180-5522 (click-to-call)
- **Anonymous Toggle**: Privacy-protected reporting
- **Incident Types**: Physical/Mental, Senior Bullying, Hostel, Cyber, Other
- **Critical Priority**: Auto-escalated, marked "Escalated" status
- **Legal Warning**: Anti-misuse policy notice

### 6. UserTickets.tsx (`/user/tickets`)
- **Ticket List**: Status badges, category, urgency, timestamps
- **Detail View**: Full conversation, admin responses, resolution history
- **Real-time Updates**: Polling simulation

### 7. AdminDashboard.tsx (`/admin`) - **4-Tab Command Center**
| Tab | Features |
|-----|----------|
| **Support Tickets** | Filterable table, inline status/assignment, detail modal with audit trail |
| **AI Request Logs** | RAG audit: confidence bars, knowledge match badges, language detection |
| **Department Analytics** | 5 dept cards: resolution rate bars, avg time, head info |
| **System Analytics** | Category distribution bars, urgency analysis, visual progress bars |

**Admin Modal Actions**: Status change, staff assignment, internal notes, official response, resolution history

---

## Language Configuration (3 Languages Only)

```typescript
// types/index.ts - UPDATED FOR 3 LANGUAGES
export type Language = 'en' | 'hi' | 'kn';

export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
] as const;
```

### Language-Aware Content
- **Quick Questions**: Separate arrays for EN and KN (add HI array)
- **AI Responses**: Simulated detection + native script replies
- **UI Labels**: All user-facing text switches via `currentLang.code`
- **Error/Success Messages**: Localized in both languages

---

## Data Models (types/index.ts)

```typescript
// Core entities - all strongly typed
interface User { id, name, email, role: 'student'|'admin', preferredLanguage }
interface Ticket { id, userId, userName, originalRequest, aiSummary, category, urgency, language, status, createdAt, updatedAt, assignedTo, adminNotes, adminResponse, resolutionHistory[] }
interface Message { id, role, content, timestamp, language, analysis?, isTyping? }
interface AIAnalysis { detectedLanguage, category, summary, urgency, confidence, answerAvailable, knowledgeSource, response, requiresHuman, escalationReason }
interface RequestRecord { id, userId, userName, message, detectedLanguage, category, urgency, confidence, knowledgeUsed, knowledgeSource, escalated, ticketId, status, timestamp }
```

---

## Services Architecture

### storageService.ts (localStorage Persistence)
- **Users**: CRUD + demo initialization
- **Tickets**: Full lifecycle (create, update, assign, respond, resolve)
- **Messages**: Conversation history per user
- **Requests**: AI interaction audit logs
- **Knowledge Base**: Seeded multilingual entries
- **Demo Data**: Auto-initializes on first load

### aiService.ts (Gemini RAG Simulation)
- `analyzeRequest(text, history, language)` → `AIAnalysis`
- `generateTicketSummary(request, analysis)` → string
- **Keyword-based classification** for category/urgency
- **Knowledge base matching** with confidence scoring
- **Language detection** via script recognition
- **Multilingual responses** (EN/HI/KN templates)

---

## Routing & Auth (App.tsx + AuthProvider.tsx)

### Routes
```
/                    → LandingPage (public)
/login               → LoginPage (public)
/user                → UserDashboard (Protected: student)
/user/tickets        → UserTickets (Protected: student)
/grievance           → GrievancePage (Protected: student)
/anti-ragging        → AntiRaggingPage (Protected: student)
/admin               → AdminDashboard (Protected: admin)
/admin/*             → AdminDashboard (Protected: admin)
*                    → Redirect to /
```

### AuthProvider Features
- `ProtectedRoute` component with `allowedRoles: string[]`
- `getCurrentUser()` / `setCurrentUser()` / `logout()`
- Auto-redirect on unauthorized access
- Demo user fallback for development

---

## Animation & Interaction Patterns

### Framer Motion Usage
- **Page entrance**: `initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}`
- **Staggered lists**: `delay: index * 0.1` with `whileInView`
- **Floating elements**: `animate={{y: [0, -10, 0]}} transition={{duration: 4, repeat: Infinity}}`
- **Modals**: `animate-fade-in` + `animate-slide-up` keyframes
- **Typing indicator**: CSS keyframe animation on spans

### Tailwind Custom Animations (index.css)
```css
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes slide-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fade-in 0.2s ease-out; }
.animate-slide-up { animation: slide-up 0.3s ease-out; }
.typing-indicator span { animation: typing 1.4s infinite ease-in-out; }
```

---

## Responsive Breakpoints
- **Mobile**: `< 640px` - Drawer menu, stacked forms, bottom sheets
- **Tablet**: `640px - 1024px` - Condensed header, side-by-side cards
- **Desktop**: `> 1024px` - Full sidebar, multi-column grids, hover states
- **Sidebar**: `lg:block hidden` - Shows only on desktop

---

## Implementation Checklist for New Frontend Folder

### 1. Setup Commands
```bash
npm create vite@latest resolvex-frontend -- --template react-ts
cd resolvex-frontend
npm install
npm install react-router-dom lucide-react framer-motion
npm install -D tailwindcss@3 postcss autoprefixer oxlint
npx tailwindcss init -p
```

### 2. Copy These Files (Adapt Paths)
- `src/types/index.ts` ← **Modify: Keep only EN/HI/KN**
- `src/components/UI.tsx` + `UI.types.ts` (entire design system)
- `src/components/Layout.tsx` + `Layout.types.ts`
- `src/components/AuthProvider.tsx`
- `src/services/storageService.ts`
- `src/services/aiService.ts`
- `src/data/knowledgeBase.ts` (add Hindi entries)
- `src/pages/*.tsx` (all 7 pages)
- `src/App.tsx`
- `src/main.tsx`
- `src/index.css` (design tokens + utilities)
- `tailwind.config.js` (extend with color palette)
- `tsconfig.json` (strict mode)

### 3. Critical Modifications for 3-Language Support
1. **types/index.ts**: Change `Language` union to `'en' | 'hi' | 'kn'`
2. **LANGUAGES array**: Remove Tamil (ta) and Telugu (te)
3. **LandingPage.tsx**: Update language grid, chat demo to show only 3
4. **UserDashboard.tsx**: 
   - Language selector dropdown: 3 options
   - Add `QUICK_QUESTIONS_HI` array
   - Update `currentLang.code === 'kn'` checks to include `'hi'`
5. **aiService.ts**: Add Hindi response templates
6. **knowledgeBase.ts**: Add Hindi entries for each category

### 4. Hindi Quick Questions Array (Add to UserDashboard)
```typescript
const QUICK_QUESTIONS_HI = [
  'बोनाफाइड सर्टिफिकेट के लिए आवेदन कैसे करें?',
  'मेरे बिजली बिल में समस्या है।',
  'भुगतान समस्या की रिपोर्ट करना चाहते हैं।',
  'कॉलेज पोर्टल पासवर्ड कैसे रीसेट करें?',
  'परीक्षा टाइमटेबल कब जारी होगा?',
  'नया ID कार्ड कैसे प्राप्त करें?',
];
```

---

## Key UI/UX Principles to Maintain

1. **Consistent Visual Language**: Every card uses `Card variant="elevated"` with `glass` header
2. **Status Color Coding**: Critical=Red, High=Amber, Medium=Blue, Low=Green, Open=Blue, In Progress=Amber, Escalated=Red, Resolved=Green
3. **Typography Hierarchy**: `text-xs font-bold uppercase tracking-wider` for labels, `text-3xl font-extrabold` for page titles
4. **Micro-interactions**: Every button has `active:scale-[0.98]`, hover states, focus rings
5. **Empty States**: Always use `EmptyState` component with relevant icon
6. **Loading States**: `LoadingSpinner` + skeleton screens for async operations
7. **Accessibility**: ARIA labels, semantic HTML, focus management, color contrast

---

## Demo Credentials (Built into LoginPage)
| Role | Email | Password |
|------|-------|----------|
| Student | student@gmail.com | student123 |
| Admin | admin@admin.college.edu.in | admin123 |

---

## Environment Variables (Optional)
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_GEMINI_API_KEY=your_key_here
VITE_APP_NAME=ResolveX
```

---

## Summary: What Makes This UI Distinctive

1. **Professional SaaS aesthetic** - Not a student project look; uses glass morphism, layered shadows, gradient accents
2. **True multilingual UX** - Language selector persists, quick questions adapt, AI responds in native script
3. **Unified design system** - Every component from Button to Table shares tokens, zero one-off styles
4. **Role-based routing** - Clean separation: student portal vs admin command center
5. **Realistic data flows** - localStorage persistence simulates backend; demo data auto-seeds
6. **Animation with purpose** - Motion guides attention (not decoration): typing indicator, modal entrance, staggered reveals
7. **Mobile-first responsive** - Drawer navigation, bottom sheets, touch-friendly targets
8. **Admin power tools** - Filterable tables, inline actions, audit trails, analytics dashboards

---

## Quick Start for New Folder

```bash
# 1. Create project
npm create vite@latest new-frontend -- --template react-ts
cd new-frontend

# 2. Install deps
npm i react-router-dom lucide-react framer-motion
npm i -D tailwindcss postcss autoprefixer oxlint
npx tailwindcss init -p

# 3. Copy all src/ files from this project
# 4. Apply 3-language modifications (see checklist above)
# 5. Configure tailwind.config.js with color palette
# 6. Run: npm run dev
```

---

*This master prompt captures the complete architecture, design system, and feature set of the ResolveX platform. Use it to replicate the UI in any new frontend folder with the specified 3-language constraint (English, Hindi, Kannada).*