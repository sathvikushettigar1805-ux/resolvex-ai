import { Button, Card, CardContent } from '../components/UI';
import { Layout } from '../components/Layout';
import {
  Bot,
  Shield,
  Zap,
  MessageSquare,
  BarChart2,
  Users,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Globe,
  Lock,
  Search,
  MessageCircle,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  {
    icon: Bot,
    title: 'Multilingual AI Assistant',
    description: 'Conversational support in English, Kannada, Hindi, Tamil, and Telugu. Understands campus context and local languages natively.',
    color: 'blue'
  },
  {
    icon: Zap,
    title: 'Intelligent Classification',
    description: 'Instant categorization of requests using Gemini AI. Detects urgency and sentiment to prioritize critical campus issues.',
    color: 'cyan'
  },
  {
    icon: MessageSquare,
    title: 'Verified RAG Knowledge',
    description: 'Responses grounded in official college policies and datasets. Zero hallucinations, just verified information.',
    color: 'teal'
  },
  {
    icon: Shield,
    title: 'Confidential Reporting',
    description: 'Safe, anonymous channels for grievances and anti-ragging complaints with high-level administrative escalation.',
    color: 'red'
  },
  {
    icon: BarChart2,
    title: 'Admin Intelligence',
    description: 'Comprehensive analytics for department heads. Monitor campus pulse and resolution efficiency in real-time.',
    color: 'navy'
  },
  {
    icon: Users,
    title: 'Resolution Workflow',
    description: 'End-to-end ticket management. Connect students with the right administrators for seamless problem-solving.',
    color: 'purple'
  },
];

