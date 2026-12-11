import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

const ContactPage = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast('Please complete all required fields.', 'error');
      return;
    }
    showToast('Your inquiry has been received by our Atelier Concierge.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
      <div className="max-w-2xl mb-14">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-3">
          Atelier Concierge
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252321] font-normal mb-4">
          Private Appointments &amp; Inquiries
        </h1>
        <p className="text-sm text-[#6E675F] leading-relaxed">
          Whether you are seeking bespoke bridal consultations, sizing guidance, or order
          assistance, our client advisors are at your service.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6 bg-white border border-[#E5DDD0] p-8">
          <h2 className="font-serif text-2xl text-[#252321]">Mumbai Flagship Atelier</h2>
          <div className="space-y-4 text-sm text-[#6E675F]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#B89B68] mt-1 shrink-0" />
              <span>14 Kala Ghoda Heritage Lane, Fort, Mumbai 400001</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#B89B68] shrink-0" />
              <span>+91 22 4890 2100</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#B89B68] shrink-0" />
              <span>concierge@rosique.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#B89B68] shrink-0" />
              <span>Monday – Saturday, 10:30 AM – 7:30 PM IST</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E5DDD0] p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Subject
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Bespoke Inquiry / Sizing / Order Support"
              className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Message
            </label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
              required
            />
          </div>
          <button
            type="submit"
            className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors"
          >
            Send Inquiry
          </button>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
