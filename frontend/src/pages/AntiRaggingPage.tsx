import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Button, Card, CardContent, CardHeader, Input, Textarea, Select } from '../components/UI';
import { AlertTriangle, ShieldAlert, Lock, Send, CheckCircle2, ArrowLeft, PhoneCall } from 'lucide-react';
import { createTicket, getCurrentUser, loginAsDemoUser, initializeDemoData } from '../services/storageService';

export function AntiRaggingPage() {
  const navigate = useNavigate();
  const user = getCurrentUser() || loginAsDemoUser('student');

  const [isAnonymous, setIsAnonymous] = useState(false);
  const [incidentType, setIncidentType] = useState('Physical / Mental Harassment');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location) return;

    initializeDemoData();
    const ticket = createTicket({
      userId: isAnonymous ? 'anonymous-student' : user.id,
      userName: isAnonymous ? 'Anonymous Student' : user.name,
      originalRequest: `[ANTI-RAGGING URGENT] Type: ${incidentType} | Location: ${location} | Desc: ${description}`,
      aiSummary: `CRITICAL ANTI-RAGGING REPORT: ${incidentType} at ${location}`,
      category: 'Complaints',
      urgency: 'Critical',
      language: 'en',
      status: 'Escalated',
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-wider mb-4">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
            Zero Tolerance Policy
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Anti-Ragging Confidential Cell
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto font-medium">
            Ragging is a punishable offense. Report incidents instantly and securely.
            Directly routed to the Principal, Anti-Ragging Committee, and Security Head.
          </p>
        </div>

        {/* Emergency Hotline Banner */}
        <div className="mb-8 p-6 rounded-3xl bg-gradient-to-r from-red-600 to-red-800 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
              <PhoneCall className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold">24/7 National Anti-Ragging Helpline</h2>
              <p className="text-red-100 text-sm">Toll-free immediate response cell for emergency intervention.</p>
            </div>
          </div>
          <a
            href="tel:18001805522"
            className="px-6 py-3 rounded-xl bg-white text-red-700 font-extrabold text-lg shadow-md hover:bg-red-50 transition-colors whitespace-nowrap"
          >
            📞 1800-180-5522
          </a>
        </div>

        {submitted ? (
          <Card className="text-center py-12 px-6 border-red-200">
            <CardContent className="space-y-6">
              <div className="w-20 h-20 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Emergency Alert Dispatched</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                Your report has been marked as <span className="font-bold text-red-600">CRITICAL</span> with Ticket ID <span className="font-mono font-bold">{ticketId}</span>.
                The Anti-Ragging Task Force has been notified via instant dispatch.
              </p>
              <div className="flex justify-center gap-4 pt-4">
                <Button onClick={() => navigate('/user/tickets')} className="btn-primary">
                  Track Report Status
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card variant="elevated" className="border-red-100">
            <CardHeader className="bg-red-50/50 border-b border-red-100">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-red-600" />
                <div>
                  <h3 className="font-bold text-slate-900">Confidential Incident Report Form</h3>
                  <p className="text-xs text-red-600 font-medium">Your identity is protected under strict institutional privacy laws.</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">Submit Report Anonymously</p>
                      <p className="text-xs text-slate-500">Hide your student ID and name from the dispatch record.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <Select
                  label="Incident Category"
                  options={[
                    { value: 'Physical / Mental Harassment', label: 'Physical or Mental Harassment' },
                    { value: 'Senior Bullying / Threat', label: 'Senior Bullying or Threat' },
                    { value: 'Hostel Ragging', label: 'Hostel / Mess Ragging' },
                    { value: 'Digital / Cyber Bullying', label: 'Digital / Cyber Bullying' },
                    { value: 'Other Ragging Incident', label: 'Other Related Incident' },
                  ]}
                  value={incidentType}
                  onChange={(e) => setIncidentType(e.target.value)}
                />

                <Input
                  label="Location of Incident"
                  placeholder="e.g., Boys Hostel Block A, Canteen, Bus #4"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />

                <Textarea
                  label="Incident Description"
                  placeholder="Describe what happened, names or descriptions of individuals involved, and time..."
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />

                <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-900 font-medium leading-relaxed">
                    Misuse of the anti-ragging portal with false allegations is strictly prohibited.
                    All emergency reports trigger immediate administrative intervention.
                  </p>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
                  <Button type="button" variant="secondary" onClick={() => navigate('/user')}>
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-danger gap-2">
                    <Send className="w-4 h-4" />
                    Dispatch Emergency Report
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