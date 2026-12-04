import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import {
  Search,
  BookOpen,
  Shield,
  Globe,
  Languages,
  Zap,
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

const KB_CATEGORIES = [
  { id: 'it-support', label: 'IT Support', icon: Shield, count: 89 },
  { id: 'academic', label: 'Academic & Exams', icon: BookOpen, count: 112 },
  { id: 'facilities', label: 'Facilities & Campus', icon: HelpCircle, count: 67 },
  { id: 'hostel-mess', label: 'Hostel & Mess', icon: Globe, count: 44 },
  { id: 'policies', label: 'Institutional Policies', icon: FileText, count: 30 }
]

const KB_ARTICLES = {
  'it-support': [
    { id: 'KB-IT-001', title: 'Hostel WiFi Troubleshooting Guide', status: 'Published', updated: '2026-11-28' },
    { id: 'KB-IT-002', title: 'Student Portal Login Issues (Error 500)', status: 'Published', updated: '2026-12-01' },
    { id: 'KB-IT-003', title: 'VPN Setup for Remote Access', status: 'Draft', updated: '2026-11-15' },
    { id: 'KB-IT-004', title: 'Laptop Loaner Program Policy', status: 'Published', updated: '2026-10-20' },
    { id: 'KB-IT-005', title: 'Email Account Recovery Process', status: 'Published', updated: '2026-12-03' }
  ],
  'academic': [
    { id: 'KB-ACA-001', title: 'Semester Fee Payment Deadlines & Extensions', status: 'Published', updated: '2026-12-02' },
    { id: 'KB-ACA-002', title: 'Grade Appeal Procedure & Timeline', status: 'Published', updated: '2026-11-18' },
    { id: 'KB-ACA-003', title: 'Transcript & Certificate Request Process', status: 'Published', updated: '2026-11-30' },
    { id: 'KB-ACA-004', title: 'Course Withdrawal & Drop Deadlines', status: 'Published', updated: '2026-11-10' },
    { id: 'KB-ACA-005', title: 'Late Fee Waiver Eligibility Criteria', status: 'Review', updated: '2026-12-04' }
  ],
  'facilities': [
    { id: 'KB-FAC-001', title: 'Lecture Hall Booking & Equipment', status: 'Published', updated: '2026-11-25' },
    { id: 'KB-FAC-002', title: 'Library Hours & Silent Zone Policy', status: 'Published', updated: '2026-11-20' },
    { id: 'KB-FAC-003', title: 'Sports Complex Access Rules', status: 'Published', updated: '2026-11-05' },
    { id: 'KB-FAC-004', title: 'Campus Shuttle Schedule & Stops', status: 'Published', updated: '2026-11-28' }
  ],
  'hostel-mess': [
    { id: 'KB-MESS-001', title: 'Mess Menu Cycle & Dietary Options', status: 'Published', updated: '2026-12-01' },
    { id: 'KB-MESS-002', title: 'Vegan/Vegetarian Meal Request Form', status: 'Published', updated: '2026-11-22' },
    { id: 'KB-MESS-003', title: 'Hostel Maintenance Request Process', status: 'Published', updated: '2026-11-12' },
    { id: 'KB-MESS-004', title: 'Guest Stay Policy & Registration', status: 'Published', updated: '2026-10-30' }
  ],
  'policies': [
    { id: 'KB-POL-001', title: 'Student Code of Conduct', status: 'Published', updated: '2026-08-01' },
    { id: 'KB-POL-002', title: 'Academic Integrity & Plagiarism Policy', status: 'Published', updated: '2026-08-01' },
    { id: 'KB-POL-003', title: 'Data Privacy & Student Records', status: 'Published', updated: '2026-09-15' }
  ]
}

export function HelpPage() {
  const [activeCategory, setActiveCategory] = useState('it-support')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedItems, setExpandedItems] = useState({})

  const filteredArticles = KB_ARTICLES[activeCategory].filter(article =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Published': return <Badge variant="success" className="text-[10px]" icon={CheckCircle2}>Published</Badge>
      case 'Draft': return <Badge variant="warning" className="text-[10px]" icon={AlertTriangle}>Draft</Badge>
      case 'Review': return <Badge variant="primary" className="text-[10px]" icon={HelpCircle}>Under Review</Badge>
      default: return <Badge variant="default" className="text-[10px]">{status}</Badge>
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-heading-xl font-bold text-base-900 dark:text-base-0">
          Knowledge Base & Documentation
        </h1>
        <p className="text-body-sm text-base-500 dark:text-base-400 mt-1">
          Search institutional policies, SOPs, and resolution articles powering the ResolveX AI Assistant.
        </p>
      </div>

      {/* Search Bar */}
      <Card padded={false} className="p-4">
        <Input
          placeholder="Search articles, policies, procedures..."
          leftIcon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xl"
        />
      </Card>

      {/* Category Tabs & Article List */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Categories */}
        <div className="lg:w-64 flex-shrink-0">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent-cyan" />
                Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-1">
              {KB_CATEGORIES.map((cat) => {
                const Icon = cat.icon
                const isActive = activeCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id); setSearchQuery('') }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-accent-cyan/10 border-r-2 border-accent-cyan text-accent-cyan'
                        : 'text-base-600 dark:text-base-400 hover:bg-base-100 dark:hover:bg-base-800 hover:text-base-900 dark:hover:text-base-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-accent-cyan' : 'text-base-400 dark:text-base-500'}`} />
                    <div className="flex-1 min-w-0">
                      <span className="text-body-sm font-medium truncate block">{cat.label}</span>
                      <span className="text-caption text-base-500">{cat.count} articles</span>
                    </div>
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-6">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent-amber" />
                AI Coverage
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              <div className="p-4 bg-accent-emerald/10 border border-accent-emerald/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-body-sm text-accent-emerald-dark dark:text-accent-emerald-light font-medium">Grounding Rate</span>
                  <span className="text-heading-md font-bold text-accent-emerald">94.2%</span>
                </div>
                <div className="w-full bg-base-200 dark:bg-base-700 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-accent-emerald h-full w-[94%]" />
                </div>
              </div>
              <div className="p-4 bg-accent-cyan/10 border border-accent-cyan/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-body-sm text-accent-cyan-dark dark:text-accent-cyan-light font-medium">Languages Supported</span>
                  <span className="text-heading-md font-bold text-accent-cyan">5</span>
                </div>
                <div className="flex gap-1 mt-2">
                  {['en', 'kn', 'hi', 'ta', 'te'].map((code, i) => (
                    <Badge key={code} variant="primary" className="text-[9px] py-0 px-1.5">
                      {code.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Article List */}
        <div className="flex-1">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-accent-cyan" />
                  {KB_CATEGORIES.find(c => c.id === activeCategory)?.label} Articles
                </CardTitle>
                <CardDescription>
                  {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found
                </CardDescription>
              </div>
              <Badge variant="primary" icon={Languages}>Multilingual Ready</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {filteredArticles.length === 0 ? (
                <div className="p-12 text-center">
                  <Search className="w-12 h-12 text-base-400 mx-auto mb-3" />
                  <h3 className="text-heading-md font-semibold mb-1">No articles found</h3>
                  <p className="text-body-sm text-base-500">Try adjusting your search or select a different category.</p>
                </div>
              ) : (
                <div className="divide-y divide-base-200 dark:divide-base-700">
                  {filteredArticles.map((article) => {
                    const isExpanded = expandedItems[article.id]
                    return (
                      <div key={article.id}>
                        <div
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-base-50 dark:hover:bg-base-800/50 transition-colors"
                          onClick={() => setExpandedItems(prev => ({ ...prev, [article.id]: !prev[article.id] }))}
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <FileText className="w-5 h-5 text-base-400 flex-shrink-0" />
                            <div className="min-w-0">
                              <h4 className="text-body font-medium text-base-900 dark:text-base-0 truncate">
                                {article.title}
                              </h4>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="font-mono text-xs text-base-500">{article.id}</span>
                                {getStatusBadge(article.status)}
                                <span className="text-caption text-base-500">
                                  Updated {new Date(article.updated).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className={`text-base-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                            <ChevronDown className="w-5 h-5" />
                          </span>
                        </div>

                        {/* Expanded Content */}
                        {isExpanded && (
                          <div className="p-4 bg-base-50 dark:bg-base-800/50 border-t divide-base-200 dark:divide-base-700 animate-slide-up">
                            <div className="space-y-3 text-body-sm text-base-600 dark:text-base-400">
                              <p>This knowledge base article is actively used by the ResolveX RAG system to provide grounded, policy-cited responses to student inquiries.</p>
                              <div className="flex flex-wrap gap-2">
                                <Badge variant="primary" icon={Languages}>Auto-translated: EN, KN, HI, TA, TE</Badge>
                                <Badge variant="success" icon={CheckCircle2}>Citation Ready</Badge>
                                <Badge variant="default" icon={Shield}>Version Controlled</Badge>
                              </div>
                              <div className="flex items-center gap-3 pt-2">
                                <Button variant="outline" size="sm" leftIcon={FileText}>
                                  View Full Article
                                </Button>
                                <Button variant="ghost" size="sm">
                                  Edit (Admin)
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}