const languages = [
  { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
];

const stats = [
  { label: 'Avg. Response Time', value: '< 2 mins', icon: Zap },
  { label: 'Languages Supported', value: '5+', icon: Globe },
  { label: 'Grievance Privacy', value: '100%', icon: Lock },
  { label: 'AI Accuracy', value: '98%', icon: Sparkles },
];

export function LandingPage() {
  return (
    <Layout showHeader={true} showSidebar={false}>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,#eff6ff_0%,transparent_40%)]" />
        <div className="absolute inset-0 bg-[url(&quot;data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E&quot;)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Next-Gen Campus Support
              </div>

              <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tight mb-6">
                Resolve<span className="text-blue-600">X</span>
                <br />
                <span className="text-gradient">Understand. Resolve. Connect.</span>
              </h1>

              <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-xl leading-relaxed">
                Empowering students and administration with an AI-powered multilingual support ecosystem.
                Get instant answers, report grievances securely, and manage campus requests with intelligent automation.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Link to="/user">
                  <Button size="lg" className="h-14 px-8 text-lg font-bold gap-3 rounded-2xl shadow-xl shadow-blue-500/25">
                    Launch AI Assistant
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/admin">
                  <Button variant="secondary" size="lg" className="h-14 px-8 text-lg font-bold rounded-2xl">
                    Administrative Portal
                  </Button>
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-8">
                {stats.map((s, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-50 text-blue-600">
                      <s.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 leading-none mb-0.5">{s.value}</p>
                      <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:block"
            >
              <div className="absolute inset-0 bg-blue-500/5 blur-3xl rounded-full" />
              <div className="relative glass border-slate-200/60 p-2 rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-slate-900 rounded-2xl p-6 aspect-square md:aspect-video flex flex-col">
                  {/* Mock Dashboard UI */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <div className="px-4 py-1 rounded-full bg-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      ResolveX Real-time Node
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="h-8 w-3/4 bg-slate-800 rounded-lg animate-pulse" />
                    <div className="h-24 w-full bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center justify-center">
                      <div className="text-center">
                        <Sparkles className="w-8 h-8 text-blue-400 mx-auto mb-2 opacity-50" />
                        <div className="h-2 w-32 bg-slate-700 rounded-full mx-auto" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-20 bg-blue-900/20 border border-blue-500/20 rounded-xl" />
                      <div className="h-20 bg-cyan-900/20 border border-cyan-500/20 rounded-xl" />
                      <div className="h-20 bg-teal-900/20 border border-teal-500/20 rounded-xl" />
                    </div>
                    <div className="h-32 w-full bg-slate-800/30 rounded-xl" />
                  </div>
                </div>

                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-10 -right-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Resolved</p>
                    <p className="text-[10px] text-slate-500">Scholarship Query</p>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute bottom-10 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-lg">
                    🇮🇳
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Kannada Active</p>
                    <p className="text-[10px] text-slate-500">Multilingual RAG</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Solutions / Features Section */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em] mb-4">The Platform</h2>
            <h3 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">Unified Campus Intelligence</h3>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              ResolveX provides a comprehensive resolution framework designed to handle
              every aspect of student and administrative communication.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card variant="elevated" className="h-full border-none group">
                  <CardContent className="p-8">
                    <div className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 duration-300
                      ${feature.color === 'blue' ? 'bg-blue-50 text-blue-600' : ''}
                      ${feature.color === 'cyan' ? 'bg-cyan-50 text-cyan-600' : ''}
                      ${feature.color === 'teal' ? 'bg-teal-50 text-teal-600' : ''}
                      ${feature.color === 'red' ? 'bg-red-50 text-red-600' : ''}
                      ${feature.color === 'navy' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : ''}
                      ${feature.color === 'purple' ? 'bg-purple-50 text-purple-600' : ''}
                    `}>
                      <feature.icon className="w-7 h-7" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h4>
                    <p className="text-slate-600 leading-relaxed font-medium">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Language Section */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,#1e3a8a_0%,transparent_30%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-[0.2em] mb-4">Native Communication</h2>
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">Speak in your language,<br />get answers instantly.</h3>
              <p className="text-lg text-slate-400 mb-10 leading-relaxed font-medium">
                ResolveX uses advanced LLM architectures to understand and respond in multiple Indian regional languages,
                ensuring every student feels heard and supported.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {languages.map((lang) => (
                  <div key={lang.code} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <span className="text-2xl">{lang.flag}</span>
                    <div>
                      <p className="font-bold text-sm">{lang.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{lang.native}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full" />
              <div className="relative glass-dark p-6 rounded-3xl border-slate-700/50">
                <div className="space-y-6">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-lg">👩‍🎓</div>
                    <div className="flex-1 bg-slate-800/50 p-4 rounded-2xl rounded-tl-none border border-slate-700/50">
                      <p className="text-sm font-medium italic text-slate-300">"ನನ್ನ ಪರೀಕ್ಷಾ ವೇಳಾಪಟ್ಟಿ ಎಲ್ಲಿ ನೋಡಬೇಕು?"</p>
                    </div>
                  </div>
                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center"><Bot className="w-6 h-6 text-white" /></div>
                    <div className="flex-1 gradient-mesh p-4 rounded-2xl rounded-tr-none border border-blue-500/20">
                      <p className="text-sm font-semibold">ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್‌ನ 'ಪರೀಕ್ಷೆಗಳು' ವಿಭಾಗದಲ್ಲಿ ನಿಮ್ಮ ವೇಳಾಪಟ್ಟಿಯನ್ನು ನೀವು ನೋಡಬಹುದು.</p>
                      <div className="mt-3 flex items-center gap-2 pt-2 border-t border-white/10 text-[10px] font-bold text-cyan-400">
                        <Sparkles className="w-3 h-3" />
                        AI GENERATED IN KANNADA (NATIVE)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA / Quick Access Section */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-3 p-4 rounded-3xl bg-red-50 text-red-700 mb-8 border border-red-100">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
            <span className="font-extrabold uppercase tracking-wider text-sm">Emergency Anti-Ragging Helpline Active</span>
          </div>

          <h3 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-8 leading-tight tracking-tight">
            Ready to experience <span className="text-blue-600 underline underline-offset-8 decoration-blue-200">ResolveX</span>?
          </h3>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            <Link to="/user">
              <div className="group p-6 rounded-3xl bg-slate-50 hover:bg-blue-600 hover:text-white transition-all duration-300 border border-slate-200/60 hover:shadow-2xl hover:shadow-blue-500/40">
                <MessageCircle className="w-10 h-10 mb-4 text-blue-600 group-hover:text-white" />
                <h4 className="text-xl font-bold mb-2">AI Assistant</h4>
                <p className="text-sm opacity-80 font-medium">Quick answers for academics, fees, and campus life.</p>
              </div>
            </Link>
            <Link to="/grievance">
              <div className="group p-6 rounded-3xl bg-slate-50 hover:bg-cyan-600 hover:text-white transition-all duration-300 border border-slate-200/60 hover:shadow-2xl hover:shadow-cyan-500/40">
                <FileText className="w-10 h-10 mb-4 text-cyan-600 group-hover:text-white" />
                <h4 className="text-xl font-bold mb-2">Grievance Portal</h4>
                <p className="text-sm opacity-80 font-medium">Formal complaints and service requests managed securely.</p>
              </div>
            </Link>
            <Link to="/anti-ragging">
              <div className="group p-6 rounded-3xl bg-slate-50 hover:bg-red-600 hover:text-white transition-all duration-300 border border-slate-200/60 hover:shadow-2xl hover:shadow-red-500/40 sm:col-span-2 lg:col-span-1">
                <AlertTriangle className="w-10 h-10 mb-4 text-red-600 group-hover:text-white" />
                <h4 className="text-xl font-bold mb-2">Anti-Ragging</h4>
                <p className="text-sm opacity-80 font-medium">Confidential reporting and emergency help for students.</p>
              </div>
            </Link>
          </div>

          <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-12 text-slate-400 font-bold uppercase tracking-widest text-xs">
            <span>Powered by Gemini 1.5</span>
            <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-slate-200" />
            <span>FastAPI Backend</span>
            <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-slate-200" />
            <span>RAG Intelligence</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <Shield className="w-6 h-6" />
                </div>
                <span className="font-extrabold text-2xl text-slate-900 tracking-tight">ResolveX</span>
              </div>
              <p className="text-slate-500 max-w-sm font-medium leading-relaxed">
                Empowering the next generation of campus support through AI-driven intelligence,
                multilingual RAG, and comprehensive administrative resolution workflows.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-6 uppercase tracking-wider text-xs">Platform</h4>
              <ul className="space-y-4 text-sm font-semibold">
                <li><Link to="/user" className="text-slate-500 hover:text-blue-600 transition-colors">AI Assistant</Link></li>
                <li><Link to="/grievance" className="text-slate-500 hover:text-blue-600 transition-colors">Grievance Portal</Link></li>
                <li><Link to="/anti-ragging" className="text-slate-500 hover:text-blue-600 transition-colors">Anti-Ragging</Link></li>
                <li><Link to="/user/tickets" className="text-slate-500 hover:text-blue-600 transition-colors">Track Tickets</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-6 uppercase tracking-wider text-xs">Administration</h4>
              <ul className="space-y-4 text-sm font-semibold">
                <li><Link to="/admin" className="text-slate-500 hover:text-blue-600 transition-colors">Command Dashboard</Link></li>
                <li><Link to="/admin/departments" className="text-slate-500 hover:text-blue-600 transition-colors">Department Analytics</Link></li>
                <li><Link to="/admin/requests" className="text-slate-500 hover:text-blue-600 transition-colors">AI Audit Logs</Link></li>
                <li><Link to="/admin/grievances" className="text-slate-500 hover:text-blue-600 transition-colors">Resolution Queue</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">© 2024 ResolveX Platform. Alva's Hackathon.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Search className="w-5 h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Lock className="w-5 h-5" /></a>
            </div>
          </div>
        </div>
      </footer>
    </Layout>
  );
}