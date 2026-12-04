import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { LiquidBackground } from './LiquidBackground'
import {
  MessageSquare,
  Globe,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle,
  XCircle,
  HelpCircle,
  Layers,
  Users,
  Clock,
  Languages,
  Target
} from 'lucide-react'

/**
 * ResolveX Landing Page - Simplified version
 * Sections: Hero → Problem → How It Works → Features → Final CTA
 */

// --- Section Data ---

const PROBLEMS = [
  {
    icon: MessageSquare,
    title: "Repetitive Service Requests",
    description: "Students submit the same queries repeatedly — hostel WiFi, library fines, mess schedules — overwhelming staff with duplicate tickets."
  },
  {
    icon: Globe,
    title: "Language Barriers",
    description: "Diverse student body speaks Kannada, Hindi, Tamil, Telugu, and English. Staff cannot respond fluently in every language."
  },
  {
    icon: Clock,
    title: "Slow Response Times",
    description: "Average ticket resolution exceeds 4 hours. Urgent issues like exam hall changes or payment failures stall without instant triage."
  },
  {
    icon: HelpCircle,
    title: "Difficult Ticket Tracking",
    description: "No centralized view for students to check status. They re-submit or email staff directly, fragmenting the workflow."
  }
]

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "User Submits Request",
    description: "Student describes their issue in any supported language via chat, voice, or web form.",
    icon: MessageSquare
  },
  {
    number: "02",
    title: "AI Understands Intent",
    description: "Multilingual LLM detects language, classifies category, and extracts key entities from the request.",
    icon: Zap
  },
  {
    number: "03",
    title: "Knowledge Base Retrieval",
    description: "RAG system queries institutional policies, FAQs, and historical resolutions for grounded context.",
    icon: Layers
  },
  {
    number: "04",
    title: "Grounded AI Response",
    description: "AI replies with cited sources — policies, SOPs, or prior resolutions — not hallucinated answers.",
    icon: CheckCircle
  },
  {
    number: "05",
    title: "Auto-Ticket or Escalation",
    description: "Resolved queries close instantly. Complex cases auto-create tickets with full context for human staff.",
    icon: Shield
  }
]

const FEATURES = [
  {
    icon: Languages,
    title: "Multilingual Support",
    description: "English, Kannada, Hindi, Tamil, Telugu — native-level understanding and response generation.",
    status: "Live"
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Request Understanding",
    description: "Intent classification, entity extraction, sentiment detection, and automatic categorization.",
    status: "Live"
  },
  {
    icon: Shield,
    title: "Knowledge-Base Grounded Answers",
    description: "Retrieval-Augmented Generation cites exact policy sections, SOPs, and prior resolutions.",
    status: "Live"
  },
  {
    icon: Zap,
    title: "Automated Ticket Creation",
    description: "Unresolved requests become structured tickets with category, priority, language, and full context.",
    status: "Live"
  },
  {
    icon: Users,
    title: "Human Escalation Workflow",
    description: "Seamless handoff to staff with conversation history, AI analysis, and suggested actions.",
    status: "Live"
  },
  {
    icon: Target,
    title: "Ticket Tracking & Status",
    description: "Real-time status updates: Open → In Progress → Escalated → Resolved. Student and staff views.",
    status: "Live"
  },
  {
    icon: Shield,
    title: "Staff Dashboard & Analytics",
    description: "Queue management, priority filters, workload distribution, SLA tracking, and resolution metrics.",
    status: "Beta"
  },
  {
    icon: Clock,
    title: "Transparent Audit Trail",
    description: "Immutable event log: request received → language detected → KB consulted → response generated → action taken.",
    status: "Live"
  }
]

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' }
]

