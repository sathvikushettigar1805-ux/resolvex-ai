import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Button, Card, CardContent, CardHeader, Input, Textarea, Select } from '../components/UI';
import { FileText, Send, AlertTriangle, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { createTicket, getCurrentUser, loginAsDemoUser, initializeDemoData } from '../services/storageService';

export function GrievancePage() {
  const navigate = useNavigate();
  const user = getCurrentUser() || loginAsDemoUser('student');

  const [category, setCategory] = useState<'Academic Services' | 'Payment and Billing' | 'Technical Support' | 'Complaints' | 'General Enquiry' | 'Other'>('Complaints');
  const [urgency, setUrgency] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !description) return;

    initializeDemoData();
    const ticket = createTicket({
      userId: user.id,
      userName: user.name,
      originalRequest: `[GRIEVANCE] ${subject}: ${description}`,
      aiSummary: `Formal Grievance: ${subject}`,
      category,
      urgency,
      language: 'en',
      status: 'Open',
    });

    setTicketId(ticket.id);
    setSubmitted(true);
  };

  return (
    <Layout showHeader={true} showSidebar={false}>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate('/user')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to AI Assistant
        </button>

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-100 text-cyan-700 text-xs font-bold uppercase tracking-wider mb-4">
            <FileText className="w-4 h-4" />
            Formal Campus Grievances
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Submit a Service Grievance
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto font-medium">
            File formal complaints regarding hostel facilities, academic issues, billing discrepancies,
            or administrative delays. Direct routing to department heads.
          </p>
        </div>

        {submitted ? (
          <Card className="text-center py-12 px-6">
            <CardContent className="space-y-6">
              <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Grievance Registered Successfully</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                Your case has been securely logged with Ticket ID <span className="font-mono font-bold text-blue-600">{ticketId}</span>.
                Our committee will review and take necessary action within 24-48 hours.
              </p>
              <div className="flex justify-center gap-4 pt-4">
                <Button onClick={() => navigate('/user/tickets')} className="btn-primary">
                  Track Ticket Status
                </Button>
                <Button onClick={() => setSubmitted(false)} variant="secondary">
                  Submit Another Grievance
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card variant="elevated">
            <CardHeader className="bg-slate-50 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                <div>
                  <h3 className="font-bold text-slate-900">Secure Grievance Submission Form</h3>
                  <p className="text-xs text-slate-500">All submissions are logged with timestamp and audit encryption.</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Select
                    label="Grievance Category"
                    options={[
                      { value: 'Complaints', label: 'General Complaints & Harassment' },
                      { value: 'Academic Services', label: 'Academic / Examination Issue' },
                      { value: 'Payment and Billing', label: 'Fee / Payment Discrepancy' },
                      { value: 'Technical Support', label: 'Campus IT / Portal Issue' },
                      { value: 'General Enquiry', label: 'Hostel / Facilities Issue' },
                    ]}
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                  />
                  <Select
                    label="Assessed Urgency Level"
                    options={[
                      { value: 'Low', label: 'Low - Standard inquiry' },
                      { value: 'Medium', label: 'Medium - Needs attention' },
                      { value: 'High', label: 'High - Urgent matter' },
                      { value: 'Critical', label: 'Critical - Immediate escalation' },
                    ]}
                    value={urgency}
                    onChange={(e: any) => setUrgency(e.target.value)}
                  />
                </div>

                <Input
                  label="Subject / Issue Title"
                  placeholder="e.g., Delay in scholarship disbursement or WiFi down in Block C"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />

                <Textarea
                  label="Detailed Description"
                  placeholder="Provide precise details including dates, locations, or reference numbers..."
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />

                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-900 font-medium leading-relaxed">
                    False grievances or malicious complaints are subject to disciplinary review under institutional policy.
                    Ensure all information provided is accurate to your best knowledge.
                  </p>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
                  <Button type="button" variant="secondary" onClick={() => navigate('/user')}>
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-primary gap-2">
                    <Send className="w-4 h-4" />
                    Submit Grievance
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}