export function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background */}
      <LiquidBackground />

      {/* Page Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center pt-16">
          <div className="container px-6">
            <div className="max-w-4xl mx-auto text-center animate-fade-in">
              {/* Tagline */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-base-0/10 border border-base-300/50 dark:border-base-700/50 text-base-900 dark:text-base-0 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
                <span className="text-caption font-medium tracking-wider">New Release</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" />
                <span className="text-caption font-medium">v1.0 — Multilingual AI Assistant</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-display-xl font-bold tracking-tight text-base-900 dark:text-base-0 mb-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
                Understand. <br />
                <span className="text-accent-cyan">Resolve.</span> Connect.
              </h1>

              {/* Sub-headline */}
              <p className="text-body-lg text-base-600 dark:text-base-400 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '300ms' }}>
                ResolveX is an AI-powered multilingual service resolution platform that instantly understands student requests in any language, retrieves accurate policy-grounded answers, and automates support workflows from ticket creation to human escalation.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '400ms' }}>
                <Link to="/app/chat">
                  <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                    Get Started Free
                  </Button>
                </Link>
                <Link to="#features">
                  <Button variant="outline" size="lg">
                    Explore Features
                  </Button>
                </Link>
              </div>

              {/* Language Pills */}
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2 animate-fade-in" style={{ animationDelay: '500ms' }}>
                <span className="text-caption text-base-500 dark:text-base-400">Supported Languages:</span>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <Badge key={lang.code} variant="primary" className="text-caption">
                    {lang.native}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <svg className="w-6 h-6 text-base-400 dark:text-base-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="section relative bg-base-0 dark:bg-base-900">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <Badge variant="primary" className="mb-4">The Problem</Badge>
              <h2 className="text-display-md font-bold text-base-900 dark:text-base-0 mb-4">
                Why Student Support <br />Is Broken Today
              </h2>
              <p className="text-body-lg text-base-600 dark:text-base-400">
                Institutions lose hours to repetitive queries, language gaps, and fragmented ticket tracking — leaving students frustrated and staff overwhelmed.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {PROBLEMS.map((problem, index) => {
                const Icon = problem.icon
                return (
                  <Card key={index} className="group hover:border-accent-cyan/30 transition-colors">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-accent-rose/10 border border-accent-rose/20 flex items-center justify-center group-hover:bg-accent-rose/20 transition-colors">
                        <Icon className="w-6 h-6 text-accent-rose" />
                      </div>
                      <div>
                        <h3 className="text-heading-md font-semibold text-base-900 dark:text-base-0 mb-2">
                          {problem.title}
                        </h3>
                        <p className="text-body-sm text-base-600 dark:text-base-400">
                          {problem.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="section relative bg-base-50 dark:bg-base-800/50">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <Badge variant="primary" className="mb-4">How It Works</Badge>
              <h2 className="text-display-md font-bold text-base-900 dark:text-base-0 mb-4">
                From Request to Resolution <br />in Five Steps
              </h2>
              <p className="text-body-lg text-base-600 dark:text-base-400">
                ResolveX automates the entire support lifecycle — from multilingual intake to grounded response or seamless human handoff.
              </p>
            </div>

            <div className="relative">
              {/* Connecting line */}
              <div className="hidden md:block absolute left-10 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent-cyan/30 via-accent-cyan/60 to-accent-cyan/30" />

              <div className="space-y-12">
                {WORKFLOW_STEPS.map((step, index) => {
                  const Icon = step.icon
                  const isLast = index === WORKFLOW_STEPS.length - 1
                  return (
                    <div key={index} className="relative flex gap-6">
                      <div className="relative flex-shrink-0 flex-col items-center">
                        <div className="w-20 h-20 rounded-2xl bg-base-0 dark:bg-base-900 border border-base-200 dark:border-base-700 flex items-center justify-center z-10 shadow-lg">
                          <span className="font-display text-xl font-bold text-accent-cyan">
                            {step.number}
                          </span>
                        </div>
                        {!isLast && (
                          <div className="hidden md:block w-0.5 h-full bg-base-200 dark:bg-base-700 mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pt-2">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-accent-cyan" />
                          </div>
                          <h3 className="text-heading-md font-semibold text-base-900 dark:text-base-0">
                            {step.title}
                          </h3>
                        </div>
                        <p className="text-body text-base-600 dark:text-base-400 pl-13">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="section relative bg-base-0 dark:bg-base-900">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <Badge variant="primary" className="mb-4">Features</Badge>
              <h2 className="text-display-md font-bold text-base-900 dark:text-base-0 mb-4">
                Everything You Need to <br />Resolve at Scale
              </h2>
              <p className="text-body-lg text-base-600 dark:text-base-400">
                Eight core capabilities built for modern student support operations.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <Card key={index} className="group hover:shadow-lg transition-shadow h-full">
                    <div className="w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center mb-4 group-hover:bg-accent-cyan/20 transition-colors">
                      <Icon className="w-5 h-5 text-accent-cyan" />
                    </div>
                    <h3 className="text-heading-md font-semibold text-base-900 dark:text-base-0 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-body-sm text-base-600 dark:text-base-400 mb-4 flex-1">
                      {feature.description}
                    </p>
                    <Badge
                      variant={feature.status === 'Live' ? 'success' : 'warning'}
                      className="text-[10px]"
                    >
                      {feature.status}
                    </Badge>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="section relative bg-gradient-to-b from-base-900 via-base-800 to-base-900">
          <LiquidBackground />
          <div className="container relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <Badge variant="primary" className="mb-4 bg-accent-cyan/20 border-accent-cyan/40 text-accent-cyan-light">
                Ready to Transform Student Support?
              </Badge>
              <h2 className="text-display-md font-bold text-base-0 mb-6">
                Launch ResolveX in Your <br />Institution Today
              </h2>
              <p className="text-body-lg text-base-300 mb-10">
                Join forward-thinking campuses using AI to break language barriers, cut response times by 80%, and give every student instant access to accurate answers.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/app/chat">
                  <Button variant="primary" size="lg" rightIcon={ArrowRight} className="w-full sm:w-auto">
                    Start Free Trial
                  </Button>
                </Link>
                <Link to="/app/help">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-base-600 text-base-100 hover:bg-base-800">
                    View Documentation
                  </Button>
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-base-400">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-emerald" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-emerald" />
                  <span>5-language support included</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-emerald" />
                  <span>7-day setup with FastAPI backend</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-base-200 dark:border-base-800 bg-base-50 dark:bg-base-900/50">
          <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-base-900 dark:text-base-0">
              <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan">
                <span className="text-2xl">✨</span>
              </div>
              <span>Resolve<span className="text-accent-cyan">X</span></span>
            </div>
            <p className="text-body-sm text-base-500 dark:text-base-400">
              Built for the ResolveX Hackathon Project · React + Vite + Tailwind + FastAPI
            </p>
            <div className="flex items-center gap-6">
              <a href="#features" className="text-body-sm text-base-500 dark:text-base-400 hover:text-accent-cyan transition-colors">Features</a>
              <a href="#how-it-works" className="text-body-sm text-base-500 dark:text-base-400 hover:text-accent-cyan transition-colors">How It Works</a>
              <a href="/app/help" className="text-body-sm text-base-500 dark:text-base-400 hover:text-accent-cyan transition-colors">Documentation</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}